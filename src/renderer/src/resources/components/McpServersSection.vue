<!-- MCP 服务器管理：保留列表位置与筛选，添加与编辑统一交给 McpServerEditor。 -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import ServerRow from './McpServerRow.vue'
import { serverDisplay, type ServerAction, type ServerDisplay } from '../services/mcp-server-display'
import AlertDialog from '../../ui/AlertDialog.vue'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import McpServerEditor from './McpServerEditor.vue'
import { MCP_CATALOG, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import type { McpCatalogCategory } from '../../../../shared/runtime-api'
import type { McpServerRow } from '../stores/resource'
import { useResourceStore } from '../stores/resource'

const props = defineProps<{ active: boolean }>()
const section = ref<HTMLElement | null>(null)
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
const expandedName = ref<string | null>(null)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'on', label: '已启用' },
  { value: 'off', label: '已停用' }
]

/** 分段控件的取值是 string，这里收敛回联合类型，避免把未知值写进筛选状态。 */
function setStatusFilter(value: string): void {
  statusFilter.value = value === 'on' || value === 'off' ? value : 'all'
  filter.value = 'all'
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

const filter = ref('all')
const categoriesOpen = ref(false)
const displayRows = computed(() => {
  const sources = resourceStore.mcpConfigSources
  return resourceStore.mcpServers.map(row => serverDisplay(row, resourceStore, sources.get(row.name) === row.source))
})
const matching = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return displayRows.value.filter(item => (!keyword || item.search.includes(keyword))
    && (categoryFilter.value === 'all' || categoryOf(item.name) === categoryFilter.value)
    && (statusFilter.value === 'all' || item.enabled === (statusFilter.value === 'on')))
})
const filters = [
  { id: 'all', label: '全部', matches: (_item: ServerDisplay) => true },
  { id: 'connected', label: '已连接', matches: (item: ServerDisplay) => item.connected },
  { id: 'attention', label: '需要处理', matches: (item: ServerDisplay) => item.attention },
  { id: 'off', label: '已停用', matches: (item: ServerDisplay) => !item.enabled }
]
const counts = computed(() => filters.map(option => ({
  ...option, count: matching.value.filter(option.matches).length
})))
const visible = computed(() => {
  const selected = filters.find(option => option.id === filter.value)
  return selected ? matching.value.filter(selected.matches) : matching.value
})

function clearFilters(): void {
  query.value = ''
  categoryFilter.value = 'all'
  setStatusFilter('all')
}

async function expand(name: string): Promise<void> {
  const button = document.getElementById('mcp-server-' + name)
  const viewport = section.value?.closest<HTMLElement>('.settings-content')
  const before = button?.getBoundingClientRect().top
  toggleExpanded(name)
  await nextTick()
  if (viewport && button?.isConnected && before !== undefined) {
    viewport.scrollTop += button.getBoundingClientRect().top - before
  }
}

function dispatch(name: string, action: ServerAction): void {
  const row = resourceStore.mcpServers.find(item => item.name === name)
  if (!row) return
  if (action === 'edit') openEdit(row)
  else if (action === 'remove') removeTarget.value = name
  else if (action === 'check') {
    if (expandedName.value !== name) void expand(name)
    void resourceStore.checkSavedServer(row)
  } else if (action === 'cancel') void resourceStore.cancelDraftCheck()
  else if (action === 'refresh') void resourceStore.requestMcpStatus()
  else if (action === 'migrate-github') void resourceStore.migrateLegacyGithubServer(row)
  else if (action !== 'tools') {
    if (expandedName.value !== name) void expand(name)
    void resourceStore.runMcpServerCommand(action, name)
  }
}

function cancelRowCheck(): void {
  if (resourceStore.checkingServer) resourceStore.clearDraftCheck()
}
onBeforeUnmount(cancelRowCheck)

/** 草稿认证提示不是会话状态；只有用户点击后才进入原有的会话准备与授权流程。 */
const saveFeedback = computed(() => {
  const saved = resourceStore.savedMcp
  if (!saved) return null
  if (saved.batch) {
    const count = saved.batch.length
    const pending = saved.batch.some(name => resourceStore.mcpServerNeedsReload(name))
    const canReload = pending && resourceStore.canPrepareMcpSession && !resourceStore.mcpAdapterConflict
    const suffix = !resourceStore.mcpSessionAvailable ? '，新建会话后生效。' : pending ? '，重新加载会话后生效。' : '。'
    return { text: '已导入 ' + count + ' 个服务器' + suffix, action: canReload ? 'reload' as const : null, label: '重新加载会话' }
  }
  const row = resourceStore.mcpServers.find(item => item.name === saved.name)
  const prefix = saved.name + ' 已保存'
  if (!row || resourceStore.mcpConfigView.phase !== 'ready') return { text: prefix + '，请刷新配置。', action: null }
  if (row.scope !== 'global' || row.override !== null) return { text: prefix + '，当前项目有同名覆盖。', action: null }
  if (!row.enabled) return { text: prefix + '，服务器已停用。', action: null }
  const reload = resourceStore.mcpServerNeedsReload(row.name)
  const available = resourceStore.mcpSessionAvailable
  const canAct = resourceStore.canPrepareMcpSession && !resourceStore.mcpAdapterConflict
  const status = resourceStore.mcpSessionServers?.get(row.name)
  if (canAct && (reload || !available || !status ? saved.needsAuth : status.state === 'needs sign-in')
    && !resourceStore.needsMcpAuthConfig(row)) {
    return { text: prefix, action: 'login' as const, label: reload ? '重新加载并登录' : available ? '登录' : '打开会话并登录' }
  }
  const githubEntry = findMcpCatalogEntry('github')
  const oauthHint = row.command !== null && row.command === githubEntry?.command && row.args[0] === 'stdio'
    ? '；首次调用 GitHub 工具时将自动打开浏览器授权'
    : ''
  if (!available) return { text: prefix + '，新建会话后生效' + oauthHint + '。', action: null }
  if (reload) return { text: prefix + '，重新加载后生效' + oauthHint + '。', action: canAct ? 'reload' as const : null, label: '重新加载会话' }
  return { text: prefix + oauthHint, action: null }
})

function runSavedAction(): void {
  const saved = resourceStore.savedMcp
  const action = saveFeedback.value?.action
  if (!saved || !action) return
  resourceStore.savedMcp = null
  void resourceStore.runMcpServerCommand(action, saved.name)
}

const mcpCommandBlocked = computed(() => mcpWriteBlocked.value || resourceStore.mcpView.phase === 'requesting')
const mcpWriteBlocked = computed(() => resourceStore.mcpActionBusy || resourceStore.mcpCommandView.phase === 'uncertain'
  || resourceStore.mcpMutateAction !== null || resourceStore.draftBusy)
const checkingBlocked = computed(() => mcpWriteBlocked.value || inspecting.value)

watch([() => props.active, () => resourceStore.mcpBinding], ([active]) => {
  if (active && !resourceStore.mcpActionBusy) void resourceStore.requestMcpStatus()
}, { immediate: true })
watch(() => resourceStore.mcpCommandView, command => {
  if (command.phase === 'error' || command.phase === 'uncertain') expandedName.value = command.serverName
})


const categoryCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const row of resourceStore.mcpServers) {
    const id = categoryOf(row.name)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return counts
})

/** 分类按需展开；即使筛选项已清空也保留重置入口。 */
const filterCategories = computed(() => CATEGORIES.filter((category) => (categoryCounts.value.get(category.id) ?? 0) > 0))
const showCategoryBar = computed(() => filterCategories.value.length > 1 || categoryFilter.value !== 'all')

function toggleExpanded(name: string): void {
  expandedName.value = expandedName.value === name ? null : name
}


function onInspectClick(): void {
  if (inspecting.value) void resourceStore.cancelInspection()
  else void resourceStore.inspectServers()
}

const editorOpen = ref(false)
const editingRow = ref<McpServerRow | null>(null)

function openAddDialog(): void {
  editingRow.value = null
  editorOpen.value = true
}

function openEdit(row: McpServerRow): void {
  editingRow.value = row
  editorOpen.value = true
}

function closeEditor(): void {
  editorOpen.value = false
  editingRow.value = null
}

/** 仅新增成功时定位，编辑保持原有筛选和滚动位置。 */
async function locateAdded(name: string): Promise<void> {
  if (!props.active || !section.value) return
  if (!visible.value.some(item => item.name === name)) clearFilters()
  expandedName.value = name
  await nextTick()
  const item = section.value?.querySelector<HTMLElement>('#mcp-server-' + CSS.escape(name))
  item?.scrollIntoView({ block: 'nearest' })
  item?.focus({ preventScroll: true })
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

async function toggle(name: string): Promise<void> {
  const row = resourceStore.mcpServers.find(item => item.name === name)
  if (row) await resourceStore.toggleMcpServer(name, !row.enabled)
}

// 数据更新前记录可见行相对视口的位置。删除或筛掉当前行时，用仍在列表的相邻行补位。
watch(() => resourceStore.mcpServers, async () => {
  const root = section.value
  const viewport = root?.closest<HTMLElement>('.settings-content')
  if (!props.active || !root || !viewport || viewport.scrollTop === 0) return
  const bounds = viewport.getBoundingClientRect()
  const anchors = []
  for (const item of root.querySelectorAll<HTMLElement>('[id^="mcp-server-"]')) {
    const rect = item.getBoundingClientRect()
    if (rect.top >= bounds.bottom) break
    if (rect.bottom > bounds.top) anchors.push({ item, top: rect.top })
  }
  await nextTick()
  if (!props.active || !root.isConnected) return
  const anchor = anchors.find(({ item }) => item.isConnected)
  if (anchor) viewport.scrollTop += anchor.item.getBoundingClientRect().top - anchor.top
})

// 弹窗通过 Teleport 挂在页面之外，隐藏分节时也必须解除背景锁。
watch(() => props.active, active => {
  if (!active) {
    cancelRowCheck()
    closeEditor()
    removeTarget.value = null
  }
})
</script>

<template>
  <section ref="section" class="settings-section mcp-section" aria-labelledby="mcp-servers-title">
    <header class="mcp-section__head">
      <div class="mcp-section__title-row">
        <h2 id="mcp-servers-title" class="panel-section-title">MCP 服务器</h2>
        <span class="mcp-count">{{ resourceStore.mcpServers.length }} 项</span>
      </div>
      <div class="mcp-section__actions">

        <AppButton variant="primary" :disabled="mcpWriteBlocked" @click="openAddDialog">添加服务器</AppButton>
      </div>
    </header>

    <div v-if="saveFeedback" class="mcp-saved" role="status">
      <span>{{ saveFeedback.text }}</span>
      <AppButton v-if="saveFeedback.action" variant="compact" :disabled="mcpCommandBlocked" @click="runSavedAction">{{ saveFeedback.label }}</AppButton>
      <AppButton variant="compact" @click="resourceStore.savedMcp = null">关闭</AppButton>
    </div>
    <div class="mcp-toolbar">
      <input
        v-model="query"
        class="text-control mcp-search"
        type="search"
        placeholder="搜索服务器、命令或已取得的工具名称"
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

    <div v-if="resourceStore.checkingServer && !visible.some(item => item.checking)" class="mcp-toolbar" role="status">
      正在检查 {{ resourceStore.checkingServer }}
      <AppButton variant="compact" @click="resourceStore.cancelDraftCheck()">取消检查</AppButton>
    </div>
    <div class="mcp-cats" role="group" aria-label="按连接状态筛选">
      <button v-for="option in counts" :key="option.id" class="mcp-cat" type="button"
        :aria-pressed="filter === option.id" :class="{ 'is-on': filter === option.id }" @click="filter = option.id">
        {{ option.label }} <span class="mcp-cat__n">{{ option.count }}</span>
      </button>
      <AppButton v-if="showCategoryBar" variant="compact" :aria-expanded="categoriesOpen" @click="categoriesOpen = !categoriesOpen">
        {{ CATEGORIES.find(item => item.id === categoryFilter)?.label ?? '分类' }}
      </AppButton>
      <AppButton class="ml-auto" variant="compact" :disabled="resourceStore.draftBusy || resourceStore.mcpMutateAction !== null" @click="onInspectClick">
        {{ inspecting ? '取消检查' : inspectError ? '重试全部检查' : '检查全部' }}
      </AppButton>
    </div>
    <div v-if="showCategoryBar && categoriesOpen" class="mcp-cats" role="group" aria-label="按分类筛选">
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
      无法读取 MCP 配置。<AppButton variant="compact" @click="resourceStore.refreshMcpConfig()">重新读取</AppButton>
    </p>
    <p v-if="mutateError !== null" role="alert" class="status-notice status-notice-error">
      配置写入失败，请检查配置内容和文件权限。
    </p>
    <p v-if="inspectError !== null" role="alert" class="status-notice status-notice-error">
      {{ inspectError.code === 'RUNTIME_TIMEOUT' ? '连接检查超时。' : '连接检查未完成，请重试。' }}
    </p>

    <p v-if="resourceStore.mcpAdapterConflict" role="status" class="status-notice status-notice-error">
      pi-mcp-adapter 接管了当前会话的 /mcp 命令，无法使用内置登录和重连。请停用该扩展、启用内置 MCP 后重新加载会话。
    </p>
    <p v-if="inspectData" role="status" class="hint-text">
      全量检查：{{ inspectData.servers.filter(item => item.enabled && item.state === 'connected').length }} / {{ inspectData.servers.filter(item => item.enabled).length }} 已连接，结果不代表当前会话。
    </p>
    <div v-if="visible.length" class="server-list">
      <ServerRow v-for="item in visible" :key="item.name" :item="item" :expanded="expandedName === item.name"
        :active="active" :blocked="mcpWriteBlocked" :command-blocked="mcpCommandBlocked" :checking-blocked="checkingBlocked"
        @expand="expand(item.name)" @toggle="toggle(item.name)" @action="dispatch(item.name, $event)" />
    </div>
    <div v-else-if="!configError" class="empty">
      <p v-if="resourceStore.mcpConfigView.phase === 'loading'">正在读取服务器…</p>
      <template v-else-if="resourceStore.mcpServers.length">
        <p>没有匹配的服务器</p>
        <AppButton variant="compact" @click="clearFilters">清除筛选</AppButton>
      </template>
      <p v-else>暂无 MCP 服务器，点击「添加服务器」开始配置。</p>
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
      <p v-if="resourceStore.mcpSessionServers" class="hint-text">已识别 {{ resourceStore.mcpSessionServers.size }} 个会话服务器，逐项状态见列表。</p>
    </details>

    <details v-if="inspectData !== null && (inspectData.note !== null || inspectData.configErrors.length > 0)" class="technical-detail">
      <summary class="text-2xs text-desk-muted">探测说明</summary>
      <p v-if="inspectData.note" class="hint-text">独立检查与当前会话的项目配置范围可能不同。</p>
      <p v-if="inspectData.configErrors.length" class="hint-text">发现 {{ inspectData.configErrors.length }} 条配置错误，请检查 mcp.json。</p>
    </details>

    <McpServerEditor v-if="editorOpen" :row="editingRow" @close="closeEditor" @added="locateAdded" />

    <Teleport to="body">
      <AlertDialog
        :open="removeTarget !== null"
        :title="'移除 MCP 服务器「' + (removeTarget ?? '') + '」？'"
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
.server-list { container: mcp-list / inline-size; margin-top: 0.75rem; }
.empty { text-align: center; padding: 2rem 0.75rem; color: var(--color-desk-muted); font-size: 0.8125rem; }
.empty p { margin-bottom: 0.625rem; }
.mcp-detail-actions { display: flex; gap: 0.625rem; align-items: center; flex-wrap: wrap; }
.spacer { margin-left: auto; }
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
.mcp-saved {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--color-desk-surface);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
.mcp-saved span { flex: 1; }
.mcp-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.mcp-search {
  flex: 1 1 16rem;
  min-width: 0;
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
@media (prefers-reduced-motion: reduce) {
  .mcp-cat { transition: none; }
}
</style>
