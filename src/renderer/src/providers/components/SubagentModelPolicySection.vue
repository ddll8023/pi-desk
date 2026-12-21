<!-- 子代理模型、思考程度与并发上限策略：只保存 Desktop 级默认值，新建或重新加载会话后生效。
     档位文案直出 Pi 的档位值，与输入坞的思考胶囊同一套说法，不另建中文映射。 -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { isThinkingLevel } from '../../../../shared/runtime-api'
import type { ModelIdentity, ModelSummary, ThinkingLevel } from '../../../../shared/runtime-api'
import { DEFAULT_SUB_AGENT_MODEL_PREFERENCE, MAX_SUB_AGENT_CONCURRENCY, MIN_SUB_AGENT_CONCURRENCY } from '../../../../shared/preferences-api'
import type { SubAgentModelPreference } from '../../../../shared/preferences-api'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'
import type { SelectGroup } from '../../ui/AppSelectList.vue'
import { getSubAgentModel, setSubAgentModel } from '../../preferences/services/preferences'
import { useSessionStore } from '../../sessions/stores/session'
import ProviderFirstModelPicker from './ProviderFirstModelPicker.vue'
import type { ModelProviderChoice } from './ProviderFirstModelPicker.vue'

const INHERIT_THINKING = 'inherit'

const props = defineProps<{
  readonly models: readonly ModelSummary[]
  readonly providers: readonly ModelProviderChoice[]
  readonly currentModel: ModelIdentity | null
  readonly hasActiveSession: boolean
  /** 可用模型清单的读取错误；清单读不到时不再把已选模型显示成“当前不可用”。 */
  readonly modelsError?: string | null
}>()

const sessionStore = useSessionStore()
const loading = ref(false)
const saving = ref(false)
const loaded = ref(false)
const loadError = ref<string | null>(null)
const saveError = ref<string | null>(null)
const notice = ref<string | null>(null)
const reloadNeeded = ref(false)
const defaultModel = ref<ModelIdentity | null>(DEFAULT_SUB_AGENT_MODEL_PREFERENCE.defaultModel)
const defaultThinkingLevel = ref<ThinkingLevel | null>(DEFAULT_SUB_AGENT_MODEL_PREFERENCE.defaultThinkingLevel)
const maxConcurrentSubAgents = ref<number>(DEFAULT_SUB_AGENT_MODEL_PREFERENCE.maxConcurrentSubAgents)
const savedPreference = ref<SubAgentModelPreference | null>(null)

const resolvedDefaultModel = computed(() => defaultModel.value ?? props.currentModel)
const dirty = computed(() => savedPreference.value !== null && (
  !sameIdentity(defaultModel.value, savedPreference.value.defaultModel)
  || defaultThinkingLevel.value !== savedPreference.value.defaultThinkingLevel
  || maxConcurrentSubAgents.value !== savedPreference.value.maxConcurrentSubAgents
))
const canSave = computed(() => loaded.value && dirty.value && !saving.value)

function sameIdentity(left: ModelIdentity | null, right: ModelIdentity | null): boolean {
  return left === null ? right === null : right !== null
    && left.provider === right.provider && left.modelId === right.modelId
}

/** 档位候选来自当前模型；文案直接用 Pi 的档位值，与输入坞胶囊保持一致。 */
function thinkingGroups(model: ModelIdentity | null, inheritLabel: string): readonly SelectGroup[] {
  const levels = props.models.find(candidate =>
    candidate.provider === model?.provider && candidate.id === model?.modelId)?.availableThinkingLevels ?? []
  return [{ options: [
    { value: INHERIT_THINKING, label: inheritLabel },
    ...levels.map(level => ({ value: level, label: level }))
  ] }]
}

const defaultThinkingGroups = computed(() => thinkingGroups(resolvedDefaultModel.value, '跟随默认'))

/** 换模型后保留已选档位。当前候选不包含该值时，仍显示该值并允许改回跟随默认。 */
function unavailableThinkingLabel(groups: readonly SelectGroup[], level: ThinkingLevel | null): string | undefined {
  if (level === null || groups.some(group => group.options.some(option => option.value === level))) return undefined
  return level
}

function chooseThinkingLevel(value: string): void {
  if (value !== INHERIT_THINKING && !isThinkingLevel(value)) return
  defaultThinkingLevel.value = isThinkingLevel(value) ? value : null
}

const concurrencyGroups: readonly SelectGroup[] = [{
  options: Array.from(
    { length: MAX_SUB_AGENT_CONCURRENCY - MIN_SUB_AGENT_CONCURRENCY + 1 },
    (_, index) => { const value = String(MIN_SUB_AGENT_CONCURRENCY + index); return { value, label: value } }
  )
}]

function chooseConcurrency(value: string): void {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < MIN_SUB_AGENT_CONCURRENCY || parsed > MAX_SUB_AGENT_CONCURRENCY) return
  maxConcurrentSubAgents.value = parsed
}

function copyPreference(value: SubAgentModelPreference): SubAgentModelPreference {
  return {
    defaultModel: value.defaultModel === null ? null : {
      provider: value.defaultModel.provider,
      modelId: value.defaultModel.modelId
    },
    defaultThinkingLevel: value.defaultThinkingLevel,
    maxConcurrentSubAgents: value.maxConcurrentSubAgents
  }
}

function applyPreference(value: SubAgentModelPreference): void {
  const copy = copyPreference(value)
  defaultModel.value = copy.defaultModel
  defaultThinkingLevel.value = copy.defaultThinkingLevel
  maxConcurrentSubAgents.value = copy.maxConcurrentSubAgents
  savedPreference.value = copy
}

async function loadPreference(): Promise<void> {
  if (loading.value || saving.value) return
  loading.value = true
  loadError.value = null
  const result = await getSubAgentModel()
  loading.value = false
  if (!result.ok) {
    loadError.value = result.error.message
    return
  }
  applyPreference(result.data)
  loaded.value = true
}

async function savePreference(): Promise<void> {
  if (!canSave.value) return
  saving.value = true
  saveError.value = null
  notice.value = null
  reloadNeeded.value = false
  const result = await setSubAgentModel({
    defaultModel: defaultModel.value,
    defaultThinkingLevel: defaultThinkingLevel.value,
    maxConcurrentSubAgents: maxConcurrentSubAgents.value
  })
  saving.value = false
  if (!result.ok) {
    saveError.value = result.error.message
    return
  }
  applyPreference(result.data)
  reloadNeeded.value = props.hasActiveSession
  notice.value = props.hasActiveSession
    ? '已保存；当前会话仍使用启动时的策略。重新加载会话后应用。'
    : '已保存；新会话将使用此策略。'
}

async function reloadSession(): Promise<void> {
  if (sessionStore.opening) return
  const reloaded = await sessionStore.reloadCurrent()
  if (!reloaded) {
    notice.value = '当前会话未能重新加载；子代理策略会在下次新建或重新加载会话时应用。'
    return
  }
  reloadNeeded.value = false
  notice.value = '当前会话已重新加载，新的子代理策略已应用。'
}

onMounted(() => { void loadPreference() })
</script>

<template>
  <section class="subagent-policy" aria-labelledby="subagent-policy-title" :aria-busy="loading || saving">
    <header class="subagent-policy__header">
      <div class="subagent-policy__title-line">
        <h2 id="subagent-policy-title">子代理模型</h2>
        <span class="chip">委派任务</span>
      </div>
    </header>

    <div class="subagent-policy__default">
      <div class="subagent-policy__field">
        <span class="field-label">默认模型</span>
        <ProviderFirstModelPicker
          :model-value="defaultModel"
          :models="models"
          :providers="providers"
          :models-error="modelsError ?? null"
          inherit-label="跟随当前会话模型"
          :resolved-model="currentModel"
          :disabled="loading || saving || !loaded"
          :loading="loading"
          :error="loadError"
          @update:model-value="defaultModel = $event"
        />
      </div>
      <div class="subagent-policy__field">
        <span id="subagent-default-thinking-label" class="field-label">默认思考程度</span>
        <AppSelect
          id="subagent-default-thinking"
          label="子代理默认思考程度"
          aria-labelledby="subagent-default-thinking-label subagent-default-thinking"
          :groups="defaultThinkingGroups"
          :model-value="defaultThinkingLevel ?? INHERIT_THINKING"
          :trigger-label="unavailableThinkingLabel(defaultThinkingGroups, defaultThinkingLevel)"
          :disabled="loading || saving || !loaded"
          @update:model-value="chooseThinkingLevel($event)"
        />
      </div>
      <div class="subagent-policy__field">
        <span id="subagent-max-concurrent-label" class="field-label">最大并发子代理数</span>
        <AppSelect
          id="subagent-max-concurrent"
          label="最大并发子代理数"
          aria-labelledby="subagent-max-concurrent-label subagent-max-concurrent"
          :groups="concurrencyGroups"
          :model-value="String(maxConcurrentSubAgents)"
          :disabled="loading || saving || !loaded"
          @update:model-value="chooseConcurrency($event)"
        />
      </div>
    </div>

    <p v-if="loadError !== null" role="alert" class="status-notice status-notice-error">
      子代理模型策略读取失败：{{ loadError }}
      <AppButton variant="compact" class="ml-2" @click="loadPreference">重试</AppButton>
    </p>

    <div class="subagent-policy__footer">
      <p v-if="saveError !== null" role="alert" class="status-notice status-notice-error">{{ saveError }}</p>
      <p v-else-if="notice !== null" role="status" class="status-notice status-notice-info">{{ notice }}</p>
      <p v-else class="subagent-policy__hint">仅影响委派的子代理。「跟随默认」继承当前会话思考程度，模型需启用推理能力（reasoning），思考档位才生效；新会话生效，当前会话可重新加载。</p>
      <div class="subagent-policy__actions">
        <AppButton
          v-if="reloadNeeded && !sessionStore.opening"
          variant="compact"
          @click="reloadSession"
        >重新加载当前会话</AppButton>
        <AppButton variant="primary" :disabled="!canSave" @click="savePreference">
          {{ saving ? '保存中…' : '保存策略' }}
        </AppButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.subagent-policy {
  display: grid;
  gap: 0.625rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
  padding: 0.875rem;
}

.subagent-policy__header,
.subagent-policy__title-line,
.subagent-policy__footer,
.subagent-policy__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.subagent-policy__header,
.subagent-policy__footer {
  justify-content: space-between;
}

.subagent-policy__title-line h2 {
  margin: 0;
  font-size: var(--text-md);
  font-weight: 650;
}

.subagent-policy__header p,
.subagent-policy__hint {
  margin: 0.125rem 0 0;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}

.subagent-policy__default {
  display: grid;
  max-inline-size: 48rem;
  grid-template-columns: minmax(0, 1fr) minmax(9rem, 12rem) minmax(7rem, 9rem);
  grid-template-rows: auto auto;
  gap: 0.25rem 0.5rem;
}

.subagent-policy__field {
  display: grid;
  min-width: 0;
  grid-row: 1 / span 2;
  grid-template-rows: subgrid;
}

.subagent-policy__field :deep(.provider-first-picker__trigger),
.subagent-policy__field :deep(.app-select-trigger) {
  min-height: 36px;
}

.subagent-policy__footer {
  align-items: flex-end;
  flex-wrap: wrap;
  border-top: 1px solid var(--color-desk-line);
  padding-top: 0.5rem;
}

.subagent-policy__footer :deep(.status-notice) {
  margin: 0;
  flex: 1 1 16rem;
}

.subagent-policy__hint {
  flex: 1;
}

.subagent-policy__actions {
  justify-content: flex-end;
  flex-wrap: wrap;
}

@container model-settings (width < 36rem) {
  .subagent-policy__default {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    row-gap: 0.5rem;
  }

  .subagent-policy__field {
    grid-row: auto;
    grid-template-rows: auto auto;
    row-gap: 0.25rem;
  }
}

@media (max-width: 560px) {
  .subagent-policy__header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
