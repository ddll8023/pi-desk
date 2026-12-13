/**
 * MCP 服务器探测与取消：另起一次性官方 CLI 进程（`pi mcp list --json`）连接并报告服务器状态。
 *
 * 这不是运行中会话的查询：探测进程会自行连接每个已启用服务器（stdio 服务器会被再启动一次，
 * 并在该次连接关闭时随之结束），因此结果只反映探测那一刻。全量探测沿用正式目录；
 * 单条检查只向独立临时目录写入草稿，不继承正式目录的项目信任与凭据。
 *
 * 同一时刻只允许一次探测：并发调用按参数拒绝，不排队也不合并；探测句柄经 `activeProbe` 暴露给
 * `abort()`，使超时与用户取消共用同一条终止链，且不依赖任何会话后端状态。
 */
import type { ChildProcess } from 'node:child_process'
import type {
  McpDraftRequest,
  McpDraftResult,
  McpInspection,
  McpInspectionResult,
  McpInspectAbortResult,
  McpServerReport,
  RuntimeErrorCode
} from '../../shared/runtime-api'
import { readMcpConfigListing } from './mcp-config-reader'
import { classifyMcpError, mcpSensitivity } from './mcp-sensitive'
import { inspectDraft } from './mcp-draft-inspection'
import { spawnMcpDraftCli, spawnPiCli } from '../shared/pi-cli-process'
import { terminateProcessTree } from '../../shared-process/process-tree-termination'

/**
 * CLI 进程的等待上限。全量检查并发连接已启用服务器，单条检查只加载临时配置。
 * 取消与超时共用终止链，发送强制终止信号后仍等进程关闭。
 */
const MCP_INSPECT_TIMEOUT_MS = 120_000

/** 探测进程被要求终止后，等待其自行退出的期限。 */
const MCP_INSPECT_KILL_GRACE_MS = 3_000

/** 探测输出的字符数上限；超限按协议错误处理，不无界缓存。 */
const MCP_INSPECT_MAX_OUTPUT_CHARS = 2_097_152


/** 可分类的探测失败，由 `inspect` 统一转换为结果对象。 */
class McpInspectionFailure extends Error {
  readonly code: RuntimeErrorCode

  constructor(code: RuntimeErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

/** 仅在主进程内归一化 CLI 错误条目；全量报告按条目数返回固定提示，不透传原文。 */
function toTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => (typeof item === 'string' ? item : String(item)))
}

function toToolExposure(value: unknown): Record<string, string> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const entries = Object.entries(value as Record<string, unknown>)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  return entries.length > 0 ? Object.fromEntries(entries) : null
}

/** 把官方 CLI 的一个服务器报告归一化成展示形状；缺失字段按 null 或默认值补齐，不猜测缺失值。 */
function toMcpServerReport(value: Record<string, unknown>): McpServerReport | null {
  if (typeof value.name !== 'string' || value.name === '') return null
  if (typeof value.state !== 'string' || value.state === '') return null
  return {
    name: value.name,
    scope: typeof value.scope === 'string' ? value.scope : 'global',
    source: typeof value.source === 'string' ? value.source : '',
    override: typeof value.override === 'string' ? value.override : null,
    // `enabled` 缺失时官方默认视为已启用。
    enabled: value.enabled !== false,
    exposure: typeof value.exposure === 'string' ? value.exposure : '',
    transport: typeof value.transport === 'string' ? value.transport : '',
    state: value.state,
    tools: Array.isArray(value.tools) ? value.tools.filter((tool): tool is string => typeof tool === 'string') : [],
    toolExposure: toToolExposure(value.toolExposure),
    // 官方只报告该服务器是否提供资源（`resources: true`），不报告资源与模板数量。
    hasResources: value.resources === true,
    error: typeof value.error === 'string' ? value.error : null
  }
}

/**
 * 解析官方 CLI 的 `--json` 输出；形状不符时返回 null，由调用方按协议错误处理。
 * 返回的字段不含 `inspectedAt`：那一个时刻由调用方在探测结束时落定，不由 Pi 输出提供。
 */
function parseMcpInspection(stdout: string): Omit<McpInspection, 'inspectedAt'> | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(stdout)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null
  const payload = parsed as Record<string, unknown>
  if (!Array.isArray(payload.servers)) return null
  const servers: McpServerReport[] = []
  for (const entry of payload.servers) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue
    const report = toMcpServerReport(entry as Record<string, unknown>)
    if (report !== null) servers.push(report)
  }
  return {
    servers,
    configErrors: toTextList(payload.errors),
    note: typeof payload.note === 'string' && payload.note !== '' ? payload.note : null
  }
}

interface McpListProbeResult {
  readonly exitCode: number
  readonly stdout: string
}

/**
 * 执行固定的 `pi mcp list --json` 并收集输出。
 *
 * 页面不能指定 CLI 命令。全量检查使用正式 agent 目录，Pi 按该目录中的信任记录决定是否加载项目配置。
 * 单条检查由桌面核对项目信任后使用独立目录，不继承正式目录的配置、信任记录和 OAuth 凭据。
 * 退出码只如实回传，不在此判定成败。
 * `onStart` 在进程启动后同步给出中止入口，供调用方在超时、用户取消时终止进程树。
 */
function runMcpListProbe(
  projectPath: string,
  onStart: (abort: (message: string) => void) => void,
  agentDir?: string
): Promise<McpListProbeResult> {
  const args = ['mcp', 'list', '--json']

  return new Promise((resolve, reject) => {
    let child: ChildProcess
    try {
      child = agentDir ? spawnMcpDraftCli(projectPath, agentDir) : spawnPiCli(args, { cwd: projectPath, stdin: false })
    } catch {
      reject(new McpInspectionFailure('RUNTIME_SPAWN_FAILED', '无法启动 MCP 探测进程。'))
      return
    }

    let stdout = ''
    let pendingFailure: McpInspectionFailure | null = null
    let settled = false
    let forceTimer: NodeJS.Timeout | null = null

    child.stdout?.setEncoding('utf8')
    child.stderr?.setEncoding('utf8')

    function cleanup(): void {
      clearTimeout(timer)
      if (forceTimer !== null) clearTimeout(forceTimer)
    }

    function fail(failure: McpInspectionFailure): void {
      if (settled) return
      settled = true
      cleanup()
      reject(failure)
    }

    /**
     * 结束本次探测并终止进程树：先给 SIGTERM，宽限期后补 SIGKILL。
     * 退出码与中止原因由调用方决定，因为超时与用户取消共用同一条终止链。
     */
    function abortProbe(code: RuntimeErrorCode, message: string): void {
      if (settled || pendingFailure) return
      pendingFailure = new McpInspectionFailure(code, message)
      clearTimeout(timer)
      terminateProcessTree(child, 'SIGTERM')
      // 发出强制信号不代表进程退出；只由 close 释放探测槽及临时目录。
      forceTimer = setTimeout(() => {
        if (!settled) terminateProcessTree(child, 'SIGKILL')
      }, MCP_INSPECT_KILL_GRACE_MS)
    }

    child.stdout?.on('data', (chunk: string) => {
      if (settled || pendingFailure) return
      stdout += chunk
      if (stdout.length > MCP_INSPECT_MAX_OUTPUT_CHARS) {
        stdout = ''
        abortProbe('RUNTIME_PROTOCOL_ERROR', 'MCP 探测输出超出长度上限。')
      }
    })
    // 消费管道但不保留可能包含凭据的 stderr。
    child.stderr?.resume()

    const timer = setTimeout(() => {
      abortProbe('RUNTIME_TIMEOUT', 'MCP 探测超时，结果未知。')
    }, MCP_INSPECT_TIMEOUT_MS)

    child.once('error', () => {
      if (child.pid === undefined) fail(new McpInspectionFailure('RUNTIME_SPAWN_FAILED', '无法启动 MCP 探测进程。'))
      else abortProbe('RUNTIME_EXITED', 'MCP 探测进程异常。')
    })

    child.once('close', (code, signal) => {
      if (settled) return
      if (pendingFailure) {
        fail(pendingFailure)
        return
      }
      settled = true
      cleanup()
      if (code === null) {
        reject(new McpInspectionFailure(
          'RUNTIME_EXITED',
          `MCP 探测进程被信号 ${signal ?? '未知'} 结束，未取得结果。`
        ))
        return
      }
      resolve({ exitCode: code, stdout })
    })

    // 在所有回调就位后再交出中止入口：调用方只会在稍后使用它，此时定时器与状态都已初始化。
    onStart((message) => abortProbe('RUNTIME_EXITED', message))
  })
}

export class McpInspectionManager {
  private activeProbe: { readonly draftId?: string; readonly projectPath: string; readonly abort: (message: string) => void } | null = null

  /**
   * 以当前项目为工作目录执行全量检查，与草稿检查互斥。正常退出或 CLI 报告部分失败时解析结果；
   * 按名称和来源匹配配置以过滤工具名，返回分类错误，不传递原始命令、地址和诊断文本。
   */
  async inspect(projectPath: string): Promise<McpInspectionResult> {
    if (this.activeProbe !== null) {
      return {
        ok: false,
        error: {
          code: 'INVALID_REQUEST',
          message: '已有一个 MCP 探测在进行中；等它结束，或先取消它。'
        }
      }
    }

    try {
      const probe = await runMcpListProbe(projectPath, (abort) => {
        this.activeProbe = { projectPath, abort }
      })
      if (probe.exitCode !== 0 && probe.exitCode !== 1) {
        throw new McpInspectionFailure('RUNTIME_COMMAND_REJECTED', 'MCP 探测进程异常退出，未取得报告。')
      }
      const inspection = parseMcpInspection(probe.stdout)
      if (inspection === null) {
        throw new McpInspectionFailure('RUNTIME_PROTOCOL_ERROR', 'MCP 探测输出不是约定的 JSON 结构。')
      }
      // CLI 输出中的 transport、错误和工具覆盖表都可能携带凭据。按来源匹配后再投影。
      const listing = await readMcpConfigListing(projectPath, false)
      const configs = new Map(listing.servers.map(item => [item.name, item]))
      const servers = inspection.servers.map(row => {
        const config = configs.get(row.name)
        const tools = config && config.source === row.source && !config.authReadOnly
          ? mcpSensitivity(config).safeTools(row.tools) : []
        const visible = new Set(tools)
        const toolExposure = row.toolExposure
          ? Object.fromEntries(Object.entries(row.toolExposure).filter(([key]) => visible.has(key))) : null
        return { ...row, transport: '', tools, toolExposure, error: row.error ? classifyMcpError(row.error)[1] : null }
      })
      return { ok: true, data: {
        servers, inspectedAt: Date.now(),
        configErrors: inspection.configErrors.map(() => 'MCP 配置无效。'),
        note: inspection.note ? '独立检查与当前会话的配置范围可能不同。' : null
      } }
    } catch (error) {
      const failure = error instanceof McpInspectionFailure
        ? error
        : new McpInspectionFailure('INTERNAL_ERROR', 'MCP 探测时发生未预期的内部错误。')
      return { ok: false, error: { code: failure.code, message: failure.message } }
    } finally {
      this.activeProbe = null
    }
  }

  /** 从信任检查起占用同一探测槽，准备期间取消也不得再启动 CLI。 */
  async checkDraft(projectPath: string, request: McpDraftRequest, trusted: () => Promise<boolean>): Promise<McpDraftResult> {
    if (this.activeProbe) return { ok: false, error: { code: 'INVALID_REQUEST', message: '已有连接检查正在进行。' } }
    let cancelled = false
    let stop: ((message: string) => void) | undefined
    this.activeProbe = {
      projectPath, draftId: request.id,
      abort: message => { cancelled = true; stop?.(message) }
    }
    try {
      if (!await trusted()) return { ok: false, error: { code: 'FORBIDDEN', message: '请在受信任的当前项目中检查连接。' } }
      const data = await inspectDraft(request.server, projectPath, async directory => {
        if (cancelled || !await trusted() || cancelled) return null
        const probe = await runMcpListProbe(projectPath, abort => { stop = abort }, directory)
        if (probe.exitCode !== 0 && probe.exitCode !== 1) return null
        return parseMcpInspection(probe.stdout)
      })
      if (cancelled) return { ok: false, error: { code: 'RUNTIME_EXITED', message: '已取消检查。' } }
      return { ok: true, data }
    } catch (error) {
      const code = error instanceof McpInspectionFailure ? error.code : 'INTERNAL_ERROR'
      const message = cancelled ? '已取消检查。' : code === 'RUNTIME_TIMEOUT' ? '连接检查超时。'
        : code === 'RUNTIME_SPAWN_FAILED' ? '无法启动 Pi 检查进程。' : '连接检查或临时目录清理失败。'
      return { ok: false, error: { code, message } }
    } finally {
      this.activeProbe = null
    }
  }

  /** 不让过期的取消请求干扰全量探测或另一份草稿。 */
  abort(draftId?: string): McpInspectAbortResult {
    const probe = this.activeProbe
    if (probe === null || probe.draftId !== draftId) return { ok: true, data: { aborted: false } }
    probe.abort('MCP 探测已被取消。')
    return { ok: true, data: { aborted: true } }
  }
}
