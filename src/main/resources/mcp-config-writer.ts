/**
 * MCP 新增和删除交给官方 CLI；编辑先让 CLI 在隔离目录生成配置，再持锁合并。
 * 只替换表单负责的字段，保留启停、工具策略和其它配置；不展开凭据引用。
 * 新增传入合法 `timeout` 时会在 CLI 写回后持锁补写该字段；编辑时保留既有合法 `timeout`、
 * 清理无效旧值，并按请求中的 `timeout` 显式覆盖或清除。
 */
import { randomUUID } from 'node:crypto'
import { lstat, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { McpAddRequest, McpMutateResult } from '../../shared/runtime/resources'
import type { RuntimeErrorCode } from '../../shared/runtime/status'
import { getPiAgentDir } from '../shared/pi-paths'
import { withFileLock } from '../shared/file-lock'
import { readMcpAuth } from './mcp-config-reader'
import { spawnMcpEditCli, spawnPiCli } from '../shared/pi-cli-process'

/** 配置写入子命令的等待上限；添加配置不等于启动对应服务器。 */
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
    const oauth = transport.oauth
    if (oauth?.clientId) args.push('--oauth-client-id', oauth.clientId)
    if (oauth?.clientSecret) args.push('--oauth-client-secret', oauth.clientSecret)
    if (oauth?.callbackPort) args.push('--oauth-callback-port', String(oauth.callbackPort))
    if (oauth?.clientRegistration) args.push('--oauth-client-registration', oauth.clientRegistration)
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

/** 执行固定的 MCP 子命令。超时向 CLI 子进程请求终止并返回失败，不据此断言写入结果。 */
function runMcpCommand(args: readonly string[], cwd: string, agentDir?: string): Promise<CommandOutcome> {
  return new Promise<CommandOutcome>((resolve, reject) => {
    let child: ReturnType<typeof spawnPiCli>
    try {
      child = agentDir ? spawnMcpEditCli(args, cwd, agentDir) : spawnPiCli(args, { cwd, stdin: false })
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

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readDocument(text: string): Record<string, unknown> {
  try {
    const doc: unknown = JSON.parse(text)
    if (isObject(doc) && (doc.mcpServers === undefined || isObject(doc.mcpServers))) return doc
  } catch {
    // JSON 解析错误可回显密钥附近的原文，只返回固定提示。
  }
  throw new McpWriteFailure('INVALID_REQUEST', '配置文件格式无效，未修改 mcp.json。')
}

const editableFields = ['command', 'args', 'env', 'cwd', 'url', 'headers', 'bearerTokenEnvVar', 'oauth', 'description', 'exposure']

function isValidTimeoutSeconds(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 3600
}

/** 原始配置未交给 CLI 覆盖；临时输出必须对应同一服务器，且不能把无法表达的认证降级。 */
async function generateEntry(request: McpAddRequest, cwd: string): Promise<Record<string, unknown>> {
  const dir = await mkdtemp(join(tmpdir(), 'pi-desk-mcp-edit-'))
  try {
    const result = await runMcpCommand(buildAddArgs(request), cwd, dir)
    if (result.exitCode !== 0) throw new McpWriteFailure('RUNTIME_COMMAND_REJECTED', 'Pi 拒绝了编辑后的配置，原配置未修改。')
    const doc = readDocument(await readFile(join(dir, CONFIG_FILE_NAME), 'utf8'))
    const servers = doc.mcpServers
    const entry = isObject(servers) && Object.hasOwn(servers, request.name) ? servers[request.name] : null
    if (!isObject(entry) || readMcpAuth(entry).authReadOnly
      || (request.transport.kind === 'stdio' ? entry.command !== request.transport.command : entry.url !== request.transport.url)) {
      throw new McpWriteFailure('INVALID_REQUEST', '无法确认 Pi 生成的连接配置，原配置未修改。')
    }
    return entry
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 3 })
  }
}

/** 先在同一目录准备完整内容，锁内复核原文，失败时不截断用户配置。 */
async function mergeEntry(file: string, before: string, request: McpAddRequest, cwd: string): Promise<void> {
  const doc = readDocument(before)
  const servers = doc.mcpServers
  if (!isObject(servers) || !Object.hasOwn(servers, request.name)) {
    throw new McpWriteFailure('INVALID_REQUEST', '原服务器已不存在，请刷新列表。')
  }
  const original = servers[request.name]
  if (!isObject(original) || readMcpAuth(original).authReadOnly
    || (typeof original.url === 'string') === (typeof original.command === 'string')
    || (original.args !== undefined && (!Array.isArray(original.args) || !original.args.every(v => typeof v === 'string')))
    || (original.env !== undefined && (!isObject(original.env) || !Object.values(original.env).every(v => typeof v === 'string')))
    || (original.cwd !== undefined && typeof original.cwd !== 'string')) {
    throw new McpWriteFailure('INVALID_REQUEST', '原连接字段无法无损回填，请直接编辑全局 mcp.json。')
  }
  const generated = await generateEntry(request, cwd)
  const next = { ...original }
  for (const field of editableFields) delete next[field]
  if (original.type !== undefined) {
    const types = typeof original.url === 'string' ? ['http', 'streamable-http'] : ['stdio']
    if (!types.includes(String(original.type))) throw new McpWriteFailure('INVALID_REQUEST', '原传输类型无法安全合并。')
    if ((typeof original.url === 'string') !== (request.transport.kind === 'http')) delete next.type
  }
  if (original.exposure === undefined && generated.exposure === 'codemode') delete generated.exposure
  // 表单现在直接管理 timeout：请求带数值就覆盖（原值非法时同样被覆盖），显式 null 表示移除；
  // 未传（undefined）才保留原值——这是「只改其它字段」的调用方（如直出切换 exposure）走不到的分支。
  if (next.timeout !== undefined && !isValidTimeoutSeconds(next.timeout)) {
    delete next.timeout
  }
  if (request.timeout === null) {
    delete next.timeout
  } else if (typeof request.timeout === 'number') {
    delete next.timeout
    generated.timeout = request.timeout
  }
  servers[request.name] = { ...next, ...generated }
  await withFileLock(file, async () => {
    const info = await lstat(file)
    if (!info.isFile() || info.nlink !== 1) throw new McpWriteFailure('INVALID_REQUEST', '无法安全替换链接文件，请在原文件中编辑。')
    const temp = file + '.' + randomUUID() + '.tmp'
    try {
      await writeFile(temp, JSON.stringify(doc, null, detectIndent(before)) + '\n', { flag: 'wx', mode: 0o600 })
      if (await readFile(file, 'utf8') !== before) throw new McpWriteFailure('INVALID_REQUEST', '配置已被其它操作修改，请重新打开编辑器。')
      await rename(temp, file)
    } finally {
      await rm(temp, { force: true })
    }
  })
}

/** 为刚通过 `pi mcp add` 写入的服务器补写可选 `timeout`（官方 CLI 无对应开关）。 */
async function applyNewEntryTimeout(file: string, name: string, timeout: number): Promise<void> {
  await withFileLock(file, async () => {
    const text = await readFile(file, 'utf8')
    const doc = readDocument(text)
    const servers = doc.mcpServers
    if (!isObject(servers) || !Object.hasOwn(servers, name) || !isObject(servers[name])) {
      throw new McpWriteFailure('INVALID_REQUEST', '写入后未能定位新增的服务器条目。')
    }
    const info = await lstat(file)
    if (!info.isFile() || info.nlink !== 1) {
      throw new McpWriteFailure('INVALID_REQUEST', '无法安全替换链接文件，请在原文件中编辑。')
    }
    servers[name] = { ...servers[name], timeout }
    const temp = file + '.' + randomUUID() + '.tmp'
    try {
      await writeFile(temp, JSON.stringify(doc, null, detectIndent(text)) + '\n', { flag: 'wx', mode: 0o600 })
      if (await readFile(file, 'utf8') !== text) {
        throw new McpWriteFailure('INVALID_REQUEST', '配置已被其它操作修改，请重新打开编辑器。')
      }
      await rename(temp, file)
    } finally {
      await rm(temp, { force: true })
    }
  })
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

// 串行化桌面端的检查与添加，避免两个并发请求同时通过同名检查；不嵌套持有 SDK 文件锁。
let pendingAdd = Promise.resolve()

/**
 * 仅写全局配置。新增直接调用官方 CLI；编辑在隔离目录生成条目，再持锁合并并替换文件。
 * `cwd` 是 CLI 工作目录；`replaced` 依据写入前的同名检查，不解析 CLI 输出。
 */
export async function addMcpServer(request: McpAddRequest, cwd: string): Promise<McpMutateResult> {
  const result = pendingAdd.then(() => writeServer(request, cwd))
  pendingAdd = result.then(() => undefined, () => undefined)
  return result
}

async function writeServer(request: McpAddRequest, cwd: string): Promise<McpMutateResult> {
  if (!SERVER_NAME.test(request.name)) {
    return { ok: false, error: { code: 'INVALID_REQUEST', message: '服务器名只能包含字母、数字、下划线与连字符。' } }
  }
  if (request.timeout !== undefined && request.timeout !== null && !isValidTimeoutSeconds(request.timeout)) {
    return { ok: false, error: { code: 'INVALID_REQUEST', message: 'MCP 请求超时必须是 1–3600 秒的整数。' } }
  }
  try {
    const file = join(getPiAgentDir(), CONFIG_FILE_NAME)
    const before = await readFile(file, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return '{}'
      throw error
    })
    const servers = readDocument(before).mcpServers
    const existed = isObject(servers) && Object.hasOwn(servers, request.name)
    const conflict = isObject(servers) && Object.keys(servers).some(key => key.replaceAll('-', '_') === request.name.replaceAll('-', '_'))
    if (conflict && (request.createOnly || !existed)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '同名服务器已存在，请修改名称。' } }
    }
    if (existed || request.createOnly === false) {
      await mergeEntry(file, before, request, cwd)
    } else {
      const outcome = await runMcpCommand(buildAddArgs(request), cwd)
      if (outcome.exitCode !== 0) throw new McpWriteFailure('RUNTIME_COMMAND_REJECTED', 'Pi 拒绝了这次写入，请检查配置。')
      if (typeof request.timeout === 'number') {
        await applyNewEntryTimeout(file, request.name, request.timeout)
      }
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
