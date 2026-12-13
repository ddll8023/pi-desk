/** MCP 检查结果的主进程脱敏边界：原始错误只用于分类，凭据值不随报告进入页面。 */
import type { McpDraftReport } from '../../shared/runtime-api'

/** 仅投影 CLI 诊断中能明确归因的信号。服务可在任意错误文本中回显密钥。 */
export function classifyMcpError(raw: string): [McpDraftReport['state'], string] {
  if (/\b(?:HTTP(?:\/\S+)?|status(?: code)?)[: ]+401\b|401 Unauthorized/i.test(raw)) return ['unauthorized', '认证失败（401），请检查令牌。']
  if (/\b(?:HTTP(?:\/\S+)?|status(?: code)?)[: ]+403\b|403 Forbidden/i.test(raw)) return ['forbidden', '访问被拒绝（403），请检查服务权限。']
  if (/\bETIMEDOUT\b|timed out|timeout/i.test(raw)) return ['timeout', '连接超时，请检查网络或服务启动时间。']
  if (/spawn .*ENOENT|executable file not found/i.test(raw)) return ['missing-command', '无法找到启动命令，请检查可执行文件和 PATH。']
  if (/process exited|exited with (?:status|code)/i.test(raw)) return ['exited', '服务进程已退出，请检查启动参数。']
  if (/\bECONNREFUSED\b/.test(raw)) return ['failed', '连接被拒绝，请检查服务地址和端口。']
  if (/\bENOTFOUND\b/.test(raw)) return ['failed', '无法解析服务域名。']
  return ['failed', '未能建立 MCP 连接，请核对服务地址或启动配置。']
}

interface Inputs {
  readonly args?: readonly string[]
  readonly url?: string | null
  readonly headers?: Readonly<Record<string, string>>
  readonly env?: Readonly<Record<string, string>>
  readonly bearerTokenEnvVar?: string | null
  readonly oauth?: { readonly clientSecret?: string } | null
}

/** 识别完整值、复合参数、URL 编码值和变量引用。动态命令结果不可知，不展示工具名称。 */
export function mcpSensitivity(input: Inputs) {
  const secrets = new Set<string>()
  let missing = ''
  let dynamic = false
  function remember(value: string): void {
    if (value) secrets.add(value)
  }
  function reference(key: string): void {
    const value = process.env[key]
    if (value) remember(value)
    else if (!missing) missing = key
  }
  if (input.bearerTokenEnvVar) reference(input.bearerTokenEnvVar)
  const values = [...Object.values(input.headers ?? {}), ...Object.values(input.env ?? {}), input.oauth?.clientSecret ?? '']
  for (const text of values) {
    if (text.trimStart().startsWith('!')) dynamic = true
    remember(text)
    remember(text.replace(/^\S+\s+/, ''))
    for (const match of text.matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) if (match[1]) reference(match[1])
  }
  function address(raw: string): void {
    try {
      const url = new URL(raw)
      for (const part of [url.username, url.password, url.hash.slice(1), ...url.pathname.split('/')]) {
        remember(part)
        remember(decodeURIComponent(part))
      }
      url.searchParams.forEach(value => remember(value))
    } catch { dynamic = true }
  }
  if (input.url) address(input.url)
  const args = input.args ?? []
  for (const [i, arg] of args.entries()) {
    const equal = arg.indexOf('=')
    const value = equal >= 0 ? arg.slice(equal + 1) : arg
    if (equal >= 0 || /^(?:-s|-p|--.*(?:token|key|secret|password|auth))$/i.test(args[i - 1] ?? '') || arg.length >= 6) remember(value)
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) address(value)
  }
  const needles = [...secrets]
  function safeTools(tools: readonly string[]): string[] {
    if (dynamic || missing || needles.length * tools.length > 250_000) return []
    return tools.filter(name => /^[\w.:-]{1,256}$/.test(name) && !needles.some(secret => name.includes(secret)))
  }
  return { missing, dynamic, safeTools }
}
