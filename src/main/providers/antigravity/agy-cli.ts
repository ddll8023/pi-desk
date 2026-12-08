/**
 * 本机官方 `agy` CLI 定位、版本检查与受控子进程执行器。
 *
 * 定位顺序为 `PI_AGY_COMMAND` → `PATH` → 常见平台安装路径（Windows 含 `%LOCALAPPDATA%\agy\bin\agy.exe`）。
 * `activeChildren` 只登记 `--version` 等本地只读探测进程；`/usage` 与登录统一经联网隔离启动器交接并由各自生命周期回收。
 */
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { accessSync, constants, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, extname, join } from 'node:path'
import { StringDecoder } from 'node:string_decoder'
import { terminateProcessTree } from '../../../shared-process/process-tree-termination'

export const MIN_AGY_VERSION = '1.5.18'
const VERSION_TIMEOUT_MS = 10_000
const USAGE_TIMEOUT_MS = 25_000
const KILL_GRACE_MS = 3_000
const MAX_OUTPUT_BYTES = 512 * 1024

export interface AgyCliProbe {
  readonly state: 'ready' | 'missing' | 'outdated'
  readonly version: string | null
  readonly command: string | null
}

export interface AgyCommandRunResult {
  readonly exitCode: number | null
  readonly stdout: string
  readonly stderr: string
  readonly timedOut: boolean
  readonly aborted: boolean
  readonly sandboxUnavailable?: boolean
}

const activeChildren = new Set<ChildProcess>()

function isExecutableFile(filePath: string): boolean {
  if (!existsSync(filePath)) return false
  if (process.platform === 'win32') return true
  try {
    accessSync(filePath, constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** 仅用于查找标准命令文件；Windows 优先 `.exe` 再回退脚本包装器。 */
function candidateNames(): readonly string[] {
  return process.platform === 'win32'
    ? ['agy.exe', 'agy.cmd', 'agy.bat', 'agy']
    : ['agy']
}

function commonInstallPaths(): readonly string[] {
  const home = homedir()
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA?.trim() || join(home, 'AppData', 'Local')
    const appData = process.env.APPDATA?.trim() || join(home, 'AppData', 'Roaming')
    return [
      join(localAppData, 'agy', 'bin', 'agy.exe'),
      join(appData, 'npm', 'agy.cmd'),
      join(home, '.local', 'bin', 'agy.exe')
    ]
  }
  return [
    join(home, '.local', 'bin', 'agy'),
    '/opt/homebrew/bin/agy',
    '/usr/local/bin/agy'
  ]
}

/** 按环境覆盖、当前 `PATH` 与平台默认安装位置依次定位 `agy`。 */
export function resolveAgyCommand(): string | null {
  const override = process.env.PI_AGY_COMMAND?.trim()
  if (override) {
    if (override.includes('/') || override.includes('\\')) {
      return isExecutableFile(override) ? override : null
    }
    return override
  }

  const names = candidateNames()
  const pathEntries = (process.env.PATH ?? '').split(delimiter).map(entry => entry.trim()).filter(Boolean)
  for (const dir of pathEntries) {
    for (const name of names) {
      const candidate = join(dir, name)
      if (isExecutableFile(candidate)) return candidate
    }
  }

  for (const candidate of commonInstallPaths()) {
    if (isExecutableFile(candidate)) return candidate
  }
  return null
}

/** Windows 的 `.cmd`/`.bat` 包装器不能直接由 `CreateProcess` 启动，需要通过 shell 执行。 */
function needsShellWrapper(command: string): boolean {
  if (process.platform !== 'win32') return false
  const ext = extname(command).toLowerCase()
  return ext === '.cmd' || ext === '.bat'
}

/** 比较 `x.y.z` 三段版本号；解析失败返回 null。 */
export function compareSemver(left: string, right: string): number | null {
  const parse = (raw: string): readonly [number, number, number] | null => {
    const match = /(\d+)\.(\d+)\.(\d+)/.exec(raw.trim())
    if (match === null) return null
    return [Number(match[1]), Number(match[2]), Number(match[3])]
  }
  const a = parse(left)
  const b = parse(right)
  if (a === null || b === null) return null
  const diff = (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2])
  return diff === 0 ? 0 : diff > 0 ? 1 : -1
}

/** 两级收敛子进程树：`SIGTERM` 之后留宽限期，仍未退出则 `SIGKILL`。 */
export function stopAgyProcessTree(child: ChildProcess): ReturnType<typeof setTimeout> | null {
  if (child.exitCode !== null || child.signalCode !== null) return null
  terminateProcessTree(child, 'SIGTERM')
  const timer = setTimeout(() => {
    if (child.exitCode === null && child.signalCode === null) {
      terminateProcessTree(child, 'SIGKILL')
    }
  }, KILL_GRACE_MS)
  timer.unref()
  return timer
}

/** 执行一次性 `agy` 只读命令并收集有限输出。 */
export function runAgyCommand(
  command: string,
  args: readonly string[],
  timeoutMs: number,
  signal?: AbortSignal
): Promise<AgyCommandRunResult> {
  return new Promise((resolvePromise, rejectPromise) => {
    let child: ChildProcess
    try {
      child = spawn(command, [...args], {
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: process.platform !== 'win32',
        windowsHide: true,
        shell: needsShellWrapper(command)
      })
    } catch (error) {
      rejectPromise(error)
      return
    }

    activeChildren.add(child)
    const stdoutDecoder = new StringDecoder('utf8')
    const stderrDecoder = new StringDecoder('utf8')
    let stdout = ''
    let stderr = ''
    let outputBytes = 0
    let timedOut = false
    let aborted = false
    let settled = false
    let killTimer: ReturnType<typeof setTimeout> | null = null

    const finish = (exitCode: number | null): void => {
      if (settled) return
      settled = true
      activeChildren.delete(child)
      clearTimeout(timer)
      if (killTimer !== null) clearTimeout(killTimer)
      signal?.removeEventListener('abort', onAbort)
      stdout += stdoutDecoder.end()
      stderr += stderrDecoder.end()
      resolvePromise({ exitCode, stdout, stderr, timedOut, aborted })
    }

    const terminate = (): void => {
      if (killTimer === null) killTimer = stopAgyProcessTree(child)
    }

    const onAbort = (): void => {
      aborted = true
      terminate()
    }

    const timer = setTimeout(() => {
      timedOut = true
      terminate()
    }, timeoutMs)
    signal?.addEventListener('abort', onAbort, { once: true })

    child.stdout?.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length
      if (outputBytes > MAX_OUTPUT_BYTES) {
        terminate()
        return
      }
      stdout += stdoutDecoder.write(chunk)
    })
    child.stderr?.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length
      if (outputBytes > MAX_OUTPUT_BYTES) {
        terminate()
        return
      }
      stderr += stderrDecoder.write(chunk)
    })
    child.once('error', (error) => {
      if (settled) return
      settled = true
      activeChildren.delete(child)
      clearTimeout(timer)
      if (killTimer !== null) clearTimeout(killTimer)
      signal?.removeEventListener('abort', onAbort)
      rejectPromise(error)
    })
    child.once('close', (code) => finish(code))
  })
}

/** 探测本机 `agy` 可执行性与版本是否达到最低要求。 */
export async function probeAgyCli(): Promise<AgyCliProbe> {
  const command = resolveAgyCommand()
  if (command === null) return { state: 'missing', version: null, command: null }
  try {
    const result = await runAgyCommand(command, ['--version'], VERSION_TIMEOUT_MS)
    if (result.timedOut || result.exitCode !== 0) {
      return { state: 'missing', version: null, command: null }
    }
    const versionMatch = /(\d+\.\d+\.\d+)/.exec(`${result.stdout}\n${result.stderr}`)
    const version = versionMatch?.[1] ?? null
    if (version === null) {
      return { state: 'outdated', version: null, command }
    }
    const compared = compareSemver(version, MIN_AGY_VERSION)
    if (compared === null || compared < 0) {
      return { state: 'outdated', version, command }
    }
    return { state: 'ready', version, command }
  } catch {
    return { state: 'missing', version: null, command: null }
  }
}

/** 执行隔离内只读额度查询：`agy -p /usage --output-format json`。 */
export async function runAgyUsage(command: string, signal?: AbortSignal): Promise<AgyCommandRunResult> {
  if (signal?.aborted) {
    return { exitCode: null, stdout: '', stderr: '', timedOut: false, aborted: true }
  }
  const { launchIsolatedAgy } = await import('./acp-client')
  const launched = await launchIsolatedAgy(command, 'usage', { stdin: 'ignore', signal })
  if (!launched.ok) {
    if (signal?.aborted) {
      return { exitCode: null, stdout: '', stderr: '', timedOut: false, aborted: true }
    }
    return {
      exitCode: null,
      stdout: '',
      stderr: launched.reason === 'sandbox-unavailable' ? '隔离启动器不可用，无法执行 Antigravity 额度查询。' : '',
      timedOut: false,
      aborted: false,
      sandboxUnavailable: launched.reason === 'sandbox-unavailable'
    }
  }

  const { child, stop } = launched
  return new Promise((resolvePromise) => {
    const stdoutDecoder = new StringDecoder('utf8')
    const stderrDecoder = new StringDecoder('utf8')
    let stdout = ''
    let stderr = ''
    let outputBytes = 0
    let timedOut = false
    let aborted = false
    let settled = false

    const finish = (exitCode: number | null): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      stdout += stdoutDecoder.end()
      stderr += stderrDecoder.end()
      resolvePromise({ exitCode, stdout, stderr, timedOut, aborted })
    }

    const onAbort = (): void => {
      aborted = true
      stop()
    }

    const timer = setTimeout(() => {
      timedOut = true
      stop()
    }, USAGE_TIMEOUT_MS)
    signal?.addEventListener('abort', onAbort, { once: true })

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length
      if (outputBytes > MAX_OUTPUT_BYTES) {
        stop()
        return
      }
      stdout += stdoutDecoder.write(chunk)
    })
    child.stderr.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length
      if (outputBytes > MAX_OUTPUT_BYTES) {
        stop()
        return
      }
      stderr += stderrDecoder.write(chunk)
    })
    child.once('error', () => finish(null))
    child.once('close', code => finish(code))
    child.stdout.resume()
  })
}

/** 应用退出时回收所有在途一次性 `agy` 子进程树。 */
export function terminateActiveAgyCommands(): void {
  for (const child of activeChildren) {
    stopAgyProcessTree(child)
  }
}
