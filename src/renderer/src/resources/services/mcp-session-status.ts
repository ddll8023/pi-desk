/** 解析 Pi 1.2.0 非 TUI 模式的 MCP 通知，诊断只保留已识别的状态摘要。 */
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

interface ServerStatus {
  readonly state: SessionState
  readonly label: string
  readonly tools: number | null
  readonly raw: string
}

/** 将 Pi 的授权通知转成安全摘要，第三方 OAuth 错误正文可能含回调或凭据。 */
export function summarizeMcpLogin(messages: readonly string[]): 'cancelled' | 'connected-later' | 'no-oauth' | 'failed' | 'unknown' {
  if (messages.some(message => message.trim() === 'Sign-in cancelled.')) return 'cancelled'
  if (messages.some(message => message.startsWith('Signed in, but '))) return 'connected-later'
  if (messages.some(message => /^MCP server "[\w.-]+" does not use OAuth\.$/.test(message))) return 'no-oauth'
  if (messages.some(message => message.startsWith('Sign-in failed: '))) return 'failed'
  return 'unknown'
}

/** 只解析 Pi 所有的状态行，跳过第三方错误正文、覆盖提示和不认识的格式。 */
export function parseMcpSessionStatus(status: McpStatus): {
  readonly servers: ReadonlyMap<string, ServerStatus>
  readonly complete: boolean
} {
  const servers = new Map<string, ServerStatus>()
  let recognized = false
  let unknown = false
  if (status.disposition !== 'handled') return { servers, complete: false }

  for (const line of status.messages.flatMap(message => message.split(/\r?\n/))) {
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
  return { servers, complete: recognized && !unknown }
}
