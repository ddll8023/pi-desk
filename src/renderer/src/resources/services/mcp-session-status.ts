/** 解析 Pi 非 TUI 模式的 MCP 通知，区分内置状态与第三方命令冲突。 */
import type { McpStatus } from '../../../../shared/runtime-api'

const stateLabels = {
  connected: '已连接',
  connecting: '正在连接',
  starting: '正在加载',
  'needs sign-in': '需登录',
  'disconnected, reconnects on next call': '已断开',
  disabled: '已停用',
  failed: '连接失败',
  closed: '已关闭'
} as const

type SessionState = keyof typeof stateLabels

export interface ServerStatus {
  readonly state: SessionState
  readonly label: string
  readonly tools: number | null
  readonly raw: string
}

/** 退出登录只认当前服务器的明确通知，连接状态不能证明凭据是否已删除。 */
export function summarizeMcpLogout(messages: readonly string[], name: string): string | null {
  const lines = messages.flatMap(message => message.split(/\r?\n/)).map(line => line.trim())
  if (lines.includes('Signed out of MCP server "' + name + '".')) return '已退出登录。'
  if (lines.includes('No stored credentials for MCP server "' + name + '".')) return '没有已保存的登录凭据。'
  return null
}

/** 将 Pi 的授权通知转成安全摘要，第三方 OAuth 错误正文可能含回调或凭据。 */
export function summarizeMcpLogin(messages: readonly string[]): 'cancelled' | 'connected-later' | 'no-oauth' | 'no-registration' | 'invalid-client' | 'failed' | 'unknown' {
  if (messages.some(message => message.trim() === 'Sign-in cancelled.')) return 'cancelled'
  if (messages.some(message => message.startsWith('Signed in, but '))) return 'connected-later'
  if (messages.some(message => /^MCP server "[\w.-]+" does not use OAuth\.$/.test(message))) return 'no-oauth'
  const failures = messages.filter(message => message.startsWith('Sign-in failed: '))
  if (failures.some(message => /does not support dynamic client registration/i.test(message))) return 'no-registration'
  if (failures.some(message => /\b(?:invalid_client|unauthorized_client|invalid client|redirect_uri_mismatch)\b/i.test(message))) return 'invalid-client'
  if (failures.length) return 'failed'
  return 'unknown'
}

/** 只解析 Pi 所有的状态行，跳过第三方错误正文、覆盖提示和不认识的格式。 */
export function parseMcpSessionStatus(status: McpStatus): {
  readonly servers: ReadonlyMap<string, ServerStatus>
  readonly complete: boolean
  readonly adapterConflict: boolean
} {
  const servers = new Map<string, ServerStatus>()
  let recognized = false
  let unknown = false
  const lines = status.messages.flatMap(message => message.split(/\r?\n/))
  // 不把任意未知输出当成冲突，也不解析扩展自己的服务器状态。
  const adapterConflict = lines.includes('MCP Server Status:')
    && lines.some(line => line.startsWith('mcp-adapter.json files hold compatibility imports'))
  if (adapterConflict || status.disposition !== 'handled') return { servers, complete: false, adapterConflict }

  for (const line of lines) {
    if (!line || /^\s/.test(line) || line.startsWith('overridden: ')) continue
    if (line.startsWith('No MCP servers configured. Add them to ')) {
      recognized = true
      continue
    }
    const match = /^([\w.-]+): (connected|connecting|starting|needs sign-in, run \/mcp login [\w.-]+|disconnected, reconnects on next call|disabled|failed|closed)(?:, (\d+) tools)? \((?:codemode|deferred|direct|hidden)\)$/.exec(line)
    if (match === null || match[1] === undefined || match[2] === undefined) {
      unknown = true
      continue
    }
    const state = (match[2].startsWith('needs sign-in,') ? 'needs sign-in' : match[2]) as SessionState
    servers.set(match[1], {
      state,
      label: stateLabels[state],
      tools: match[3] === undefined ? null : Number(match[3]),
      raw: line
    })
    recognized = true
  }
  return { servers, complete: recognized && !unknown, adapterConflict }
}
