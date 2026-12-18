<!-- 供应商优先的子代理模型选择器：先筛供应商，再在该供应商目录里搜索模型；空值由调用方解释为跟随或继承。 -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { useAnchoredPopup } from '../../ui/anchored-popup'
import type { ModelIdentity, ModelSummary } from '../../../../shared/runtime-api'

export interface ModelProviderChoice {
  readonly id: string
  readonly name: string
  readonly modelCount: number
  /** 子代理以 --no-extensions 启动时不可加载的扩展供应商。 */
  readonly disabledReason: string | null
}

const props = withDefaults(defineProps<{
  readonly modelValue: ModelIdentity | null
  readonly models: readonly ModelSummary[]
  readonly providers: readonly ModelProviderChoice[]
  /** 当前值为空时触发按钮上显示的继承语义。 */
  readonly inheritLabel: string
  /** 当前继承策略实际会解析到的模型身份。 */
  readonly resolvedModel: ModelIdentity | null
  readonly disabled?: boolean
  readonly loading?: boolean
  readonly error?: string | null
  /** 可用模型清单自身的读取错误；有值时不再把已选模型误报为“当前不可用”。 */
  readonly modelsError?: string | null
}>(), {
  disabled: false,
  loading: false,
  error: null,
  modelsError: null
})

const emit = defineEmits<{
  'update:modelValue': [value: ModelIdentity | null]
}>()

const providerSearchId = useId()
const modelsErrorId = useId()
const providerQuery = ref('')
const modelQuery = ref('')
const selectedProviderId = ref('')

/** 收起（含点外部收起）时清空两列搜索，下次展开从完整目录看起。 */
function resetQueries(): void {
  providerQuery.value = ''
  modelQuery.value = ''
}

// 浮层内含两列搜索与两个滚动列表，宽度按内容固定（42rem），不跟随触发键宽度。
const anchoredPopup = useAnchoredPopup({
  width: 672,
  gap: 6,
  maxHeightCap: 560,
  flipThreshold: 320,
  onClose: resetQueries
})
const { trigger, popup, isOpen: open, position: popupPosition } = anchoredPopup
const popupStyle = computed(() => ({
  left: `${popupPosition.value.left}px`,
  top: `${popupPosition.value.top}px`,
  width: `${popupPosition.value.width}px`,
  maxHeight: `${popupPosition.value.maxHeight}px`
}))

const selectedModel = computed(() => props.modelValue === null ? null : props.models.find(model => (
  model.provider === props.modelValue?.provider && model.id === props.modelValue.modelId
)) ?? null)
const resolvedModel = computed(() => props.resolvedModel === null ? null : props.models.find(model => (
  model.provider === props.resolvedModel?.provider && model.id === props.resolvedModel.modelId
)) ?? null)
const triggerLabel = computed(() => {
  if (props.loading) return '正在读取模型…'
  if (selectedModel.value !== null) return `${selectedModel.value.provider} / ${selectedModel.value.name ?? selectedModel.value.id}`
  if (props.modelValue !== null) {
    // 清单读取失败时已选模型无法比对，直接说明清单错误，避免误报该模型不可用。
    return props.modelsError !== null
      ? '模型清单读取失败'
      : `${props.modelValue.provider} / ${props.modelValue.modelId}（当前不可用）`
  }
  return props.inheritLabel
})
const visibleProviders = computed(() => {
  const query = providerQuery.value.trim().toLocaleLowerCase()
  return props.providers.filter(provider => !query
    || `${provider.name} ${provider.id}`.toLocaleLowerCase().includes(query))
})
const selectedProvider = computed(() => props.providers.find(provider => provider.id === selectedProviderId.value) ?? null)
const visibleModels = computed(() => {
  const query = modelQuery.value.trim().toLocaleLowerCase()
  if (selectedProvider.value === null || selectedProvider.value.disabledReason !== null) return []
  return props.models.filter(model => model.provider === selectedProviderId.value
    && (!query || `${model.name ?? ''} ${model.id}`.toLocaleLowerCase().includes(query)))
})
const resolvedLabel = computed(() => resolvedModel.value === null
  ? '由当前会话或主代理运行时决定'
  : `${resolvedModel.value.provider} / ${resolvedModel.value.name ?? resolvedModel.value.id}`)

function syncSelectedProvider(): void {
  const currentProvider = props.modelValue?.provider ?? props.resolvedModel?.provider
  if (currentProvider !== undefined && props.providers.some(provider => provider.id === currentProvider)) {
    selectedProviderId.value = currentProvider
    return
  }
  selectedProviderId.value = props.providers.find(provider => provider.disabledReason === null)?.id
    ?? props.providers[0]?.id ?? ''
}

watch(() => [props.modelValue?.provider, props.modelValue?.modelId, props.resolvedModel?.provider], syncSelectedProvider, { immediate: true })
watch(visibleProviders, providers => {
  if (providers.length > 0 && !providers.some(provider => provider.id === selectedProviderId.value)) {
    selectedProviderId.value = providers[0]?.id ?? ''
  }
})

function chooseModel(model: ModelSummary): void {
  emit('update:modelValue', { provider: model.provider, modelId: model.id })
  closePicker(false)
}

function chooseInherited(): void {
  emit('update:modelValue', null)
  closePicker(false)
}

function closePicker(restoreFocus = true): void {
  // close() 自身会走 onClose 清空搜索，不必在这里重复。
  if (!anchoredPopup.close()) return
  if (restoreFocus) requestAnimationFrame(() => trigger.value?.focus())
}

function togglePicker(): void {
  if (open.value) {
    closePicker()
    return
  }
  syncSelectedProvider()
  anchoredPopup.open()
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (!open.value || event.key !== 'Escape') return
  event.preventDefault()
  closePicker()
}

onMounted(() => {
  document.addEventListener('keydown', onDocumentKeydown)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <div class="provider-first-picker">
    <button
      ref="trigger"
      type="button"
      class="provider-first-picker__trigger"
      :disabled="disabled || loading"
      :aria-expanded="open"
      :aria-describedby="modelsError !== null ? modelsErrorId : undefined"
      @click="togglePicker"
    >
      <span class="provider-first-picker__trigger-text">{{ triggerLabel }}</span>
      <span class="provider-first-picker__chevron" aria-hidden="true">⌄</span>
    </button>
    <!-- 常驻读屏文本：错误只在按钮处播报一次，浮层内不作为第二个 alert 重复朗读。 -->
    <span v-if="modelsError !== null" :id="modelsErrorId" class="sr-only">{{ modelsError }}</span>
  </div>

  <Teleport to="body">
    <div
      v-if="open"
      ref="popup"
      class="provider-first-picker__popover scroll-area"
      :style="popupStyle"
      role="dialog"
      aria-label="选择供应商与模型"
    >
      <div class="provider-first-picker__popover-heading">
        <div>
          <strong>先选供应商，再选模型</strong>
          <p>{{ inheritLabel }}：{{ resolvedLabel }}</p>
        </div>
        <button type="button" class="provider-first-picker__close" aria-label="关闭模型选择" @click="closePicker()">×</button>
      </div>
      <p v-if="error !== null" role="alert" class="provider-first-picker__error">{{ error }}</p>
      <p v-if="modelsError !== null" class="provider-first-picker__error">{{ modelsError }}</p>

      <button type="button" class="provider-first-picker__inherit" @click="chooseInherited">
        <span><strong>{{ inheritLabel }}</strong><small>{{ resolvedLabel }}</small></span>
        <span v-if="modelValue === null" class="provider-first-picker__selected-mark" aria-label="当前选择">✓</span>
      </button>

      <div class="provider-first-picker__columns">
        <section class="provider-first-picker__providers" aria-label="供应商列表">
          <label class="provider-first-picker__label" :for="providerSearchId">供应商</label>
          <input
            :id="providerSearchId"
            v-model="providerQuery"
            class="text-control provider-first-picker__search"
            type="search"
            placeholder="筛选供应商"
            aria-label="筛选供应商"
          >
          <ul class="scroll-area">
            <li v-for="provider in visibleProviders" :key="provider.id">
              <button
                type="button"
                class="provider-first-picker__provider"
                :class="{ 'is-selected': provider.id === selectedProviderId }"
                :disabled="provider.disabledReason !== null"
                :aria-pressed="provider.id === selectedProviderId"
                :title="provider.disabledReason ?? undefined"
                @click="selectedProviderId = provider.id; modelQuery = ''"
              >
                <span class="provider-first-picker__provider-name">{{ provider.name }}</span>
                <span class="provider-first-picker__provider-count">{{ provider.modelCount }}</span>
                <span v-if="provider.disabledReason !== null" class="provider-first-picker__provider-reason">子代理不可用</span>
              </button>
            </li>
            <li v-if="visibleProviders.length === 0" class="provider-first-picker__empty">没有匹配的供应商</li>
          </ul>
        </section>

        <section class="provider-first-picker__models" aria-label="所选供应商的模型">
          <div class="provider-first-picker__model-heading">
            <strong>{{ selectedProvider?.name ?? '选择供应商' }}</strong>
            <span v-if="selectedProvider !== null">{{ visibleModels.length }} / {{ selectedProvider.modelCount }}</span>
          </div>
          <input
            v-model="modelQuery"
            class="text-control provider-first-picker__search"
            type="search"
            :disabled="selectedProvider === null || selectedProvider.disabledReason !== null"
            placeholder="搜索此供应商的模型"
            aria-label="搜索所选供应商的模型"
          >
          <ul class="scroll-area">
            <li v-for="model in visibleModels" :key="`${model.provider}:${model.id}`">
              <button
                type="button"
                class="provider-first-picker__model"
                :class="{ 'is-selected': modelValue?.provider === model.provider && modelValue.modelId === model.id }"
                :aria-pressed="modelValue?.provider === model.provider && modelValue.modelId === model.id"
                @click="chooseModel(model)"
              >
                <span class="provider-first-picker__model-copy"><strong>{{ model.name ?? model.id }}</strong><small>{{ model.id }}</small></span>
                <span class="provider-first-picker__model-context">{{ model.contextWindow === null ? '上下文未知' : `${Math.round(model.contextWindow / 1000)}K 上下文` }}</span>
              </button>
            </li>
            <li v-if="selectedProvider !== null && selectedProvider.disabledReason !== null" class="provider-first-picker__empty">
              {{ selectedProvider.disabledReason }}
            </li>
            <li v-else-if="selectedProvider !== null && visibleModels.length === 0" class="provider-first-picker__empty">没有匹配的模型</li>
          </ul>
        </section>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.provider-first-picker {
  min-width: 0;
}

.provider-first-picker__trigger {
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 2rem;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  padding: 0.375rem 0.625rem;
  color: var(--color-desk-ink);
  text-align: left;
  font-size: 0.75rem;
  cursor: pointer;
}

.provider-first-picker__trigger:hover:not(:disabled),
.provider-first-picker__trigger[aria-expanded='true'] {
  border-color: var(--color-desk-accent);
  background: var(--color-desk-accent-soft);
}

.provider-first-picker__trigger:focus-visible,
.provider-first-picker__close:focus-visible,
.provider-first-picker__inherit:focus-visible,
.provider-first-picker__provider:focus-visible,
.provider-first-picker__model:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 2px;
}

.provider-first-picker__trigger:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.provider-first-picker__trigger-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.provider-first-picker__chevron {
  flex: none;
  color: var(--color-desk-muted);
}

/* 浮层 Teleport 到 body，位置与尺寸（left/top/width/max-height）由 useAnchoredPopup 内联给出，
   不再受设置内容区滚动容器的 overflow 裁剪；层级与 AppSelect 的浮层同层，同为 body 直属浮层。 */
.provider-first-picker__popover {
  position: fixed;
  z-index: 1000;
  display: grid;
  gap: 0.625rem;
  overflow-y: auto;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-pop);
  padding: 0.75rem;
}

.provider-first-picker__popover-heading,
.provider-first-picker__model-heading {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.provider-first-picker__popover-heading strong,
.provider-first-picker__model-heading strong {
  font-size: 0.75rem;
}

.provider-first-picker__popover-heading p {
  margin: 0.125rem 0 0;
  color: var(--color-desk-muted);
  font-size: 0.6875rem;
}

.provider-first-picker__close {
  flex: none;
  width: 1.75rem;
  height: 1.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  cursor: pointer;
}

.provider-first-picker__inherit,
.provider-first-picker__model {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  padding: 0.5rem 0.625rem;
  color: var(--color-desk-ink);
  text-align: left;
  cursor: pointer;
}

.provider-first-picker__inherit:hover,
.provider-first-picker__model:hover,
.provider-first-picker__inherit[aria-selected='true'],
.provider-first-picker__model[aria-pressed='true'] {
  border-color: var(--color-desk-accent);
  background: var(--color-desk-accent-soft);
}

.provider-first-picker__inherit strong,
.provider-first-picker__inherit small,
.provider-first-picker__model-copy strong,
.provider-first-picker__model-copy small {
  display: block;
  min-width: 0;
}

.provider-first-picker__inherit strong,
.provider-first-picker__model-copy strong {
  font-size: 0.6875rem;
  font-weight: 600;
}

.provider-first-picker__inherit small,
.provider-first-picker__model-copy small,
.provider-first-picker__model-context,
.provider-first-picker__model-heading span {
  color: var(--color-desk-muted);
  font-size: 0.625rem;
}

.provider-first-picker__columns {
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(9rem, 0.72fr) minmax(0, 1.4fr);
  gap: 0.625rem;
}

.provider-first-picker__providers,
.provider-first-picker__models {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 0.375rem;
}

.provider-first-picker__label {
  color: var(--color-desk-muted);
  font-size: 0.625rem;
  font-weight: 600;
}

.provider-first-picker__search {
  width: 100%;
}

.provider-first-picker__providers ul,
.provider-first-picker__models ul {
  display: grid;
  max-height: 16rem;
  gap: 0.25rem;
  overflow: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

.provider-first-picker__provider {
  display: grid;
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.125rem 0.5rem;
  border: 1px solid transparent;
  border-radius: var(--radius-desk-sm);
  background: transparent;
  padding: 0.4375rem 0.5rem;
  text-align: left;
  cursor: pointer;
}

.provider-first-picker__provider:hover:not(:disabled),
.provider-first-picker__provider.is-selected {
  border-color: var(--color-desk-line);
  background: var(--color-desk-surface-subtle);
}

.provider-first-picker__provider:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.provider-first-picker__provider-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.6875rem;
  font-weight: 600;
}

.provider-first-picker__provider-count {
  color: var(--color-desk-muted);
  font-size: 0.625rem;
  font-variant-numeric: tabular-nums;
}

.provider-first-picker__provider-reason {
  grid-column: 1 / -1;
  color: var(--color-desk-warning);
  font-size: 0.5625rem;
}

.provider-first-picker__model-heading {
  align-items: center;
  min-height: 1.5rem;
}

.provider-first-picker__model-copy {
  min-width: 0;
  overflow: hidden;
}

.provider-first-picker__model-copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono);
}

.provider-first-picker__model-context {
  flex: none;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.provider-first-picker__selected-mark {
  flex: none;
  color: var(--color-desk-accent);
}

.provider-first-picker__empty {
  padding: 0.75rem 0.5rem;
  color: var(--color-desk-muted);
  font-size: 0.6875rem;
}

.provider-first-picker__error {
  margin: 0;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-danger-soft);
  padding: 0.375rem 0.5rem;
  color: var(--color-desk-danger);
  font-size: 0.625rem;
}

@media (max-width: 560px) {
  .provider-first-picker__columns {
    grid-template-columns: minmax(7rem, 0.6fr) minmax(0, 1.4fr);
    gap: 0.375rem;
  }
}
</style>
