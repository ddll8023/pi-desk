<!-- MCP 服务器分节：主从双栏工作区的编排层。
     左栏列表（McpListPane）与右栏检视面板（McpInspector）只负责展示与派发意图；本组件持有搜索词、状态筛选、
     选中项与写入互斥，并执行全部动作——添加/编辑弹层、启停、工具使用方式直出切换、复制、移除确认、会话诊断。
     位置保持以正在操作的服务器为准：编辑、取消与启停不主动跳转；删除时由相邻项接替；仅新增成功才定位新条目。
     同一次打开设置期间切换分节保留筛选、选中项与两栏滚动位置（本组件随 SettingsView 的 v-show 保留），切换项目时由 :key 重建。
     连接状态与工具数量只来自当前会话的 /mcp；保存、删除、启停与切换模式都不自动重载会话，只标记待重载并在右栏提示。 -->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AlertDialog from '../../ui/AlertDialog.vue'
import AppButton from '../../ui/AppButton.vue'
import { copyText } from '../../ui/clipboard'
import McpAddDialog from './McpAddDialog.vue'
import McpDiagnosticsDialog from './McpDiagnosticsDialog.vue'
import McpInspector from './McpInspector.vue'
import McpListPane, { type StatusFilterOption } from './McpListPane.vue'
import { serverDisplay, type ServerAction, type ServerDisplay } from '../services/mcp-server-display'
import type { McpServerRow } from '../stores/resource'
import { useResourceStore } from '../stores/resource'
import McpServerEditor from './McpServerEditor.vue'

const props = defineProps<{ active: boolean }>()
const resourceStore = useResourceStore()

const query = ref('')
const filter = ref<'all' | 'connected' | 'attention' | 'off'>('all')
const selectedName = ref<string | null>(null)
const editorOpen = ref(false)
const editingRow = ref<McpServerRow | null>(null)
const addOpen = ref(false)
const diagnosticsOpen = ref(false)
const removeTarget = ref<string | null>(null)
/** 被删项的相邻项名称，删除成功后接替选中；仅在一次移除流程内有效。 */
const neighbor = ref<string | null>(null)
const copyFailed = ref(false)

const displayRows = computed(() => resourceStore.mcpServers.map(row => serverDisplay(row, resourceStore)))
const matching = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return displayRows.value.filter(item => !keyword || item.search.includes(keyword))
})
const predicates: Record<typeof filter.value, (item: ServerDisplay) => boolean> = {
  all: () => true,
  connected: item => item.connected,
  attention: item => item.attention,
  off: item => !item.enabled
}
/** 筛选计数只统计搜索结果内的数量，与需求「实时计数」一致；「全部」的分母是搜索结果，不是总数。 */
const filterOptions = computed<StatusFilterOption[]>(() => (Object.keys(predicates) as (typeof filter.value)[]).map(id => ({
  id, label: { all: '全部', connected: '已连接', attention: '需处理', off: '已停用' }[id],
  count: matching.value.filter(predicates[id]).length
})))
const visible = computed(() => matching.value.filter(predicates[filter.value]))

/** 选中项：优先沿用用户正在操作的服务器；它被筛掉或删除后回落到可见首项，右栏永远有内容。 */
const selected = computed<ServerDisplay | null>(() => {
  const list = visible.value
  if (list.length === 0) return null
  return list.find(item => item.name === selectedName.value) ?? list[0] ?? null
})
watch(selected, item => { if (item !== null) selectedName.value = item.name })

const configError = computed(() => resourceStore.mcpConfigView.phase === 'error' ? resourceStore.mcpConfigView.error : null)
const writeBlocked = computed(() => resourceStore.mcpActionBusy || resourceStore.mcpView.phase === 'requesting'
  || resourceStore.mcpCommandView.phase === 'uncertain' || resourceStore.mcpMutateAction !== null)
const commandBlocked = computed(() => resourceStore.mcpActionBusy || resourceStore.mcpCommandView.phase === 'uncertain'
  || resourceStore.mcpMutateAction !== null)

/** 吸底会话条：有会话时按「已连接 / 已启用」与工具总数汇总，有待处理项时用警告色；没会话时只说没有。 */
const session = computed(() => {
  if (!resourceStore.mcpSessionAvailable) return null
  const servers = resourceStore.mcpSessionServers
  if (servers === undefined || servers === null || resourceStore.mcpView.phase !== 'ready') return { tone: 'idle' as const, title: '正在读取会话状态…', detail: '' }
  const enabled = resourceStore.mcpServers.filter(row => row.enabled)
  const connected = enabled.filter(row => servers.get(row.name)?.state === 'connected')
  const tools = connected.reduce((sum, row) => sum + (servers.get(row.name)?.tools ?? 0), 0)
  const hasIssue = resourceStore.mcpAdapterConflict || enabled.some(row => {
    const state = servers.get(row.name)?.state
    return state !== undefined && state !== 'connected' && state !== 'disabled'
  })
  return {
    tone: hasIssue ? 'warning' as const : 'success' as const,
    title: hasIssue ? '会话运行中（有待处理项）' : '当前会话已连接',
    detail: `${connected.length}/${enabled.length} 台就绪 · 共 ${tools} 个工具`
  }
})
const pendingReload = computed(() => resourceStore.mcpServers
  .filter(row => resourceStore.mcpServerNeedsReload(row.name)).map(row => row.name))

watch([() => props.active, () => resourceStore.mcpBinding], ([active]) => {
  if (active && !resourceStore.mcpActionBusy) void resourceStore.requestMcpStatus()
}, { immediate: true })

function select(name: string): void {
  selectedName.value = name
}

async function toggle(name: string): Promise<void> {
  const row = resourceStore.mcpServers.find(item => item.name === name)
  if (row) await resourceStore.toggleMcpServer(name, !row.enabled)
}

async function setExposure(value: string): Promise<void> {
  const name = selected.value?.name
  if (name === undefined) return
  await resourceStore.setMcpServerExposure(name, value)
}

async function dispatch(action: ServerAction): Promise<void> {
  const item = selected.value
  if (item === null) return
  const name = item.name
  if (action === 'edit') { editingRow.value = resourceStore.mcpServers.find(row => row.name === name) ?? null; editorOpen.value = true; return }
  if (action === 'enable') { await resourceStore.toggleMcpServer(name, true); return }
  if (action === 'remove') { requestRemove(name); return }
  if (action === 'refresh') { void resourceStore.requestMcpStatus(); return }
  if (action === 'copy-json') {
    copyFailed.value = !(await copyText(item.copyJson()))
    if (!copyFailed.value) window.setTimeout(() => { copyFailed.value = false }, 2500)
    return
  }
  void resourceStore.runMcpServerCommand(action, name)
}

/** 会话级重载：挑第一台待重载的服务器作为目标；没有待重载项时用选中项，让 runMcpServerCommand 走「重载」分支。 */
function reloadSession(): void {
  const target = pendingReload.value[0] ?? selected.value?.name
  if (target === undefined) return
  void resourceStore.runMcpServerCommand('reload', target)
}

/** 仅新增成功时定位：清掉把它筛掉的筛选，再把它滚进可视区并聚焦。 */
async function locateAdded(name: string): Promise<void> {
  selectedName.value = name
  if (!matching.value.some(item => item.name === name)) query.value = ''
  if (!visible.value.some(item => item.name === name)) filter.value = 'all'
  await nextTick()
  if (!props.active) return
  document.getElementById('mcp-server-' + CSS.escape(name))
    ?.scrollIntoView({ block: 'nearest' })
  document.getElementById('mcp-server-' + CSS.escape(name))
    ?.querySelector<HTMLElement>('.mcp-row-main')?.focus({ preventScroll: true })
}

/** 打开移除确认时记下被删项的相邻项（优先下方，其次上方），删除成功后由它接替选中，不让焦点与右栏跳回列表顶部。 */
function requestRemove(name: string): void {
  const list = visible.value
  const index = list.findIndex(item => item.name === name)
  neighbor.value = index < 0 ? null : (list[index + 1] ?? list[index - 1])?.name ?? null
  removeTarget.value = name
}

async function confirmRemove(): Promise<void> {
  const name = removeTarget.value
  if (name === null) return
  const done = await resourceStore.deleteMcpServer(name)
  if (!done) return
  if (!resourceStore.mcpServers.some(row => row.name === name)) {
    const next = neighbor.value
    selectedName.value = next !== null && resourceStore.mcpServers.some(row => row.name === next) ? next : null
  }
  neighbor.value = null
  removeTarget.value = null
}

function closeEditor(): void {
  editorOpen.value = false
  editingRow.value = null
}

// 弹层经 Teleport 挂在页面之外，隐藏分节时必须解除背景锁并收起确认框。
watch(() => props.active, active => {
  if (active) return
  closeEditor()
  addOpen.value = false
  diagnosticsOpen.value = false
  removeTarget.value = null
})

const rawLines = computed(() => {
  const servers = resourceStore.mcpSessionServers
  if (servers === undefined || servers === null) return []
  return resourceStore.mcpServers.flatMap(row => servers.get(row.name)?.raw ?? [])
})
</script>

<template>
  <section class="mcp-workspace" aria-label="MCP 服务器">
    <p v-if="configError !== null" role="alert" class="status-notice status-notice-error mcp-workspace-notice">
      无法读取 MCP 配置。<AppButton variant="compact" @click="resourceStore.refreshMcpConfig()">重新读取</AppButton>
    </p>
    <p v-else-if="resourceStore.mcpMutateError !== null && !addOpen && !editorOpen" role="alert" class="status-notice status-notice-error mcp-workspace-notice">
      配置写入失败，请检查配置内容和文件权限。
    </p>

    <McpListPane
      :rows="visible"
      :total="resourceStore.mcpServers.length"
      v-model:query="query"
      v-model:active-filter="filter"
      :filters="filterOptions"
      :selected-name="selected?.name ?? null"
      :blocked="writeBlocked"
      :phase="resourceStore.mcpConfigView.phase === 'ready' ? 'ready' : resourceStore.mcpConfigView.phase === 'error' ? 'error' : resourceStore.mcpConfigView.phase === 'loading' ? 'loading' : 'idle'"
      :session="session"
      :pending-reload="pendingReload.length"
      @select="select"
      @toggle="toggle"
      @add="addOpen = true"
      @diagnostics="diagnosticsOpen = true"
      @reload="reloadSession"
    />

    <McpInspector
      v-if="selected !== null"
      :item="selected"
      :needs-reload="resourceStore.mcpSessionAvailable && resourceStore.mcpServerNeedsReload(selected.name)"
      :write-blocked="writeBlocked"
      :command-blocked="commandBlocked"
      :status-phase="resourceStore.mcpView.phase === 'ready' ? 'ready' : resourceStore.mcpView.phase === 'error' ? 'error' : resourceStore.mcpView.phase === 'requesting' ? 'requesting' : 'idle'"
      :session-available="resourceStore.mcpSessionAvailable"
      @action="dispatch"
      @exposure="setExposure"
      @diagnostics="diagnosticsOpen = true"
    />
    <section v-else class="mcp-pane mcp-pane--detail" aria-label="服务器详情">
      <p class="mcp-inspector-empty">{{ resourceStore.mcpServers.length === 0 ? '暂无 MCP 服务器。' : '没有可显示的服务器。' }}</p>
    </section>

    <p v-if="copyFailed" role="status" class="mcp-copy-toast status-notice status-notice-error">复制失败</p>

    <McpServerEditor :open="editorOpen" :row="editingRow" @close="closeEditor" />
    <McpAddDialog :open="addOpen" @close="addOpen = false" @added="locateAdded" />

    <McpDiagnosticsDialog
      :open="diagnosticsOpen"
      :rows="displayRows"
      :project-path="resourceStore.mcpProjectPath"
      :global-config-path="resourceStore.mcpConfigView.phase === 'ready' ? resourceStore.mcpConfigView.data.globalConfigPath : null"
      :project-config-path="resourceStore.mcpConfigView.phase === 'ready' ? resourceStore.mcpConfigView.data.projectConfigPath : null"
      :project-config-trusted="resourceStore.mcpConfigView.phase === 'ready' && resourceStore.mcpConfigView.data.projectConfigTrusted"
      :status-phase="resourceStore.mcpView.phase === 'ready' ? 'ready' : resourceStore.mcpView.phase === 'error' ? 'error' : resourceStore.mcpView.phase === 'requesting' ? 'requesting' : 'idle'"
      :status-error="resourceStore.mcpView.phase === 'error' ? resourceStore.mcpView.error.message : null"
      :raw-lines="rawLines"
      :incomplete="resourceStore.mcpSessionComplete !== true"
      :adapter-conflict="resourceStore.mcpAdapterConflict"
      :session-available="resourceStore.mcpSessionAvailable"
      :pending-reload="pendingReload"
      :busy="commandBlocked"
      @close="diagnosticsOpen = false"
      @refresh="resourceStore.requestMcpStatus()"
      @reload="reloadSession"
    />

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
.mcp-workspace {
  position: relative;
}
.mcp-workspace-notice {
  position: absolute;
  z-index: 3;
  top: 0.5rem;
  left: 50%;
  width: min(40rem, calc(100% - 2rem));
  transform: translateX(-50%);
  box-shadow: var(--shadow-desk-pop);
}
.mcp-inspector-empty {
  margin: auto;
  padding: 2rem;
  text-align: center;
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
}
.mcp-copy-toast {
  position: absolute;
  z-index: 3;
  right: 1rem;
  bottom: 1rem;
  box-shadow: var(--shadow-desk-pop);
}
</style>
