<!-- MCP 服务器区：表格按分类分组，添加走内置商店或粘贴 JSON，删除走 AlertDialog。
     增删由主进程执行官方 `pi mcp add/remove`，启停由主进程改 mcp.json 的 enabled；
     本组件只收集受限字段，不拼命令行、不写配置文件。 -->
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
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

const catalogByName = computed(() => new Map(MCP_CATALOG.map((entry) => [entry.name, entry])))

/** 分类归属：优先取内置模板，未收录的归到「其它」，不猜。 */
function categoryOf(name: string): McpCatalogCategory | 'other' {
  return catalogByName.value.get(name)?.category ?? 'other'
}

const query = ref('')
const categoryFilter = ref<string>('all')
const statusFilter = ref<'all' | 'on' | 'off'>('all')

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'on', label: '已启用' },
  { value: 'off', label: '已停用' }
]

/** 分段控件的取值是 string，这里收敛回联合类型，避免把未知值写进筛选状态。 */
function setStatusFilter(value: string): void {
  statusFilter.value = value === 'on' || value === 'off' ? value : 'all'
}

/**
 * 错误与探测结果先窄化成本地引用：模板里直接访问 store 的联合类型成员无法收窄，
 * 会要求每一处都再判一次。
 */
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

function stateLabel(row: McpServerRow): string {
  if (!row.enabled) return '已停用'
  const report = row.report
  if (report === null) return '未探测'
  if (report.state === 'connected') return '已连接'
  if (report.error !== null) return '连接失败'
  return report.state
}

function stateTone(row: McpServerRow): string {
  if (!row.enabled) return 'off'
  const report = row.report
  if (report === null) return 'idle'
  if (report.state === 'connected') return 'ok'
  if (report.error !== null) return 'danger'
  return 'idle'
}

function toolCount(row: McpServerRow): number {
  return row.report?.tools.length ?? 0
}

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

/** 表格分类条只渲染有服务器的分类：内置清单收缩后不应留下一排 0 项的空胶囊。 */
const filterCategories = computed(() => CATEGORIES.filter((category) => (categoryCounts.value.get(category.id) ?? 0) > 0))

/** 商店导航只渲染内置模板里真正有模板的分类。 */
const storeCategories = computed(() => CATEGORIES.filter((category) => (
  category.id !== 'other' && MCP_CATALOG.some((entry) => entry.category === category.id)
)))

/* ── 商店 ─────────────────────────────────────────────── */
const storeOpen = ref(false)
const storePanel = ref<HTMLElement | null>(null)
const storeCategory = ref<McpCatalogCategory | 'all'>('all')
useDialogFocus(() => storeOpen.value, storePanel)

const storeEntries = computed(() => (
  storeCategory.value === 'all'
    ? MCP_CATALOG
    : MCP_CATALOG.filter((entry) => entry.category === storeCategory.value)
))

const installedNames = computed(() => new Set(resourceStore.mcpServers.map((row) => row.name)))

/** 「其它」不是模板分类，选中时回落到全部。 */
function setStoreCategory(value: McpCatalogCategory | 'other'): void {
  storeCategory.value = value === 'other' ? 'all' : value
}

function openStore(category: McpCatalogCategory | 'all' = 'all'): void {
  storeCategory.value = category
  storeOpen.value = true
}

/* ── 表单 ─────────────────────────────────────────────── */
type FormMode = 'form' | 'json'

const formOpen = ref(false)
const formPanel = ref<HTMLElement | null>(null)
const formMode = ref<FormMode>('form')
const formError = ref<string | null>(null)
const jsonText = ref('')
const jsonMessage = ref<{ tone: 'ok' | 'error'; text: string } | null>(null)

const form = reactive({
  name: '',
  kind: 'stdio' as 'stdio' | 'http',
  command: '',
  argsText: '',
  url: '',
  bearerEnv: '',
  exposure: 'codemode',
  description: '',
  env: [] as { key: string; value: string }[]
})

useDialogFocus(() => formOpen.value, formPanel)

const exposureOptions = [
  { value: 'codemode', label: 'codemode' },
  { value: 'deferred', label: 'deferred' },
  { value: 'direct', label: 'direct' },
  { value: 'hidden', label: 'hidden' }
]

const modeOptions = [
  { value: 'form', label: '表单' },
  { value: 'json', label: '粘贴 JSON' }
]

/** 分段控件回传 string，收敛回表单自己的联合类型。 */
function setFormMode(value: string): void {
  formMode.value = value === 'json' ? 'json' : 'form'
}

function setKind(value: string): void {
  form.kind = value === 'http' ? 'http' : 'stdio'
}

function resetForm(): void {
  form.name = ''
  form.kind = 'stdio'
  form.command = 'npx'
  form.argsText = ''
  form.url = ''
  form.bearerEnv = ''
  form.exposure = 'codemode'
  form.description = ''
  form.env = []
  formError.value = null
  formMode.value = 'form'
  jsonMessage.value = null
}

/** 从内置模板打开表单：命令、参数与前置条件按模板预填，密钥留空由用户补。 */
function openEntry(entry: McpCatalogEntry): void {
  resetForm()
  form.name = entry.name
  form.kind = entry.transport
  form.command = entry.command ?? ''
  form.argsText = entry.args.join('\n')
  form.url = entry.url ?? ''
  form.bearerEnv = entry.bearerTokenEnvVar ?? ''
  form.description = entry.description
  storeOpen.value = false
  formOpen.value = true
}

function openCustom(kind: 'stdio' | 'http' = 'stdio'): void {
  resetForm()
  form.kind = kind
  form.command = kind === 'stdio' ? 'npx' : ''
  formOpen.value = true
}

function addEnvRow(key = '', value = ''): void {
  form.env.push({ key, value })
}

function removeEnvRow(index: number): void {
  form.env.splice(index, 1)
}

/** 组装请求：空行与空键的环境变量丢弃，参数按行去空白。 */
function buildRequest(): McpAddRequest | string {
  const name = form.name.trim()
  if (name === '') return '先填服务器名。'
  if (!/^[A-Za-z0-9_-]+$/.test(name)) return '服务器名只能包含字母、数字、下划线与连字符。'
  const exposure = form.exposure === '' ? null : form.exposure
  const description = form.description.trim() === '' ? null : form.description.trim()

  if (form.kind === 'http') {
    const url = form.url.trim()
    if (!/^https?:\/\//i.test(url)) return '服务地址必须是 http 或 https URL。'
    return {
      name,
      transport: {
        kind: 'http',
        url,
        headers: {},
        bearerTokenEnvVar: form.bearerEnv.trim() === '' ? null : form.bearerEnv.trim()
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

async function submit(): Promise<void> {
  const request = buildRequest()
  if (typeof request === 'string') {
    formError.value = request
    return
  }
  formError.value = null
  const done = await resourceStore.submitMcpServer(request)
  if (done) {
    formOpen.value = false
    return
  }
  formError.value = resourceStore.mcpMutateError?.message ?? '写入失败，请重试。'
}

/**
 * 把粘贴的配置归一化成表单字段：支持整段 mcpServers、单个配置对象与 `{ 名称: 配置 }`。
 * 只取第一条并在提示里说明条数；解析成功后切回表单视图供核对，不直接提交。
 */
function applyJson(): void {
  const raw = jsonText.value.trim()
  if (raw === '') {
    jsonMessage.value = { tone: 'error', text: '先粘贴 JSON 再解析。' }
    return
  }
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch (error) {
    jsonMessage.value = { tone: 'error', text: `JSON 解析失败：${error instanceof Error ? error.message : String(error)}` }
    return
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    jsonMessage.value = { tone: 'error', text: '顶层必须是对象。' }
    return
  }
  const record = data as Record<string, unknown>
  let name = ''
  let config: Record<string, unknown> | null = null
  let count = 1
  const servers = record.mcpServers
  if (typeof servers === 'object' && servers !== null && !Array.isArray(servers)) {
    const entries = Object.entries(servers as Record<string, unknown>)
    if (entries.length === 0) {
      jsonMessage.value = { tone: 'error', text: 'mcpServers 是空对象。' }
      return
    }
    const [firstName, firstValue] = entries[0] ?? []
    if (firstName === undefined) return
    count = entries.length
    name = firstName
    config = typeof firstValue === 'object' && firstValue !== null && !Array.isArray(firstValue)
      ? firstValue as Record<string, unknown>
      : null
  } else if (typeof record.command === 'string' || typeof record.url === 'string') {
    config = record
    name = typeof record.name === 'string' ? record.name : ''
  } else {
    const entries = Object.entries(record)
    if (entries.length === 0) {
      jsonMessage.value = { tone: 'error', text: '没有可解析的条目。' }
      return
    }
    const [firstName, firstValue] = entries[0] ?? []
    if (firstName === undefined) return
    count = entries.length
    name = firstName
    config = typeof firstValue === 'object' && firstValue !== null && !Array.isArray(firstValue)
      ? firstValue as Record<string, unknown>
      : null
  }
  if (config === null) {
    jsonMessage.value = { tone: 'error', text: '服务器配置必须是对象。' }
    return
  }

  const command = typeof config.command === 'string' ? config.command : null
  const url = typeof config.url === 'string' ? config.url : null
  if (command === null && url === null) {
    jsonMessage.value = { tone: 'error', text: '配置里缺少 command（stdio）或 url（HTTP）。' }
    return
  }

  resetForm()
  form.name = name === '' ? 'mcp-server' : name
  form.description = typeof config.description === 'string' ? config.description : ''
  if (typeof config.exposure === 'string' && exposureOptions.some((item) => item.value === config.exposure)) {
    form.exposure = config.exposure
  }
  if (url !== null && command === null) {
    form.kind = 'http'
    form.url = url
    const bearer = typeof config.bearerTokenEnvVar === 'string'
      ? config.bearerTokenEnvVar
      : (/\$\{(\w+)\}/.exec(
        typeof config.headers === 'object' && config.headers !== null
          ? String((config.headers as Record<string, unknown>).Authorization ?? '')
          : ''
      )?.[1] ?? '')
    form.bearerEnv = bearer
  } else {
    form.kind = 'stdio'
    form.command = command ?? ''
    form.argsText = Array.isArray(config.args) ? config.args.filter((arg) => typeof arg === 'string').join('\n') : ''
    const env = typeof config.env === 'object' && config.env !== null && !Array.isArray(config.env)
      ? Object.entries(config.env as Record<string, unknown>)
      : []
    form.env = env.map(([key, value]) => ({ key, value: String(value) }))
  }
  jsonMessage.value = {
    tone: 'ok',
    text: count > 1 ? `已回填，共 ${count} 条只取第一条，核对后添加。` : '已回填，核对后添加。'
  }
  formMode.value = 'form'
}

/* ── 删除 ─────────────────────────────────────────────── */
const removeTarget = ref<string | null>(null)

async function confirmRemove(): Promise<void> {
  const name = removeTarget.value
  if (name === null) return
  const done = await resourceStore.deleteMcpServer(name)
  if (done) removeTarget.value = null
}

/* ── 启停 ─────────────────────────────────────────────── */
async function toggle(row: McpServerRow): Promise<void> {
  await resourceStore.toggleMcpServer(row.name, !row.enabled)
}

watch(storeOpen, (open) => {
  if (!open) storeCategory.value = 'all'
})
</script>

<template>
  <section class="settings-section mcp-section" aria-labelledby="mcp-servers-title">
    <header class="mcp-section__head">
      <div>
        <h2 id="mcp-servers-title" class="panel-section-title">MCP 服务器</h2>
        <p class="hint-text">
          表格按分类分组；写在 Pi 的 <span class="font-mono">mcp.json</span> 里，添加与删除由官方命令执行，启停只改
          <span class="font-mono">enabled</span>。
        </p>
      </div>
      <div class="mcp-section__actions">
        <AppButton
          variant="compact"
          :disabled="resourceStore.mcpInspectView.phase === 'inspecting'"
          @click="resourceStore.inspectServers()"
        >
          {{ resourceStore.mcpInspectView.phase === 'inspecting' ? '正在探测…' : '探测连接状态' }}
        </AppButton>
        <AppButton variant="compact" @click="openCustom('stdio')">自定义添加</AppButton>
        <AppButton variant="primary" @click="openStore()">添加服务器</AppButton>
      </div>
    </header>

    <div class="mcp-toolbar">
      <input
        v-model="query"
        class="text-control mcp-search"
        type="search"
        placeholder="过滤名称、说明或命令"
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
      <span class="chip">{{ resourceStore.mcpServers.length }} 个</span>
      <span v-if="resourceStore.mcpMutateAction !== null" class="hint-text">正在写入…</span>
    </div>

    <div class="mcp-cats" role="group" aria-label="按分类筛选">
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
          <col style="width: 26px">
          <col style="width: 168px">
          <col style="width: 132px">
          <col>
          <col style="width: 84px">
          <col style="width: 66px">
          <col style="width: 54px">
          <col style="width: 132px">
        </colgroup>
        <thead>
          <tr>
            <th />
            <th>名称</th>
            <th>状态</th>
            <th>传输</th>
            <th>工具</th>
            <th>来源</th>
            <th>启用</th>
            <th />
          </tr>
        </thead>
        <tbody v-for="group in groups" :key="group.id">
          <tr class="mcp-group-row">
            <th :colspan="8" scope="colgroup">
              <span class="mcp-group-row__inner">
                <span>{{ group.label }}</span>
                <span class="chip">{{ group.rows.length }}</span>
                <span class="spacer" />
                <AppButton variant="compact" @click="openStore(group.id === 'other' ? 'all' : group.id)">
                  ＋ 添加
                </AppButton>
              </span>
            </th>
          </tr>
          <tr v-for="row in group.rows" :key="row.name" class="mcp-row" :data-off="!row.enabled">
            <td><span class="status-dot" :class="`mcp-dot-${stateTone(row)}`" /></td>
            <td class="mcp-cell-name">
              <span>{{ row.name }}</span>
              <span v-if="row.scope === 'project'" class="chip">项目</span>
            </td>
            <td>
              <span class="chip" :class="{ 'chip-ok': stateTone(row) === 'ok', 'chip-danger': stateTone(row) === 'danger' }">
                {{ stateLabel(row) }}
              </span>
            </td>
            <td>
              <span class="mcp-transport font-mono">{{ row.transport ?? '未声明 command 或 url' }}</span>
            </td>
            <td class="text-desk-muted">{{ row.report === null ? '—' : `${toolCount(row)} 个` }}</td>
            <td><span class="chip">{{ row.scope === 'global' ? '全局' : '项目' }}</span></td>
            <td>
              <button
                type="button"
                role="switch"
                class="mcp-switch"
                :class="{ 'is-on': row.enabled }"
                :aria-checked="row.enabled"
                :aria-label="`${row.enabled ? '停用' : '启用'} ${row.name}`"
                :disabled="resourceStore.mcpMutateAction !== null"
                @click="toggle(row)"
              >
                <span aria-hidden="true" />
              </button>
            </td>
            <td>
              <span class="mcp-row-actions">
                <AppButton variant="compact" :disabled="resourceStore.mcpMutateAction !== null" @click="removeTarget = row.name">
                  移除
                </AppButton>
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="mcp-empty">
      <p class="mcp-empty__title">{{ resourceStore.mcpServers.length === 0 ? '还没有 MCP 服务器' : '当前筛选没有结果' }}</p>
      <p class="hint-text">
        {{ resourceStore.mcpServers.length === 0
          ? '从内置模板添加，或粘贴一段 mcpServers 配置；写入后新开会话生效。'
          : '清空搜索或切换分类再看。' }}
      </p>
      <span class="mcp-empty__actions">
        <AppButton variant="compact" @click="openStore()">浏览内置模板</AppButton>
        <AppButton variant="primary" @click="openCustom('stdio')">自定义添加</AppButton>
      </span>
    </div>

    <details v-if="inspectData !== null" class="technical-detail">
      <summary class="text-2xs text-desk-muted">探测详情</summary>
      <p v-if="inspectData.note !== null" class="mt-1 text-xs">
        {{ inspectData.note }}
      </p>
      <pre v-if="inspectData.configErrors.length > 0" class="technical-detail-text">{{ inspectData.configErrors.join('\n') }}</pre>
    </details>

    <!-- 商店：左分类右卡片，已安装的项显示开关 -->
  <Teleport to="body">
    <div v-if="storeOpen" class="dialog-overlay" @click.self="storeOpen = false">
      <div ref="storePanel" class="dialog-panel mcp-store" role="dialog" aria-modal="true" aria-labelledby="mcp-store-title">
        <div class="dialog-header">
          <div>
            <h3 id="mcp-store-title" class="dialog-title">添加服务器</h3>
            <p class="dialog-subtitle">内置模板只填启动方式；带前提的项需要先满足条件</p>
          </div>
          <button type="button" class="dialog-close-button" aria-label="关闭" @click="storeOpen = false" />
        </div>
        <div class="mcp-store__body">
          <nav class="mcp-store__nav" aria-label="模板分类">
            <button
              type="button"
              class="mcp-store__nav-item"
              :class="{ 'is-on': storeCategory === 'all' }"
              :aria-pressed="storeCategory === 'all'"
              @click="storeCategory = 'all'"
            >
              全部<span class="mcp-cat__n">{{ MCP_CATALOG.length }}</span>
            </button>
            <button
              v-for="category in storeCategories"
              :key="category.id"
              type="button"
              class="mcp-store__nav-item"
              :class="{ 'is-on': storeCategory === category.id }"
              :aria-pressed="storeCategory === category.id"
              @click="setStoreCategory(category.id)"
            >
              {{ category.label }}
              <span class="mcp-cat__n">{{ MCP_CATALOG.filter((entry) => entry.category === category.id).length }}</span>
            </button>
          </nav>
          <div class="mcp-store__main scroll-area">
            <div class="mcp-store__grid">
              <article v-for="entry in storeEntries" :key="entry.id" class="mcp-card">
                <div class="mcp-card__top">
                  <span class="mcp-card__mark" aria-hidden="true">{{ entry.name.slice(0, 1).toUpperCase() }}</span>
                  <span class="mcp-card__name">{{ entry.name }}</span>
                  <span class="spacer" />
                  <span v-if="installedNames.has(entry.name)" class="chip chip-ok">已添加</span>
                </div>
                <p class="mcp-card__desc">{{ entry.description }}</p>
                <div class="mcp-card__foot">
                  <span v-if="entry.requires !== null" class="chip">{{ entry.requires }}</span>
                  <span class="spacer" />
                  <AppButton v-if="!installedNames.has(entry.name)" variant="compact" @click="openEntry(entry)">添加</AppButton>
                </div>
              </article>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <AppButton variant="compact" @click="openCustom('stdio')">粘贴 JSON</AppButton>
          <AppButton @click="storeOpen = false">关闭</AppButton>
        </div>
      </div>
    </div>
  </Teleport>

    <!-- 表单：stdio 与 HTTP 共用，含粘贴 JSON 视图 -->
  <Teleport to="body">
    <div v-if="formOpen" class="dialog-overlay" @click.self="formOpen = false">
      <div ref="formPanel" class="dialog-panel mcp-form" role="dialog" aria-modal="true" aria-labelledby="mcp-form-title">
        <div class="dialog-header">
          <div>
            <h3 id="mcp-form-title" class="dialog-title">添加 MCP 服务器</h3>
            <p class="dialog-subtitle">写入全局 mcp.json；新开会话或重新加载会话后生效</p>
          </div>
          <AppSegmented id="mcp-form-mode" :model-value="formMode" @update:model-value="setFormMode" label="录入方式" :options="modeOptions" />
        </div>

        <div class="dialog-body">
          <template v-if="formMode === 'form'">
            <div class="mcp-form__row">
              <label class="field-label">
                名称
                <input v-model="form.name" class="text-control font-mono" placeholder="mcp-server">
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
              <div class="field-label">
                环境变量
                <span class="spacer" />
                <AppButton variant="compact" @click="addEnvRow()">添加变量</AppButton>
              </div>
              <div v-for="(row, index) in form.env" :key="index" class="mcp-form__env">
                <input v-model="row.key" class="text-control font-mono" placeholder="变量名">
                <input v-model="row.value" class="text-control font-mono" placeholder="变量值">
                <AppButton variant="compact" @click="removeEnvRow(index)">删除</AppButton>
              </div>
            </template>

            <template v-else>
              <label class="field-label">
                服务地址
                <input v-model="form.url" class="text-control font-mono" placeholder="https://example.com/mcp/">
              </label>
              <label class="field-label">
                凭据环境变量名（可选）
                <input v-model="form.bearerEnv" class="text-control font-mono" placeholder="GITHUB_TOKEN">
                <span class="hint-text">变量本身在系统或 Pi 的环境里提供，不写进配置文件</span>
              </label>
            </template>

            <label class="field-label">
              一句话说明（会写进系统提示）
              <input v-model="form.description" class="text-control" placeholder="这套工具能做什么">
            </label>
            <label class="field-label">
              暴露方式
              <AppSegmented id="mcp-form-exposure" v-model="form.exposure" label="暴露方式" :options="exposureOptions" />
            </label>

            <p v-if="formError !== null" role="alert" class="status-notice status-notice-error">{{ formError }}</p>
          </template>

          <template v-else>
            <label class="field-label">
              粘贴服务器配置
              <textarea
                v-model="jsonText"
                class="text-control font-mono mcp-form__json"
                spellcheck="false"
                placeholder='{ "mcpServers": { "filesystem": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:\\\\work"] } } }'
              />
              <span class="hint-text">支持整段 mcpServers、单个配置对象或 { 名称: 配置 }；多条时只取第一条</span>
            </label>
            <p v-if="jsonMessage !== null" :class="jsonMessage.tone === 'error' ? 'status-notice status-notice-error' : 'status-notice status-notice-warn'">
              {{ jsonMessage.text }}
            </p>
          </template>
        </div>

        <div class="dialog-footer">
          <AppButton v-if="formMode === 'json'" @click="applyJson">解析并回填</AppButton>
          <AppButton v-else @click="formOpen = false">取消</AppButton>
          <AppButton
            v-if="formMode === 'form'"
            variant="primary"
            :disabled="resourceStore.mcpMutateAction !== null"
            @click="submit"
          >
            添加
          </AppButton>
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
/* 工具条与分组行共用的撑开占位；ui.css 没有全局 spacer 类。 */
.spacer {
  margin-left: auto;
}
/* 状态 chip 的两个语义变体：基础形状沿用 ui.css 的 .chip，只补色。 */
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
.mcp-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.75rem;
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
  margin-top: 0.875rem;
}
.mcp-search {
  max-width: 18rem;
}
.mcp-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.625rem;
}
/* 分类胶囊与商店导航共用一套外观：选中态用实心反色，与表格分组行区分。 */
.mcp-cat {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  height: 1.625rem;
  padding: 0 0.625rem;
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
/* 表格用固定布局：列宽由 colgroup 决定，长命令只在传输列内省略，不挤动其它列。 */
.mcp-table-wrap {
  margin-top: 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  overflow: hidden;
}
.mcp-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.8125rem;
}
.mcp-table th {
  padding: 0.4375rem 0.75rem;
  text-align: left;
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-desk-muted);
  background: var(--color-desk-surface-subtle);
  border-bottom: 1px solid var(--color-desk-line);
  white-space: nowrap;
}
.mcp-table td {
  padding: 0.4375rem 0.75rem;
  vertical-align: middle;
}
/* 行分隔用整行阴影绘制，不依赖单元格边框合并，任何列宽下都是连续一条线。 */
.mcp-row {
  box-shadow: inset 0 -1px 0 var(--color-desk-line);
  transition: background 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-row:hover {
  background: var(--color-desk-surface-subtle);
}
.mcp-row[data-off='true'] td:not(.mcp-cell-name) {
  color: var(--color-desk-muted);
}
.mcp-group-row th {
  padding: 0.3125rem 0.75rem;
  background: color-mix(in srgb, var(--color-desk-surface-subtle) 70%, var(--color-desk-surface));
  border-bottom: 1px solid var(--color-desk-line);
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.03em;
  color: var(--color-desk-muted);
  text-align: left;
}
.mcp-group-row__inner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.mcp-cell-name {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-weight: 560;
  white-space: nowrap;
  overflow: hidden;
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
  gap: 0.25rem;
}
/* 状态点沿用既有 status-dot 基础样式，这里只补色调。 */
.mcp-dot-ok {
  background: var(--color-desk-success);
}
.mcp-dot-danger {
  background: var(--color-desk-danger);
}
.mcp-dot-idle {
  background: var(--color-desk-line-strong);
}
.mcp-dot-off {
  background: var(--color-desk-line-strong);
}
/* 开关：纯 CSS 绘制，热区高 20px、宽 34px；禁用时降低不透明度。 */
.mcp-switch {
  position: relative;
  width: 2.125rem;
  height: 1.25rem;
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
  width: 0.875rem;
  height: 0.875rem;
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
  margin-top: 0.75rem;
  padding: 1.5rem;
  border: 1px dashed var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  text-align: center;
  background: var(--color-desk-surface-subtle);
}
.mcp-empty__title {
  font-size: 0.8125rem;
  font-weight: 620;
}
.mcp-empty__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
/* 商店：左分类、右卡片；主体滚动复用 scroll-area 的细滚动条与槽位。 */
.mcp-store {
  max-width: 46rem;
}
.mcp-store__body {
  display: grid;
  grid-template-columns: 10rem minmax(0, 1fr);
  min-height: 20rem;
  overflow: hidden;
}
.mcp-store__nav {
  display: grid;
  align-content: start;
  gap: 2px;
  padding: 0.625rem;
  border-right: 1px solid var(--color-desk-line);
  background: var(--color-desk-surface-subtle);
}
.mcp-store__nav-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.5rem;
  border: 0;
  border-radius: var(--radius-desk-sm);
  background: transparent;
  color: var(--color-desk-muted);
  font-size: 0.75rem;
  text-align: left;
  cursor: pointer;
  transition: background 140ms cubic-bezier(0.32, 0.72, 0, 1),
    color 140ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mcp-store__nav-item:hover {
  background: var(--color-desk-surface);
  color: var(--color-desk-ink);
}
.mcp-store__nav-item.is-on {
  background: var(--color-desk-surface);
  color: var(--color-desk-ink);
  font-weight: 600;
  box-shadow: var(--shadow-desk-raise);
}
.mcp-store__main {
  padding: 0.75rem 0.875rem;
  max-height: 26rem;
  overflow-y: auto;
}
.mcp-store__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5625rem;
}
.mcp-card {
  display: flex;
  flex-direction: column;
  gap: 0.4375rem;
  padding: 0.6875rem 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
}
.mcp-card__top {
  display: flex;
  align-items: center;
  gap: 0.4375rem;
}
.mcp-card__mark {
  display: grid;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 5px;
  background: var(--color-desk-accent-soft);
  color: var(--color-desk-accent);
  font-size: 0.6875rem;
  font-weight: 700;
}
.mcp-card__name {
  font-size: 0.78125rem;
  font-weight: 620;
}
.mcp-card__desc {
  flex: 1;
  font-size: 0.71875rem;
  color: var(--color-desk-muted);
}
.mcp-card__foot {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
/* 表单 */
.mcp-form {
  max-width: 34rem;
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
.mcp-form__env {
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: 0.375rem;
  align-items: center;
}
@media (prefers-reduced-motion: reduce) {
  .mcp-cat,
  .mcp-row,
  .mcp-switch,
  .mcp-switch span,
  .mcp-store__nav-item {
    transition: none;
  }
}
</style>
