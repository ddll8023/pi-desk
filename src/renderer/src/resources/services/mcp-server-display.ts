/** MCP 列表的显示模型：会话状态与独立检查分开，搜索只使用允许展示的字段。 */
import type { McpServerRow, useResourceStore } from '../stores/resource'
import { LEGACY_GITHUB_MCP_URL, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'

export type ServerAction = 'edit' | 'check' | 'cancel' | 'reload' | 'reconnect' | 'login' | 'logout' | 'remove' | 'tools' | 'refresh' | 'migrate-github'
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
export function serverDisplay(row: McpServerRow, store: Store, saved: boolean) {
  const { name, enabled } = row
  const session = store.mcpSessionServers?.get(name)
  const config = store.mcpConfigView
  const inactive = row.scope === 'project' && (config.phase !== 'ready' || !config.data.projectConfigTrusted)
  const global = saved && row.scope === 'global'
  const editable = global && !row.authReadOnly
  const switchable = global && row.override === null
  const reload = store.mcpServerNeedsReload(name)
  const command = store.mcpCommandView
  const current = command.phase !== 'idle' && command.serverName === name ? command : null
  const checking = store.checkingServer === name
  const check = store.serverChecks.get(name)
  const report = row.report
  const probe = check?.message ?? (!report ? '未检查' : report.state === 'connected' ? '连接成功'
    : report.state === 'needs-auth' ? '需要认证' : report.state === 'disabled' ? '已停用' : '连接失败')
  // 两条探测通道都在主进程完成脱敏，页面仅索引投影后的名称。
  const tools = check?.tools ?? report?.tools ?? []
  const githubEntry = findMcpCatalogEntry('github')
  const isGithubStdio = !!row.command && row.command === githubEntry?.command && row.args[0] === 'stdio'
  const legacyGithub = row.url === LEGACY_GITHUB_MCP_URL
  const bearer = !!row.bearerTokenEnvVar || Object.keys(row.headers).some(key => key.toLowerCase() === 'authorization')
  const oauth = !!row.url && !bearer && !row.authReadOnly
  const auth = row.authReadOnly ? '认证配置只读' : bearer ? 'Bearer · ' + (row.bearerTokenEnvVar ? '环境变量' : '令牌已隐藏')
    : row.url ? row.oauth ? 'OAuth' : '自动识别'
    : isGithubStdio ? (Object.keys(row.env).length ? '浏览器 OAuth · 环境变量' : '浏览器 OAuth（首次调用授权）')
    : Object.keys(row.env).length ? '环境变量' : '本地配置'
  const icon = (isGithubStdio || legacyGithub) ? 'github' : row.args.includes('@larksuiteoapi/lark-mcp') ? 'feishu' : row.url ? 'web' : 'local'
  const kind = row.url ? '远程服务' : row.command ? '本地命令' : '仅探测记录'
  const canCheck = saved && enabled && !inactive && !row.authReadOnly && !!(row.url || row.command)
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
    label = '无当前会话'
    if (canCheck) quick = { id: 'check', label: '检查连接' }
  } else if (connected) {
    label = '已连接'; tone = 'success'
    if (tools.length) quick = { id: 'tools', label: '查看工具' }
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

  if (enabled && (check ? check.state !== 'connected' : report?.state === 'needs-auth' || !!report?.error)) attention = true
  if (current?.phase === 'error' && current.configureAuth && editable) quick = { id: 'edit', label: '配置认证' }
  const sessionLabel = label
  if (checking) {
    label = '正在检查…'; tone = 'accent'; quick = { id: 'cancel', label: '取消检查' }
  } else if (current?.phase === 'preparing' || current?.phase === 'running') {
    label = current.message; tone = 'accent'; quick = null
  } else if (current?.phase === 'uncertain') {
    label = '结果待确认'; tone = 'warning'; attention = true; quick = { id: 'refresh', label: '刷新状态' }
  }
  const menu: ActionItem[] = []
  if (editable) menu.push({ id: 'edit', label: '编辑配置' })
  if (canCheck && !checking) menu.push({ id: 'check', label: '检查连接' })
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
  const search = [name, kind, address, ...tools].join(' ').toLowerCase()
  return { name, enabled, icon, kind, address, auth, legacyGithub, tools, label, sessionLabel, tone, quick, menu, search, attention,
    connected, count: connected ? session?.tools : null, probe, elapsed: check?.elapsedMs, checking, canCheck, editable, switchable,
    scope: !saved ? '仅探测记录' : row.scope === 'project' ? '项目 · 只读' : row.override !== null ? '全局 · 项目覆盖启停' : '全局',
    variables: Object.keys(row.env), exposure: row.exposure, command: current?.message, uncertain: current?.phase === 'uncertain',
    error: current?.phase === 'error', failure: check ? !['connected', 'needs-auth'].includes(check.state) : !!report?.error }
}

export type ServerDisplay = ReturnType<typeof serverDisplay>
