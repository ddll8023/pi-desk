/**
 * MCP 配置写入：新增与删除交给官方 `pi mcp add/remove`，只有 `enabled` 由这里直接改 mcp.json
 * （Pi 没有对应的启用/停用子命令，这是唯一由桌面写配置的字段）。
 *
 * 边界：
 * - 命令参数由本模块按请求拼出，页面只能给出受限字段；不把页面文本当命令行。
 * - 写 `enabled` 前取同一把文件锁，保留文件其它内容与原有缩进；不解析 `${VAR}`、不重算 Pi 的校验与合并。
 * - 启用（`enabled: true`）时删除该字段而不是写 `true`，与 Pi 的 `updateMcpServerConfig` 语义一致。
 * - 命令非零退出时如实回传 stderr 尾部，不猜测失败原因。
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { McpAddRequest, McpMutateResult } from '../../shared/runtime/resources'
import type { RuntimeErrorCode } from '../../shared/runtime/status'
import { getPiAgentDir } from '../shared/pi-paths'
import { withFileLock } from '../shared/file-lock'
import { spawnPiCli } from '../shared/pi-cli-process'

/** `pi mcp add` 可能触发 npx 拉包，等待预算明显长于本地命令。 */
const MCP_MUTATE_TIMEOUT_MS = 90_000
/** 失败时保留的 stderr 尾部字符数；只用于诊断。 */
const STDERR_TAIL_CHARS = 800
const CONFIG_FILE_NAME = 'mcp.json'
const SERVER_NAME = /^[A-Za-z0-9_-]+$/

class McpWriteFailure extends Error {
  readonly code: RuntimeErrorCode

  constructor(code: RuntimeErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

/** 把请求翻译成 `pi mcp add` 的固定参数序列；开关顺序固定，便于排查。 */
function buildAddArgs(request: McpAddRequest): string[] {
  const args = ['mcp', 'add', request.name]
  if (request.exposure !== null) args.push('--exposure', request.exposure)
  if (request.description !== null) args.push('--description', request.description)

  const transport = request.transport
  if (transport.kind === 'http') {
    args.push('--url', transport.url)
    for (const [key, value] of Object.entries(transport.headers)) args.push('--header', `${key}=${value}`)
    if (transport.bearerTokenEnvVar !== null) {
      args.push('--bearer-token-env-var', transport.bearerTokenEnvVar)
    }
    return args
  }

  if (transport.cwd !== null) args.push('--cwd', transport.cwd)
  for (const [key, value] of Object.entries(transport.env)) args.push('--env', `${key}=${value}`)
  // `--` 之后是启动命令本身，避免与 CLI 自身的开关混淆。
  args.push('--', transport.command, ...transport.args)
  return args
}

interface CommandOutcome {
  readonly exitCode: number
  readonly stdout: string
  readonly stderrTail: string
}

/** 执行一次固定的 mcp 子命令并等待退出；超时按失败处理并终止进程树。 */
function runMcpCommand(args: readonly string[], cwd: string): Promise<CommandOutcome> {
  return new Promise<CommandOutcome>((resolve, reject) => {
    let child: ReturnType<typeof spawnPiCli>
    try {
      child = spawnPiCli(args, { cwd, stdin: false })
    } catch (error) {
      reject(new McpWriteFailure(
        'RUNTIME_SPAWN_FAILED',
        `无法启动 Pi 的 MCP 命令：${error instanceof Error ? error.message : String(error)}`
      ))
      return
    }

    let stdout = ''
    let stderr = ''
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      child.kill()
      reject(new McpWriteFailure('RUNTIME_TIMEOUT', 'Pi 的 MCP 命令超时，配置可能未写入。'))
    }, MCP_MUTATE_TIMEOUT_MS)

    child.stdout?.setEncoding('utf8')
    child.stderr?.setEncoding('utf8')
    child.stdout?.on('data', (chunk: string) => { stdout += chunk })
    child.stderr?.on('data', (chunk: string) => {
      stderr = (stderr + chunk).slice(-STDERR_TAIL_CHARS)
    })
    child.once('error', (error: Error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(new McpWriteFailure('RUNTIME_SPAWN_FAILED', `Pi 的 MCP 命令未能启动：${error.message}`))
    })
    child.once('close', (code: number | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ exitCode: code ?? -1, stdout: stdout.trim(), stderrTail: stderr.trim() })
    })
  })
}

/** 读全局 mcp.json 里的服务器名单；文件缺失或不可解析时按「没有」处理，由 CLI 自行报错。 */
async function readGlobalServerNames(): Promise<Set<string>> {
  try {
    const text = await readFile(join(getPiAgentDir(), CONFIG_FILE_NAME), 'utf8')
    const parsed: unknown = JSON.parse(text)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return new Set()
    const servers = (parsed as { mcpServers?: unknown }).mcpServers
    if (typeof servers !== 'object' || servers === null || Array.isArray(servers)) return new Set()
    return new Set(Object.keys(servers))
  } catch {
    return new Set()
  }
}

function fail(error: unknown): McpMutateResult {
  if (error instanceof McpWriteFailure) {
    return { ok: false, error: { code: error.code, message: error.message } }
  }
  return {
    ok: false,
    error: { code: 'INTERNAL_ERROR', message: `MCP 配置写入失败：${error instanceof Error ? error.message : String(error)}` }
  }
}

/**
 * 新增或替换一条服务器。`cwd` 只用于命令的工作目录，与写入位置无关（v1 固定写全局配置）。
 * `replaced` 由写入前的名单判断，不依赖 CLI 的输出措辞。
 */
export async function addMcpServer(request: McpAddRequest, cwd: string): Promise<McpMutateResult> {
  if (!SERVER_NAME.test(request.name)) {
    return { ok: false, error: { code: 'INVALID_REQUEST', message: '服务器名只能包含字母、数字、下划线与连字符。' } }
  }
  try {
    const existed = (await readGlobalServerNames()).has(request.name)
    const outcome = await runMcpCommand(buildAddArgs(request), cwd)
    if (outcome.exitCode !== 0) {
      const detail = outcome.stderrTail || outcome.stdout || `退出码 ${outcome.exitCode}`
      return { ok: false, error: { code: 'RUNTIME_COMMAND_REJECTED', message: `Pi 拒绝了这次写入：${detail}` } }
    }
    return { ok: true, data: { name: request.name, replaced: existed } }
  } catch (error) {
    return fail(error)
  }
}

/** 删除一条服务器；只出现在项目级配置里的条目不在 v1 处理范围，由 CLI 如实报错。 */
export async function removeMcpServer(name: string, cwd: string): Promise<McpMutateResult> {
  if (!SERVER_NAME.test(name)) {
    return { ok: false, error: { code: 'INVALID_REQUEST', message: '服务器名只能包含字母、数字、下划线与连字符。' } }
  }
  try {
    const outcome = await runMcpCommand(['mcp', 'remove', name], cwd)
    if (outcome.exitCode !== 0) {
      const detail = outcome.stderrTail || outcome.stdout || `退出码 ${outcome.exitCode}`
      return { ok: false, error: { code: 'RUNTIME_COMMAND_REJECTED', message: `Pi 拒绝了这次删除：${detail}` } }
    }
    return { ok: true, data: { name, replaced: false } }
  } catch (error) {
    return fail(error)
  }
}

/** 检测文件首个缩进，重写时沿用；检测不到按两个空格。 */
function detectIndent(text: string): string {
  const match = /^([ \t]+)\S/m.exec(text)
  return match?.[1] ?? '  '
}

/**
 * 启用或停用一条服务器：只改 mcp.json 里该条目的 `enabled`。
 * `true` 时删除字段（Pi 的默认即启用），`false` 时写 `false`；其它内容与缩进保持原样。
 */
export async function setMcpServerEnabled(name: string, enabled: boolean): Promise<McpMutateResult> {
  if (!SERVER_NAME.test(name)) {
    return { ok: false, error: { code: 'INVALID_REQUEST', message: '服务器名只能包含字母、数字、下划线与连字符。' } }
  }
  const file = join(getPiAgentDir(), CONFIG_FILE_NAME)
  try {
    await withFileLock(file, async () => {
      let text = ''
      try {
        text = await readFile(file, 'utf8')
      } catch {
        throw new McpWriteFailure('INVALID_REQUEST', `全局 mcp.json 不存在，无法切换 ${name} 的启用状态。`)
      }
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        throw new McpWriteFailure('INTERNAL_ERROR', '全局 mcp.json 无法解析，未改动任何内容。')
      }
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new McpWriteFailure('INTERNAL_ERROR', '全局 mcp.json 顶层不是对象，未改动任何内容。')
      }
      const servers = (parsed as { mcpServers?: unknown }).mcpServers
      if (typeof servers !== 'object' || servers === null || Array.isArray(servers)) {
        throw new McpWriteFailure('INVALID_REQUEST', '全局 mcp.json 没有 mcpServers 对象。')
      }
      const entry = (servers as Record<string, unknown>)[name]
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        throw new McpWriteFailure('INVALID_REQUEST', `全局 mcp.json 里没有服务器 ${name}。`)
      }
      const target = entry as Record<string, unknown>
      if (enabled) delete target.enabled
      else target.enabled = false
      await writeFile(file, `${JSON.stringify(parsed, null, detectIndent(text))}\n`, 'utf8')
    })
    return { ok: true, data: { name, replaced: false } }
  } catch (error) {
    return fail(error)
  }
}
