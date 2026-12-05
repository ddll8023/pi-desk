<!-- 内置 provider 的模型参数区块：按模型调整本地声明的上下文窗口与自动压缩触发比例。
     窗口写入 models.json 的 modelOverrides，比例写入 settings.json 的 compaction.modelOverrides；
     只改本地估算与压缩基准，不改变服务端限制，因此文案必须保留这层说明。 -->
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import type { ModelSummary } from '../../../../shared/runtime-api'
import { useSessionStore } from '../../sessions/stores/session'
import { useRuntimeStore } from '../../sessions/stores/runtime'
import { formatTokens } from '../../sessions/usage-format'
import AppButton from '../../ui/AppButton.vue'
import { useModelsConfigStore } from '../stores/models-config'
import { useModelTuningStore } from '../stores/model-tuning'

const props = defineProps<{
  /** 这些模型所属的 Provider。 */
  readonly provider: string
  /** 当前模型目录里属于该 Provider 的模型；窗口值是覆盖后的生效值。 */
  readonly models: readonly ModelSummary[]
}>()

const modelsConfigStore = useModelsConfigStore()
const tuning = useModelTuningStore()
const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()

/** 行内草稿：窗口与比例都先落到草稿，点保存才写盘，避免输入过程反复落文件。 */
const windowDrafts = reactive(new Map<string, string>())
const percentDrafts = reactive(new Map<string, string>())
const busyKeys = reactive(new Set<string>())
const rowError = ref<{ readonly key: string; readonly message: string } | null>(null)

/** models.json 损坏时不允许写入；其余失败由 store 的错误提示承担。 */
const writable = computed(() => modelsConfigStore.parseError === null)

/** 压缩预算读取失败的原因；与逐行错误分开，读取失败时只禁用比例编辑。 */
const tuningError = computed<string | null>(() => {
  const current = tuning.view
  return current.phase === 'error' ? current.message : null
})

/** 压缩预算已读到时才允许改比例，避免在未知全局值上做覆盖。 */
const tuningReady = computed(() => tuning.view.phase === 'ready')

onMounted(() => {
  if (modelsConfigStore.view.phase === 'idle') void modelsConfigStore.refresh()
  if (tuning.view.phase === 'idle') void tuning.refresh()
})

/** 该模型的窗口覆盖；没有覆盖时返回 null，界面显示目录值。 */
function overlayWindow(model: ModelSummary): number | null {
  const overlay = modelsConfigStore.overlays.find((item) => (
    item.providerId === props.provider && item.modelId === model.id
  ))
  return overlay?.contextWindow ?? null
}

function isWindowCustom(model: ModelSummary): boolean {
  return overlayWindow(model) !== null
}

function isReserveCustom(model: ModelSummary): boolean {
  return tuning.reserveFor(props.provider, model.id) !== null
}

/** 触发比例：预留值占窗口的比例越高，压缩点越早。 */
function percentOf(window: number, reserve: number): number {
  return Math.min(100, Math.max(0, (1 - reserve / window) * 100))
}

function formatPercent(value: number): string {
  return `${value.toFixed(1).replace(/\.0$/, '')}%`
}

function windowInput(model: ModelSummary): string {
  const draft = windowDrafts.get(model.id)
  if (draft !== undefined) return draft
  return model.contextWindow === null ? '' : String(model.contextWindow)
}

function percentInput(model: ModelSummary): string {
  const draft = percentDrafts.get(model.id)
  if (draft !== undefined) return draft
  const window = model.contextWindow
  if (window === null || window <= 0 || !tuningReady.value) return ''
  return formatPercent(percentOf(window, tuning.effectiveReserveFor(props.provider, model.id)))
}

function writeDraft(drafts: Map<string, string>, key: string, value: string): void {
  drafts.set(key, value)
}

/** 输入框取值；模板里不写类型断言。 */
function inputValue(event: Event): string {
  return (event.target as HTMLInputElement).value
}

/**
 * 保存后重建模型目录：预览供新会话读取，重载当前会话让已绑定模型刷新。
 * 运行中的会话不会被强行打断，重载失败时界面保持顶部提示的口径。
 */
async function applyChanges(): Promise<void> {
  await runtimeStore.refreshModelPreview(true)
  await sessionStore.reloadCurrent()
}

async function saveWindow(model: ModelSummary): Promise<void> {
  if (!writable.value || busyKeys.has(model.id)) return
  const parsed = Number(windowInput(model).trim())
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    rowError.value = { key: model.id, message: '上下文窗口必须是大于 0 的整数 token 数。' }
    return
  }
  if (parsed === model.contextWindow) {
    windowDrafts.delete(model.id)
    return
  }
  busyKeys.add(model.id)
  rowError.value = null
  const ok = await modelsConfigStore.setOverride(props.provider, model.id, parsed)
  busyKeys.delete(model.id)
  if (!ok) {
    rowError.value = { key: model.id, message: modelsConfigStore.actionError?.message ?? '保存上下文窗口失败。' }
    return
  }
  windowDrafts.delete(model.id)
  await applyChanges()
}

async function resetWindow(model: ModelSummary): Promise<void> {
  if (!writable.value || busyKeys.has(model.id) || !isWindowCustom(model)) return
  busyKeys.add(model.id)
  rowError.value = null
  const ok = await modelsConfigStore.setOverride(props.provider, model.id, null)
  busyKeys.delete(model.id)
  if (!ok) {
    rowError.value = { key: model.id, message: modelsConfigStore.actionError?.message ?? '恢复默认窗口失败。' }
    return
  }
  windowDrafts.delete(model.id)
  await applyChanges()
}

async function savePercent(model: ModelSummary): Promise<void> {
  const window = model.contextWindow
  if (!writable.value || !tuningReady.value || busyKeys.has(model.id) || window === null || window <= 0) return
  const percent = Number(percentInput(model).trim().replace(/%$/, ''))
  if (!Number.isFinite(percent) || percent <= 0 || percent >= 100) {
    rowError.value = { key: model.id, message: '压缩触发比例必须大于 0 且小于 100。' }
    return
  }
  const reserve = Math.max(1, Math.round(window * (1 - percent / 100)))
  busyKeys.add(model.id)
  rowError.value = null
  const ok = await tuning.saveReserve(props.provider, model.id, reserve)
  busyKeys.delete(model.id)
  if (!ok) {
    rowError.value = { key: model.id, message: tuning.saveError ?? '保存压缩触发比例失败。' }
    return
  }
  percentDrafts.delete(model.id)
  await applyChanges()
}

async function resetPercent(model: ModelSummary): Promise<void> {
  if (!writable.value || !tuningReady.value || busyKeys.has(model.id) || !isReserveCustom(model)) return
  busyKeys.add(model.id)
  rowError.value = null
  const ok = await tuning.saveReserve(props.provider, model.id, null)
  busyKeys.delete(model.id)
  if (!ok) {
    rowError.value = { key: model.id, message: tuning.saveError ?? '恢复默认压缩触发失败。' }
    return
  }
  percentDrafts.delete(model.id)
  await applyChanges()
}
</script>

<template>
  <p class="hint-text">
    上下文窗口只改变本地对模型容量的判断与自动压缩的基准，不改变服务端限制；设置高于上游支持的范围时，请求会被拒绝。
    保存后新会话按新值建立，当前会话需重新加载才生效。
  </p>
  <p v-if="modelsConfigStore.parseError !== null" role="alert" class="status-notice status-notice-error">
    models.json 当前无法解析，已禁用写入：{{ modelsConfigStore.parseError }}
  </p>
  <p v-if="tuningError !== null" role="alert" class="status-notice status-notice-error">
    读取压缩预算失败，压缩触发比例暂不可改：{{ tuningError }}
  </p>
  <p v-if="models.length === 0" class="hint-text">当前模型目录里没有这个供应商的模型。</p>
  <ul v-else class="model-tuning__list">
    <li v-for="model in models" :key="model.id" class="model-tuning__row">
      <div class="model-tuning__identity">
        <span class="model-tuning__name">{{ model.name ?? model.id }}</span>
        <span class="model-tuning__id">{{ model.id }}</span>
      </div>

      <div class="model-tuning__field">
        <span class="field-label">
          上下文窗口<span v-if="isWindowCustom(model)" class="model-tuning__badge">自定义</span>
        </span>
        <div class="model-tuning__control">
          <input
            class="text-control model-tuning__input"
            type="text"
            inputmode="numeric"
            :value="windowInput(model)"
            :disabled="!writable || busyKeys.has(model.id)"
            aria-label="上下文窗口 token 数"
            @input="writeDraft(windowDrafts, model.id, inputValue($event))"
            @keydown.enter="saveWindow(model)"
          >
          <AppButton variant="compact" :disabled="!writable || busyKeys.has(model.id)" @click="saveWindow(model)">保存</AppButton>
          <AppButton
            v-if="isWindowCustom(model)"
            variant="compact"
            :disabled="!writable || busyKeys.has(model.id)"
            @click="resetWindow(model)"
          >恢复默认</AppButton>
        </div>
        <span class="model-tuning__hint">当前生效 {{ formatTokens(model.contextWindow) }}</span>
      </div>

      <div class="model-tuning__field">
        <span class="field-label">
          压缩触发<span v-if="isReserveCustom(model)" class="model-tuning__badge">自定义</span>
        </span>
        <div class="model-tuning__control">
          <input
            class="text-control model-tuning__input"
            type="text"
            inputmode="decimal"
            :value="percentInput(model)"
            :disabled="!writable || !tuningReady || busyKeys.has(model.id) || model.contextWindow === null"
            aria-label="压缩触发比例（百分比）"
            @input="writeDraft(percentDrafts, model.id, inputValue($event))"
            @keydown.enter="savePercent(model)"
          >
          <AppButton
            variant="compact"
            :disabled="!writable || !tuningReady || busyKeys.has(model.id) || model.contextWindow === null"
            @click="savePercent(model)"
          >保存</AppButton>
          <AppButton
            v-if="isReserveCustom(model)"
            variant="compact"
            :disabled="!writable || !tuningReady || busyKeys.has(model.id)"
            @click="resetPercent(model)"
          >恢复默认</AppButton>
        </div>
        <span class="model-tuning__hint">
          预留 {{ formatTokens(tuning.effectiveReserveFor(provider, model.id)) }} token
          <template v-if="model.contextWindow !== null">
            · 超过 {{ formatTokens(Math.max(0, model.contextWindow - tuning.effectiveReserveFor(provider, model.id))) }} 时压缩
          </template>
        </span>
      </div>

      <p v-if="rowError !== null && rowError.key === model.id" role="alert" class="model-tuning__error">
        {{ rowError.message }}
      </p>
    </li>
  </ul>
</template>

<style scoped>
.model-tuning__list {
  container-type: inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.625rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.model-tuning__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 0.5rem 1rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  padding: 0.75rem;
}

.model-tuning__identity {
  display: grid;
  min-width: 0;
  gap: 0.125rem;
}

.model-tuning__name {
  overflow-wrap: anywhere;
  color: var(--color-desk-ink);
  font-size: var(--text-xs);
  font-weight: 500;
}

.model-tuning__id {
  overflow-wrap: anywhere;
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
}

.model-tuning__field {
  display: grid;
  min-width: 0;
  gap: 0.25rem;
}

.model-tuning__badge {
  margin-left: 0.375rem;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-accent-soft);
  padding: 0.0625rem 0.3125rem;
  color: var(--color-desk-accent);
  font-size: var(--text-2xs);
  font-weight: 500;
}

.model-tuning__control {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
}

.model-tuning__input {
  width: min(100%, 8rem);
  min-width: 0;
}

.model-tuning__hint {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
}

.model-tuning__error {
  margin: 0;
  color: var(--color-desk-danger);
  font-size: var(--text-xs);
  line-height: 1.5;
}

@container (min-width: 20rem) {
  .model-tuning__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .model-tuning__identity {
    grid-column: 1 / -1;
    align-items: start;
  }

  .model-tuning__error {
    grid-column: 1 / -1;
  }
}
</style>
