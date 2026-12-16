<!-- 自定义供应商条目编辑器：作为抽屉内容编辑 Pi 的 models.json 中的单个供应商条目。
     连接和模型表单直接读写条目草稿；原始 JSON 与表单互斥编辑，应用后才替换草稿，取消则保留原草稿。
     支持依据当前填写的 Base URL 与 API Key 向兼容端点探测并自动填充模型列表。
     密钥不回显：apiKey 与 headers 的值由主进程以哨兵文本回传，保存时按位置还原为磁盘上的原值。
     本区块只提交这一个条目，不提供 modelOverrides 的专用表单（仍可在原始 JSON 里编辑）；
     保存与取消按钮由抽屉底栏承载，这里把提交入口、校验结论与脏状态暴露给抽屉。 -->
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { MODELS_CONFIG_SECRET_SENTINEL, type ModelsConfigFetchedModel } from '../../../../shared/models-config-api'
import { useModelsConfigStore } from '../stores/models-config'
import { fetchEndpointModels } from '../services/models-config'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'

const props = defineProps<{
  /** 新建还是编辑既有条目；编辑时供应商 ID 被锁定。 */
  mode: 'create' | 'edit'
  /** 供应商 ID；编辑时是既有条目的 ID，新建时为空。 */
  providerId: string
  /** 条目的初始 JSON 文本；它是本区块内所有表单字段的事实来源。 */
  initialRawText: string
  /** 仅在用户从设置中主动拉取时启用。 */
  pullOnOpen?: boolean
  /** models.json 里已存在的供应商 ID；新建时用它拦下重名。 */
  existingProviderIds: readonly string[]
}>()

const emit = defineEmits<{
  (event: 'saved', providerId: string): void
}>()

/** 兼容端点常用的 API 类型；取值来自 Pi 的 KnownApi，其他取值可直接在原始 JSON 里写。 */
const API_OPTIONS = [
  { value: 'openai-completions', label: 'openai-completions' },
  { value: 'openai-responses', label: 'openai-responses' },
  { value: 'anthropic-messages', label: 'anthropic-messages' },
  { value: 'google-generative-ai', label: 'google-generative-ai' },
  { value: 'mistral-conversations', label: 'mistral-conversations' },
  { value: 'azure-openai-responses', label: 'azure-openai-responses' }
]

/** 选择器分组；常量形式避免每次渲染都生成新数组，让浮层在重渲染时不重置高亮项。 */
const API_GROUPS = [{ options: API_OPTIONS }]

const store = useModelsConfigStore()
const { busy } = storeToRefs(store)

/** 正在从端点探测/拉取模型列表。 */
const fetchingModels = ref(false)
/** 拉取模型的轻量成功反馈。 */
const fetchModelsNotice = ref<string | null>(null)
/** 拉取模型失败的错误反馈。 */
const fetchModelsError = ref<string | null>(null)

/** 供应商 ID；只有新建时可改。 */
const providerId = ref(props.providerId)
/** 条目的 JSON 文本；唯一事实来源。 */
const rawText = ref(props.initialRawText)
const rawEdit = ref<string | null>(null)
const rawEditor = ref<HTMLTextAreaElement | null>(null)
const rawTrigger = ref<HTMLElement | null>(null)
const modelsSection = ref<HTMLElement | null>(null)
const modelQuery = ref('')
const focusedModelIndex = ref<number | null>(null)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 表单控件读值：只在目标确实是输入控件时取值，不依赖模板里的类型断言。 */
function inputValue(event: Event): string {
  const target = event.target
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return target.value
  return ''
}

/** 解析当前原始 JSON；失败或不是对象时返回 null，表单据此禁用。 */
const parsedDraft = computed<Record<string, unknown> | null>(() => {
  try {
    const value: unknown = JSON.parse(rawText.value)
    return isRecord(value) ? value : null
  } catch {
    return null
  }
})

const jsonError = computed<string | null>(() => {
  try {
    const value: unknown = JSON.parse(rawText.value)
    return isRecord(value) ? null : '条目必须是一个 JSON 对象。'
  } catch (error) {
    return `不是合法 JSON：${error instanceof Error ? error.message : String(error)}`
  }
})

/** 表单可编辑的前提：JSON 可解析。否则表单会从空对象重建，把原文覆盖掉。 */
const formReady = computed(() => parsedDraft.value !== null)

/** headers 的本地编辑行；允许暂时留空名字，写入时丢弃空名字行。 */
const headerDraft = ref<{ name: string; value: string }[]>(readHeaderRows())

/** JSON 模式只有应用后才替换表单草稿，取消不影响连接与候选模型。 */
function openRawEditor(): void {
  rawEdit.value = rawText.value
  void nextTick(() => rawEditor.value?.focus())
}

const rawEditError = computed(() => {
  if (rawEdit.value === null) return null
  try {
    return isRecord(JSON.parse(rawEdit.value)) ? null : '条目必须是一个 JSON 对象。'
  } catch {
    return '先修正 JSON 才能应用。'
  }
})

function closeRawEditor(apply: boolean): void {
  if (apply) {
    if (rawEdit.value === null || rawEditError.value !== null) return
    rawText.value = rawEdit.value
    headerDraft.value = readHeaderRows()
  }
  rawEdit.value = null
  void nextTick(() => rawTrigger.value?.querySelector('button')?.focus())
}

function updateDraft(mutate: (draft: Record<string, unknown>) => void): void {
  const draft = parsedDraft.value
  if (draft === null) return
  const next: Record<string, unknown> = { ...draft }
  mutate(next)
  rawText.value = JSON.stringify(next, null, 2)
}

function readText(key: string): string {
  const value = parsedDraft.value?.[key]
  return typeof value === 'string' ? value : ''
}

function writeText(key: string, value: string): void {
  updateDraft((draft) => {
    if (value === '') delete draft[key]
    else draft[key] = value
  })
}

const providerName = computed({
  get: () => readText('name'),
  set: (value: string) => writeText('name', value)
})

const baseUrl = computed({
  get: () => readText('baseUrl'),
  set: (value: string) => writeText('baseUrl', value)
})

const apiType = computed({
  get: () => readText('api'),
  set: (value: string) => writeText('api', value)
})

/** 已保存的密钥以哨兵回传，因此输入框显示为空；留空即表示不改动。 */
const hasStoredApiKey = readText('apiKey') === MODELS_CONFIG_SECRET_SENTINEL
const apiKeyInput = computed({
  get: () => (readText('apiKey') === MODELS_CONFIG_SECRET_SENTINEL ? '' : readText('apiKey')),
  set: (value: string) => {
    if (value !== '') {
      writeText('apiKey', value)
      return
    }
    // 输入后清空是撤销替换，恢复打开抽屉时的已存密钥。
    writeText('apiKey', hasStoredApiKey ? MODELS_CONFIG_SECRET_SENTINEL : '')
  }
})

const modelList = computed<readonly unknown[]>(() => {
  const value = parsedDraft.value?.models
  return Array.isArray(value) ? value : []
})

/** 筛选保留原索引，编辑和删除仍指向 JSON 中的对应条目。 */
const modelIndexes = computed(() => {
  const query = modelQuery.value.trim().toLowerCase()
  return modelList.value.map((_, index) => index).filter((index) => (
    !query || index === focusedModelIndex.value || [modelField(index, 'id'), modelField(index, 'name')]
      .some((value) => value.toLowerCase().includes(query))
  ))
})

function onModelFocusOut(event: FocusEvent): void {
  if (event.currentTarget instanceof HTMLElement && event.relatedTarget instanceof Node
    && event.currentTarget.contains(event.relatedTarget)) return
  focusedModelIndex.value = null
}

function modelField(index: number, key: string): string {
  const model = modelList.value[index]
  if (!isRecord(model)) return ''
  const value = model[key]
  return typeof value === 'string' ? value : ''
}

function modelNumberField(index: number, key: string): string {
  const model = modelList.value[index]
  if (!isRecord(model)) return ''
  const value = model[key]
  return typeof value === 'number' && Number.isFinite(value) ? String(value) : ''
}

function modelFlag(index: number, key: string): boolean {
  const model = modelList.value[index]
  return isRecord(model) && model[key] === true
}

/** Pi 用 `input: ["text","image"]` 表达图片输入；只有勾选时才写入 image。 */
function modelHasImage(index: number): boolean {
  const model = modelList.value[index]
  if (!isRecord(model) || !Array.isArray(model.input)) return false
  return model.input.includes('image')
}

function updateModel(index: number, mutate: (model: Record<string, unknown>) => void): void {
  updateDraft((draft) => {
    const list = Array.isArray(draft.models) ? [...draft.models] : []
    const current = list[index]
    const model: Record<string, unknown> = isRecord(current) ? { ...current } : {}
    mutate(model)
    list[index] = model
    draft.models = list
  })
}

function writeModelField(index: number, key: string, value: string): void {
  updateModel(index, (model) => {
    if (value === '') delete model[key]
    else model[key] = value
  })
}

function writeModelNumber(index: number, key: string, raw: string): void {
  updateModel(index, (model) => {
    const trimmed = raw.trim()
    if (trimmed === '') {
      delete model[key]
      return
    }
    const parsed = Number(trimmed)
    if (Number.isFinite(parsed)) model[key] = parsed
  })
}

function writeModelFlag(index: number, key: string, value: boolean): void {
  updateModel(index, (model) => {
    if (value) model[key] = true
    else delete model[key]
  })
}

function writeModelImage(index: number, value: boolean): void {
  updateModel(index, (model) => {
    const input = Array.isArray(model.input)
      ? model.input.filter((entry) => entry !== 'image')
      : ['text']
    if (value) input.push('image')
    model.input = input
  })
}

function addModel(): void {
  modelQuery.value = ''
  updateDraft((draft) => {
    const list = Array.isArray(draft.models) ? [...draft.models] : []
    list.push({ id: '' })
    draft.models = list
  })
}

function removeModel(index: number): void {
  const position = modelIndexes.value.indexOf(index)
  focusedModelIndex.value = null
  updateDraft((draft) => {
    const list = Array.isArray(draft.models) ? [...draft.models] : []
    list.splice(index, 1)
    if (list.length === 0) delete draft.models
    else draft.models = list
  })
  void nextTick(() => {
    const next = modelIndexes.value[Math.min(Math.max(0, position), modelIndexes.value.length - 1)]
    const target = next === undefined
      ? modelsSection.value?.querySelector<HTMLElement>('[data-add-model], [data-model-search]')
      : modelsSection.value?.querySelector<HTMLElement>(`[data-model-id-input="${next}"]`)
    target?.focus()
  })
}

const candidates = ref<ModelsConfigFetchedModel[]>([])
const candidateQuery = ref('')
const selectedIds = ref(new Set<string>())
const existingIds = computed(() => new Set(modelList.value.flatMap(item =>
  isRecord(item) && typeof item.id === 'string' ? [item.id.trim()] : []
)))
const visibleCandidates = computed(() => {
  const query = candidateQuery.value.trim().toLowerCase()
  return candidates.value.filter(item => !query || item.id.toLowerCase().includes(query) || item.name?.toLowerCase().includes(query))
})
const selectable = computed(() => visibleCandidates.value.filter(item => !existingIds.value.has(item.id)))
const allSelected = computed(() => selectable.value.length > 0 && selectable.value.every(item => selectedIds.value.has(item.id)))
let requestVersion = 0

/** 全选只影响筛选结果，不清除其他搜索词下的选择。 */
function toggleVisible(): void {
  const remove = allSelected.value
  for (const { id } of selectable.value) {
    if (remove) selectedIds.value.delete(id)
    else selectedIds.value.add(id)
  }
}

/** 草稿变更后，不再接收旧连接返回的候选。 */
function clearCandidates(): void {
  requestVersion++
  fetchingModels.value = false
  candidates.value = []
  selectedIds.value.clear()
  candidateQuery.value = ''
  fetchModelsNotice.value = null
  fetchModelsError.value = null
}
// 模型别名和运行参数不改变端点，不应清空已选候选。
const endpointFingerprint = computed(() => JSON.stringify({
  provider: providerId.value.trim(),
  url: baseUrl.value.trim(),
  api: apiType.value,
  apiKey: readText('apiKey'),
  headers: parsedDraft.value?.headers ?? null
}))
watch(endpointFingerprint, clearCandidates, { flush: 'sync' })

/** 只追加新模型；新建时替换唯一的空白占位行，不重建已有模型。 */
function importSelected(): void {
  const additions = candidates.value.filter(item => selectedIds.value.has(item.id) && !existingIds.value.has(item.id))
  if (!additions.length || !formReady.value || busy.value) return
  updateDraft(draft => {
    const list = modelList.value
    const first = list[0]
    const placeholder = props.mode === 'create' && list.length === 1 && isRecord(first) && first.id === '' && Object.keys(first).length === 1
    draft.models = placeholder ? additions : [...list, ...additions]
  })
  clearCandidates()
  modelQuery.value = ''
  fetchModelsNotice.value = `已将 ${additions.length} 个模型加入草稿，保存供应商后生效。`
}

onMounted(() => {
  if (props.pullOnOpen && props.mode === 'edit') {
    modelsSection.value?.scrollIntoView({ block: 'start' })
    void onFetchEndpointModels()
  }
})

/** 拉取只生成候选，不直接修改条目。 */
async function onFetchEndpointModels(): Promise<void> {
  if (fetchingModels.value || !formReady.value || busy.value) return
  clearCandidates()
  const version = requestVersion
  const url = baseUrl.value.trim()
  if (url === '') {
    fetchModelsError.value = '请先输入 Base URL，再拉取模型。'
    return
  }
  fetchingModels.value = true

  const headersObj: Record<string, string> = {}
  for (const row of headerDraft.value) {
    if (row.name.trim() !== '') headersObj[row.name.trim()] = row.value
  }
  const requestedProviderId = props.mode === 'edit' ? props.providerId : providerId.value.trim()

  const result = await fetchEndpointModels({
    baseUrl: url,
    // 可选字段在 exactOptionalPropertyTypes 下不能显式传 undefined，只能整个键缺席。
    ...(apiKeyInput.value !== '' ? { apiKey: apiKeyInput.value } : {}),
    ...(Object.keys(headersObj).length > 0 ? { headers: headersObj } : {}),
    ...(requestedProviderId !== '' ? { providerId: requestedProviderId } : {})
  })

  if (version !== requestVersion) return
  fetchingModels.value = false
  if (!result.ok) {
    fetchModelsError.value = result.error.message
    return
  }

  const unique = new Map<string, ModelsConfigFetchedModel>()
  for (const model of result.models) {
    const id = model.id.trim()
    if (id && !unique.has(id)) unique.set(id, model.name ? { id, name: model.name } : { id })
  }
  candidates.value = [...unique.values()]
  if (!unique.size) fetchModelsError.value = '端点未返回任何可用模型。'
}

function readHeaderRows(): { name: string; value: string }[] {
  const value = parsedDraft.value?.headers
  if (!isRecord(value)) return []
  return Object.entries(value).map(([name, headerValue]) => ({
    name,
    value: typeof headerValue === 'string' ? headerValue : ''
  }))
}

/** 把本地行写回条目：空名字的行只在界面上保留，不写入配置。 */
function syncHeadersToRaw(): void {
  const rows = headerDraft.value.filter((row) => row.name.trim() !== '')
  updateDraft((draft) => {
    if (rows.length === 0) {
      delete draft.headers
      return
    }
    const next: Record<string, string> = {}
    for (const row of rows) next[row.name.trim()] = row.value
    draft.headers = next
  })
}

function writeHeaderName(index: number, name: string): void {
  const row = headerDraft.value[index]
  if (row === undefined) return
  row.name = name
  syncHeadersToRaw()
}

function writeHeaderValue(index: number, value: string): void {
  const row = headerDraft.value[index]
  if (row === undefined) return
  row.value = value
  syncHeadersToRaw()
}

function addHeader(): void {
  headerDraft.value = [...headerDraft.value, { name: '', value: '' }]
}

function removeHeader(index: number): void {
  headerDraft.value = headerDraft.value.filter((_, current) => current !== index)
  syncHeadersToRaw()
}

/** 保存被阻止时的原因；为空表示可以保存。 */
const saveBlockReason = computed<string | null>(() => {
  if (rawEdit.value !== null) return '先应用 JSON 或返回表单。'
  if (jsonError.value !== null) return '先修正 JSON 才能保存。'
  if (fetchingModels.value) return '正在拉取模型…'
  if (selectedIds.value.size) return '请先导入所选模型或取消选择。'

  const id = providerId.value.trim()
  if (id === '') return '供应商 ID 不能为空。'
  if (props.mode === 'create' && props.existingProviderIds.includes(id)) {
    return `供应商 ${id} 已存在；改用列表里的编辑入口。`
  }

  const draft = parsedDraft.value
  if (draft === null) return null
  const models = Array.isArray(draft.models) ? draft.models : []
  const overrides = draft.modelOverrides
  const hasOverrides = isRecord(overrides) && Object.keys(overrides).length > 0
  if (models.length === 0 && !hasOverrides) return '至少需要一个模型，或一段 modelOverrides。'
  if (!models.every((model) => isRecord(model) && typeof model.id === 'string' && model.id.trim() !== '')) {
    return '每个模型都需要一个非空的 id。'
  }
  return null
})

const canSave = computed(() => saveBlockReason.value === null && !busy.value)

/** 供应商 ID 的字段级错误：只取保存原因中归属该字段的两条，其余原因仍由弹窗汇总展示。 */
const idInvalidReason = computed<string | null>(() => {
  const reason = saveBlockReason.value
  if (reason === null) return null
  return reason.startsWith('供应商 ID') || reason.includes('已存在') ? reason : null
})
const idInvalid = computed(() => idInvalidReason.value !== null)

/** 是否与传入的初始内容不同；弹窗在关闭前用它决定要不要先确认。 */
const dirty = computed(() => providerId.value !== props.providerId || rawText.value !== props.initialRawText
  || (rawEdit.value !== null && rawEdit.value !== rawText.value))

async function submit(): Promise<void> {
  if (!canSave.value) return
  const id = providerId.value.trim()
  // 失败原因由 store 的 actionError 展示，这里不再叠一层文案。
  if (!await store.save(id, rawText.value)) return
  emit('saved', id)
}

// 抽屉底栏承载保存与取消；本区块只暴露提交入口和表单状态。
defineExpose({ submit, canSave, saveBlockReason, dirty })
</script>

<template>
  <div class="provider-definition">
    <template v-if="rawEdit === null">
    <h3 class="provider-definition__block-title">连接</h3>
    <div class="provider-definition__fields">
      <label class="space-y-1">
        <span class="field-label">供应商 ID</span>
        <input
          v-model="providerId"
          class="text-control font-mono"
          :class="{ 'is-invalid': idInvalid }"
          placeholder="例如 my-endpoint"
          :readonly="mode === 'edit'"
          :disabled="mode === 'edit'"
          :aria-invalid="idInvalid ? 'true' : undefined"
          :aria-describedby="idInvalid ? 'custom-provider-id-error' : undefined"
        >
        <span v-if="idInvalid" id="custom-provider-id-error" class="text-2xs text-desk-danger">{{ idInvalidReason }}</span>
      </label>
      <label class="space-y-1">
        <span class="field-label">显示名（可选）</span>
        <input
          v-model="providerName"
          class="text-control"
          placeholder="例如 My Endpoint"
          :disabled="!formReady"
        >
      </label>
      <label class="space-y-1">
        <span class="field-label">Base URL</span>
        <input
          v-model="baseUrl"
          class="text-control font-mono"
          placeholder="https://api.example.com/v1"
          :disabled="!formReady"
        >
      </label>
      <div class="space-y-1">
        <span class="field-label">API 类型</span>
        <AppSelect
          id="custom-provider-api"
          label="API 类型"
          :groups="API_GROUPS"
          :model-value="apiType"
          :disabled="!formReady"
          @update:model-value="apiType = $event"
        />
      </div>
      <label class="space-y-1 sm:col-span-2">
        <span class="field-label">API Key</span>
        <input
          v-model="apiKeyInput"
          type="password"
          autocomplete="off"
          class="text-control font-mono"
          :placeholder="hasStoredApiKey ? '已保存，留空表示不修改' : '直接填入字面值'"
          :disabled="!formReady"
        >
        <span class="hint-text">
          只支持字面值；已保存的密钥不回显，留空即保持原值。清空后重新填写才会替换它。
        </span>
      </label>
    </div>

    <!-- 空名字的请求头只在界面上保留。 -->
    <details class="provider-definition__block">
      <summary>高级 · 请求头</summary>
      <div class="provider-definition__block-heading">
        <h3 class="provider-definition__block-title">请求头</h3>
        <AppButton variant="compact" :disabled="!formReady" @click="addHeader">添加请求头</AppButton>
      </div>
      <p v-if="headerDraft.length === 0" class="hint-text">没有额外的请求头。</p>
      <div
        v-for="(row, index) in headerDraft"
        :key="`header-${index}`"
        class="provider-definition__header-row"
      >
        <input
          class="text-control font-mono"
          :aria-label="`请求头 ${index + 1} 名称`"
          placeholder="名称"
          :value="row.name"
          :disabled="!formReady"
          @input="writeHeaderName(index, inputValue($event))"
        >
        <input
          class="text-control font-mono"
          :aria-label="`请求头 ${index + 1} 值`"
          placeholder="值"
          :value="row.value"
          :disabled="!formReady"
          @input="writeHeaderValue(index, inputValue($event))"
        >
        <AppButton variant="icon" aria-label="移除该请求头" :disabled="!formReady" @click="removeHeader(index)">
          ×
        </AppButton>
      </div>
    </details>

    <!-- 模型：表单只覆盖常用字段，其余字段在原始 JSON 里编辑。 -->
    <div ref="modelsSection" class="provider-definition__block">
      <div class="provider-definition__block-heading">
        <h3 class="provider-definition__block-title">模型</h3>
        <div class="flex items-center gap-2">
          <AppButton
            variant="compact"
            :disabled="!formReady || fetchingModels || busy || selectedIds.size > 0"
            @click="onFetchEndpointModels"
          >
            {{ fetchingModels ? '正在拉取…' : '从端点拉取模型' }}
          </AppButton>
          <AppButton v-if="!candidates.length" variant="compact" data-add-model :disabled="!formReady || fetchingModels" @click="addModel">添加模型</AppButton>
        </div>
      </div>
      <section v-if="candidates.length" class="grid gap-3" aria-label="端点模型候选">
        <input v-model="candidateQuery" type="search" class="text-control" aria-label="搜索候选模型" placeholder="搜索模型 ID 或显示名">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" role="checkbox" class="check-cell" :disabled="!selectable.length"
            :aria-checked="allSelected ? true : selectable.some(item => selectedIds.has(item.id)) ? 'mixed' : false" @click="toggleVisible">
            <span class="check-mark" :class="{ 'is-on': allSelected }" aria-hidden="true">
              <svg v-if="allSelected" viewBox="0 0 12 12"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
              <span v-else-if="selectable.some(item => selectedIds.has(item.id))">−</span>
            </span>
            全选当前未添加模型
          </button>
          <span class="hint-text tabular-nums" role="status">共 {{ candidates.length }} 个，已选 {{ selectedIds.size }} 个</span>
        </div>
        <div class="scroll-area grid max-h-[45vh] gap-1 overflow-y-auto">
          <p v-if="!visibleCandidates.length" class="hint-text">没有匹配的模型。</p>
          <button v-for="item in visibleCandidates" :key="item.id" type="button" role="checkbox"
            class="check-cell w-full py-1 text-left" :disabled="existingIds.has(item.id)"
            :aria-checked="existingIds.has(item.id) || selectedIds.has(item.id)"
            @click="selectedIds.has(item.id) ? selectedIds.delete(item.id) : selectedIds.add(item.id)">
            <span class="check-mark" :class="{ 'is-on': existingIds.has(item.id) || selectedIds.has(item.id) }" aria-hidden="true">
              <svg v-if="existingIds.has(item.id) || selectedIds.has(item.id)" viewBox="0 0 12 12"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
            </span>
            <span class="min-w-0 break-all font-mono">{{ item.id }}</span>
            <span v-if="item.name && item.name !== item.id" class="hint-text break-words">{{ item.name }}</span>
            <span v-if="existingIds.has(item.id)" class="hint-text ml-auto shrink-0">已添加</span>
          </button>
        </div>
        <div class="flex justify-end gap-2">
          <AppButton type="button" @click="clearCandidates">取消</AppButton>
          <AppButton type="button" variant="primary" :disabled="!selectedIds.size || busy" @click="importSelected">导入所选模型</AppButton>
        </div>
      </section>
      <template v-else>
      <label class="mb-3 grid gap-1">
        <span class="field-label">筛选模型</span>
        <input v-model="modelQuery"
          data-model-search type="search" class="text-control" placeholder="模型 ID 或显示名">
      </label>
      <p v-if="fetchModelsNotice !== null" role="status" class="hint-text text-desk-accent mb-2">
        {{ fetchModelsNotice }}
      </p>
      <p v-if="fetchModelsError !== null" role="alert" class="status-notice status-notice-error mb-2">
        {{ fetchModelsError }}
      </p>
      <p v-if="modelList.length === 0" class="hint-text">还没有模型；一个供应商至少需要一个模型。</p>
      <div v-else-if="modelIndexes.length === 0" class="flex items-center gap-2">
        <p class="hint-text">没有匹配的模型。</p>
        <AppButton variant="compact" @click="modelQuery = ''">清空筛选</AppButton>
      </div>
      <div
        v-for="index in modelIndexes"
        :key="`model-${index}`"
        class="provider-definition__model"
        @focusin="focusedModelIndex = index"
        @focusout="onModelFocusOut"
      >
        <div class="flex items-start gap-2">
          <input
            class="text-control font-mono"
            :aria-label="`模型 ${index + 1} ID`"
            :data-model-id-input="index"
            placeholder="模型 ID，例如 deepseek-chat"
            :value="modelField(index, 'id')"
            :disabled="!formReady"
            @input="writeModelField(index, 'id', inputValue($event))"
          >
          <AppButton variant="icon" aria-label="移除该模型" :disabled="!formReady" @click="removeModel(index)">
            ×
          </AppButton>
        </div>
        <div class="grid gap-2 sm:grid-cols-2">
          <input
            class="text-control"
            :aria-label="`模型 ${index + 1} 显示名`"
            placeholder="显示名（可选）"
            :value="modelField(index, 'name')"
            :disabled="!formReady"
            @input="writeModelField(index, 'name', inputValue($event))"
          >
          <details class="text-xs sm:col-span-2 sm:row-start-3">
            <summary class="cursor-pointer">模型能力</summary>
            <div class="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              role="checkbox"
              class="check-cell"
              :aria-checked="modelFlag(index, 'reasoning')"
              :disabled="!formReady"
              @click="writeModelFlag(index, 'reasoning', !modelFlag(index, 'reasoning'))"
            >
              <span class="check-mark" :class="{ 'is-on': modelFlag(index, 'reasoning') }" aria-hidden="true">
                <svg v-if="modelFlag(index, 'reasoning')" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
              </span>
              <span>推理模型</span>
            </button>
            <button
              type="button"
              role="checkbox"
              class="check-cell"
              :aria-checked="modelHasImage(index)"
              :disabled="!formReady"
              @click="writeModelImage(index, !modelHasImage(index))"
            >
              <span class="check-mark" :class="{ 'is-on': modelHasImage(index) }" aria-hidden="true">
                <svg v-if="modelHasImage(index)" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
              </span>
              <span>支持图片输入</span>
            </button>
            </div>
          </details>
          <label class="space-y-1">
            <span class="field-label">上下文窗口（token）</span>
            <input
              type="text"
              inputmode="numeric"
              min="1"
              class="text-control"
              :value="modelNumberField(index, 'contextWindow')"
              :disabled="!formReady"
              @change="writeModelNumber(index, 'contextWindow', inputValue($event))"
            >
          </label>
          <label class="space-y-1">
            <span class="field-label">最大输出（token）</span>
            <input
              type="text"
              inputmode="numeric"
              min="1"
              class="text-control"
              :value="modelNumberField(index, 'maxTokens')"
              :disabled="!formReady"
              @change="writeModelNumber(index, 'maxTokens', inputValue($event))"
            >
          </label>
        </div>
      </div>
      </template>
    </div>

    <div ref="rawTrigger">
      <AppButton variant="ghost" :disabled="fetchingModels || busy" @click="openRawEditor">编辑原始 JSON</AppButton>
    </div>
    </template>

    <!-- 原始 JSON：高级字段（compat、thinkingLevelMap、cost、modelOverrides 等）在这里编辑。 -->
    <div v-else class="provider-definition__block grid gap-2">
      <h3 class="provider-definition__block-title">高级供应商字段</h3>
        <p v-if="rawEditError !== null" role="alert" class="status-notice status-notice-error">{{ rawEditError }}</p>
        <textarea
          ref="rawEditor"
          :value="rawEdit"
          @input="rawEdit = inputValue($event)"
          class="text-control provider-definition__json font-mono text-xs"
          spellcheck="false"
          aria-label="供应商条目原始 JSON"
        />
        <p class="hint-text">
          条目里已有的密钥显示为 <span class="font-mono">{{ MODELS_CONFIG_SECRET_SENTINEL }}</span>；
          保留它表示沿用原值，改成别的字面值才会替换。
        </p>
        <div class="flex flex-wrap gap-2">
          <AppButton @click="closeRawEditor(false)">放弃 JSON 修改</AppButton>
          <AppButton variant="primary" :disabled="rawEditError !== null" @click="closeRawEditor(true)">应用并返回表单</AppButton>
        </div>
    </div>
  </div>
</template>

<style scoped>
.provider-definition {
  display: grid;
  gap: 1.5rem;
}

.provider-definition__fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.provider-definition__fields > label,
.provider-definition__fields > div {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 0.375rem;
}

.provider-definition__fields > label:last-child {
  grid-column: 1 / -1;
}

.provider-definition :deep(.field-label) {
  color: var(--color-desk-muted);
  font-size: 0.6875rem;
  font-weight: 600;
}

.provider-definition__block {
  min-width: 0;
  border-top: 1px solid var(--color-desk-line);
  padding-top: 0.875rem;
}

.provider-definition__block-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.625rem;
}

.provider-definition__block-title {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 650;
}

.provider-definition__header-row {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr) auto;
  gap: 0.5rem;
  padding-block: 0.25rem;
}

.provider-definition__model {
  display: grid;
  gap: 0.75rem;
  border-top: 1px solid var(--color-desk-line);
  padding: 0.875rem 0;
}

.provider-definition__model > div:first-child {
  display: flex;
  gap: 0.5rem;
}

.provider-definition__model > div:first-child > input {
  min-width: 0;
  flex: 1;
}

.provider-definition__json {
  min-height: 18rem;
  line-height: 1.55;
  tab-size: 2;
}

.provider-definition :deep(.hint-text) {
  margin: 0;
}

@media (max-width: 640px) {
  .provider-definition__fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .provider-definition__fields > label:last-child {
    grid-column: auto;
  }

  .provider-definition__header-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .provider-definition__header-row > input:nth-child(2) {
    grid-column: 1;
    grid-row: 2;
  }
}
</style>
