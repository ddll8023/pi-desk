/**
 * 会话内后台进程登记表：只登记由本会话显式启动、仍在运行或刚结束的常驻命令。
 *
 * 状态全部来自子进程真实事件（spawn、exit、error）与信号确认，不按输出内容或命令文本推断存活；
 * 终止按进程树处理：POSIX 先 SIGTERM 再强杀，Windows 直接强制结束（无窗口进程不响应优雅终止）。
 * 台账按宿主分文件且自述 owner 进程；宿主被强杀后，下次启动只清理 owner 已不在的文件。
 * 输出只保留有界尾部用于排错，不做实时转发——常驻日志会持续刷屏，推送频率不可控。
 */
import { execFile, spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { BackgroundTaskPhase, BackgroundTaskView } from '../../shared/runtime/background'

/** 同一会话同时登记的上限：常驻进程多了说明用法有误，拒绝比静默排队更清楚。 */
const MAX_TASKS = 8
/** 输出尾部上限：按行与字符双重封顶，取更严格的一侧。 */
const MAX_OUTPUT_LINES = 800
const MAX_OUTPUT_CHARS = 64 * 1024
/** 未换行的尾部片段上限：只输出 `\r` 的进度条不会换行，不封顶会一直堆积。 */
const MAX_PARTIAL_CHARS = 8 * 1024
/** 终止宽限期：先 SIGTERM（Windows 走 taskkill /T），超时后强制结束进程树。 */
const KILL_GRACE_MS = 5_000
/** 清理孤儿时的启动时刻容差：pid 复用后创建时刻会明显不同，只有相近才认为是同一进程。 */
const ORPHAN_START_TOLERANCE_MS = 15_000
/** 启动期清理的总预算：单个进程查询超时与条目数相乘会推迟 ready，必须整体封顶。 */
const ORPHAN_BUDGET_MS = 6_000
/** 单次读取进程创建时刻的超时：进程查询命令冷启动约 0.3~1s，2.5s 已覆盖慢机。 */
const PROCESS_START_TIMEOUT_MS = 2_500
const LEDGER_VERSION = 1

/** 落盘的一条记录：只放判定残留所需的最小事实，不写命令输出。 */
interface LedgerEntry {
  readonly pid: number
  readonly startedAt: number
  readonly command: string
  readonly cwd: string
}

/**
 * 台账文件自述归属：每个宿主写自己的文件，清理时先看 owner 是否仍存活，
 * 避免打开第二个会话就把第一个会话的后台进程当成孤儿杀掉。
 */
interface LedgerFile {
  readonly version: number
  readonly ownerPid: number
  readonly ownerStartedAt: number
  readonly tasks: readonly LedgerEntry[]
}

interface TaskEntry {
  readonly taskId: string
  readonly label: string
  readonly command: string
  readonly port: number | null
  readonly startedAt: number
  readonly child: ChildProcess
  readonly lines: string[]
  /** 未换行的尾部片段；进程结束时并入 `lines`，不丢最后一行。 */
  partial: string
  phase: BackgroundTaskPhase
  endedAt: number | null
  exitCode: number | null
  killTimer: ReturnType<typeof setTimeout> | null
}

export interface BackgroundTaskRegistryOptions {
  readonly cwd: string
  /** 本宿主专属的登记文件路径；为 null 时不落盘（无法确定运行数据目录时）。 */
  readonly ledgerPath: string | null
  /** 阶段变化通知：只在启动、停止与退出时触发，不随输出行变化。 */
  readonly onChange: () => void
}

function truncateLines(lines: readonly string[]): string[] {
  let total = 0
  const kept: string[] = []
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i]
    if (line === undefined) continue
    total += line.length + 1
    if (kept.length > 0 && total > MAX_OUTPUT_CHARS) break
    kept.push(line)
  }
  kept.reverse()
  return kept
}

/** 按行数与字符数双重封顶，保留尾部：排错看的是最后几行，前面被截断不影响判断。 */
function appendLines(entry: { lines: string[] }, incoming: readonly string[]): void {
  entry.lines.push(...incoming)
  if (entry.lines.length > MAX_OUTPUT_LINES) {
    entry.lines.splice(0, entry.lines.length - MAX_OUTPUT_LINES)
  }
  const bounded = truncateLines(entry.lines)
  if (bounded.length !== entry.lines.length) {
    entry.lines.length = 0
    entry.lines.push(...bounded)
  }
}

/** 环境变量按当前进程继承；只额外保证输出不缓冲，进度条类程序也能及时落行。 */
function childEnvironment(): NodeJS.ProcessEnv {
  return { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' }
}

/**
 * Windows 用 cmd 行解析，其他平台沿用调用方 shell；与 Pi 的 bash 工具保持同类语义。
 *
 * detached 只在 POSIX 启用：那边靠独立进程组实现整组终止，且管道照常工作。
 * Windows 上 detached 会让子进程的 stdio 管道收不到任何输出（实测 `spawn(cmd, {shell, detached})`
 * 的 stdout/stderr 全空），后台命令就失去了「看输出确认端口与报错」这个核心用途；
 * 而 Windows 的进程树终止走 `taskkill /T`，不依赖进程组。
 */
function spawnCommand(command: string, cwd: string): ChildProcess {
  const shell = process.platform === 'win32' ? true : (process.env.SHELL ?? '/bin/sh')
  return spawn(command, {
    cwd,
    shell,
    env: childEnvironment(),
    detached: process.platform !== 'win32',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

/**
 * 先给信号，宽限期后再强杀整棵进程树。
 *
 * Windows 直接 `/F`：无窗口的控制台进程不响应不带 `/F` 的终止请求，实测会白等满 5 秒宽限
 * （taskkill 返回「只能强制终止」），保留优雅期只会拖延停止。POSIX 才有可用的 SIGTERM 通道。
 */
function terminate(child: ChildProcess): void {
  const pid = child.pid
  if (pid === undefined) return
  if (process.platform === 'win32') {
    execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, () => undefined)
    return
  }
  try { process.kill(-pid, 'SIGTERM') } catch { /* 进程组已消失：退出事件会收敛状态。 */ }
}

/** 宽限期内没有退出时的强杀：整棵进程树一起结束。 */
function forceKill(child: ChildProcess): void {
  const pid = child.pid
  if (pid === undefined) return
  if (process.platform === 'win32') {
    execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, () => undefined)
    return
  }
  try { process.kill(-pid, 'SIGKILL') } catch { /* 已退出。 */ }
}

/** 台账按宿主分文件；缺 owner 字段的旧格式直接判无效，由调用方删除而不是猜归属。 */
function readLedger(path: string): LedgerFile | null {
  try {
    const raw = JSON.parse(readFileSync(path, 'utf8')) as unknown
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
    const record = raw as Record<string, unknown>
    if (record.version !== LEDGER_VERSION || !Array.isArray(record.tasks)) return null
    if (typeof record.ownerPid !== 'number' || !Number.isSafeInteger(record.ownerPid) || record.ownerPid <= 0) return null
    if (typeof record.ownerStartedAt !== 'number' || !Number.isSafeInteger(record.ownerStartedAt)) return null
    const tasks: LedgerEntry[] = []
    for (const item of record.tasks.slice(0, MAX_TASKS)) {
      if (typeof item !== 'object' || item === null || Array.isArray(item)) continue
      const entry = item as Record<string, unknown>
      if (typeof entry.pid !== 'number' || !Number.isSafeInteger(entry.pid) || entry.pid <= 0) continue
      if (typeof entry.startedAt !== 'number' || !Number.isSafeInteger(entry.startedAt)) continue
      if (typeof entry.command !== 'string' || typeof entry.cwd !== 'string') continue
      tasks.push({ pid: entry.pid, startedAt: entry.startedAt, command: entry.command, cwd: entry.cwd })
    }
    return { version: LEDGER_VERSION, ownerPid: record.ownerPid, ownerStartedAt: record.ownerStartedAt, tasks }
  } catch {
    return null
  }
}

/** 读取进程创建时刻：取不到时返回 null，调用方据此放弃终止而不是猜一个 pid。 */
function readProcessStartTime(pid: number): Promise<number | null> {
  return new Promise(resolve => {
    const onResult = (error: Error | null, stdout: string): void => {
      if (error !== null) { resolve(null); return }
      const parsed = Date.parse(stdout.trim())
      resolve(Number.isFinite(parsed) ? parsed : null)
    }
    if (process.platform === 'win32') {
      execFile(`powershell.exe`, ['-NoProfile', '-NonInteractive', '-Command',
        `(Get-Process -Id ${pid}).StartTime.ToUniversalTime().ToString('o')`],
      { windowsHide: true, timeout: PROCESS_START_TIMEOUT_MS }, onResult)
      return
    }
    // 固定 C locale：其他语言的 lstart 输出无法被 Date.parse 解析，会让孤儿清理静默失效。
    execFile('ps', ['-o', 'lstart=', '-p', String(pid)],
      { timeout: PROCESS_START_TIMEOUT_MS, env: { ...process.env, LC_ALL: 'C', LC_TIME: 'C' } }, onResult)
  })
}

/** 进程创建时刻与登记值足够接近，才认为是同一个进程；pid 复用会造成明显偏差。 */
async function startedAtMatches(pid: number, startedAt: number): Promise<boolean> {
  if (!isAlive(pid)) return false
  const actual = await readProcessStartTime(pid)
  if (actual === null) return false
  return Math.abs(actual - startedAt) <= ORPHAN_START_TOLERANCE_MS
}

/**
 * 清理其他宿主留下的残留进程：只处理 owner 已不在的台账文件。
 *
 * 同一 agent 目录被多个会话宿主共用，若不分文件，打开第二个会话会把第一个会话的后台进程
 * 当成孤儿杀掉；因此每个宿主写自己的文件，清理时先确认 owner 是否仍是那个进程。
 * 单条无法确认时只删记录，宁可留下进程也不误杀别人的同号进程。
 */
export async function cleanupOrphanBackgroundTasks(directory: string, selfPath: string): Promise<void> {
  let names: readonly string[]
  try { names = readdirSync(directory) } catch { return }
  const deadline = Date.now() + ORPHAN_BUDGET_MS
  for (const name of names) {
    if (!name.endsWith('.json')) continue
    const path = join(directory, name)
    if (path === selfPath) continue
    if (Date.now() > deadline) return
    const ledger = readLedger(path)
    if (ledger === null) {
      try { rmSync(path, { force: true }) } catch { /* 只读文件：留着不影响本次启动。 */ }
      continue
    }
    // owner 仍是那个宿主进程：这份台账属于正在运行的另一个会话，不碰它的进程。
    if (await startedAtMatches(ledger.ownerPid, ledger.ownerStartedAt)) continue
    for (const entry of ledger.tasks) {
      if (Date.now() > deadline) return
      if (!(await startedAtMatches(entry.pid, entry.startedAt))) continue
      if (process.platform === 'win32') {
        await new Promise<void>(resolve => {
          execFile('taskkill', ['/PID', String(entry.pid), '/T', '/F'], { windowsHide: true }, () => resolve())
        })
        continue
      }
      try { process.kill(-entry.pid, 'SIGKILL') } catch {
        try { process.kill(entry.pid, 'SIGKILL') } catch { /* 已退出。 */ }
      }
    }
    try { rmSync(path, { force: true }) } catch { /* 同上。 */ }
  }
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

export class BackgroundTaskRegistry {
  private readonly tasks = new Map<string, TaskEntry>()
  private disposed = false
  /** 本宿主进程的创建时刻：写进台账，供其他宿主判断这份记录是否还归它管理。 */
  private readonly ownerStartedAt = Math.round(Date.now() - process.uptime() * 1_000)

  constructor(private readonly options: BackgroundTaskRegistryOptions) {}

  /** 快照按启动时刻排序；阶段与退出码原样给出，不把「已请求停止」当成已结束。 */
  snapshot(): readonly BackgroundTaskView[] {
    return [...this.tasks.values()]
      .sort((left, right) => left.startedAt - right.startedAt)
      .map(entry => this.toView(entry))
  }

  /** 单条快照：停止操作回传真实阶段，避免已退出的任务被当成刚终止的活进程。 */
  private toView(entry: TaskEntry): BackgroundTaskView {
    return {
      taskId: entry.taskId,
      label: entry.label,
      command: entry.command,
      pid: entry.child.pid ?? null,
      port: entry.port,
      startedAt: entry.startedAt,
      endedAt: entry.endedAt,
      phase: entry.phase,
      exitCode: entry.exitCode
    }
  }

  /** 启动一条常驻命令；同一命令仍在运行时拒绝重复启动，避免同一端口被起两遍。 */
  start(command: string, label: string | null, port: number | null): BackgroundTaskView {
    if (this.disposed) throw new Error('会话正在关闭，未启动后台命令')
    const trimmed = command.trim()
    if (trimmed === '') throw new Error('后台命令不能为空')
    const live = [...this.tasks.values()].find(entry => (
      entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping'
    ) && entry.command === trimmed)
    if (live !== undefined) throw new Error(`同一命令已在后台运行（${live.taskId}），先停止再启动`)
    const runningCount = [...this.tasks.values()].filter(entry => (
      entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping'
    )).length
    if (runningCount >= MAX_TASKS) throw new Error(`后台任务已达上限 ${MAX_TASKS} 个，先停止不用的进程`)

    const child = spawnCommand(trimmed, this.options.cwd)
    const taskId = `bg_${randomUUID().replace(/-/g, '').slice(0, 20)}`
    const entry: TaskEntry = {
      taskId,
      label: (label ?? trimmed.split(/\s+/)[0] ?? '后台命令').slice(0, 40),
      command: trimmed,
      port,
      startedAt: Date.now(),
      child,
      lines: [],
      partial: '',
      phase: 'starting',
      endedAt: null,
      exitCode: null,
      killTimer: null
    }
    this.tasks.set(taskId, entry)
    this.attach(entry)
    // 启动同步返回：模型据此拿到 taskId，随后用 read_background_output 判断是否真的起来了。
    entry.phase = 'running'
    this.persist()
    this.options.onChange()
    return this.snapshot().find(view => view.taskId === taskId)
      ?? { taskId, label: entry.label, command: trimmed, pid: child.pid ?? null, port,
        startedAt: entry.startedAt, endedAt: null, phase: 'running', exitCode: null }
  }

  /** 读取输出尾部；任务不存在时返回 null，由调用方给明确错误。 */
  tail(taskId: string, lines: number): { text: string; truncated: boolean } | null {
    const entry = this.tasks.get(taskId)
    if (entry === undefined) return null
    const all = entry.partial === '' ? entry.lines : [...entry.lines, entry.partial]
    const kept = all.slice(Math.max(0, all.length - lines))
    let text = kept.join('\n')
    let truncated = kept.length < all.length
    // 单行可能很长（压缩后的日志）：再按字符裁一次，保证跨进程帧不会因超长被判越界。
    if (text.length > MAX_OUTPUT_CHARS) {
      text = text.slice(text.length - MAX_OUTPUT_CHARS)
      truncated = true
    }
    return { text, truncated }
  }

  /** 终止一条任务；返回停止后的快照（已结束的任务原样返回），找不到时返回 null。 */
  async stop(taskId: string): Promise<BackgroundTaskView | null> {
    const entry = this.tasks.get(taskId)
    if (entry === undefined) return null
    if (entry.phase === 'exited' || entry.phase === 'failed' || entry.phase === 'killed') return this.toView(entry)
    if (entry.phase === 'stopping') return this.toView(entry)
    entry.phase = 'stopping'
    this.options.onChange()
    terminate(entry.child)
    entry.killTimer = setTimeout(() => { forceKill(entry.child) }, KILL_GRACE_MS)
    return this.toView(entry)
  }

  /** 会话结束或宿主关闭时终止全部任务，并等待退出事件收敛，最多等到宽限期结束。 */
  async stopAll(): Promise<void> {
    const live = [...this.tasks.values()].filter(entry => (
      entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping'
    ))
    if (live.length === 0) return
    for (const entry of live) void this.stop(entry.taskId)
    await new Promise<void>(resolve => {
      const deadline = Date.now() + KILL_GRACE_MS + 1_000
      const timer = setInterval(() => {
        const pending = live.some(entry => entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping')
        if (!pending || Date.now() > deadline) {
          clearInterval(timer)
          resolve()
        }
      }, 100)
    })
  }

  /**
   * 宿主退出前调用：停止接收新任务并终止全部进程。
   * 未收敛的条目留在内存与台账里，交给下次启动的孤儿清理；直接清空会让仍在占端口的进程失去唯一线索。
   */
  async dispose(): Promise<void> {
    if (this.disposed) return
    this.disposed = true
    await this.stopAll()
    for (const entry of this.tasks.values()) {
      if (entry.killTimer !== null) clearTimeout(entry.killTimer)
      entry.killTimer = null
    }
    const alive = [...this.tasks.values()].filter(entry => (
      entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping'
    ))
    this.tasks.clear()
    for (const entry of alive) this.tasks.set(entry.taskId, entry)
    this.persist()
  }

  private attach(entry: TaskEntry): void {
    const child = entry.child
    const collect = (chunk: Buffer): void => {
      const text = chunk.toString('utf8')
      // `\r` 也是行边界：只回车的进度条不会产生换行，按 `\r?\n` 切会让尾部无限增长。
      const parts = `${entry.partial}${text}`.split(/\r\n|\n|\r/)
      const rest = parts.pop() ?? ''
      entry.partial = rest.length > MAX_PARTIAL_CHARS ? rest.slice(-MAX_PARTIAL_CHARS) : rest
      appendLines(entry, parts)
    }
    child.stdout?.on('data', collect)
    child.stderr?.on('data', collect)
    child.on('error', error => {
      entry.phase = 'failed'
      entry.endedAt = Date.now()
      appendLines(entry, [`启动失败：${error.message}`])
      this.settle()
    })
    child.on('exit', (code, signal) => {
      if (entry.killTimer !== null) { clearTimeout(entry.killTimer); entry.killTimer = null }
      if (entry.partial !== '') { appendLines(entry, [entry.partial]); entry.partial = '' }
      entry.exitCode = code
      entry.endedAt = Date.now()
      // 已经判为启动失败时不再改写成「被终止」，否则真实的 spawn 错误会被信号结论盖掉。
      if (entry.phase !== 'failed') {
        entry.phase = entry.phase === 'stopping' || signal !== null ? 'killed' : code === 0 ? 'exited' : 'failed'
      }
      this.settle()
    })
    // 不阻塞宿主退出；终止与清理仍由 stop / stopAll / 台账负责。
    child.unref()
  }

  private settle(): void {
    this.persist()
    this.options.onChange()
    // 已结束的任务保留在快照里，让用户能看到退出码；超出上限时淘汰最旧的终态项。
    const finished = [...this.tasks.values()].filter(item => item.phase === 'exited'
      || item.phase === 'failed' || item.phase === 'killed')
    while (finished.length > MAX_TASKS) {
      const oldest = finished.shift()
      if (oldest !== undefined) this.tasks.delete(oldest.taskId)
    }
  }

  private persist(): void {
    const live = [...this.tasks.values()].filter(entry => (
      entry.phase === 'running' || entry.phase === 'starting' || entry.phase === 'stopping'
    )).map(entry => ({
      pid: entry.child.pid ?? 0,
      startedAt: entry.startedAt,
      command: entry.command,
      cwd: this.options.cwd
    })).filter(entry => entry.pid > 0)
    this.writeLedger(live)
  }

  private writeLedger(entries: readonly LedgerEntry[]): void {
    const path = this.options.ledgerPath
    if (path === null) return
    try {
      mkdirSync(dirname(path), { recursive: true })
      // 先写临时文件再改名：写到一半被杀不会留下半份 JSON 让下次零清理。
      const temporary = `${path}.${process.pid}.tmp`
      writeFileSync(temporary, JSON.stringify({
        version: LEDGER_VERSION, ownerPid: process.pid, ownerStartedAt: this.ownerStartedAt, tasks: entries
      }), 'utf8')
      renameSync(temporary, path)
    } catch { /* 运行数据目录不可写时只影响孤儿清理，不影响当前会话。 */ }
  }
}
