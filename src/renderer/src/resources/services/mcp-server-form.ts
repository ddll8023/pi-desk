/** MCP 编辑器的数据转换：只拆分参数，不启动 shell；配置写入仍由主进程负责。 */
import { GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import { isMcpHttpUrl, isMcpHttpAuth, type McpOAuth, type McpAddRequest, type McpConfigServer } from '../../../../shared/runtime/resources'

export const exposureOptions = [
  { value: 'codemode', label: '代码调用' }, { value: 'deferred', label: '按需发现' },
  { value: 'direct', label: '直接提供' }, { value: 'hidden', label: '隐藏' }
]
export type Scene = 'github' | 'feishu' | 'http' | 'stdio'
export interface Pair { key: string; value: string }
export interface Issue { field: string; message: string }
const github = findMcpCatalogEntry('github')
const feishu = findMcpCatalogEntry('feishu')

/** 仅处理参数边界、成对引号和转义，保留 Windows 路径中的普通反斜杠。 */
export function splitCommand(line: string): string[] | null {
  const result: string[] = []
  let word = '', quote = '', started = false
  for (let i = 0; i < line.length; i++) {
    const c = line.charAt(i)
    const next = line.charAt(i + 1)
    if (c === '\\' && quote !== "'" && (next === '"' || (quote === '"' && next === '\\') || (!quote && (next === "'" || next === ' ')))) {
      word += next
      started = true
      i++
    } else if (quote) {
      if (c === quote) quote = ''
      else word += c
    } else if (c === '"' || c === "'") {
      quote = c
      started = true
    } else if (/\s/.test(c)) {
      if (started) result.push(word)
      word = ''
      started = false
    } else {
      word += c
      started = true
    }
  }
  if (quote) return null
  if (started) result.push(word)
  return result
}

/** 参数重新合并时保留空参数、空白和引号。 */
export function joinCommand(parts: readonly string[]): string {
  return parts.map(v => !v || /[\s"'\\]/.test(v) ? '"' + v.replace(/["\\]/g, '\\$&') + '"' : v).join(' ')
}

export function newDraft(scene: Scene) {
  const entry = findMcpCatalogEntry(scene)
  const line = entry?.transport === 'stdio' && entry.command && scene === 'github'
    ? joinCommand([entry.command, ...entry.args])
    : ''
  return {
    scene, name: entry?.name ?? '', description: entry?.description ?? '', exposure: 'codemode',
    line, cwd: '', appId: '', secret: '', url: entry?.url ?? '',
    auth: entry?.bearerTokenEnvVar ? 'bearer' : 'auto', source: 'env',
    variable: entry?.bearerTokenEnvVar ?? '', token: '', registration: 'auto',
    clientId: '', secretEnv: '', port: '', pairs: [] as Pair[], bulk: '',
    timeout: entry?.timeout ?? undefined
  }
}
export type Draft = ReturnType<typeof newDraft>

/** 以实际连接参数而非名称识别模板，避免将用户修改过的命令替换成预设。 */
export function fromRequest(request: McpAddRequest): Draft {
  const t = request.transport
  let scene: Scene = t.kind
  if (t.kind === 'stdio' && github?.command && t.command === github.command && t.args[0] === 'stdio') {
    scene = 'github'
  }
  if (t.kind === 'stdio' && feishu && t.command === feishu.command && t.args.length === feishu.args.length
    && feishu.args.every((arg, i) => arg === 'FEISHU_APP_ID' || arg === 'FEISHU_APP_SECRET' || arg === t.args[i])) scene = 'feishu'
  const d = newDraft(scene)
  // 只有从预设新建时才允许使用默认令牌变量。
  d.variable = ''
  d.name = request.name
  d.description = request.description ?? ''
  d.exposure = request.exposure ?? 'codemode'
  d.timeout = request.timeout !== undefined
    ? request.timeout
    : (scene === 'github' ? GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS : undefined)
  if (t.kind === 'stdio') {
    d.cwd = t.cwd ?? ''
    if (scene === 'feishu') {
      d.appId = t.args[t.args.indexOf('-a') + 1] ?? ''
      d.secret = t.args[t.args.indexOf('-s') + 1] ?? ''
    } else d.line = joinCommand([t.command, ...t.args])
    d.pairs = Object.entries(t.env).map(([key, value]) => ({ key, value }))
  } else {
    d.url = t.url
    const headers = Object.entries(t.headers)
    d.pairs = headers.filter(([k]) => k.toLowerCase() !== 'authorization').map(([key, value]) => ({ key, value }))
    const auth = headers.find(([k]) => k.toLowerCase() === 'authorization')?.[1] ?? ''
    const variable = t.bearerTokenEnvVar ?? /^Bearer\s+\$\{(\w+)\}$/i.exec(auth)?.[1]
    if (variable) {
      d.auth = 'bearer'
      d.variable = variable
    } else if (auth) {
      d.auth = 'bearer'
      d.source = 'token'
      d.token = auth.replace(/^Bearer\s+/i, '')
    } else {
      d.auth = 'auto'
      d.registration = t.oauth?.clientId ? 'registered' : t.oauth?.clientRegistration ?? 'auto'
      d.clientId = t.oauth?.clientId ?? ''
      d.secretEnv = t.oauth?.clientSecret?.slice(2, -1) ?? ''
      d.port = String(t.oauth?.callbackPort ?? '')
    }
  }
  return d
}

export function fromServer(row: McpConfigServer): Draft {
  return fromRequest({
    name: row.name, exposure: row.exposure, description: row.description,
    transport: row.url !== null && row.command === null
      ? { kind: 'http', url: row.url, headers: row.headers, bearerTokenEnvVar: row.bearerTokenEnvVar, oauth: row.oauth }
      : { kind: 'stdio', command: row.command ?? '', args: row.args, cwd: row.cwd, env: row.env }
  })
}

export function pairIssue(rows: Pair[], http: boolean): Issue | null {
  const seen = new Set<string>()
  for (const [i, row] of rows.entries()) {
    const field = 'pair-' + i
    const key = row.key.trim()
    const id = http ? key.toLowerCase() : key
    if (!key || /[=\r\n\0]/.test(key) || (http && /[\s:]/.test(key))) return { field, message: '请填写有效的键名。' }
    if (http && id === 'authorization') return { field, message: '请通过认证方式设置 Authorization。' }
    if (seen.has(id)) return { field, message: '键名重复：' + key }
    if (http && /[\r\n]/.test(row.value)) return { field, message: '请求头不能包含换行。' }
    seen.add(id)
  }
  return null
}

/** 表单与 JSON 最终共用 Pi 的请求契约；仅提交当前认证分支。 */
export function toRequest(d: Draft): McpAddRequest | Issue {
  const name = d.name.trim()
  if (!/^[A-Za-z0-9_-]+$/.test(name)) return { field: 'name', message: '名称仅支持英文字母、数字、下划线和连字符。' }
  const common = {
    name,
    description: d.description.trim() || null,
    exposure: d.exposure || null,
    ...(d.timeout !== undefined ? { timeout: d.timeout } : {})
  }
  const http = d.scene === 'http'
  const issue = pairIssue(d.pairs, http)
  if (issue) return issue
  if (d.bulk.trim()) return { field: 'bulk', message: '请先填入列表或清空粘贴内容。' }
  const pairs = Object.fromEntries(d.pairs.map(row => [row.key.trim(), row.value]))
  if (!http) {
    let parts = splitCommand(d.line)
    if (d.scene === 'feishu' && feishu?.command) {
      if (!d.appId.trim() || d.appId.trim() === 'FEISHU_APP_ID') return { field: 'appId', message: '请填写飞书 App ID。' }
      if (!d.secret.trim() || d.secret.trim() === 'FEISHU_APP_SECRET') return { field: 'secret', message: '请填写飞书 App Secret。' }
      parts = [feishu.command, ...feishu.args.map(arg => arg === 'FEISHU_APP_ID' ? d.appId.trim() : arg === 'FEISHU_APP_SECRET' ? d.secret.trim() : arg)]
    }
    if (!parts?.[0]) return { field: 'line', message: '请填写启动命令并检查引号是否成对。' }
    return { ...common, transport: { kind: 'stdio', command: parts[0], args: parts.slice(1), env: pairs, cwd: d.cwd || null } }
  }
  const url = d.url.trim()
  if (!isMcpHttpUrl(url)) return { field: 'url', message: '请填写完整的 HTTP 或 HTTPS 地址，不要在地址中包含用户名或密码。' }
  let bearerTokenEnvVar: string | null = null
  let oauth: McpOAuth | null = null
  const variable = /^[A-Za-z_][A-Za-z0-9_]*$/
  if (d.auth === 'bearer') {
    if (d.source === 'env') {
      if (!variable.test(d.variable.trim())) return { field: 'variable', message: '请填写环境变量名，例如 GITHUB_TOKEN。' }
      bearerTokenEnvVar = d.variable.trim()
    } else {
      if (!/^\S+$/.test(d.token.trim())) return { field: 'token', message: '只填令牌，不含空格或 Bearer 前缀。' }
      pairs.Authorization = 'Bearer ' + d.token.trim()
    }
  } else {
    const registered = d.registration === 'registered'
    if (registered && !d.clientId.trim()) return { field: 'clientId', message: '请填写 Client ID。' }
    if (registered && d.secretEnv.trim() && !variable.test(d.secretEnv.trim())) return { field: 'secretEnv', message: '请填写有效的环境变量名。' }
    const port = d.port.trim()
    if (port && (!/^\d+$/.test(port) || +port < 1 || +port > 65535)) return { field: 'port', message: '端口应为 1–65535 的整数。' }
    if (registered || port || d.registration !== 'auto') {
      const registration = d.registration === 'dcr' || d.registration === 'cimd' ? d.registration : 'auto'
      oauth = {
        ...(registered ? { clientId: d.clientId.trim() } : { clientRegistration: registration }),
        ...(registered && d.secretEnv.trim() ? { clientSecret: '$' + '{' + d.secretEnv.trim() + '}' } : {}),
        ...(port ? { callbackPort: +port } : {})
      }
    }
  }
  if (!isMcpHttpAuth(pairs, bearerTokenEnvVar, oauth)) return { field: 'auth', message: '认证信息不符合 Pi 配置要求。' }
  return { ...common, transport: { kind: 'http', url, headers: pairs, bearerTokenEnvVar, oauth } }
}


