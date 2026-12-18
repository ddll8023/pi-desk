/** MCP JSON 导入：只解析与校验，不执行命令，不为无法写回的字段猜测替代值。
 * 其它客户端的条目常带桌面无法写回的字段（VS Code 的 gallery/dev、Codex 的 startup_timeout_ms 等）：
 * 这些字段降为警告并在导入时剥离，只有结构错误与 timeout（单位毫秒/秒易混）仍是硬错误。 */
import { isMcpHttpUrl, isMcpAddRequest, isMcpHttpAuth, isMcpOAuth, type McpAddRequest } from '../../../../shared/runtime/resources'
import { pairIssue } from './mcp-server-form'

export interface ImportRow {
  name: string
  config: unknown
  request: McpAddRequest | null
  issue: string
  /** 被剥离的不支持字段说明；不影响可导入性，只在预览行提示。 */
  warnings: readonly string[]
  selected: boolean
  phase: 'pending' | 'writing' | 'success' | 'failed'
  failure: string
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** JSON.parse 会覆盖重复键；在已确认语法合法的文本中按对象层级检查，包括转义后的同名键。 */
function duplicateLine(raw: string): number | null {
  const scopes: Set<string>[] = []
  for (const match of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    const token = match[0]
    if (token === '{') scopes.push(new Set())
    else if (token === '}') scopes.pop()
    else if (token.endsWith(':')) {
      const key: string = JSON.parse(token.slice(0, -1))
      const scope = scopes.at(-1)
      if (scope?.has(key)) return raw.slice(0, match.index).split('\n').length
      scope?.add(key)
    }
  }
  return null
}

function readPairs(input: unknown, http: boolean): Record<string, string> | string {
  if (input === undefined) return {}
  if (!record(input)) return '键值配置必须是对象。'
  const entries: [string, string][] = []
  for (const [key, value] of Object.entries(input)) {
    if (typeof value !== 'string' || key !== key.trim() || value.includes('\0')) return '键名不能有首尾空格，值必须是有效字符串。'
    if (value.trimStart().startsWith('!')) return '不支持导入动态命令。'
    entries.push([key, value])
  }
  const issue = pairIssue(entries.filter(([key]) => !http || key.toLowerCase() !== 'authorization')
    .map(([key, value]) => ({ key, value })), http)
  return issue?.message ?? Object.fromEntries(entries)
}

/** 单条转换结果：字符串是硬错误；对象携带可提交的请求与被剥离字段的警告。 */
type Converted = string | { readonly request: McpAddRequest; readonly warnings: readonly string[] }

function convert(name: string, cfg: unknown): Converted {
  if (!record(cfg)) return '服务器配置必须是对象。'
  if (('command' in cfg) === ('url' in cfg)) return 'command 和 url 必须且只能填写一个。'
  const http = 'url' in cfg
  const supported = new Set(['description', 'exposure', 'type', ...(http
    ? ['url', 'headers', 'oauth', 'bearerTokenEnvVar'] : ['command', 'args', 'cwd', 'env'])])
  const unknown = Object.keys(cfg).filter(key => !supported.has(key))
  // timeout 的单位在不同客户端间不统一（毫秒与秒并存），猜测换算会把服务器超时写错几个数量级，因此只拒绝不剥离。
  const timeout = unknown.filter(key => key === 'timeout')
  if (timeout.length) return 'timeout 单位在客户端间不一致，请先换算为秒并移除该字段后再导入。'
  const warnings = unknown.length ? ['已忽略字段：' + unknown.join('、')] : []
  if (cfg.type !== undefined && cfg.type !== (http ? 'http' : 'stdio')) return 'type 与连接方式不匹配。'
  if (cfg.description !== undefined && typeof cfg.description !== 'string') return 'description 必须是字符串。'
  if (cfg.exposure !== undefined && typeof cfg.exposure !== 'string') return 'exposure 必须是字符串。'
  const base = { name, description: typeof cfg.description === 'string' ? cfg.description : null,
    // 未写 exposure 保持 null（沿用 Pi 默认），与表单侧同一原则：不把默认值显式写进文件。
    exposure: typeof cfg.exposure === 'string' ? cfg.exposure : null }
  let transport: McpAddRequest['transport']
  if (http) {
    if (!isMcpHttpUrl(cfg.url)) return 'url 必须是完整的 HTTP 或 HTTPS 地址，不能内嵌用户名或密码。'
    const headers = readPairs(cfg.headers, true)
    if (typeof headers === 'string') return 'headers：' + headers
    const bearer = cfg.bearerTokenEnvVar ?? null
    const oauth = cfg.oauth ?? null
    if ((bearer !== null && typeof bearer !== 'string') || (oauth !== null && !isMcpOAuth(oauth))
      || !isMcpHttpAuth(headers, bearer, oauth)) return '认证配置冲突或格式不支持。'
    transport = { kind: 'http', url: cfg.url, headers, bearerTokenEnvVar: bearer, oauth }
  } else {
    if (typeof cfg.command !== 'string' || !cfg.command.trim()) return '请填写有效的 command。'
    const args = cfg.args === undefined ? [] : cfg.args
    if (!Array.isArray(args) || !args.every(arg => typeof arg === 'string' && !arg.includes('\0'))) return 'args 必须是字符串数组。'
    if (cfg.cwd !== undefined && typeof cfg.cwd !== 'string') return 'cwd 必须是字符串。'
    const env = readPairs(cfg.env, false)
    if (typeof env === 'string') return 'env：' + env
    transport = { kind: 'stdio', command: cfg.command, args, cwd: typeof cfg.cwd === 'string' ? cfg.cwd : null, env }
  }
  const request = { ...base, transport }
  if (!isMcpAddRequest({ ...request, name: 'preview' })) return '不支持的工具使用方式或配置格式。'
  return { request, warnings }
}

export function parseImport(raw: string): ImportRow[] | string {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch (error) {
    const position = /position (\d+)/.exec(error instanceof Error ? error.message : '')?.[1]
    const lines = raw.slice(0, Number(position ?? raw.length)).split('\n')
    return 'JSON 格式错误，请检查第 ' + lines.length + ' 行、第 ' + ((lines.at(-1)?.length ?? 0) + 1) + ' 列附近。'
  }
  const duplicate = duplicateLine(raw)
  if (duplicate) return '第 ' + duplicate + ' 行存在重复键，请修改后导入。'
  if (!record(value)) return '顶层必须是 JSON 对象。'
  let entries: [string, unknown][]
  if ('mcpServers' in value) {
    if (!record(value.mcpServers)) return 'mcpServers 必须是对象。'
    const extra = Object.keys(value).filter(key => key !== 'mcpServers')
    if (extra.length) return '不支持顶层字段：' + extra.join('、')
    entries = Object.entries(value.mcpServers)
  } else if (typeof value.command === 'string' || typeof value.url === 'string') {
    const { name = 'mcp-server', ...cfg } = value
    if (typeof name !== 'string') return 'name 必须是字符串。'
    entries = [[name, cfg]]
  } else entries = Object.entries(value)
  if (!entries.length) return '未找到服务器配置。'
  return entries.map(([name, cfg]): ImportRow => {
    const parsed = convert(name, cfg)
    const ok = typeof parsed !== 'string'
    return {
      name, config: cfg, request: ok ? parsed.request : null, issue: typeof parsed === 'string' ? parsed : '',
      warnings: ok ? parsed.warnings : [], selected: false, phase: 'pending', failure: ''
    }
  })
}

/** 将编辑后的有效配置还原为单条 JSON，避免返回源码时丢失表单修改。 */
export function importConfig(request: McpAddRequest): Record<string, unknown> {
  const { kind, ...transport } = request.transport
  const config: Record<string, unknown> = { type: kind, ...transport, description: request.description, exposure: request.exposure }
  return Object.fromEntries(Object.entries(config).filter(([, value]) => value !== null))
}

/** Pi 的工具命名空间会把连字符转换为下划线。 */
export function nameIssue(name: string, rows: ImportRow[], existing: ReadonlySet<string>, self: ImportRow): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(name) || name === '__proto__') return '名称无效，请改名。'
  const key = name.replaceAll('-', '_')
  if (existing.has(key)) return '已存在，请改名。'
  return rows.some(row => row !== self && row.name.replaceAll('-', '_') === key) ? '本批次重名，请改名。' : ''
}

/** 行内改名只替换请求里的名称；配置体保持原样，名称合法且不冲突时由调用方恢复勾选。 */
export function renameImportRow(row: ImportRow, name: string): ImportRow {
  const request = row.request
  return { ...row, name, request: request === null ? null : { ...request, name } }
}
