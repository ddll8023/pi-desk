/**
 * MCP 编辑器的数据转换：只拆分参数，不启动 shell；配置写入仍由主进程负责。
 * `fromServer` 用于编辑既有条目与「只改工具使用方式」的直出切换，因此必须把原条目的 `timeout` 原样带回请求，
 * 否则写侧会把 github 预设默认值当成用户意图写进文件。
 */
import { findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import { isMcpHttpUrl, isMcpHttpAuth, type McpOAuth, type McpAddRequest, type McpConfigServer } from '../../../../shared/runtime/resources'

export const exposureOptions = [
  { value: 'codemode', label: '代码调用' }, { value: 'deferred', label: '按需发现' },
  { value: 'direct', label: '直接提供' }, { value: 'hidden', label: '隐藏' }
]

/** Pi 当前的默认 exposure；仅用于把配置里未写值的条目映射到控件选中项，不写回文件。 */
export const DEFAULT_EXPOSURE = 'codemode'

/** 工具使用方式对上下文与调用方式的影响，依据 Pi 文档「Control tool exposure」。 */
export const exposureDescriptions: Readonly<Record<string, string>> = {
  codemode: '工具不直接声明给模型，由 codemode 脚本按需调用；最省上下文，适合工具较多的服务器。',
  deferred: '工具在 tool_search 命中后才声明给模型，之后可直接调用；适合工具多但需要直接调用的服务器。',
  direct: '所有工具像内置工具一样直接声明给模型，响应最快；适合少量高频工具，占用上下文最多。',
  hidden: '保持注册但模型无法调用；服务器保留在配置中暂不使用。'
}
/**
 * 添加弹窗与编辑表单共用的场景状态：预设场景（github/feishu/miniskydive）按模板拆字段，
 * 通用 stdio 与 http 共用行内命令或地址。
 */
export type Scene = 'github' | 'feishu' | 'miniskydive' | 'http' | 'stdio'

/** 判断字符串是否为合法场景值：预设 id 在目录里是 string，传给 newDraft 前必须收窄。 */
export function isScene(value: string): value is Scene {
  return value === 'github' || value === 'feishu' || value === 'miniskydive' || value === 'http' || value === 'stdio'
}
export interface Pair { key: string; value: string }
export interface Issue { field: string; message: string }
const github = findMcpCatalogEntry('github')
const feishu = findMcpCatalogEntry('feishu')
const miniskydive = findMcpCatalogEntry('miniskydive')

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
  const line = entry?.transport === 'stdio' && entry.command && (scene === 'github' || scene === 'miniskydive')
    ? joinCommand([entry.command, ...entry.args])
    : ''
  // 工具使用方式默认值按场景区分：桌面操控类预设不直出工具，需模型显式拉取（deferred）以降低误触发面；其余沿用 codemode。
  const defaultExposure = scene === 'miniskydive' ? 'deferred' : 'codemode'
  return {
    scene, name: entry?.name ?? '', description: entry?.description ?? '', exposure: defaultExposure,
    line, cwd: '', appId: '', secret: '', url: entry?.url ?? '',
    auth: entry?.bearerTokenEnvVar ? 'bearer' : 'auto', source: 'env',
    variable: entry?.bearerTokenEnvVar ?? '', token: '', registration: 'auto',
    clientId: '', secretEnv: '', port: '', pairs: [] as Pair[], bulk: '',
    // 超时只有这一份字符串状态：空串表示用 Pi 默认；提交时解析到请求的 timeout，避免两份状态分叉。
    timeoutInput: entry?.timeout !== undefined && entry.timeout !== null ? String(entry.timeout) : ''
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
  // 编辑既有条目时 timeout 以请求为准（未传即原条目没有合法值），不做预设默认回填；
  // 回填只属于「从预设新建」这一条路径（newDraft）。
  d.timeoutInput = request.timeout === undefined || request.timeout === null ? '' : String(request.timeout)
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
    name: row.name, exposure: row.exposure, description: row.description, timeout: row.timeout,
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
  // 超时：空串表示不写（沿用 Pi 默认）；与主进程写侧同一合法域。
  const timeoutText = d.timeoutInput.trim()
  let timeout: number | undefined
  if (timeoutText !== '') {
    if (!/^\d+$/.test(timeoutText) || +timeoutText < 1 || +timeoutText > 3600) {
      return { field: 'timeout', message: '超时时间应为 1–3600 的整数（秒）。' }
    }
    timeout = +timeoutText
  }
  const common = {
    name,
    description: d.description.trim() || null,
    // null 表示「沿用 Pi 默认」：条目本来就没写 exposure 时，不把控件默认值写进文件。
    exposure: d.exposure || null,
    ...(timeout !== undefined ? { timeout } : {})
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
    // MiniSkydive 预设预填了带占位符的命令：占位目录未替换时直接拒绝，避免把无效路径写进配置。
    // 用户可能去引号或拼接路径，整 token 精确匹配会漏过，因此同时检查原始命令行与拆分后的各段。
    const placeholder = miniskydive?.args.find(arg => arg.startsWith('<') && arg.endsWith('>'))
    if (d.scene === 'miniskydive' && placeholder && (d.line.includes(placeholder) || parts.some(part => part.includes(placeholder))))
      return { field: 'line', message: `请把命令中的 ${placeholder} 替换为克隆后的实际路径。` }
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


