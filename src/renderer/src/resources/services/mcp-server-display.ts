/**
 * MCP 列表的显示模型：连接状态只来自当前会话的 /mcp，不另起进程探测；
 * 状态标签按「配置是否生效 → 会话是否可用 → 会话报告的状态 → 操作进行态」的优先级得出，搜索只使用允许展示的字段。
 */
import type { McpServerRow, useResourceStore } from '../stores/resource'
import { findMcpCatalogEntry } from '../../../../shared/mcp-catalog'

export type ServerAction = 'edit' | 'reload' | 'reconnect' | 'login' | 'logout' | 'remove' | 'refresh'
export interface ActionItem { id: ServerAction; label: string }
type Tone = 'idle' | 'success' | 'warning' | 'danger' | 'accent'
type Store = ReturnType<typeof useResourceStore>

function endpoint(row: McpServerRow): string {
  if (row.url) {
    try {
      const url = new URL(row.url)
      return ['https:', 'http:'].includes(url.protocol) ? url.origin + (url.pathname !== '/' || url.search || url.hash ? '/…' : '') : '远程服务'
    } catch { return '地址格式异常' }
  }
  const bin = row.command?.split(/[\\/]/).pop() ?? ''
  return /^[\w.-]+$/.test(bin) ? bin + (row.args.length ? ' · ' + row.args.length + ' 个参数' : '') : '未展示命令'
}

/** 不直接渲染 CLI 返回的完整命令、URL、环境变量、请求头或错误正文。 */
export function serverDisplay(row: McpServerRow, store: Store) {
  const { name, enabled } = row
  const session = store.mcpSessionServers?.get(name)
  const config = store.mcpConfigView
  const inactive = row.scope === 'project' && (config.phase !== 'ready' || !config.data.projectConfigTrusted)
  const global = row.scope === 'global'
  const editable = global && !row.authReadOnly
  const switchable = global && row.override === null
  const reload = store.mcpServerNeedsReload(name)
  const command = store.mcpCommandView
  const current = command.phase !== 'idle' && command.serverName === name ? command : null
  const githubEntry = findMcpCatalogEntry('github')
  const isGithubStdio = !!row.command && row.command === githubEntry?.command && row.args[0] === 'stdio'
  const bearer = !!row.bearerTokenEnvVar || Object.keys(row.headers).some(key => key.toLowerCase() === 'authorization')
  const oauth = !!row.url && !bearer && !row.authReadOnly
  const auth = row.authReadOnly ? '认证配置只读' : bearer ? 'Bearer · ' + (row.bearerTokenEnvVar ? '环境变量' : '令牌已隐藏')
    : row.url ? row.oauth ? 'OAuth' : '自动识别'
    : isGithubStdio ? (Object.keys(row.env).length ? '浏览器 OAuth · 环境变量' : '浏览器 OAuth（首次调用授权）')
    : Object.keys(row.env).length ? '环境变量' : '本地配置'
  const icon = isGithubStdio ? 'github' : row.args.includes('@larksuiteoapi/lark-mcp') ? 'feishu' : row.url ? 'web' : 'local'
  const kind = row.url ? '远程服务' : '本地命令'
  const canRun = !inactive && store.canPrepareMcpSession && !store.mcpAdapterConflict
  const live = canRun && store.mcpSessionAvailable && !reload && enabled
  const authRequired = session?.state === 'needs sign-in'
  let label = '状态未知'
  let tone: Tone = 'idle'
  let quick: ActionItem | null = null
  let attention = false
  const connected = enabled && !inactive && !reload && !store.mcpAdapterConflict && store.mcpSessionAvailable && session?.state === 'connected'
  if (inactive) {
    label = '项目配置未生效'; attention = true; tone = 'warning'
  } else if (reload) {
    label = '待重新加载'; attention = true; tone = 'warning'
    if (store.canPrepareMcpSession) quick = { id: 'reload', label: '重新加载' }
  } else if (!enabled) label = '已停用'
  else if (store.mcpAdapterConflict) {
    label = 'MCP 实现冲突'; attention = true; tone = 'danger'
    if (store.canPrepareMcpSession) quick = { id: 'reload', label: '重新加载' }
  } else if (!store.mcpSessionAvailable) {
    label = '无当前会话'; attention = true; tone = 'warning'
    // 连接状态只能由会话报告：没有会话时唯一能做的是打开一个。
    if (store.canPrepareMcpSession) quick = { id: 'reload', label: '打开会话' }
  } else if (connected) {
    label = '已连接'; tone = 'success'
  } else if (authRequired) {
    label = '需要认证'; attention = true; tone = 'warning'
    if (!oauth || store.needsMcpAuthConfig(row)) {
      if (editable) quick = { id: 'edit', label: '配置认证' }
    } else if (canRun) quick = { id: 'login', label: '登录' }
  } else if (session && ['failed', 'closed', 'disconnected, reconnects on next call'].includes(session.state)) {
    label = session.label; attention = true; tone = 'danger'
    if (canRun) quick = { id: 'reconnect', label: '重试' }
  } else if (session?.state === 'starting' || session?.state === 'connecting') {
    label = session.label; tone = 'accent'
  } else if (store.mcpView.phase === 'requesting') label = '读取中…'
  else if (store.mcpSessionComplete || session?.state === 'disabled') {
    label = '未加载'; attention = true; tone = 'warning'
    if (canRun) quick = { id: 'reload', label: '加载' }
  } else quick = { id: 'refresh', label: '刷新状态' }

  if (current?.phase === 'error' && current.configureAuth && editable) quick = { id: 'edit', label: '配置认证' }
  const sessionLabel = label
  if (current?.phase === 'preparing' || current?.phase === 'running') {
    label = current.message; tone = 'accent'; quick = null
  } else if (current?.phase === 'uncertain') {
    label = '结果待确认'; tone = 'warning'; attention = true; quick = { id: 'refresh', label: '刷新状态' }
  }
  const menu: ActionItem[] = []
  if (editable) menu.push({ id: 'edit', label: '编辑配置' })
  if (live && session && session.state !== 'disabled') {
    if (!authRequired) menu.push({ id: 'reconnect', label: '重新连接' })
    if (oauth && !store.needsMcpAuthConfig(row)) {
      if (session.state === 'needs sign-in') menu.push({ id: 'login', label: '登录' })
      else if (connected) menu.push({ id: 'logout', label: '退出登录' })
    }
  }
  if (canRun && enabled && !store.mcpSessionAvailable) menu.push({ id: 'reload', label: '打开会话' })
  if (global) menu.push({ id: 'remove', label: '移除服务器' })
  const address = endpoint(row)
  const search = [name, kind, address].join(' ').toLowerCase()
  return { name, enabled, icon, kind, address, auth, label, sessionLabel, tone, quick, menu, search, attention,
    connected, count: connected ? session?.tools : null, editable, switchable,
    scope: row.scope === 'project' ? '项目 · 只读' : row.override !== null ? '全局 · 项目覆盖启停' : '全局',
    variables: Object.keys(row.env), exposure: row.exposure, command: current?.message, uncertain: current?.phase === 'uncertain',
    error: current?.phase === 'error'
  }
}

export type ServerDisplay = ReturnType<typeof serverDisplay>
