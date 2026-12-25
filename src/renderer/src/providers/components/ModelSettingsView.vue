<!-- 模型设置工作区：承载供应商导航与模型目录，编排供应商设置抽屉和单模型设置弹窗；凭据、模型定义、运行参数与显示偏好由各自服务写入。 -->
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { AuthError, AuthMethod, AuthProviderStatus } from '../../../../shared/auth-api'
import type { ModelsConfigProvider } from '../../../../shared/models-config-api'
import type { ModelIdentity, ModelSummary } from '../../../../shared/runtime-api'
import { useAuthStore } from '../stores/auth'
import { useModelsConfigStore } from '../stores/models-config'
import { useRuntimeStore } from '../../sessions/stores/runtime'
import { useSessionStore } from '../../sessions/stores/session'
import { copyText } from '../../ui/clipboard'
import { providerStatusLabel } from '../provider-status'
import AppButton from '../../ui/AppButton.vue'
import AuthFlowDialog from './AuthFlowDialog.vue'
import AlertDialog from '../../ui/AlertDialog.vue'
import ProviderEditorDialog from './ProviderEditorDialog.vue'
import ProviderListItem, { type ProviderRow } from './ProviderListItem.vue'
import ModelInspector from './ModelInspector.vue'
import ProviderCredentialSection from './ProviderCredentialSection.vue'
import ProviderEntrySummary from './ProviderEntrySummary.vue'
import ProviderSettingsDrawer from './ProviderSettingsDrawer.vue'
import { testAuthModel } from '../services/auth'
import SubagentModelPolicySection from './SubagentModelPolicySection.vue'
import type { ModelProviderChoice } from './ProviderFirstModelPicker.vue'

/** 新建条目的初始内容；供应商 ID 由入口带入，其余字段给出可直接保存的最小骨架。 */
const INITIAL_RAW_TEXT = JSON.stringify({ api: 'openai-completions', models: [{ id: '' }] }, null, 2)

const authStore = useAuthStore()
const modelsConfigStore = useModelsConfigStore()
const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()
const { statusView, providers: authProviders, configError, flow, flowAction, logoutAction, configuredCount } = storeToRefs(authStore)
const { view: configView, providers: customProviders, snapshot, displaySnapshot, parseError, busy: configBusy, actionError } = storeToRefs(modelsConfigStore)
const {
  availableModels, hiddenModels, modelDisplayLoaded, modelDisplayView,
  view: runtimeView, piDefaultModel
} = storeToRefs(runtimeStore)

const query = ref('')
const providerFilter = ref<'all' | 'configured' | 'setup'>('all')
const displayStatusFilter = ref<'all' | 'visible' | 'hidden'>('all')
const selectedProviderId = ref<string | null>(null)
const selectedModelIdentity = ref<ModelIdentity | null>(null)
const providerDrawerOpen = ref(false)
const providerSettingsTrigger = ref<HTMLElement | null>(null)
const modelTest = ref<{ key: string; phase: 'pending' | 'success' | 'error'; message: string } | null>(null)
let modelTestVersion = 0
const modelTestPending = ref(false)
const editor = ref<{ mode: 'create' | 'edit'; providerId: string; initialRawText: string; pullOnOpen?: boolean } | null>(null)
const authTarget = ref<{ providerId: string; name: string; method: AuthMethod } | null>(null)
const authDialogOpen = ref(false)
const authStarting = ref(false)
const authStartFailed = ref(false)
const refreshingProviderId = ref<string | null>(null)
const notice = ref<string | null>(null)
const pendingCredentialRemoval = ref<AuthProviderStatus | null>(null)
const pendingDelete = ref<string | null>(null)
const credentialRemovalOpen = computed(() => pendingCredentialRemoval.value !== null)
const deleteOpen = computed(() => pendingDelete.value !== null)
const copiedBlock = ref<string | null>(null)
const failedBlock = ref<string | null>(null)

const catalogLoaded = computed(() => runtimeStore.capabilitiesView.phase === 'ready')
/** 仅为管理页提取本地模型身份；没有 Pi 目录时不推断运行能力。 */
function readConfiguredModels(entry: ModelsConfigProvider): ModelSummary[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(entry.json)
  } catch {
    return []
  }
  if (typeof parsed !== 'object' || parsed === null || !('models' in parsed) || !Array.isArray(parsed.models)) return []
  const models: ModelSummary[] = []
  for (const item of parsed.models as readonly unknown[]) {
    if (typeof item !== 'object' || item === null || !('id' in item)
      || typeof item.id !== 'string' || item.id.trim() === '') continue
    const name = 'name' in item && typeof item.name === 'string' && item.name.trim() !== '' ? item.name : null
    models.push({ provider: entry.id, id: item.id, name, contextWindow: null, imageInput: null })
  }
  return models
}

const displayProviders = computed(() => displaySnapshot.value?.providers ?? [])
const displayProviderById = computed(() => new Map(displayProviders.value.map(provider => [provider.id, provider])))

const modelsByProvider = computed<ReadonlyMap<string, readonly ModelSummary[]>>(() => {
  const collected = new Map<string, Map<string, ModelSummary>>()
  for (const model of [...availableModels.value, ...displayProviders.value.flatMap(readConfiguredModels)]) {
    const models = collected.get(model.provider) ?? new Map<string, ModelSummary>()
    if (!models.has(model.id)) models.set(model.id, model)
    collected.set(model.provider, models)
  }
  return new Map(Array.from(collected, ([provider, models]) => [provider, [...models.values()]] as const))
})
const catalogModels = computed(() => [...modelsByProvider.value.values()].flat())

/** 本地条目不代表 Pi 已将其列为可用候选。 */
function isRuntimeCandidate(model: ModelSummary): boolean {
  return availableModels.value.some(candidate => candidate.provider === model.provider && candidate.id === model.id)
}

/** 能力列：运行时清单读取失败或尚未就绪时先说明清单状态，仅清单就绪且非候选时显示“已配置”。 */
function modelCapabilityLabel(model: ModelSummary): string {
  if (availableModelsError.value !== null) return '清单读取失败'
  if (!isRuntimeCandidate(model) && availableModelsPending.value) return '读取中'
  if (!isRuntimeCandidate(model)) return '已配置'
  return model.imageInput === true ? '图片输入' : model.imageInput === false ? '文本' : '能力未知'
}
const customProviderById = computed<ReadonlyMap<string, ModelsConfigProvider>>(() => (
  new Map(customProviders.value.map(provider => [provider.id, provider]))
))

function providerDisplayName(entry: ModelsConfigProvider): string {
  try {
    const parsed: unknown = JSON.parse(entry.json)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const name = (parsed as Record<string, unknown>).name
      if (typeof name === 'string' && name.trim() !== '') return name.trim()
    }
  } catch {
    // 条目 JSON 不可解析时只用 id，不猜字段。
  }
  return entry.id
}

/** 仅当条目显式声明了非空 baseUrl 时，才视为可从端点直接拉取模型的自定义端点。 */
function hasEndpointBaseUrl(entry: ModelsConfigProvider | null): boolean {
  if (entry === null) return false
  try {
    const parsed: unknown = JSON.parse(entry.json)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return false
    const baseUrl = (parsed as Record<string, unknown>).baseUrl
    return typeof baseUrl === 'string' && baseUrl.trim() !== ''
  } catch {
    return false
  }
}

/** 仅当纯自定义供应商，或内置供应商显式配置了非空 baseUrl 时，才走「从端点拉取模型」；其余内置供应商走 Pi 云端目录刷新。 */
function usesEndpointModelFetch(row: ProviderRow): boolean {
  const isBuiltinProvider = authProviders.value.some(provider => provider.providerId === row.id)
  if (!isBuiltinProvider) return row.entry !== null
  return hasEndpointBaseUrl(row.entry)
}

function hiddenIdsOf(provider: string): ReadonlySet<string> {
  return new Set(hiddenModels.value.filter(hidden => hidden.provider === provider).map(hidden => hidden.modelId))
}

function hiddenCountFor(models: readonly ModelSummary[], hiddenIds: ReadonlySet<string>): number {
  return catalogLoaded.value ? models.filter(model => hiddenIds.has(model.id)).length : hiddenIds.size
}

function toRow(provider: AuthProviderStatus): ProviderRow {
  const displayEntry = displayProviderById.value.get(provider.providerId)
  const entry = customProviderById.value.get(provider.providerId) ?? null
  const models = modelsByProvider.value.get(provider.providerId) ?? []
  const hiddenIds = hiddenIdsOf(provider.providerId)
  return {
    id: provider.providerId,
    name: provider.name,
    status: providerStatusLabel(provider),
    modelCount: provider.modelCount,
    hiddenCount: hiddenCountFor(models, hiddenIds),
    custom: displayEntry !== undefined,
    hasApiKey: displayEntry?.hasApiKey === true,
    configured: provider.configured,
    authStatus: provider,
    entry,
    models,
    hiddenIds
  }
}

/** 供应商列表与模型目录分开筛选；未配置但支持认证的 Provider 仍可从列表找到。 */
const allProviderRows = computed<ProviderRow[]>(() => {
  const rows = authProviders.value.map(toRow)
  const knownIds = new Set(authProviders.value.map(provider => provider.providerId))
  for (const custom of displayProviders.value) {
    if (knownIds.has(custom.id)) continue
    const models = modelsByProvider.value.get(custom.id) ?? []
    const hiddenIds = hiddenIdsOf(custom.id)
    const name = providerDisplayName(custom)
    rows.push({
      id: custom.id,
      name,
      status: custom.hasApiKey ? '已配置 Key' : '未配置凭据',
      modelCount: custom.modelCount,
      hiddenCount: hiddenCountFor(models, hiddenIds),
      custom: true,
      hasApiKey: custom.hasApiKey,
      configured: custom.hasApiKey,
      authStatus: {
        providerId: custom.id,
        name,
        authTypes: [],
        subscription: false,
        oauthLoginLabel: null,
        configured: custom.hasApiKey,
        source: custom.hasApiKey ? 'config' : null,
        sourceLabel: custom.hasApiKey ? 'models.json' : null,
        storedType: null,
        modelCount: custom.modelCount
      },
      entry: customProviderById.value.get(custom.id) ?? null,
      models,
      hiddenIds
    })
  }
  for (const [providerId, models] of modelsByProvider.value) {
    if (knownIds.has(providerId) || displayProviderById.value.has(providerId)) continue
    const hiddenIds = hiddenIdsOf(providerId)
    const name = providerId
    rows.push({
      id: providerId,
      name,
      status: '由扩展提供',
      modelCount: models.length,
      hiddenCount: hiddenCountFor(models, hiddenIds),
      custom: false,
      hasApiKey: false,
      configured: true,
      authStatus: {
        providerId,
        name,
        authTypes: [],
        subscription: false,
        oauthLoginLabel: null,
        configured: true,
        source: null,
        sourceLabel: '扩展',
        storedType: null,
        modelCount: models.length
      },
      entry: null,
      models,
      hiddenIds,
      extensionProvided: true
    })
  }
  return rows.filter(row => row.extensionProvided || row.custom || row.configured || row.authStatus.authTypes.length > 0)
    .sort((left, right) => {
      if (left.custom !== right.custom) return left.custom ? -1 : 1
      if (left.configured !== right.configured) return left.configured ? -1 : 1
      return left.name.localeCompare(right.name)
    })
})

function matchesProvider(row: ProviderRow, keyword: string): boolean {
  if (row.name.toLocaleLowerCase().includes(keyword) || row.id.toLocaleLowerCase().includes(keyword)) return true
  return row.models.some(model => (model.name ?? '').toLocaleLowerCase().includes(keyword)
    || model.id.toLocaleLowerCase().includes(keyword))
}

const filteredProviderRows = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase()
  return allProviderRows.value.filter(row => (
    (providerFilter.value === 'all'
      || (providerFilter.value === 'configured' ? row.configured : !row.configured))
    && (keyword === '' || matchesProvider(row, keyword))
  ))
})
const modelRows = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase()
  const visibleProviders = new Set(filteredProviderRows.value.map(row => row.id))
  return catalogModels.value.filter(model => (
    (selectedProviderId.value === null || model.provider === selectedProviderId.value)
    && visibleProviders.has(model.provider)
    && (keyword === '' || `${model.name ?? ''} ${model.id} ${model.provider}`.toLocaleLowerCase().includes(keyword))
  ))
})
const displayFilteredModelRows = computed(() => modelRows.value.filter(model => (
  displayStatusFilter.value === 'all'
  || (displayStatusFilter.value === 'hidden' ? isHidden(model) : !isHidden(model))
)))
const modelCatalog = ref<HTMLElement | null>(null)

function modelRowKey(model: ModelSummary): string { return JSON.stringify([model.provider, model.id]) }

/** 筛选移除行时，把焦点留在目录；用户已移走焦点则不接管。 */
watch(displayFilteredModelRows, (rows, previous) => {
  const visible = new Set(rows.map(modelRowKey))
  const identity = selectedModelIdentity.value
  if (identity !== null && !visible.has(JSON.stringify([identity.provider, identity.modelId]))) {
    selectedModelIdentity.value = null
  }
  const focused = document.activeElement
  const row = focused?.closest<HTMLElement>('[data-model-row]')
  const key = row?.dataset.modelRow
  if (!row || !modelCatalog.value?.contains(row) || key === undefined || visible.has(key)) return
  const index = previous.findIndex(model => modelRowKey(model) === key)
  const next = rows[Math.min(Math.max(index, 0), rows.length - 1)]
  void nextTick(() => {
    if (document.activeElement !== document.body && document.activeElement !== focused) return
    const catalog = modelCatalog.value
    const target = next === undefined ? undefined : [...(catalog?.querySelectorAll<HTMLElement>('[data-model-row]') ?? [])]
      .find(item => item.dataset.modelRow === modelRowKey(next))
      ?.querySelector<HTMLButtonElement>('.model-settings__model-select')
    const fallback = catalog?.querySelector<HTMLButtonElement>('.model-settings__catalog-filters button[aria-pressed="true"]')
    if (target !== undefined) target?.focus()
    else fallback?.focus()
  })
}, { flush: 'pre' })

const selectedModel = computed(() => {
  const identity = selectedModelIdentity.value
  if (identity !== null) {
    const visible = displayFilteredModelRows.value.find(model => model.provider === identity.provider && model.id === identity.modelId)
    if (visible !== undefined) return visible
  }
  return null
})
const selectedModelProvider = computed(() => selectedModel.value === null
  ? null : allProviderRows.value.find(row => row.id === selectedModel.value?.provider) ?? null)
const selectedProviderRow = computed(() => selectedProviderId.value === null
  ? null : allProviderRows.value.find(row => row.id === selectedProviderId.value) ?? null)
const selectedProviderHasOverlay = computed(() => modelsConfigStore.overlayEntries.some(entry => entry.id === selectedProviderId.value))
const selectedModelTest = computed(() => modelTest.value?.key === selectedModelKey() ? modelTest.value : null)
watch(filteredProviderRows, rows => {
  if (selectedProviderId.value !== null && !rows.some(row => row.id === selectedProviderId.value)) selectProvider(null)
})
watch([snapshot, authProviders], invalidateModelTest, { flush: 'sync' })
onUnmounted(invalidateModelTest)
const runtimeModelProviders = computed<ReadonlySet<string> | null>(() => {
  const view = runtimeStore.capabilitiesView
  if (view.phase !== 'ready') return null
  return new Set(view.data.models.map(model => model.provider))
})
const subagentProviderChoices = computed<ModelProviderChoice[]>(() => allProviderRows.value.map(row => ({
  id: row.id,
  name: row.name,
  modelCount: row.models.length,
  disabledReason: row.extensionProvided ? '扩展供应商不会在隔离子代理进程中加载' : null
})))
const currentSessionModel = computed<ModelIdentity | null>(() => {
  const view = runtimeView.value
  if (view.phase === 'ready') {
    const info = view.snapshot.info
    if (info !== null) {
      const { modelProvider, modelId } = info
      if (modelProvider !== null && modelId !== null) return { provider: modelProvider, modelId }
    }
  }
  return piDefaultModel.value
})
const hasActiveSession = computed(() => runtimeView.value.phase === 'ready')
const totalHiddenCount = computed(() => hiddenModels.value.length)
const existingProviderIds = computed(() => customProviders.value.map(provider => provider.id))
const displayLoading = computed(() => modelDisplayView.value.phase === 'loading' || modelDisplayView.value.phase === 'idle')
const displayError = computed(() => modelDisplayView.value.phase === 'error' ? modelDisplayView.value.error.message : null)
const canToggle = computed(() => modelDisplayLoaded.value && !displayLoading.value)
const configLoading = computed(() => configView.value.phase === 'loading' || configView.value.phase === 'idle')
const configLoadError = computed(() => configView.value.phase === 'error' ? configView.value.error.message : null)
const showingPreviousConfig = computed(() => displaySnapshot.value !== null
  && (configLoading.value || configLoadError.value !== null || parseError.value !== null))
const configActionError = computed(() => actionError.value?.message ?? null)
/** 可用模型清单是否仍在读取：未就绪看预读；就绪看会话能力，代际不符也按读取中处理。 */
const availableModelsPending = computed(() => {
  const view = runtimeView.value
  if (view.phase !== 'ready') {
    const phase = runtimeStore.modelPreviewView.phase
    return phase === 'loading' || phase === 'idle'
  }
  const capabilities = runtimeStore.capabilitiesView
  return capabilities.phase === 'loading' || capabilities.phase === 'idle'
    || (capabilities.phase === 'ready' && capabilities.data.runtimeId !== view.snapshot.runtimeId)
})
const catalogLoading = computed(() => availableModelsPending.value)
/** 可用模型清单的读取错误：就绪取自会话能力，未就绪取自启动前预读；不含默认模型字段错误。 */
const availableModelsError = computed<string | null>(() => {
  if (runtimeView.value.phase === 'ready') {
    const view = runtimeStore.capabilitiesView
    if (view.phase === 'error') return view.error.message
    return view.phase === 'ready' ? view.data.modelsError : null
  }
  const preview = runtimeStore.modelPreviewView
  if (preview.phase === 'error') return preview.error.message
  return preview.phase === 'ready' ? preview.data.modelsError : null
})
/** 模型目录相关错误各自列出，让清单错误与默认模型错误可以同时展示。 */
const catalogErrors = computed<readonly { readonly key: 'models' | 'default'; readonly message: string }[]>(() => {
  const errors: { key: 'models' | 'default'; message: string }[] = []
  if (availableModelsError.value !== null) errors.push({ key: 'models', message: availableModelsError.value })
  if (runtimeView.value.phase !== 'ready') {
    const preview = runtimeStore.modelPreviewView
    if (preview.phase === 'ready' && preview.data.defaultModelError !== null) {
      errors.push({ key: 'default', message: preview.data.defaultModelError })
    }
  }
  return errors
})
const authErrors = computed(() => {
  const entries: { readonly key: string; readonly error: AuthError }[] = []
  if (statusView.value.phase === 'error') entries.push({ key: 'status', error: statusView.value.error })
  if (flowAction.value.phase === 'error' && authTarget.value === null && flow.value === null) {
    entries.push({ key: 'flow', error: flowAction.value.error })
  }
  if (logoutAction.value.phase === 'error') entries.push({ key: 'logout', error: logoutAction.value.error })
  return entries
})

async function copy(key: string, text: string): Promise<void> {
  const copied = await copyText(text)
  copiedBlock.value = copied ? key : null
  failedBlock.value = copied ? null : key
}
function copyLabel(key: string): string {
  if (copiedBlock.value === key) return '已复制'
  return failedBlock.value === key ? '复制失败' : '复制'
}

function isHidden(model: ModelSummary): boolean {
  return hiddenModels.value.some(hidden => hidden.provider === model.provider && hidden.modelId === model.id)
}

function selectProvider(row: ProviderRow | null): void {
  selectedProviderId.value = row?.id ?? null
  closeModelSettings()
  closeProviderSettings()
}

function openModelSettings(model: ModelSummary): void {
  selectedModelIdentity.value = { provider: model.provider, modelId: model.id }
}

function closeModelSettings(): void { selectedModelIdentity.value = null }
function closeProviderSettings(): void { providerDrawerOpen.value = false }

/** 先归还模型弹窗的焦点，再从供应商入口打开抽屉，避免两层同时锁定背景。 */
async function configureModelProvider(): Promise<void> {
  const provider = selectedModelProvider.value
  if (provider === null || provider.extensionProvided) return
  selectProvider(provider)
  await nextTick()
  providerSettingsTrigger.value?.focus({ preventScroll: true })
  providerDrawerOpen.value = true
}

/** 关闭抽屉并归还焦点后，再打开现有认证、条目编辑或删除确认弹窗。 */
async function leaveProviderSettings(action: () => void): Promise<void> {
  closeProviderSettings()
  await nextTick()
  action()
}

function toggleModelVisibility(model: ModelSummary): void {
  if (!canToggle.value) return
  runtimeStore.setModelsVisibility([{ provider: model.provider, modelId: model.id }], isHidden(model))
}

function selectedModelKey(): string | null {
  const model = selectedModel.value
  return model === null ? null : modelRowKey(model)
}

function invalidateModelTest(): void {
  modelTestVersion++
  modelTest.value = null
}

/** 仅将本次测试结果交给发起请求的模型和配置快照。 */
async function runModelTest(): Promise<void> {
  const model = selectedModel.value
  const key = selectedModelKey()
  if (model === null || key === null || selectedModelProvider.value?.extensionProvided || modelTestPending.value) return
  const version = ++modelTestVersion
  modelTest.value = { key, phase: 'pending', message: '正在等待模型回复…' }
  modelTestPending.value = true
  try {
    const result = await testAuthModel({ providerId: model.provider, modelId: model.id })
    if (version !== modelTestVersion) return
    modelTest.value = result.ok
      ? { key, phase: 'success', message: '模型已成功回复。' }
      : { key, phase: 'error', message: result.error.message }
  } finally {
    modelTestPending.value = false
  }
}

function startCreate(presetId = ''): void {
  modelsConfigStore.clearActionError()
  notice.value = null
  void nextTick(() => { editor.value = { mode: 'create', providerId: presetId, initialRawText: INITIAL_RAW_TEXT } })
}
/** 仅从端点拉取入口进入时自动请求，普通编辑不联网。 */
function startEdit(row: ProviderRow, pullOnOpen = false): void {
  if (row.entry === null) return
  modelsConfigStore.clearActionError()
  notice.value = null
  void nextTick(() => { editor.value = { mode: 'edit', providerId: row.id, initialRawText: row.entry?.json ?? '', pullOnOpen } })
}
function startEditOverlay(row: ProviderRow): void {
  const entry = modelsConfigStore.overlayEntries.find(item => item.id === row.id)
  if (entry === undefined) return
  modelsConfigStore.clearActionError()
  void nextTick(() => { editor.value = { mode: 'edit', providerId: row.id, initialRawText: entry.json } })
}
function cancelEditor(): void { editor.value = null }

async function beginAuth(target: { providerId: string; name: string; method: AuthMethod }): Promise<void> {
  if (authStarting.value || flowAction.value.phase === 'sending') return
  if (authStore.activeFlow !== null) {
    resumeAuth()
    return
  }
  authTarget.value = target
  authStartFailed.value = false
  authStarting.value = true
  authDialogOpen.value = true
  try {
    await authStore.login(target.providerId, target.method)
    authStartFailed.value = flowAction.value.phase === 'error'
  } finally {
    authStarting.value = false
  }
}
function startAuth(provider: AuthProviderStatus, method: AuthMethod): void {
  void beginAuth({ providerId: provider.providerId, name: provider.name, method })
}
function retryAuth(): void {
  if (authTarget.value !== null) void beginAuth(authTarget.value)
}
function resumeAuth(): void {
  const current = flow.value
  if (!authStarting.value && !authStartFailed.value && current !== null) {
    authTarget.value = {
      providerId: current.providerId,
      name: authProviders.value.find(provider => provider.providerId === current.providerId)?.name ?? current.providerId,
      method: current.method
    }
  }
  if (authTarget.value !== null) authDialogOpen.value = true
}
function closeAuth(): void {
  authDialogOpen.value = false
  const providerId = authTarget.value?.providerId
  if (providerId !== undefined) {
    void nextTick(() => document.querySelector<HTMLButtonElement>(`[data-provider-id="${CSS.escape(providerId)}"] .provider-nav-item__select`)?.focus())
  }
}
function reloadFromAuth(): void {
  authDialogOpen.value = false
  void nextTick(reloadRuntime)
}

function refreshAll(): void {
  modelsConfigStore.clearActionError()
  notice.value = null
  void modelsConfigStore.refresh()
  void authStore.refresh()
  // 就绪态的清单来自会话能力，预读在非预读阶段直接返回，需按当前阶段选择刷新入口。
  if (runtimeView.value.phase === 'ready') void runtimeStore.refreshCapabilities()
  else void runtimeStore.refreshModelPreview(true)
}

/** 自定义端点先导入草稿；内置目录（含仅带部分覆盖字段但未换 baseUrl 的条目）交给 Pi 刷新。 */
async function onRefreshModels(row: ProviderRow): Promise<void> {
  if (usesEndpointModelFetch(row)) return startEdit(row, true)
  if (refreshingProviderId.value !== null) return
  refreshingProviderId.value = row.id
  notice.value = null
  try {
    const result = await authStore.refreshModels(row.id)
    if (!result.ok) {
      notice.value = `从云端刷新 ${row.name} 模型失败：${result.message ?? '未知错误'}`
      return
    }
    await runtimeStore.refreshModelPreview(true)
    const reloaded = await sessionStore.reloadCurrent()
    if (!reloaded) notice.value = `已从云端刷新 ${row.name} 的模型目录（共 ${result.count ?? row.modelCount} 个模型）；会话空闲时重新加载即可使用。`
  } finally {
    refreshingProviderId.value = null
  }
}

async function onSaved(id: string): Promise<void> {
  editor.value = null
  invalidateModelTest()
  selectedProviderId.value = id
  selectedModelIdentity.value = null
  notice.value = null
  await Promise.all([authStore.refresh(), runtimeStore.refreshModelPreview(true)])
  const reloaded = await sessionStore.reloadCurrent()
  if (!reloaded) notice.value = `已保存供应商 ${id}；改动将在重新加载当前会话后生效。`
}
function requestCredentialRemoval(provider: AuthProviderStatus): void {
  pendingCredentialRemoval.value = provider
}
function requestDelete(): void {
  pendingDelete.value = selectedProviderId.value
}
async function confirmCredentialRemoval(): Promise<void> {
  const provider = pendingCredentialRemoval.value
  pendingCredentialRemoval.value = null
  if (provider !== null) await authStore.logout(provider.providerId)
}
async function confirmDelete(): Promise<void> {
  const id = pendingDelete.value
  if (id === null || !customProviderById.value.has(id) || parseError.value !== null) return
  const removed = await modelsConfigStore.remove(id)
  pendingDelete.value = null
  if (!removed) return
  if (selectedProviderId.value === id) selectedProviderId.value = null
  if (selectedModelIdentity.value?.provider === id) selectedModelIdentity.value = null
  await Promise.all([authStore.refresh(), runtimeStore.refreshModelPreview(true)])
  const reloaded = await sessionStore.reloadCurrent()
  if (!reloaded) notice.value = `已删除供应商 ${id}；改动将在重新加载当前会话后生效。`
}
function reloadRuntime(): void { void sessionStore.reloadCurrent() }
function showAll(): void {
  if (!canToggle.value || totalHiddenCount.value === 0) return
  runtimeStore.showAllModels()
}

onMounted(() => {
  void modelsConfigStore.refresh()
  void authStore.initialize()
  void runtimeStore.loadModelDisplay()
  void runtimeStore.refreshModelPreview()
})
onUnmounted(() => authStore.dispose())
</script>

<template>
  <div class="model-settings">
    <header class="model-settings__header">
      <div>
        <h1 class="model-settings__title">模型</h1>
      </div>
      <AppButton variant="primary" :disabled="configBusy || parseError !== null" @click="startCreate()">添加供应商</AppButton>
    </header>

    <div v-for="entry in authErrors" :key="`auth-error-${entry.key}`" role="alert" class="status-notice status-notice-error">
      <p>{{ entry.error.message }}</p>
      <details v-if="entry.error.detail !== null">
        <summary class="mt-1 text-2xs">技术细节</summary>
        <div class="technical-detail">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-2xs text-desk-muted">原始信息</span>
            <AppButton variant="unstyled" class="copy-button" @click="copy(`error-${entry.key}`, entry.error.detail ?? '')">{{ copyLabel(`error-${entry.key}`) }}</AppButton>
          </div>
          <pre class="technical-detail-text">{{ entry.error.detail }}</pre>
        </div>
      </details>
    </div>
    <p v-if="configError !== null" role="alert" class="status-notice status-notice-error">Pi 报告的本地认证或模型状态问题：{{ configError }}</p>
    <p v-if="configLoadError !== null" role="alert" class="status-notice status-notice-error">{{ configLoadError }}</p>
    <p v-else-if="parseError !== null" role="alert" class="status-notice status-notice-error">
      models.json 无法解析，已暂停写入：{{ parseError }} 先在外部修正文件，再点「重新读取」。
    </p>
    <p v-if="showingPreviousConfig" role="status" class="hint-text">{{ configLoading ? '正在重新读取，暂时显示上次成功读取的本地模型。' : '本地配置未能更新，仍显示上次成功读取的模型。' }}</p>
    <div v-if="notice !== null" role="status" class="status-notice status-notice-info">
      <p>{{ notice }}</p>
      <AppButton variant="compact" class="mt-2" :disabled="sessionStore.opening" @click="reloadRuntime">
        {{ sessionStore.opening ? '正在重新加载…' : '重新加载当前会话' }}
      </AppButton>
    </div>

    <div class="model-settings__toolbar">
      <label class="model-settings__search">
        <span class="sr-only">搜索供应商或模型</span>
        <input v-model="query" type="search" placeholder="搜索模型名称、ID 或供应商" class="text-control">
      </label>
      <div class="model-settings__filters" role="group" aria-label="供应商配置筛选">
        <AppButton variant="unstyled" class="segment-option" :class="providerFilter === 'all' ? 'is-selected' : ''" :aria-pressed="providerFilter === 'all'" @click="providerFilter = 'all'">全部</AppButton>
        <AppButton variant="unstyled" class="segment-option" :class="providerFilter === 'configured' ? 'is-selected' : ''" :aria-pressed="providerFilter === 'configured'" @click="providerFilter = 'configured'">已配置</AppButton>
        <AppButton variant="unstyled" class="segment-option" :class="providerFilter === 'setup' ? 'is-selected' : ''" :aria-pressed="providerFilter === 'setup'" @click="providerFilter = 'setup'">待配置</AppButton>
      </div>
      <div class="model-settings__toolbar-actions">
        <span v-if="statusView.phase === 'ready'" class="model-settings__stat">已配置 <strong>{{ configuredCount }}</strong> / {{ authProviders.length }}</span>
        <span class="model-settings__stat">隐藏模型 <strong>{{ totalHiddenCount }}</strong></span>
        <AppButton variant="ghost" :disabled="!canToggle || totalHiddenCount === 0" @click="showAll">恢复全部显示</AppButton>
        <AppButton variant="ghost" :disabled="configBusy || statusView.phase === 'loading'" @click="refreshAll">重新读取</AppButton>
      </div>
    </div>

    <SubagentModelPolicySection
      :models="availableModels"
      :providers="subagentProviderChoices"
      :current-model="currentSessionModel"
      :has-active-session="hasActiveSession"
      :models-error="availableModelsError"
    />
    <p v-if="snapshot?.truncated === true" class="status-notice status-notice-warn">条目过多，这里只展示了一部分；其余条目仍保留在文件里。</p>
    <p v-for="item in catalogErrors" :key="item.key" role="alert" class="status-notice status-notice-error">{{ item.message }}</p>

    <div class="model-settings__workbench">
      <aside class="model-settings__providers" aria-label="供应商列表" :aria-busy="statusView.phase === 'loading'">
        <div class="model-settings__panel-heading"><h2>供应商</h2><span>{{ filteredProviderRows.length }} / {{ allProviderRows.length }}</span></div>
        <button type="button" class="model-settings__all-providers" :class="{ 'is-selected': selectedProviderId === null }" :aria-pressed="selectedProviderId === null" @click="selectProvider(null)">
          全部模型 <span>{{ catalogModels.length }}</span>
        </button>
        <p v-if="statusView.phase === 'loading' && filteredProviderRows.length === 0" role="status" class="hint-text">正在读取供应商…</p>
        <p v-else-if="filteredProviderRows.length === 0" class="hint-text">
          {{ allProviderRows.length === 0 ? 'Pi 尚未报告可用供应商。' : '没有匹配的供应商或模型。' }}
        </p>
        <ul v-else class="model-settings__provider-list">
          <ProviderListItem
            v-for="row in filteredProviderRows"
            :key="row.id"
            :row="row"
            :selected="selectedProviderId === row.id"
            @select="selectProvider(row)"
          />
        </ul>
      </aside>

      <section ref="modelCatalog" class="model-settings__catalog" aria-label="模型目录" :aria-busy="catalogLoading || displayLoading">
        <div class="model-settings__panel-heading">
          <div><h2>{{ selectedProviderRow?.name ?? '全部模型' }}</h2><p>{{ selectedProviderRow?.id ?? '跨供应商目录' }}</p></div>
          <div class="model-settings__provider-tools">
            <span>{{ displayFilteredModelRows.length }} / {{ modelRows.length }} 个模型</span>
            <template v-if="selectedProviderRow">
              <span v-if="selectedProviderRow.extensionProvided">扩展供应商 · 只读</span>
              <template v-else>
                <span>{{ selectedProviderRow.authStatus.storedType !== null ? '已保存凭据' : selectedProviderRow.authStatus.configured ? '已配置' : '未配置凭据' }}</span>
                <AppButton v-if="!configLoading && parseError === null" variant="compact" :disabled="configBusy || refreshingProviderId === selectedProviderRow.id" @click="onRefreshModels(selectedProviderRow)">
                  {{ usesEndpointModelFetch(selectedProviderRow) ? '从端点拉取模型' : refreshingProviderId === selectedProviderRow.id ? '正在刷新…' : '刷新模型目录' }}
                </AppButton>
                <AppButton v-if="selectedProviderHasOverlay" variant="ghost" :disabled="configBusy" @click="startEditOverlay(selectedProviderRow)">编辑模型覆盖 JSON</AppButton>
                <button ref="providerSettingsTrigger" type="button" class="model-settings__provider-trigger" aria-haspopup="dialog" @click="providerDrawerOpen = true">供应商设置</button>
              </template>
            </template>
          </div>
        </div>
        <p v-if="selectedProviderRow && configActionError" role="alert" class="hint-text model-settings__config-error">{{ configActionError }}</p>
        <div class="model-settings__catalog-filters" role="group" aria-label="模型显示状态">
          <AppButton variant="unstyled" class="segment-option" :class="displayStatusFilter === 'all' ? 'is-selected' : ''" :aria-pressed="displayStatusFilter === 'all'" @click="displayStatusFilter = 'all'">全部</AppButton>
          <AppButton variant="unstyled" class="segment-option" :class="displayStatusFilter === 'visible' ? 'is-selected' : ''" :aria-pressed="displayStatusFilter === 'visible'" @click="displayStatusFilter = 'visible'">对话页显示</AppButton>
          <AppButton variant="unstyled" class="segment-option" :class="displayStatusFilter === 'hidden' ? 'is-selected' : ''" :aria-pressed="displayStatusFilter === 'hidden'" @click="displayStatusFilter = 'hidden'">已隐藏</AppButton>
        </div>
        <div class="model-settings__table-header" aria-hidden="true"><span>模型 / ID</span><span class="model-settings__model-capability">能力</span><span class="model-settings__model-context">上下文</span><span>显示</span></div>
        <div class="model-settings__model-scroll">
          <p v-if="displayError !== null" role="alert" class="model-settings__empty model-settings__empty-error">{{ displayError }}</p>
          <p v-if="catalogLoading && modelRows.length === 0" role="status" class="model-settings__empty">正在读取模型目录…</p>
          <p v-else-if="displayFilteredModelRows.length === 0" class="model-settings__empty">
            <strong>{{ modelRows.length === 0 ? '没有可显示的模型' : '没有匹配的模型' }}</strong>
            <span>{{ modelRows.length === 0 ? '配置供应商或清除筛选条件后，模型会出现在这里。' : '调整搜索词或显示筛选。' }}</span>
          </p>
          <ul v-else class="model-settings__model-list">
            <li v-for="model in displayFilteredModelRows" :key="modelRowKey(model)" :data-model-row="modelRowKey(model)" class="model-settings__model-row">
              <button type="button" class="model-settings__model-select" aria-haspopup="dialog" :aria-label="`打开 ${model.name ?? model.id} 的模型设置`" @click="openModelSettings(model)">
                <span class="model-settings__model-identity"><strong>{{ model.name ?? model.id }}</strong><code>{{ model.id }}</code></span>
                <span class="model-settings__model-capability">{{ modelCapabilityLabel(model) }}</span>
                <span class="model-settings__model-context">{{ model.contextWindow === null ? '—' : `${Math.round(model.contextWindow / 1000)}K` }}</span>
              </button>
              <button type="button" role="switch" class="model-settings__visibility-switch" :class="{ 'is-on': !isHidden(model) }" :aria-checked="!isHidden(model)" :aria-label="`${isHidden(model) ? '在对话页显示' : '从对话页隐藏'} ${model.name ?? model.id}`" :disabled="!canToggle" @click="toggleModelVisibility(model)"><span aria-hidden="true" /></button>
            </li>
          </ul>
        </div>
      </section>


    </div>

    <details class="model-settings__boundaries">
      <summary>凭据与模型配置说明</summary>
      <p v-if="snapshot !== null" class="model-settings__config-path font-mono text-2xs text-desk-muted">{{ snapshot.filePath }}</p>
      <ul class="model-settings__boundary-list">
        <li>提交的密钥只经一次受限通道交给 Pi，不进入聊天、提示词、偏好或日志；已保存的凭据不会回传到页面。</li>
        <li>退出登录只删除 Pi 保存在 auth.json 里的凭据，不影响环境变量与 models.json 里配置的凭据或密钥命令。</li>
        <li>供应商配置更改后，运行中的 Runtime 仍使用启动时的模型快照；模型可见性只影响输入坞模型选择器。</li>
        <li>只写 models.json 里被编辑的一个供应商条目；其他供应商、顶层键与未涉及字段原样保留。</li>
        <li>真实密钥以明文存在 Pi 的 models.json 中；页面不会回显已保存密钥，也不会把它写进日志。</li>
        <li>扩展独有模型不会在隔离子代理中加载；请为子代理选择可用供应商模型。</li>
      </ul>
    </details>

    <ModelInspector
      :model="selectedModel"
      :provider="selectedModelProvider"
      :test-state="selectedModelTest"
      :test-disabled="modelTestPending || configBusy || parseError !== null"
      @close="closeModelSettings"
      @test="runModelTest"
      @configure-provider="configureModelProvider"
    />

    <ProviderSettingsDrawer :open="providerDrawerOpen && selectedProviderRow !== null" :title="'供应商设置 · ' + (selectedProviderRow?.name ?? '')" close-label="关闭供应商设置" @close="closeProviderSettings">
      <template v-if="selectedProviderRow && !selectedProviderRow.extensionProvided">
        <section class="model-settings__drawer-section">
          <h3>凭据</h3>
          <ProviderCredentialSection
            :provider="selectedProviderRow.authStatus"
            :runtime-model-providers="runtimeModelProviders"
            @request-remove="leaveProviderSettings(() => selectedProviderRow && requestCredentialRemoval(selectedProviderRow.authStatus))"
            @login="leaveProviderSettings(() => selectedProviderRow && startAuth(selectedProviderRow.authStatus, $event))"
            @resume="leaveProviderSettings(resumeAuth)"
          />
        </section>
        <section class="model-settings__drawer-section">
          <h3>端点配置</h3>
          <ProviderEntrySummary
            :entry="selectedProviderRow.entry"
            :loading="configLoading"
            :parse-error="parseError"
            :busy="configBusy"
            @edit="leaveProviderSettings(() => selectedProviderRow && startEdit(selectedProviderRow))"
            @create="leaveProviderSettings(() => selectedProviderRow && startCreate(selectedProviderRow.id))"
          />
          <AppButton v-if="selectedProviderRow.entry !== null" variant="quiet-danger" :disabled="configBusy || parseError !== null" @click="leaveProviderSettings(requestDelete)">删除供应商定义</AppButton>
        </section>
      </template>
    </ProviderSettingsDrawer>

    <AuthFlowDialog
      :open="authDialogOpen"
      :provider-id="authTarget?.providerId ?? ''"
      :provider-name="authTarget?.name ?? ''"
      :method="authTarget?.method ?? 'api_key'"
      :starting="authStarting"
      :start-failed="authStartFailed"
      :reloading="sessionStore.opening"
      @close="closeAuth"
      @retry="retryAuth"
      @reload="reloadFromAuth"
    />

    <ProviderEditorDialog
      :open="editor !== null"
      :mode="editor?.mode ?? 'create'"
      :provider-id="editor?.providerId ?? ''"
      :initial-raw-text="editor?.initialRawText ?? ''"
      :pull-on-open="editor?.pullOnOpen ?? false"
      :existing-provider-ids="existingProviderIds"
      @saved="onSaved"
      @cancel="cancelEditor"
    />

    <AlertDialog
      :open="credentialRemovalOpen"
      title="删除已保存的凭据？"
      description="只删除 Pi 为这个 Provider 保存在 auth.json 里的凭据，不影响环境变量与 models.json 里配置的凭据或密钥命令，也不会在 Provider 侧撤销该凭据。"
      :detail="pendingCredentialRemoval === null ? '' : `${pendingCredentialRemoval.name}（${pendingCredentialRemoval.providerId}）`"
      confirm-label="删除凭据"
      @confirm="confirmCredentialRemoval"
      @cancel="pendingCredentialRemoval = null"
    />
    <AlertDialog
      :open="deleteOpen"
      title="删除自定义供应商"
      :description="`将从 models.json 中移除供应商 ${pendingDelete ?? ''} 的条目。`"
      detail="只删除这一个条目；其他供应商与 Pi 的其他配置都不受影响。删除后需要重新加载会话才会生效。"
      confirm-label="删除"
      :confirm-disabled="configBusy"
      @confirm="confirmDelete"
      @cancel="pendingDelete = null"
    />
  </div>
</template>

<style scoped>
.model-settings{display:grid;container:model-settings / inline-size;gap:.75rem;min-width:0;color:var(--color-desk-ink)}
.model-settings__header{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem}
.model-settings__title{margin:0;font-size:var(--text-xl);font-weight:650;line-height:1.35;letter-spacing:-.02em}
.model-settings__toolbar{display:grid;grid-template-columns:minmax(0,32rem) auto;justify-content:start;align-items:center;gap:.5rem .75rem}
.model-settings__search{min-width:0}.model-settings__search .text-control{font-size:var(--text-xs)}
.model-settings__filters{display:flex;gap:.125rem;border:1px solid var(--color-desk-line);border-radius:var(--radius-desk-sm);background:var(--color-desk-canvas-sunken);padding:.1875rem}
.model-settings__filters :deep(.segment-option){padding:.1875rem .5rem;font-size:var(--text-2xs)}
.model-settings__toolbar-actions{display:flex;grid-column:1/-1;align-items:center;gap:.5rem;flex-wrap:wrap}
.model-settings__stat{color:var(--color-desk-muted);font-size:var(--text-2xs)}.model-settings__stat strong{color:var(--color-desk-ink);font-variant-numeric:tabular-nums}
.model-settings__workbench{display:grid;min-width:0;grid-template-columns:clamp(16.25rem,20cqi,17.5rem) minmax(0,1fr);align-items:start;gap:.75rem}
.model-settings__providers,.model-settings__catalog{min-width:0;border:1px solid var(--color-desk-line);border-radius:var(--radius-desk-md);background:var(--color-desk-surface);overflow:hidden}
.model-settings__panel-heading{display:flex;align-items:center;justify-content:space-between;gap:.5rem;border-bottom:1px solid var(--color-desk-line);padding:.625rem .75rem}
.model-settings__panel-heading h2{margin:0;font-size:var(--text-xs);font-weight:650}.model-settings__panel-heading p{margin:.125rem 0 0;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}.model-settings__panel-heading>span{color:var(--color-desk-muted);font-size:var(--text-2xs);font-variant-numeric:tabular-nums}
.model-settings__all-providers{display:flex;width:calc(100% - .75rem);align-items:center;justify-content:space-between;gap:.5rem;margin:.375rem;border:1px solid transparent;border-radius:var(--radius-desk-sm);background:transparent;padding:.5rem;color:var(--color-desk-ink);text-align:left;font-size:var(--text-2xs);cursor:pointer}
.model-settings__all-providers:hover,.model-settings__all-providers.is-selected{border-color:var(--color-desk-line);background:var(--color-desk-surface-subtle);color:var(--color-desk-accent)}
.model-settings__all-providers span{color:var(--color-desk-muted);font-variant-numeric:tabular-nums}
.model-settings__provider-list{display:grid;gap:.125rem;margin:0;padding:0 .375rem .375rem;list-style:none;max-height:calc(100vh - 23rem);overflow-x:hidden;overflow-y:auto;scrollbar-gutter:stable}
.model-settings__provider-list>li{min-width:0}
.model-settings__catalog{--model-data-columns:minmax(0,1.3fr) minmax(4rem,.55fr) minmax(4.25rem,.55fr);--model-column-gap:.5rem;display:grid;grid-template-rows:repeat(auto-fit,auto)}
.model-settings__catalog-filters{display:flex;align-items:center;gap:.125rem;flex-wrap:wrap;border-bottom:1px solid var(--color-desk-line);padding:.375rem .5rem}
.model-settings__catalog-filters :deep(.segment-option){padding:.1875rem .4375rem;font-size:var(--text-2xs)}
.model-settings__table-header,.model-settings__model-row{display:grid;align-items:center;gap:var(--model-column-gap);padding-inline:.625rem}
.model-settings__table-header{grid-template-columns:var(--model-data-columns) 2rem;overflow:hidden;scrollbar-gutter:stable;padding-block:.4375rem;background:var(--color-desk-surface-subtle);color:var(--color-desk-muted);font-size:var(--text-2xs);font-weight:600}
.model-settings__model-scroll{max-height:calc(100vh - 24rem);min-height:20rem;overflow:auto;scrollbar-gutter:stable;overscroll-behavior:contain}
.model-settings__provider-tools{display:flex;align-items:center;justify-content:flex-end;gap:.375rem .625rem;flex-wrap:wrap}
.model-settings__provider-tools>span{color:var(--color-desk-muted);font-size:var(--text-2xs);font-variant-numeric:tabular-nums}
.model-settings__provider-trigger{border:1px solid var(--color-desk-line);border-radius:var(--radius-desk-sm);padding:.25rem .5rem;font-size:var(--text-xs);cursor:pointer}
.model-settings__provider-trigger:hover{background:var(--color-desk-surface-subtle)}
.model-settings__provider-trigger:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:2px}
.model-settings__config-error{padding:.5rem .75rem}
.model-settings__drawer-section{display:grid;justify-items:start;gap:.625rem}
.model-settings__drawer-section h3{margin:0;font-size:var(--text-xs);font-weight:650}
.model-settings__drawer-section>div{width:100%}
.model-settings__model-list{display:grid;margin:0;padding:0;list-style:none}
.model-settings__model-row{min-height:2.625rem;grid-template-columns:minmax(0,1fr) 2rem;border-bottom:1px solid var(--color-desk-line);padding-block:.25rem}
.model-settings__model-row:hover{background:var(--color-desk-surface-subtle)}
.model-settings__model-select{display:grid;min-width:0;grid-template-columns:var(--model-data-columns);align-items:center;gap:var(--model-column-gap);border:0;background:transparent;padding:0;color:inherit;text-align:left;cursor:pointer}
.model-settings__model-select:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:2px}
.model-settings__model-select:hover .model-settings__model-identity strong{color:var(--color-desk-accent)}
.model-settings__model-identity{display:grid;min-width:0;gap:.0625rem}
.model-settings__model-identity strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--text-xs);font-weight:600}
.model-settings__model-identity code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}
.model-settings__model-capability,.model-settings__model-context{color:var(--color-desk-muted);font-size:var(--text-2xs);white-space:nowrap}
.model-settings__model-context{text-align:right;font-variant-numeric:tabular-nums}
.model-settings__visibility-switch{position:relative;display:flex;width:1.875rem;height:1.0625rem;align-items:center;border:0;border-radius:999px;background:var(--color-desk-line-strong);padding:2px;cursor:pointer}
.model-settings__visibility-switch>span{width:.8125rem;height:.8125rem;border-radius:50%;background:var(--color-desk-surface);transition:transform var(--default-transition-duration) ease}
.model-settings__visibility-switch.is-on{background:var(--color-desk-accent)}
.model-settings__visibility-switch.is-on>span{transform:translateX(.8125rem)}
.model-settings__visibility-switch:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:2px}
.model-settings__visibility-switch:disabled{cursor:not-allowed;opacity:.45}
.model-settings__empty{display:grid;gap:.25rem;place-content:center;min-height:12rem;padding:1rem;text-align:center;color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-settings__empty strong{color:var(--color-desk-ink);font-weight:600}.model-settings__empty-error{color:var(--color-desk-danger)}
.model-settings__boundaries{border-top:1px solid var(--color-desk-line);padding-top:.625rem}
.model-settings__boundaries summary{width:fit-content;color:var(--color-desk-muted);font-size:var(--text-2xs);cursor:pointer}
.model-settings__boundary-list{display:grid;gap:.375rem;margin:.625rem 0 0;padding-left:1rem;color:var(--color-desk-muted);font-size:var(--text-2xs);line-height:1.55}
.model-settings__config-path{margin-top:.5rem;overflow-wrap:anywhere}.model-settings__boundaries summary:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:3px}
@container model-settings (width < 64rem){.model-settings__workbench{grid-template-columns:16.25rem minmax(0,1fr)}.model-settings__provider-list{max-height:24rem}}
@container model-settings (width < 41rem){.model-settings__workbench{grid-template-columns:minmax(0,1fr)}.model-settings__provider-list{max-height:14rem}.model-settings__model-scroll{max-height:28rem;min-height:16rem}}
@container model-settings (width < 32rem){.model-settings__header{align-items:flex-start;flex-direction:column}.model-settings__toolbar{grid-template-columns:minmax(0,1fr)}.model-settings__filters{justify-self:start}.model-settings__toolbar-actions{grid-column:auto}.model-settings__catalog{--model-data-columns:minmax(0,1fr) 3.25rem;--model-column-gap:.375rem}.model-settings__table-header,.model-settings__model-row{padding-inline:.4375rem}.model-settings__model-capability{display:none}.model-settings__model-context{text-align:left}.model-settings__model-scroll{max-height:55vh;min-height:14rem}}
@media(prefers-reduced-motion:reduce){.model-settings__visibility-switch>span{transition:none}}
</style>
