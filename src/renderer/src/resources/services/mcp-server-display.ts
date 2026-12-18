/**
 * MCP 列表与检视面板的显示模型：连接状态只来自当前会话的 /mcp，不另起进程探测；
 * 状态标签按「配置是否生效 → 会话是否可用 → 会话报告的状态 → 操作进行态」的优先级得出，搜索只使用允许展示的字段。
 * 这里同时是页面的凭据边界：不把完整 URL、环境变量值、请求头值或 CLI 错误正文交给模板；
 * 环境变量只给出「值形态」（引用 / 动态命令 / 已设置），明文只在编辑抽屉的表单里回填。
 * 复制配置 JSON 只拼连接字段且不含 args、env、headers——任意 stdio 服务器都可能把密钥放进启动参数。
 */
import type { McpServerRow, useResourceStore } from '../stores/resource'
import { DEFAULT_EXPOSURE, exposureOptions } from './mcp-server-form'
import { findMcpCatalogEntry } from '../../../../shared/mcp-catalog'

export type ServerAction = 'edit' | 'reload' | 'reconnect' | 'login' | 'logout' | 'remove' | 'refresh' | 'copy-json' | 'enable'
export interface ActionItem { id: ServerAction; label: string }
/** 右栏头部的上下文主操作；`null` 表示当前状态没有可执行的动作。 */
export interface PrimaryAction { readonly id: 'reload' | 'reconnect' | 'login' | 'enable'; readonly label: string }
/** 环境变量或请求头的值形态；模板只渲染这个分类，不渲染原值。 */
export type ValueShape = 'reference' | 'command' | 'literal'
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

/** `${VAR}` 引用、`!command` 动态命令与明文三分类；只看形态，不解释值。 */
function shapeOf(value: string): ValueShape {
  if (/^\$\{[A-Za-z_][A-Za-z0-9_]*\}$/.test(value)) return 'reference'
  if (value.trimStart().startsWith('!')) return 'command'
  return 'literal'
}

/** 复制用 JSON：与 endpoint() 同一规则——有查询串或片段的地址只保留 origin，避免 `?key=` 一类令牌进剪贴板。 */
function copyableUrl(row: McpServerRow): string | null {
  if (row.url === null) return null
  try {
    const url = new URL(row.url)
    // 与 endpoint() 同一规则：路径不是根、或带查询串/片段时只保留 origin——路径段同样可能承载令牌。
    return url.pathname !== '/' || url.search || url.hash ? url.origin : row.url
  } catch { return null }
}

/** 单条配置的 mcpServers 形状；不含 args、env、headers，供迁移到其它客户端时作为起点。 */
function copyableJson(row: McpServerRow): string {
  const entry: Record<string, unknown> = {}
  if (row.url !== null && row.command === null) {
    const url = copyableUrl(row)
    if (url !== null) entry.url = url
    if (row.bearerTokenEnvVar !== null) entry.bearerTokenEnvVar = row.bearerTokenEnvVar
    if (row.oauth !== null) entry.oauth = row.oauth
  } else if (row.command !== null) {
    entry.command = row.command
  }
  if (row.cwd !== null) entry.cwd = row.cwd
  if (row.description !== null) entry.description = row.description
  if (row.exposure !== null) entry.exposure = row.exposure
  if (row.timeout !== null) entry.timeout = row.timeout
  return JSON.stringify({ mcpServers: { [row.name]: entry } }, null, 2)
}

/** 不直接渲染 CLI 返回的完整命令、URL、环境变量、请求头或错误正文。 */
export function serverDisplay(row: McpServerRow, store: Store) {
  const { name, enabled } = row
  const session = store.mcpSessionServers?.get(name)
  const config = store.mcpConfigView
  const inactive = row.scope === 'project' && (config.phase !== 'ready' || !config.data.projectConfigTrusted)
  const global = row.scope === 'global'
  const overridden = row.override !== null
  const editable = global && !row.authReadOnly
  const switchable = global && !overridden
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
  const transport = row.url !== null && row.command === null ? 'http' : 'stdio'
  const kind = transport === 'http' ? '远程服务' : '本地命令'
  const canRun = !inactive && store.canPrepareMcpSession && !store.mcpAdapterConflict
  const live = canRun && store.mcpSessionAvailable && !reload && enabled
  const authRequired = session?.state === 'needs sign-in'
  let label = '状态未知'
  let tone: Tone = 'idle'
  let primary: PrimaryAction | null = null
  let attention = false
  let primaryBlocked = ''
  const connected = enabled && !inactive && !reload && !store.mcpAdapterConflict && store.mcpSessionAvailable && session?.state === 'connected'
  if (inactive) {
    label = '项目配置未生效'; attention = true; tone = 'warning'
    primaryBlocked = '项目未受信任，项目级配置不会生效。'
  } else if (reload) {
    label = '待重新加载'; attention = true; tone = 'warning'
    if (store.canPrepareMcpSession) primary = { id: 'reload', label: '重新加载' }
    else primaryBlocked = '请先切回该会话所属项目。'
  } else if (!enabled) {
    label = '已停用'
    if (switchable) primary = { id: 'enable', label: '启用' }
    else primaryBlocked = overridden ? '启停由项目配置决定。' : '项目级配置为只读。'
  } else if (store.mcpAdapterConflict) {
    label = 'MCP 实现冲突'; attention = true; tone = 'danger'
    if (store.canPrepareMcpSession) primary = { id: 'reload', label: '重新加载' }
    else primaryBlocked = '请先切回该会话所属项目。'
  } else if (!store.mcpSessionAvailable) {
    label = '无当前会话'; attention = true; tone = 'warning'
    // 连接状态只能由会话报告：没有会话时唯一能做的是打开一个。
    if (canRun) primary = { id: 'reload', label: '打开会话' }
    else primaryBlocked = store.canPrepareMcpSession ? '当前会话由扩展接管，无法使用内置登录和重连。'
      : '请先切回该会话所属项目。'
  } else if (connected) {
    label = '已连接'; tone = 'success'
    if (canRun) primary = { id: 'reconnect', label: '重新连接' }
  } else if (authRequired) {
    label = '需要授权'; attention = true; tone = 'warning'
    if (!oauth || store.needsMcpAuthConfig(row)) {
      if (editable) primary = { id: 'login', label: '配置认证' }
      primaryBlocked = editable ? '' : '此认证方式无法在表单中安全编辑，请修改原配置文件。'
    } else if (canRun) primary = { id: 'login', label: '前往授权' }
    else primaryBlocked = '请先切回该会话所属项目。'
  } else if (session && ['failed', 'closed', 'disconnected, reconnects on next call'].includes(session.state)) {
    label = session.label; attention = true; tone = 'danger'
    if (canRun) primary = { id: 'reconnect', label: '重新连接' }
    else primaryBlocked = '请先切回该会话所属项目。'
  } else if (session?.state === 'starting' || session?.state === 'connecting') {
    label = session.label; tone = 'accent'
  } else if (store.mcpView.phase === 'requesting') label = '读取中…'
  else if (store.mcpSessionComplete || session?.state === 'disabled') {
    label = '未加载'; attention = true; tone = 'warning'
    if (canRun) primary = { id: 'reload', label: '加载' }
    else primaryBlocked = '请先切回该会话所属项目。'
  } else primary = { id: 'reconnect', label: '刷新状态' }

  if (current?.phase === 'error' && current.configureAuth && editable) {
    primary = { id: 'login', label: '配置认证' }
    primaryBlocked = ''
  }
  const sessionLabel = label
  if (current?.phase === 'preparing' || current?.phase === 'running') {
    label = current.message; tone = 'accent'; primary = null
  } else if (current?.phase === 'uncertain') {
    label = '结果待确认'; tone = 'warning'; attention = true; primary = null
  } else if (current?.phase === 'error') {
    // 命令失败后的结论由回执承载，标签也跟着换掉，避免重连失败后仍显示「已连接」这类陈旧状态。
    label = current.message; tone = 'danger'; attention = true
  }
  // 「刷新状态」不是会话动作，主按钮只承载真正的连接动作；需要刷新时由回执卡的次级入口承担。
  if (primary?.id === 'reconnect' && primary.label === '刷新状态') primary = null

  const menu: ActionItem[] = []
  menu.push({ id: 'copy-json', label: '复制配置 JSON' })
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
  const search = [name, kind, address, row.description ?? ''].join(' ').toLowerCase()
  const exposureLabel = row.exposure === null ? '默认' : exposureOptions.find(opt => opt.value === row.exposure)?.label ?? row.exposure
  return {
    name, enabled, icon, kind, address, auth, label, sessionLabel, tone, primary, primaryBlocked, menu, search, attention,
    connected, count: connected ? session?.tools : null, editable, switchable,
    scope: row.scope === 'project' ? '项目 · 只读' : overridden ? '项目覆盖' : '全局',
    /** 环境变量键与值形态；值本身留在 row 上，只有编辑表单会读取。 */
    variables: Object.entries(row.env).map(([key, value]) => ({ key, shape: shapeOf(value) })),
    headerKeys: Object.keys(row.headers),
    exposure: row.exposure, exposureLabel,
    /** 直出切换的启用条件：全局可写、未被项目覆盖、且整条配置能经表单无损回写。 */
    canEditExposure: editable && !overridden,
    activity: current?.message, uncertain: current?.phase === 'uncertain',
    error: current?.phase === 'error',
    transport, description: row.description, cwd: row.cwd,
    /** 主进程已对飞书 -s <secret> 掩码并截断的启动摘要；页面不拼原始 command + args。 */
    startupLine: row.transport,
    timeoutSeconds: row.timeout,
    copyJson: () => copyableJson(row)
  }
}

export type ServerDisplay = ReturnType<typeof serverDisplay>
export { DEFAULT_EXPOSURE }
