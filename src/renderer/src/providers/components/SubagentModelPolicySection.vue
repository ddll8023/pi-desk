<!-- 子代理模型和思考程度策略：保存 Desktop 级默认值及任务覆盖，新建或重新加载会话后生效。 -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { isThinkingLevel } from '../../../../shared/runtime-api'
import type { ModelIdentity, ModelSummary, ThinkingLevel } from '../../../../shared/runtime-api'
import { DEFAULT_SUB_AGENT_MODEL_PREFERENCE } from '../../../../shared/preferences-api'
import type { SubAgentModelPreference } from '../../../../shared/preferences-api'
import type { SubAgentType } from '../../../../shared/sub-agent-types'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'
import type { SelectGroup } from '../../ui/AppSelectList.vue'
import { getSubAgentModel, setSubAgentModel } from '../../preferences/services/preferences'
import { useSessionStore } from '../../sessions/stores/session'
import ProviderFirstModelPicker from './ProviderFirstModelPicker.vue'
import type { ModelProviderChoice } from './ProviderFirstModelPicker.vue'

const TASKS: readonly { readonly id: SubAgentType; readonly name: string; readonly description: string }[] = [
  { id: 'query', name: '代码查询', description: '批量符号与调用链定位' },
  { id: 'research', name: '技术调研', description: '外部资料与方案对比' },
  { id: 'review', name: '代码审查', description: '安全、性能与逻辑审查' },
  { id: 'document', name: '文档编写', description: '受限范围的文档任务' }
]

const THINKING_LABELS: Readonly<Record<ThinkingLevel, string>> = {
  off: '关闭',
  minimal: '最小',
  low: '低',
  medium: '中',
  high: '高',
  xhigh: '极高',
  max: '最大'
}
const INHERIT_THINKING = 'inherit'

const props = defineProps<{
  readonly models: readonly ModelSummary[]
  readonly providers: readonly ModelProviderChoice[]
  readonly currentModel: ModelIdentity | null
  readonly hasActiveSession: boolean
}>()

const sessionStore = useSessionStore()
const loading = ref(false)
const saving = ref(false)
const loaded = ref(false)
const loadError = ref<string | null>(null)
const saveError = ref<string | null>(null)
const notice = ref<string | null>(null)
const overridesExpanded = ref(false)
const reloadNeeded = ref(false)
const defaultModel = ref<ModelIdentity | null>(null)
const taskOverrides = ref<Record<SubAgentType, ModelIdentity | null>>({
  ...DEFAULT_SUB_AGENT_MODEL_PREFERENCE.taskOverrides
})
const defaultThinkingLevel = ref<ThinkingLevel | null>(null)
const taskThinkingOverrides = ref<Record<SubAgentType, ThinkingLevel | null>>({
  ...DEFAULT_SUB_AGENT_MODEL_PREFERENCE.taskThinkingOverrides
})
const savedPreference = ref<SubAgentModelPreference | null>(null)

const resolvedDefaultModel = computed(() => defaultModel.value ?? props.currentModel)
const customOverrideCount = computed(() => TASKS.filter(({ id }) =>
  taskOverrides.value[id] !== null || taskThinkingOverrides.value[id] !== null).length)
const dirty = computed(() => savedPreference.value !== null && (
  !sameIdentity(defaultModel.value, savedPreference.value.defaultModel)
  || defaultThinkingLevel.value !== savedPreference.value.defaultThinkingLevel
  || TASKS.some(({ id }) => !sameIdentity(taskOverrides.value[id], savedPreference.value?.taskOverrides[id] ?? null)
    || taskThinkingOverrides.value[id] !== (savedPreference.value?.taskThinkingOverrides[id] ?? null))
))
const canSave = computed(() => loaded.value && dirty.value && !saving.value)

function sameIdentity(left: ModelIdentity | null, right: ModelIdentity | null): boolean {
  return left === null ? right === null : right !== null
    && left.provider === right.provider && left.modelId === right.modelId
}

function thinkingGroups(model: ModelIdentity | null, inheritLabel: string): readonly SelectGroup[] {
  const levels = props.models.find(candidate =>
    candidate.provider === model?.provider && candidate.id === model?.modelId)?.availableThinkingLevels ?? []
  return [{ options: [
    { value: INHERIT_THINKING, label: inheritLabel },
    ...levels.map(level => ({ value: level, label: THINKING_LABELS[level] }))
  ] }]
}

const defaultThinkingGroups = computed(() => thinkingGroups(resolvedDefaultModel.value, '由 Pi 决定'))
const taskThinkingGroups = computed(() => {
  const inheritedLevel = defaultThinkingLevel.value
  const label = inheritedLevel === null ? '继承默认（由 Pi 决定）' : `继承默认（${THINKING_LABELS[inheritedLevel]}）`
  return Object.fromEntries(TASKS.map(({ id }) =>
    [id, thinkingGroups(taskOverrides.value[id] ?? resolvedDefaultModel.value, label)]))
})

/** 换模型后保留已选档位。当前候选不包含该值时，仍显示该值并允许改回继承。 */
function unavailableThinkingLabel(groups: readonly SelectGroup[], level: ThinkingLevel | null): string | undefined {
  if (level === null || groups.some(group => group.options.some(option => option.value === level))) return undefined
  return THINKING_LABELS[level]
}

function chooseThinkingLevel(value: string, task?: SubAgentType): void {
  if (value !== INHERIT_THINKING && !isThinkingLevel(value)) return
  const level = isThinkingLevel(value) ? value : null
  if (task === undefined) defaultThinkingLevel.value = level
  else taskThinkingOverrides.value[task] = level
}

function copyPreference(value: SubAgentModelPreference): SubAgentModelPreference {
  const copyIdentity = (identity: ModelIdentity | null): ModelIdentity | null => identity === null ? null : {
    provider: identity.provider,
    modelId: identity.modelId
  }
  return {
    defaultModel: copyIdentity(value.defaultModel),
    defaultThinkingLevel: value.defaultThinkingLevel,
    taskThinkingOverrides: { ...value.taskThinkingOverrides },
    taskOverrides: {
      query: copyIdentity(value.taskOverrides.query),
      research: copyIdentity(value.taskOverrides.research),
      review: copyIdentity(value.taskOverrides.review),
      document: copyIdentity(value.taskOverrides.document)
    }
  }
}

function applyPreference(value: SubAgentModelPreference): void {
  const copy = copyPreference(value)
  defaultModel.value = copy.defaultModel
  taskOverrides.value = { ...copy.taskOverrides }
  defaultThinkingLevel.value = copy.defaultThinkingLevel
  taskThinkingOverrides.value = { ...copy.taskThinkingOverrides }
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
    taskThinkingOverrides: { ...taskThinkingOverrides.value },
    taskOverrides: { ...taskOverrides.value }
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
    notice.value = '当前会话未能重新加载；模型策略会在下次新建或重新加载会话时应用。'
    return
  }
  reloadNeeded.value = false
  notice.value = '当前会话已重新加载，新的子代理模型策略已应用。'
}

onMounted(() => { void loadPreference() })
</script>

<template>
  <section class="subagent-policy" aria-labelledby="subagent-policy-title" :aria-busy="loading || saving">
    <header class="subagent-policy__header">
      <div>
        <div class="subagent-policy__title-line">
          <h2 id="subagent-policy-title">子代理模型</h2>
          <span class="chip">委派任务</span>
        </div>
      </div>
      <span class="subagent-policy__summary">{{ customOverrideCount === 0 ? '默认策略' : `${customOverrideCount} 项任务有独立设置` }}</span>
    </header>

    <div class="subagent-policy__default">
      <div class="subagent-policy__field">
        <span class="field-label">默认模型</span>
        <ProviderFirstModelPicker
          :model-value="defaultModel"
          :models="models"
          :providers="providers"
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
      <AppButton
        variant="compact"
        class="subagent-policy__expand"
        :aria-expanded="overridesExpanded"
        @click="overridesExpanded = !overridesExpanded"
      >
        按任务类型覆盖 <span class="subagent-policy__count">{{ customOverrideCount }}</span>
      </AppButton>
    </div>

    <p v-if="loadError !== null" role="alert" class="status-notice status-notice-error">
      子代理模型策略读取失败：{{ loadError }}
      <AppButton variant="compact" class="ml-2" @click="loadPreference">重试</AppButton>
    </p>

    <div v-if="overridesExpanded" class="subagent-policy__overrides">
      <div v-for="task in TASKS" :key="task.id" class="subagent-policy__override-row">
        <div class="subagent-policy__task-label">
          <strong :id="`subagent-${task.id}-name`">{{ task.name }}</strong>
          <span>{{ task.description }}</span>
        </div>
        <ProviderFirstModelPicker
          :model-value="taskOverrides[task.id]"
          :models="models"
          :providers="providers"
          inherit-label="继承默认模型"
          :resolved-model="resolvedDefaultModel"
          :disabled="loading || saving || !loaded"
          :loading="loading"
          :error="loadError"
          @update:model-value="taskOverrides[task.id] = $event"
        />
        <div class="subagent-policy__thinking subagent-policy__task-thinking">
          <span :id="`subagent-${task.id}-thinking-label`" class="field-label">思考程度</span>
          <AppSelect
            :id="`subagent-${task.id}-thinking`"
            :label="`${task.name}思考程度`"
            :aria-labelledby="`subagent-${task.id}-name subagent-${task.id}-thinking-label subagent-${task.id}-thinking`"
            :groups="taskThinkingGroups[task.id] ?? []"
            :model-value="taskThinkingOverrides[task.id] ?? INHERIT_THINKING"
            :trigger-label="unavailableThinkingLabel(taskThinkingGroups[task.id] ?? [], taskThinkingOverrides[task.id])"
            :disabled="loading || saving || !loaded"
            @update:model-value="chooseThinkingLevel($event, task.id)"
          />
        </div>
      </div>
    </div>

    <div class="subagent-policy__footer">
      <p v-if="saveError !== null" role="alert" class="status-notice status-notice-error">{{ saveError }}</p>
      <p v-else-if="notice !== null" role="status" class="status-notice status-notice-info">{{ notice }}</p>
      <p v-else class="subagent-policy__hint">仅影响委派的子代理。Pi 按模型能力适配档位；新会话生效，当前会话可重新加载。</p>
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

.subagent-policy__summary {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  white-space: nowrap;
}

.subagent-policy__default {
  display: grid;
  max-inline-size: 48rem;
  grid-template-columns: minmax(0, 1fr) minmax(9rem, 12rem) auto;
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

.subagent-policy__expand {
  grid-column: 3;
  grid-row: 2;
  place-self: end start;
}

.subagent-policy__thinking {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.subagent-policy__task-thinking {
  grid-column: 1 / -1;
}

.subagent-policy__count {
  display: inline-grid;
  min-width: 1.125rem;
  height: 1.125rem;
  place-items: center;
  margin-left: 0.25rem;
  border-radius: 999px;
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}

.subagent-policy__overrides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  border-top: 1px solid var(--color-desk-line);
  padding-top: 0.625rem;
}

.subagent-policy__override-row {
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(7rem, 0.65fr) minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  padding: 0.5rem;
}

.subagent-policy__task-label {
  display: grid;
  min-width: 0;
  gap: 0.125rem;
}

.subagent-policy__task-label strong {
  font-size: var(--text-2xs);
  font-weight: 600;
}

.subagent-policy__task-label span {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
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

@media (max-width: 760px) {
  .subagent-policy__overrides {
    grid-template-columns: minmax(0, 1fr);
  }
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

  .subagent-policy__expand {
    grid-column: auto;
    grid-row: auto;
  }
}

@media (max-width: 560px) {
  .subagent-policy__header {
    align-items: flex-start;
    flex-direction: column;
  }

  .subagent-policy__override-row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
