<!-- MCP 服务器区：行内展开详情与工具列表、居中单弹层三视图（模板 / 表单 / JSON 导入）、编辑回填与可取消探测。
     增删由主进程执行官方 `pi mcp add/remove`，启停由主进程改 mcp.json 的 enabled；
     本组件只收集受限字段，不拼命令行、不写配置文件。 -->
<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import AlertDialog from '../../ui/AlertDialog.vue'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import { MCP_CATALOG } from '../../../../shared/mcp-catalog'
import type { McpAddRequest, McpCatalogCategory, McpCatalogEntry } from '../../../../shared/runtime-api'
import type { McpServerRow } from '../stores/resource'
import { useResourceStore } from '../stores/resource'

const resourceStore = useResourceStore()

/** 分类顺序与显示名；`other` 收留配置里存在但不在内置清单中的服务器。 */
const CATEGORIES: readonly { readonly id: McpCatalogCategory | 'other'; readonly label: string }[] = [
  { id: 'files', label: '文件与本地' },
  { id: 'browser', label: '浏览器' },
  { id: 'web', label: '网页' },
  { id: 'search', label: '检索' },
  { id: 'reasoning', label: '推理' },
  { id: 'data', label: '数据' },
  { id: 'platform', label: '平台' },
  { id: 'design', label: '设计' },
  { id: 'other', label: '其它' }
]

const githubPreset = MCP_CATALOG.find(entry => entry.id === 'github')
const otherPresets = MCP_CATALOG.filter(entry => entry.id !== 'github')
const catalogByName = computed(() => new Map(MCP_CATALOG.map((entry) => [entry.name, entry])))

/** 分类归属：优先取内置模板，未收录的归到「其它」，不猜。 */
function categoryOf(name: string): McpCatalogCategory | 'other' {
  return catalogByName.value.get(name)?.category ?? 'other'
}

const query = ref('')
const categoryFilter = ref<string>('all')
const statusFilter = ref<'all' | 'on' | 'off'>('all')
const expandedName = ref<string | null>(null)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'on', label: '已启用' },
  { value: 'off', label: '已停用' }
]

/** 分段控件的取值是 string，这里收敛回联合类型，避免把未知值写进筛选状态。 */
function setStatusFilter(value: string): void {
  statusFilter.value = value === 'on' || value === 'off' ? value : 'all'
}

const configError = computed(() => (
  resourceStore.mcpConfigView.phase === 'error' ? resourceStore.mcpConfigView.error : null
))
const mutateError = computed(() => resourceStore.mcpMutateError)
const inspectError = computed(() => (
  resourceStore.mcpInspectView.phase === 'error' ? resourceStore.mcpInspectView.error : null
))
const inspectData = computed(() => (
  resourceStore.mcpInspectView.phase === 'ready' ? resourceStore.mcpInspectView.data : null
))
const inspecting = computed(() => resourceStore.mcpInspectView.phase === 'inspecting')

function stateLabel(row: McpServerRow): string {
  if (!row.enabled) return '已停用'
  const report = row.report
  if (report === null) return '未探测'
  if (report.state === 'connected') return '探测成功'
  if (report.state === 'needs-auth') return '需登录'
  if (report.error !== null) return '连接失败'
  return report.state
}

function stateTone(row: McpServerRow): string {
  if (!row.enabled) return 'off'
  const report = row.report
  if (report === null) return 'idle'
  if (report.state === 'connected') return 'ok'
  if (report.state === 'needs-auth') return 'warn'
  if (report.error !== null) return 'danger'
  return 'idle'
}

/** 会话列只展示前台绑定的结果，配置改动与 CLI 探测结果独立。 */
function sessionLabel(row: McpServerRow): string {
  if (!resourceStore.mcpSessionAvailable) return '无匹配会话'
  if (projectConfigInactive(row)) return '项目配置未生效'
  if (resourceStore.mcpServerNeedsReload(row.name)) return '待重新加载'
  if (resourceStore.mcpView.phase === 'requesting') return '正在读取…'
  const status = resourceStore.mcpSessionServers?.get(row.name)
  if (status === undefined) return resourceStore.mcpSessionComplete ? '未加载' : '状态未知'
  return status.tools === null ? status.label : `${status.label} · ${status.tools} 个工具`
}

function projectConfigInactive(row: McpServerRow): boolean {
  const listing = resourceStore.mcpConfigView
  return row.scope === 'project' && listing.phase === 'ready' && !listing.data.projectConfigTrusted
}

function rowAction(row: McpServerRow): { action: 'login' | 'reconnect' | 'reload'; label: string } | null {
  if (projectConfigInactive(row) || !resourceStore.canPrepareMcpSession) return null
  const status = resourceStore.mcpSessionServers?.get(row.name)
  const command = resourceStore.mcpCommandView
  if (!row.enabled) {
    return resourceStore.mcpServerNeedsReload(row.name)
      ? { action: 'reload', label: '重新加载会话' } : null
  }
  if (command.phase === 'error' && command.serverName === row.name && command.action === 'reconnect') {
    return { action: 'reconnect', label: '重试连接' }
  }
  if (status?.state === 'needs sign-in' || (status === undefined
    && (row.report?.state === 'needs-auth' || (githubPreset !== undefined && row.url === githubPreset.url)))) {
    return { action: 'login', label: command.phase === 'error' && command.serverName === row.name ? '重试登录' : '登录' }
  }
  if (!resourceStore.mcpSessionAvailable || resourceStore.mcpServerNeedsReload(row.name)
    || (status === undefined && resourceStore.mcpSessionComplete)) {
    return { action: 'reload', label: '重新加载会话' }
  }
  if (status !== undefined && ['closed', 'disconnected, reconnects on next call', 'failed'].includes(status.state)) {
    return { action: 'reconnect', label: '重连' }
  }
  if (command.phase === 'error' && command.serverName === row.name) {
    if (command.action === 'login') return { action: 'login', label: '重试登录' }
    if (command.action === 'reload') return { action: 'reload', label: '重试加载' }
  }
  return null
}

const rowActions = computed(() => new Map(resourceStore.mcpServers.map(row => [row.name, rowAction(row)])))
const statusOutput = computed(() => Array.from(resourceStore.mcpSessionServers?.values() ?? [], row => row.raw).join('\n'))
function runRowAction(row: McpServerRow): void {
  const action = rowActions.value.get(row.name)
  if (action != null) void resourceStore.runMcpServerCommand(action.action, row.name)
}

function activeCommand(name: string) {
  const command = resourceStore.mcpCommandView
  return command.phase !== 'idle' && command.serverName === name ? command : null
}

const mcpCommandBlocked = computed(() => resourceStore.mcpActionBusy || resourceStore.mcpCommandView.phase === 'uncertain'
  || resourceStore.mcpView.phase === 'requesting' || resourceStore.mcpMutateAction !== null)
const mcpWriteBlocked = computed(() => resourceStore.mcpActionBusy || resourceStore.mcpCommandView.phase === 'uncertain'
  || resourceStore.mcpMutateAction !== null)

watch(() => resourceStore.mcpBinding, () => {
  if (!resourceStore.mcpActionBusy) void resourceStore.requestMcpStatus()
}, { immediate: true })
watch(() => resourceStore.mcpCommandView, command => {
  if (command.phase === 'error' || command.phase === 'uncertain') expandedName.value = command.serverName
})

/** 过滤后的行按分类分组；分组只显示有内容的分类，顺序固定。 */
const groups = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const rows = resourceStore.mcpServers.filter((row) => {
    if (statusFilter.value === 'on' && !row.enabled) return false
    if (statusFilter.value === 'off' && row.enabled) return false
    if (categoryFilter.value !== 'all' && categoryOf(row.name) !== categoryFilter.value) return false
    if (keyword === '') return true
    return row.name.toLowerCase().includes(keyword)
      || (row.description ?? '').toLowerCase().includes(keyword)
      || (row.transport ?? '').toLowerCase().includes(keyword)
  })
  return CATEGORIES
    .map((category) => ({
      ...category,
      rows: rows.filter((row) => categoryOf(row.name) === category.id)
    }))
    .filter((group) => group.rows.length > 0)
})

const categoryCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const row of resourceStore.mcpServers) {
    const id = categoryOf(row.name)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return counts
})

/** 表格分类条只渲染有服务器的分类；单分类或少条目时隐藏以减少噪音。 */
const filterCategories = computed(() => CATEGORIES.filter((category) => (categoryCounts.value.get(category.id) ?? 0) > 0))
const showCategoryBar = computed(() => filterCategories.value.length > 1 && resourceStore.mcpServers.length > 2)
const showGroupHeaders = computed(() => groups.value.length > 1 && categoryFilter.value === 'all')

const installedNames = computed(() => new Set(resourceStore.mcpServers.map((row) => row.name)))

function toggleExpanded(name: string): void {
  expandedName.value = expandedName.value === name ? null : name
}

function formatEnvSummary(env: Readonly<Record<string, string>>): string {
  return Object.entries(env).map(([key, value]) => `${key}=${value}`).join(', ')
}

function onInspectClick(): void {
  if (inspecting.value) void resourceStore.cancelInspection()
  else void resourceStore.inspectServers()
}

/* ── 居中单弹层三视图（模板 / 表单 / JSON） ───────────────── */
type EditorMode = 'catalog' | 'form' | 'json'
type HttpAuthMode = 'env' | 'token' | 'none'

const editorOpen = ref(false)
const editorPanel = ref<HTMLElement | null>(null)
const editorMode = ref<EditorMode>('catalog')
const editingName = ref<string | null>(null)
const fromCatalog = ref(false)
const catalogNotice = ref<string | null>(null)
const formError = ref<string | null>(null)
const jsonText = ref('')
const jsonError = ref<string | null>(null)
const jsonImporting = ref(false)

const form = reactive({
  name: '',
  kind: 'stdio' as 'stdio' | 'http',
  command: 'npx',
  argsText: '',
  url: '',
  httpAuth: 'env' as HttpAuthMode,
  bearerEnv: '',
  bearerToken: '',
  extraHeaders: {} as Record<string, string>,
  exposure: 'codemode',
  description: '',
  env: [] as { key: string; value: string }[]
})

useDialogFocus(() => editorOpen.value, editorPanel)

const httpAuthOptions = [
  { value: 'env', label: '环境变量' },
  { value: 'token', label: '直接填 Token' },
  { value: 'none', label: '无 / OAuth' }
]

const exposureOptions = [
  { value: 'codemode', label: 'codemode' },
  { value: 'deferred', label: 'deferred' },
  { value: 'direct', label: 'direct' },
  { value: 'hidden', label: 'hidden' }
]

const modeOptions = [
  { value: 'catalog', label: '添加方式' },
  { value: 'form', label: '自定义' },
  { value: 'json', label: 'JSON 导入' }
]

function setEditorMode(value: string): void {
  if (editingName.value !== null) return
  editorMode.value = value === 'form' || value === 'json' ? value : 'catalog'
  fromCatalog.value = false
  catalogNotice.value = null
  formError.value = null
  jsonError.value = null
}

function openCustom(kind: 'http' | 'stdio'): void {
  resetForm()
  setEditorMode('form')
  form.kind = kind
  if (kind === 'http') form.httpAuth = 'none'
}

function setKind(value: string): void {
  form.kind = value === 'http' ? 'http' : 'stdio'
}

function setHttpAuth(value: string): void {
  form.httpAuth = value === 'token' || value === 'none' ? value : 'env'
}

function resetForm(): void {
  form.name = ''
  form.kind = 'stdio'
  form.command = 'npx'
  form.argsText = ''
  form.url = ''
  form.httpAuth = 'env'
  form.bearerEnv = ''
  form.bearerToken = ''
  form.extraHeaders = {}
  form.exposure = 'codemode'
  form.description = ''
  form.env = []
  formError.value = null
  jsonError.value = null
}

function openAddDialog(): void {
  resetForm()
  editingName.value = null
  fromCatalog.value = false
  catalogNotice.value = null
  editorMode.value = 'catalog'
  editorOpen.value = true
}

/** 从内置模板切到表单：预填启动方式，保留返回模板入口。 */
function pickCatalogEntry(entry: McpCatalogEntry): void {
  resetForm()
  form.name = entry.name
  form.kind = entry.transport
  form.command = entry.command ?? ''
  form.argsText = entry.args.join('\n')
  form.url = entry.url ?? ''
  form.httpAuth = entry.bearerTokenEnvVar !== null ? 'env' : 'none'
  form.bearerEnv = entry.bearerTokenEnvVar ?? ''
  form.description = entry.description
  fromCatalog.value = true
  catalogNotice.value = entry.requires
  editorMode.value = 'form'
}

function backToCatalog(): void {
  editorMode.value = 'catalog'
  fromCatalog.value = false
  catalogNotice.value = null
  formError.value = null
}

/** 从列表行进入编辑模式：只对全局条目回填已有字段，完整保留原有鉴权与请求头。 */
function openEdit(row: McpServerRow): void {
  resetForm()
  editingName.value = row.name
  fromCatalog.value = false
  catalogNotice.value = null
  form.name = row.name
  form.kind = row.url !== null && row.command === null ? 'http' : 'stdio'
  form.command = row.command ?? 'npx'
  form.argsText = row.args.join('\n')
  form.url = row.url ?? ''

  const extra: Record<string, string> = {}
  let authHeader: string | null = null
  for (const [key, value] of Object.entries(row.headers)) {
    if (key.toLowerCase() === 'authorization') authHeader = value
    else extra[key] = value
  }
  form.extraHeaders = extra
  if (row.bearerTokenEnvVar !== null) {
    form.httpAuth = 'env'
    form.bearerEnv = row.bearerTokenEnvVar
  } else if (authHeader !== null && /^Bearer\s+(.+)$/i.test(authHeader.trim())) {
    form.httpAuth = 'token'
    form.bearerToken = /^Bearer\s+(.+)$/i.exec(authHeader.trim())?.[1]?.trim() ?? ''
  } else {
    form.httpAuth = 'none'
  }

  form.description = row.description ?? ''
  form.exposure = row.exposure !== null && exposureOptions.some((opt) => opt.value === row.exposure)
    ? row.exposure
    : 'codemode'
  form.env = Object.entries(row.env).map(([key, value]) => ({ key, value }))
  editorMode.value = 'form'
  editorOpen.value = true
}

function addEnvRow(key = '', value = ''): void {
  form.env.push({ key, value })
}

function removeEnvRow(index: number): void {
  form.env.splice(index, 1)
}

function buildRequestFromForm(): McpAddRequest | string {
  const name = (editingName.value ?? form.name).trim()
  if (name === '') return '先填服务器名。'
  if (!/^[A-Za-z0-9_-]+$/.test(name)) return '服务器名只能包含字母、数字、下划线与连字符。'
  const exposure = form.exposure === '' ? null : form.exposure
  const description = form.description.trim() === '' ? null : form.description.trim()

  if (form.kind === 'http') {
    const url = form.url.trim()
    if (!/^https?:\/\//i.test(url)) return '服务地址必须是 http 或 https URL。'
    const headers: Record<string, string> = { ...form.extraHeaders }
    let bearerTokenEnvVar: string | null = null
    if (form.httpAuth === 'env') {
      bearerTokenEnvVar = form.bearerEnv.trim() === '' ? null : form.bearerEnv.trim()
    } else if (form.httpAuth === 'token') {
      const token = form.bearerToken.trim()
      if (token === '') return '请填写访问令牌（Token），或改选环境变量 / 无鉴权。'
      headers.Authorization = `Bearer ${token}`
    }
    return {
      name,
      transport: {
        kind: 'http',
        url,
        headers,
        bearerTokenEnvVar
      },
      exposure,
      description
    }
  }

  const command = form.command.trim()
  if (command === '') return 'stdio 服务器需要一条命令。'
  const env: Record<string, string> = {}
  for (const row of form.env) {
    const key = row.key.trim()
    if (key === '') continue
    env[key] = row.value
  }
  return {
    name,
    transport: {
      kind: 'stdio',
      command,
      args: form.argsText.split('\n').map((line) => line.trim()).filter((line) => line !== ''),
      cwd: null,
      env
    },
    exposure,
    description
  }
}

async function submitForm(): Promise<void> {
  const request = buildRequestFromForm()
  if (typeof request === 'string') {
    formError.value = request
    return
  }
  formError.value = null
  const done = await resourceStore.submitMcpServer(request)
  if (done) {
    editorOpen.value = false
    expandedName.value = request.name
    query.value = ''
    categoryFilter.value = 'all'
    statusFilter.value = 'all'
    await nextTick()
    document.getElementById(`mcp-server-${request.name}`)?.focus()
    return
  }
  formError.value = resourceStore.mcpMutateError?.message ?? '写入失败，请重试。'
}

interface ParsedJsonEntry {
  readonly name: string
  readonly config: Record<string, unknown>
}

/** 解析粘贴的 JSON：兼容 mcpServers 整段、单个对象及 `{ 名称: 配置 }` 映射。 */
function parseJsonEntries(raw: string): ParsedJsonEntry[] | string {
  const text = raw.trim()
  if (text === '') return '先粘贴 JSON 再操作。'
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (error) {
    return `JSON 解析失败：${error instanceof Error ? error.message : String(error)}`
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return '顶层必须是 JSON 对象。'
  }
  const record = data as Record<string, unknown>
  const entries: ParsedJsonEntry[] = []
  const servers = record.mcpServers
  if (typeof servers === 'object' && servers !== null && !Array.isArray(servers)) {
    for (const [name, value] of Object.entries(servers as Record<string, unknown>)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        entries.push({ name, config: value as Record<string, unknown> })
      }
    }
  } else if (typeof record.command === 'string' || typeof record.url === 'string') {
    entries.push({
      name: typeof record.name === 'string' && record.name.trim() !== '' ? record.name.trim() : 'mcp-server',
      config: record
    })
  } else {
    for (const [name, value] of Object.entries(record)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        entries.push({ name, config: value as Record<string, unknown> })
      }
    }
  }
  if (entries.length === 0) return '未识别到有效服务器配置。'
  return entries
}

function buildRequestFromJsonEntry(entry: ParsedJsonEntry): McpAddRequest | string {
  const name = entry.name.trim()
  if (!/^[A-Za-z0-9_-]+$/.test(name)) {
    return `服务器名 "${name}" 不合法（仅允许字母、数字、下划线与连字符）。`
  }
  const cfg = entry.config
  const command = typeof cfg.command === 'string' ? cfg.command.trim() : ''
  const url = typeof cfg.url === 'string' ? cfg.url.trim() : ''
  const description = typeof cfg.description === 'string' && cfg.description.trim() !== ''
    ? cfg.description.trim()
    : null
  const exposure = typeof cfg.exposure === 'string' && exposureOptions.some((opt) => opt.value === cfg.exposure)
    ? cfg.exposure
    : 'codemode'

  if (url !== '' && command === '') {
    if (!/^https?:\/\//i.test(url)) return `"${name}" 的 url 必须是 http 或 https。`
    const bearer = typeof cfg.bearerTokenEnvVar === 'string' && cfg.bearerTokenEnvVar.trim() !== ''
      ? cfg.bearerTokenEnvVar.trim()
      : (/\$\{(\w+)\}/.exec(
        typeof cfg.headers === 'object' && cfg.headers !== null
          ? String((cfg.headers as Record<string, unknown>).Authorization ?? '')
          : ''
      )?.[1] ?? null)
    return {
      name,
      transport: { kind: 'http', url, headers: {}, bearerTokenEnvVar: bearer },
      exposure,
      description
    }
  }

  if (command === '') return `"${name}" 缺少 command 或 url。`
  const args = Array.isArray(cfg.args) ? cfg.args.filter((item): item is string => typeof item === 'string') : []
  const env: Record<string, string> = {}
  if (typeof cfg.env === 'object' && cfg.env !== null && !Array.isArray(cfg.env)) {
    for (const [key, value] of Object.entries(cfg.env as Record<string, unknown>)) {
      if (key.trim() !== '') env[key.trim()] = String(value)
    }
  }
  return {
    name,
    transport: { kind: 'stdio', command, args, cwd: null, env },
    exposure,
    description
  }
}

function fillFormFromJson(): void {
  const parsed = parseJsonEntries(jsonText.value)
  if (typeof parsed === 'string') {
    jsonError.value = parsed
    return
  }
  const first = parsed[0]
  if (first === undefined) return
  const request = buildRequestFromJsonEntry(first)
  if (typeof request === 'string') {
    jsonError.value = request
    return
  }
  resetForm()
  form.name = request.name
  form.description = request.description ?? ''
  form.exposure = request.exposure ?? 'codemode'
  if (request.transport.kind === 'http') {
    form.kind = 'http'
    form.url = request.transport.url
    form.bearerEnv = request.transport.bearerTokenEnvVar ?? ''
  } else {
    form.kind = 'stdio'
    form.command = request.transport.command
    form.argsText = request.transport.args.join('\n')
    form.env = Object.entries(request.transport.env).map(([key, value]) => ({ key, value }))
  }
  fromCatalog.value = false
  catalogNotice.value = parsed.length > 1 ? `共识别 ${parsed.length} 条，已将第一条填入表单` : null
  editorMode.value = 'form'
}

/** 批量直接导入：先全部校验，再按顺序调用官方添加通道。 */
async function importJsonDirect(): Promise<void> {
  if (jsonImporting.value || resourceStore.mcpMutateAction !== null) return
  const parsed = parseJsonEntries(jsonText.value)
  if (typeof parsed === 'string') {
    jsonError.value = parsed
    return
  }
  const requests: McpAddRequest[] = []
  for (const item of parsed) {
    const req = buildRequestFromJsonEntry(item)
    if (typeof req === 'string') {
      jsonError.value = req
      return
    }
    requests.push(req)
  }

  jsonError.value = null
  jsonImporting.value = true
  try {
    for (const req of requests) {
      const done = await resourceStore.submitMcpServer(req)
      if (!done) {
        jsonError.value = `导入 "${req.name}" 失败：${resourceStore.mcpMutateError?.message ?? '未知错误'}`
        return
      }
    }
    editorOpen.value = false
  } finally {
    jsonImporting.value = false
  }
}

/* ── 删除与启停 ─────────────────────────────────────────── */
const removeTarget = ref<string | null>(null)

async function confirmRemove(): Promise<void> {
  const name = removeTarget.value
  if (name === null) return
  const done = await resourceStore.deleteMcpServer(name)
  if (done) {
    if (expandedName.value === name) expandedName.value = null
    removeTarget.value = null
  }
}

async function toggle(row: McpServerRow): Promise<void> {
  await resourceStore.toggleMcpServer(row.name, !row.enabled)
}

watch(
  () => resourceStore.mcpInspectView,
  (view) => {
    if (view.phase !== 'ready') return
    const firstIssue = resourceStore.mcpServers.find(
      (row) => row.enabled && row.report !== null && (row.report.state === 'needs-auth' || row.report.error !== null)
    )
    if (firstIssue !== undefined) expandedName.value = firstIssue.name
  }
)

watch(editorOpen, (open) => {
  if (!open) {
    editingName.value = null
    fromCatalog.value = false
    catalogNotice.value = null
    formError.value = null
    jsonError.value = null
  }
})
</script>

<template>
  <section class="settings-section mcp-section" aria-labelledby="mcp-servers-title">
    <header class="mcp-section__head">
      <div class="mcp-section__title-row">
        <h2 id="mcp-servers-title" class="panel-section-title">MCP 服务器</h2>
        <span class="mcp-count">{{ resourceStore.mcpServers.length }} 项</span>
      </div>
      <div class="mcp-section__actions">
        <AppButton variant="compact" @click="onInspectClick">
          {{ inspecting ? '取消探测' : inspectError !== null ? '重试探测连接' : '探测连接' }}
        </AppButton>
        <AppButton variant="primary" :disabled="mcpWriteBlocked" @click="openAddDialog">添加服务器</AppButton>
      </div>
    </header>

    <div class="mcp-toolbar">
      <input
        v-model="query"
        class="text-control mcp-search"
        type="search"
        placeholder="过滤名称或命令"
        aria-label="过滤 MCP 服务器"
      >
      <AppSegmented
        id="mcp-status-filter"
        :model-value="statusFilter"
        @update:model-value="setStatusFilter"
        label="按启用状态筛选"
        :options="statusOptions"
      />
      <span class="spacer" />
      <span v-if="resourceStore.mcpMutateAction !== null" class="hint-text">正在写入…</span>
    </div>

    <div v-if="showCategoryBar" class="mcp-cats" role="group" aria-label="按分类筛选">
      <button
        type="button"
        class="mcp-cat"
        :class="{ 'is-on': categoryFilter === 'all' }"
        :aria-pressed="categoryFilter === 'all'"
        @click="categoryFilter = 'all'"
      >
        全部<span class="mcp-cat__n">{{ resourceStore.mcpServers.length }}</span>
      </button>
      <button
        v-for="category in filterCategories"
        :key="category.id"
        type="button"
        class="mcp-cat"
        :class="{ 'is-on': categoryFilter === category.id }"
        :aria-pressed="categoryFilter === category.id"
        @click="categoryFilter = category.id"
      >
        {{ category.label }}<span class="mcp-cat__n">{{ categoryCounts.get(category.id) ?? 0 }}</span>
      </button>
    </div>

    <p v-if="configError !== null" role="alert" class="status-notice status-notice-error">
      {{ configError.message }}
    </p>
    <p v-if="mutateError !== null" role="alert" class="status-notice status-notice-error">
      {{ mutateError.message }}
    </p>
    <p v-if="inspectError !== null" role="alert" class="status-notice status-notice-error">
      {{ inspectError.message }}
    </p>

    <div v-if="groups.length > 0" class="mcp-table-wrap">
      <table class="mcp-table">
        <colgroup>
          <col style="width: 24px">
          <col style="width: 152px">
          <col style="width: 104px">
          <col>
          <col style="width: 148px">
          <col style="width: 72px">
          <col style="width: 56px">
          <col style="width: 200px">
        </colgroup>
        <thead>
          <tr>
            <th />
            <th>名称</th>
            <th>连接探测</th>
            <th>传输</th>
            <th>当前会话</th>
            <th>来源</th>
            <th>启用</th>
            <th />
          </tr>
        </thead>
        <tbody v-for="group in groups" :key="group.id">
          <tr v-if="showGroupHeaders" class="mcp-group-row">
            <th :colspan="8" scope="colgroup">
              <span>{{ group.label }}（{{ group.rows.length }}）</span>
            </th>
          </tr>
          <template v-for="row in group.rows" :key="row.name">
            <tr
              class="mcp-row"
              :class="{ 'is-expanded': expandedName === row.name }"
              :data-off="!row.enabled"
              @click="toggleExpanded(row.name)"
            >
              <td><span class="status-dot" :class="`mcp-dot-${stateTone(row)}`" /></td>
              <td class="mcp-cell-name">
                <button
                  :id="`mcp-server-${row.name}`"
                  type="button"
                  class="mcp-name-btn"
                  :aria-expanded="expandedName === row.name"
                  @click.stop="toggleExpanded(row.name)"
                >
                  {{ row.name }}
                </button>
              </td>
              <td>
                <span
                  class="chip"
                  :class="{
                    'chip-ok': stateTone(row) === 'ok',
                    'chip-warn': stateTone(row) === 'warn',
                    'chip-danger': stateTone(row) === 'danger'
                  }"
                >
                  {{ stateLabel(row) }}
                </span>
              </td>
              <td>
                <span class="mcp-transport font-mono">{{ row.transport ?? '—' }}</span>
              </td>
              <td aria-live="polite" class="text-desk-muted">{{ sessionLabel(row) }}</td>
              <td><span class="chip">{{ row.scope === 'global' ? '全局' : '项目' }}</span></td>
              <td @click.stop>
                <button
                  type="button"
                  v-if="row.scope === 'global' && row.override === null"
                  role="switch"
                  class="mcp-switch"
                  :class="{ 'is-on': row.enabled }"
                  :aria-checked="row.enabled"
                  :aria-label="`${row.enabled ? '停用' : '启用'} ${row.name}`"
                  :disabled="mcpWriteBlocked"
                  @click="toggle(row)"
                >
                  <span aria-hidden="true" />
                </button>
                <span v-else class="hint-text">只读</span>
              </td>
              <td @click.stop>
                <span class="mcp-row-actions">
                  <AppButton
                    v-if="rowActions.get(row.name)"
                    variant="primary"
                    :disabled="mcpCommandBlocked"
                    @click="runRowAction(row)"
                  >
                    {{ rowActions.get(row.name)?.label }}
                  </AppButton>
                  <AppButton
                    v-if="row.scope === 'global'"
                    variant="compact"
                    :disabled="mcpWriteBlocked"
                    @click="openEdit(row)"
                  >
                    编辑
                  </AppButton>
                  <AppButton
                    v-if="row.scope === 'global'"
                    variant="compact"
                    :disabled="mcpWriteBlocked"
                    @click="removeTarget = row.name"
                  >
                    移除
                  </AppButton>
                </span>
              </td>
            </tr>

            <tr v-if="expandedName === row.name || activeCommand(row.name)" class="mcp-detail-row">
              <td :colspan="8">
                <div class="mcp-detail-box">
                  <pre v-if="row.report?.error" class="mcp-detail-error">{{ row.report.error }}</pre>
                  <div class="mcp-detail-meta">
                    <span><strong>传输：</strong><span class="font-mono">{{ row.transport ?? '—' }}</span></span>
                    <span v-if="row.exposure !== null"><strong>暴露：</strong>{{ row.exposure }}</span>
                    <span v-if="Object.keys(row.env).length > 0">
                      <strong>环境变量：</strong><span class="font-mono">{{ formatEnvSummary(row.env) }}</span>
                    </span>
                    <span v-if="row.description !== null"><strong>说明：</strong>{{ row.description }}</span>
                    <span v-if="row.override !== null"><strong>项目覆盖：</strong><span class="font-mono">{{ row.override }}</span></span>
                  </div>
                  <div v-if="row.report !== null && row.report.tools.length > 0" class="mcp-tools-list">
                    <span v-for="tool in row.report.tools" :key="tool" class="mcp-tool-pill">{{ tool }}</span>
                  </div>
                  <div v-if="activeCommand(row.name)" class="mcp-detail-actions">
                    <p role="status" class="hint-text">{{ activeCommand(row.name)?.message }}</p>
                    <AppButton
                      v-if="activeCommand(row.name)?.phase === 'uncertain'"
                      variant="compact"
                      :disabled="resourceStore.mcpView.phase === 'requesting'"
                      @click="resourceStore.requestMcpStatus()"
                    >
                      刷新会话状态
                    </AppButton>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-else class="mcp-empty">
      <p class="mcp-empty__title">{{ resourceStore.mcpServers.length === 0 ? '暂无 MCP 服务器' : '无匹配服务器' }}</p>
      <span class="mcp-empty__actions">
        <AppButton variant="primary" :disabled="mcpWriteBlocked" @click="openAddDialog">添加服务器</AppButton>
      </span>
    </div>

    <details class="technical-detail">
      <summary>当前会话诊断</summary>
      <div class="mcp-detail-actions">
        <AppButton
          variant="compact"
          :disabled="!resourceStore.mcpSessionAvailable || resourceStore.mcpActionBusy || resourceStore.mcpView.phase === 'requesting'"
          @click="resourceStore.requestMcpStatus()"
        >
          {{ resourceStore.mcpView.phase === 'requesting' ? '正在读取…' : '刷新会话状态' }}
        </AppButton>
        <p v-if="resourceStore.mcpView.phase === 'error'" role="status" class="hint-text">暂时无法读取当前会话状态。</p>
        <p v-else-if="!resourceStore.mcpSessionAvailable" class="hint-text">请打开当前项目的会话。</p>
      </div>
      <pre v-if="statusOutput" class="technical-detail-text">{{ statusOutput }}</pre>
    </details>

    <details v-if="inspectData !== null && (inspectData.note !== null || inspectData.configErrors.length > 0)" class="technical-detail">
      <summary class="text-2xs text-desk-muted">探测说明</summary>
      <p v-if="inspectData.note !== null" class="mt-1 text-xs">{{ inspectData.note }}</p>
      <pre v-if="inspectData.configErrors.length > 0" class="technical-detail-text">{{ inspectData.configErrors.join('\n') }}</pre>
    </details>

    <!-- 居中单弹层三视图：模板 / 表单 / JSON -->
    <Teleport to="body">
      <div v-if="editorOpen" class="dialog-overlay" @click.self="editorOpen = false">
        <div ref="editorPanel" class="dialog-panel mcp-editor" role="dialog" aria-modal="true" aria-labelledby="mcp-editor-title">
          <div class="dialog-header">
            <h3 id="mcp-editor-title" class="dialog-title">
              {{ editingName !== null ? `编辑 ${editingName}` : '添加 MCP 服务器' }}
            </h3>
            <AppSegmented
              v-if="editingName === null"
              id="mcp-editor-mode"
              :model-value="editorMode"
              @update:model-value="setEditorMode"
              label="添加方式"
              :options="modeOptions"
            />
          </div>

          <div class="dialog-body">
            <div v-if="editorMode === 'catalog'" class="mcp-catalog-list scroll-area">
              <div class="flex flex-wrap gap-2">
                <AppButton v-if="githubPreset" variant="primary" @click="pickCatalogEntry(githubPreset)">GitHub 预设</AppButton>
                <AppButton @click="openCustom('http')">远程 URL</AppButton>
                <AppButton @click="openCustom('stdio')">本地命令</AppButton>
              </div>
              <article v-for="entry in otherPresets" :key="entry.id" class="mcp-catalog-item">
                <span class="mcp-card__mark" aria-hidden="true">{{ entry.name.slice(0, 1).toUpperCase() }}</span>
                <div class="mcp-catalog-item__info">
                  <div class="mcp-catalog-item__head">
                    <span class="mcp-card__name">{{ entry.name }}</span>
                    <span class="chip">{{ entry.transport }}</span>
                    <span v-if="installedNames.has(entry.name)" class="chip chip-ok">已添加</span>
                  </div>
                  <p class="mcp-catalog-item__desc">{{ entry.description }}</p>
                </div>
                <AppButton
                  :variant="installedNames.has(entry.name) ? 'compact' : 'primary'"
                  @click="pickCatalogEntry(entry)"
                >
                  {{ installedNames.has(entry.name) ? '覆盖' : '添加' }}
                </AppButton>
              </article>
            </div>

            <template v-else-if="editorMode === 'form'">
              <p v-if="catalogNotice !== null" class="mcp-form__notice">{{ catalogNotice }}</p>

              <div class="mcp-form__row">
                <label class="field-label">
                  名称
                  <input
                    v-model="form.name"
                    class="text-control font-mono"
                    :disabled="editingName !== null"
                    placeholder="mcp-server"
                  >
                </label>
                <label class="field-label">
                  传输
                  <AppSegmented
                    id="mcp-form-kind"
                    :model-value="form.kind"
                    @update:model-value="setKind"
                    label="传输方式"
                    :options="[{ value: 'stdio', label: 'stdio' }, { value: 'http', label: 'HTTP' }]"
                  />
                </label>
              </div>

              <template v-if="form.kind === 'stdio'">
                <label class="field-label">
                  命令
                  <input v-model="form.command" class="text-control font-mono" placeholder="npx">
                </label>
                <label class="field-label">
                  参数（每行一个）
                  <textarea v-model="form.argsText" class="text-control font-mono mcp-form__rows" spellcheck="false" />
                </label>
                <div class="mcp-form__env-head">
                  <span class="field-label">环境变量</span>
                  <AppButton variant="compact" @click="addEnvRow()">+ 添加</AppButton>
                </div>
                <div v-for="(row, index) in form.env" :key="index" class="mcp-form__env">
                  <input v-model="row.key" class="text-control font-mono" placeholder="KEY">
                  <input v-model="row.value" class="text-control font-mono" placeholder="VALUE">
                  <AppButton variant="compact" @click="removeEnvRow(index)">删</AppButton>
                </div>
              </template>

              <template v-else>
                <label class="field-label">
                  URL
                  <input v-model="form.url" class="text-control font-mono" placeholder="https://example.com/mcp/">
                </label>
                <label class="field-label">
                  鉴权方式
                  <AppSegmented
                    id="mcp-form-http-auth"
                    :model-value="form.httpAuth"
                    @update:model-value="setHttpAuth"
                    label="HTTP 鉴权方式"
                    :options="httpAuthOptions"
                  />
                </label>
                <label v-if="form.httpAuth === 'env'" class="field-label">
                  Bearer 环境变量名
                  <input v-model="form.bearerEnv" class="text-control font-mono" placeholder="GITHUB_TOKEN">
                </label>
                <label v-else-if="form.httpAuth === 'token'" class="field-label">
                  访问令牌（Token）
                  <input v-model="form.bearerToken" type="password" class="text-control font-mono" placeholder="粘贴 PAT 或 Bearer Token">
                </label>
              </template>

              <details class="mcp-advanced">
                <summary>高级选项</summary>
                <div class="mcp-advanced__body">
                  <label class="field-label">
                    说明
                    <input v-model="form.description" class="text-control" placeholder="这套工具能做什么">
                  </label>
                  <label class="field-label">
                    暴露方式
                    <AppSegmented id="mcp-form-exposure" v-model="form.exposure" label="暴露方式" :options="exposureOptions" />
                  </label>
                </div>
              </details>

              <p v-if="formError !== null" role="alert" class="status-notice status-notice-error">{{ formError }}</p>
            </template>

            <template v-else>
              <label class="field-label">
                粘贴 JSON（支持单条或 mcpServers）
                <textarea
                  v-model="jsonText"
                  class="text-control font-mono mcp-form__json"
                  spellcheck="false"
                  placeholder='{ "mcpServers": { "filesystem": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path"] } } }'
                />
              </label>
              <p v-if="jsonError !== null" role="alert" class="status-notice status-notice-error">{{ jsonError }}</p>
            </template>
          </div>

          <div class="dialog-footer">
            <AppButton v-if="editorMode === 'form' && fromCatalog" class="mcp-back-btn" @click="backToCatalog">
              ← 返回
            </AppButton>
            <AppButton @click="editorOpen = false">
              {{ editorMode === 'catalog' ? '关闭' : '取消' }}
            </AppButton>
            <template v-if="editorMode === 'form'">
              <AppButton
                variant="primary"
                :disabled="resourceStore.mcpMutateAction !== null"
                @click="submitForm"
              >
                {{ editingName !== null ? '保存' : '添加' }}
              </AppButton>
            </template>
            <template v-else-if="editorMode === 'json'">
              <AppButton :disabled="jsonImporting" @click="fillFormFromJson">填入表单</AppButton>
              <AppButton
                variant="primary"
                :disabled="jsonImporting || resourceStore.mcpMutateAction !== null"
                @click="importJsonDirect"
              >
                {{ jsonImporting ? '正在导入…' : '导入' }}
              </AppButton>
            </template>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <AlertDialog
        :open="removeTarget !== null"
        title="移除 MCP 服务器？"
        description="这条配置会从 mcp.json 删除，正在使用它的会话重新加载后失去这些工具。已保存的 OAuth 凭据不会被删除。"
        :detail="removeTarget === null ? '' : `mcpServers.${removeTarget}`"
        confirm-label="移除"
        :confirm-disabled="resourceStore.mcpMutateAction !== null"
        @confirm="confirmRemove"
        @cancel="removeTarget = null"
      />
    </Teleport>
  </section>
</template>

<style scoped>
.spacer {
  margin-left: auto;
}
.chip-ok {
  border-color: color-mix(in srgb, var(--color-desk-success) 40%, var(--color-desk-line));
  background: var(--color-desk-success-soft);
  color: var(--color-desk-success);
}
.chip-danger {
  border-color: color-mix(in srgb, var(--color-desk-danger) 40%, var(--color-desk-line));
  background: var(--color-desk-danger-soft);
  color: var(--color-desk-danger);
}
.chip-warn {
  border-color: color-mix(in srgb, var(--color-desk-warning) 40%, var(--color-desk-line));
  background: var(--color-desk-warning-soft);
  color: var(--color-desk-warning);
}
.mcp-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
.mcp-section__title-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.mcp-count {
  font-size: 0.75rem;
  color: var(--color-desk-muted);
  font-variant-numeric: tabular-nums;
}
.mcp-section__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-left: auto;
}
.mcp-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.mcp-search {
  max-width: 15rem;
}
.mcp-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.5rem;
}
.mcp-cat {
  display: inline-flex;
  align-items: center;
  gap: 0.3125rem;
  height: 1.5rem;
  padding: 0 0.5625rem;
  border-radius: 999px;
  border: 1px solid var(--color-desk-line);
  background: var(--color-desk-surface);
  color: var(--color-desk-muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition: background 140ms cubic-bezier(0.32, 0.72, 0, 1),
    color 140ms cubic-bezier(0.32, 0.72, 0, 1),
    border-color 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-cat:hover {
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-ink);
}
.mcp-cat.is-on {
  background: var(--color-desk-ink);
  border-color: var(--color-desk-ink);
  color: var(--color-desk-surface);
}
.mcp-cat__n {
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}
.mcp-table-wrap {
  margin-top: 0.625rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  overflow-x: auto;
}
.mcp-table {
  width: 100%;
  min-width: 790px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.8125rem;
}
.mcp-table th {
  padding: 0.375rem 0.625rem;
  text-align: left;
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-desk-muted);
  background: var(--color-desk-surface-subtle);
  border-bottom: 1px solid var(--color-desk-line);
  white-space: nowrap;
}
.mcp-table td {
  padding: 0.4375rem 0.625rem;
  vertical-align: middle;
}
.mcp-table .chip {
  white-space: nowrap;
}
.mcp-row {
  cursor: pointer;
  box-shadow: inset 0 -1px 0 var(--color-desk-line);
  transition: background 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-row:hover,
.mcp-row.is-expanded {
  background: var(--color-desk-surface-subtle);
}
.mcp-row[data-off='true'] td:not(.mcp-cell-name) {
  color: var(--color-desk-muted);
}
.mcp-group-row th {
  padding: 0.25rem 0.625rem;
  background: color-mix(in srgb, var(--color-desk-surface-subtle) 70%, var(--color-desk-surface));
  border-bottom: 1px solid var(--color-desk-line);
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-desk-muted);
  text-align: left;
}
.mcp-cell-name {
  overflow: hidden;
  white-space: nowrap;
}
.mcp-name-btn {
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 580;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.mcp-transport {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-desk-muted);
}
.mcp-row-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.25rem;
}
.mcp-detail-row td {
  padding: 0;
  background: var(--color-desk-canvas-sunken);
  box-shadow: inset 0 -1px 0 var(--color-desk-line);
}
.mcp-detail-box {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.625rem 0.875rem 0.625rem 2.25rem;
  font-size: 0.75rem;
}
.mcp-detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem 1.125rem;
  color: var(--color-desk-muted);
}
.mcp-detail-meta strong {
  font-weight: 560;
  color: var(--color-desk-ink);
}
.mcp-detail-error {
  margin: 0;
  padding: 0.375rem 0.5625rem;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-danger-soft);
  color: var(--color-desk-danger);
  font-family: var(--font-mono);
  font-size: 0.71875rem;
  white-space: pre-wrap;
  word-break: break-word;
}
.mcp-detail-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.mcp-tools-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}
.mcp-tool-pill {
  padding: 0.0625rem 0.375rem;
  border-radius: 4px;
  border: 1px solid var(--color-desk-line);
  background: var(--color-desk-surface);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  color: var(--color-desk-ink);
}
.mcp-dot-ok {
  background: var(--color-desk-success);
}
.mcp-dot-danger {
  background: var(--color-desk-danger);
}
.mcp-dot-warn {
  background: var(--color-desk-warning);
}
.mcp-dot-idle,
.mcp-dot-off {
  background: var(--color-desk-line-strong);
}
.mcp-switch {
  position: relative;
  width: 2rem;
  height: 1.125rem;
  flex: none;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--color-desk-line-strong);
  background: var(--color-desk-surface-subtle);
  cursor: pointer;
  transition: background 140ms cubic-bezier(0.32, 0.72, 0, 1),
    border-color 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-switch span {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  background: var(--color-desk-surface);
  box-shadow: 0 1px 2px rgb(0 0 0 / 28%);
  transition: transform 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-switch.is-on {
  background: var(--color-desk-accent);
  border-color: var(--color-desk-accent);
}
.mcp-switch.is-on span {
  transform: translateX(0.875rem);
  background: #fff;
}
.mcp-switch:disabled {
  opacity: 0.42;
  cursor: default;
}
.mcp-switch:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 2px;
}
.mcp-empty {
  margin-top: 0.625rem;
  padding: 1.25rem;
  border: 1px dashed var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  text-align: center;
  background: var(--color-desk-surface-subtle);
}
.mcp-empty__title {
  font-size: 0.8125rem;
  font-weight: 600;
}
.mcp-empty__actions {
  display: flex;
  justify-content: center;
  margin-top: 0.625rem;
}
/* 单弹层三视图 */
.mcp-editor {
  max-width: 38rem;
}
.mcp-catalog-list {
  display: grid;
  gap: 0.5rem;
  max-height: 22rem;
  overflow-y: auto;
}
.mcp-catalog-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
}
.mcp-card__mark {
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  flex: none;
  border-radius: 6px;
  background: var(--color-desk-accent-soft);
  color: var(--color-desk-accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.mcp-catalog-item__info {
  flex: 1;
  min-width: 0;
}
.mcp-catalog-item__head {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.mcp-card__name {
  font-size: 0.8125rem;
  font-weight: 620;
}
.mcp-catalog-item__desc {
  margin: 0.125rem 0 0;
  font-size: 0.75rem;
  color: var(--color-desk-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mcp-form__notice {
  margin: 0;
  padding: 0.4375rem 0.625rem;
  border-left: 2px solid var(--color-desk-accent);
  border-radius: 0 var(--radius-desk-sm) var(--radius-desk-sm) 0;
  background: var(--color-desk-surface-subtle);
  font-size: 0.75rem;
  color: var(--color-desk-muted);
}
.mcp-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.mcp-form__rows {
  min-height: 4.5rem;
}
.mcp-form__json {
  min-height: 12rem;
}
.mcp-form__env-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mcp-form__env {
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: 0.375rem;
  align-items: center;
}
.mcp-advanced {
  border-top: 1px solid var(--color-desk-line);
  padding-top: 0.5rem;
}
.mcp-advanced summary {
  cursor: pointer;
  font-size: 0.75rem;
  color: var(--color-desk-muted);
  user-select: none;
}
.mcp-advanced__body {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  margin-top: 0.5rem;
}
.mcp-back-btn {
  margin-right: auto;
}
@media (prefers-reduced-motion: reduce) {
  .mcp-cat,
  .mcp-row,
  .mcp-switch,
  .mcp-switch span {
    transition: none;
  }
}
</style>
