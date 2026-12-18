<!-- 输入坞内的思考程度胶囊：新会话在首条消息前即可选择，运行中只改当前会话。 -->
<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { ThinkingLevel } from '../../../../shared/runtime-api'
import { useAntigravityStore } from '../../providers/stores/antigravity'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from '../stores/runtime'
import { useSessionStore } from '../stores/session'
import { useSessionViewStore } from '../stores/session-view'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import AppSelect from '../../ui/AppSelect.vue'
import { useModelTuningStore } from '../../providers/stores/model-tuning'

const props = withDefaults(defineProps<{
  /** 新会话草稿阶段也展示预读档位。 */
  readonly newConversation?: boolean
  /** 旧实例结束或新绑定确认期间，禁止改选。 */
  readonly resetting?: boolean
}>(), { newConversation: false, resetting: false })

const antigravityStore = useAntigravityStore()
const projectStore = useProjectStore()
const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()
const sessionViewStore = useSessionViewStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const {
  view, modelPreviewView, piDefaultModel, thinkingLevelView, thinkingLevel, availableThinkingLevels
} = storeToRefs(runtimeStore)

const tuning = useModelTuningStore()
const inherit = 'inherit'
watch(() => props.newConversation, isNew => {
  if (isNew) void tuning.refreshThinking()
}, { immediate: true })

const isAgyDraft = computed(() =>
  props.newConversation && sessionViewStore.currentFirstSelection?.runtime === 'antigravity'
)
const ready = computed(() => !props.newConversation && view.value.phase === 'ready')
const identity = computed(() => ready.value && view.value.phase === 'ready'
  ? view.value.snapshot.info?.modelProvider && view.value.snapshot.info.modelId
    ? { provider: view.value.snapshot.info.modelProvider, modelId: view.value.snapshot.info.modelId } : null
  : sessionViewStore.currentFirstSelection?.model ?? piDefaultModel.value
    ?? (modelPreviewView.value.phase === 'ready' ? modelPreviewView.value.data.defaultModel : null))
const draftLevels = computed(() => runtimeStore.previewThinkingLevels(identity.value))
const levels = computed<readonly ThinkingLevel[]>(() => ready.value
  ? availableThinkingLevels.value : draftLevels.value ?? [])
const selectedLevel = computed(() => sessionViewStore.currentFirstSelection?.thinkingLevel ?? null)
const agySelectedLevel = computed(() => sessionViewStore.currentFirstSelection?.agyThinkingLevel ?? null)
const currentLevel = computed(() => ready.value
  ? thinkingLevel.value
  : selectedLevel.value ?? runtimeStore.previewThinkingLevel(identity.value))
/** 空草稿始终可见（Antigravity 仅在 CLI 返回思考档位时展示）；首发档位失效后仍能在绑定态用实际可用档位更正。 */
const visible = computed(() => {
  if (isAgyDraft.value) return antigravityStore.ready && antigravityStore.thinkingLevels.length > 0
  return props.newConversation || (ready.value
    && (availableThinkingLevels.value.length > 1 || selectedLevel.value !== null))
})
const currentLabel = computed(() => {
  if (isAgyDraft.value) {
    const active = agySelectedLevel.value ?? antigravityStore.defaultThinkingLevel
    if (active !== null) {
      return antigravityStore.thinkingLevels.find(item => item.value === active)?.name ?? active
    }
    return '默认'
  }
  if (currentLevel.value !== null) return currentLevel.value
  if (!props.newConversation) return '思考'
  if (identity.value === null) return '先选模型'
  if (modelPreviewView.value.phase === 'loading' || modelPreviewView.value.phase === 'idle') return '读取中…'
  if (modelPreviewView.value.phase === 'error') return '读取失败'
  if (draftLevels.value === null) return '能力未知'
  if (draftLevels.value.length === 1 && draftLevels.value[0] === 'off') return '不支持'
  return '默认'
})
const pendingLabel = computed(() => {
  const selected = selectedLevel.value
  if (!ready.value || selected === null || selected === currentLevel.value) return undefined
  const current = currentLevel.value ?? '未知'
  return `待应用：${selected} · 当前：${current}`
})
const accessibilityLabel = computed(() => `思考程度：${pendingLabel.value ?? currentLabel.value}`)
const groups = computed(() => {
  if (isAgyDraft.value) {
    const agyOptions = antigravityStore.thinkingLevels
    return [{
      options: [
        ...(agyOptions.length > 1 ? [{
          value: inherit,
          label: agySelectedLevel.value === null && antigravityStore.defaultThinkingLevel !== null
            ? `跟随默认（${currentLabel.value}）` : '跟随默认'
        }] : []),
        ...agyOptions.map(item => ({ value: item.value, label: item.name }))
      ]
    }]
  }
  return [{
    options: [
      ...(props.newConversation && levels.value.length > 1 ? [{
        value: inherit,
        label: selectedLevel.value === null && currentLevel.value !== null ? `跟随设置（${currentLabel.value}）` : '跟随设置'
      }] : []),
      ...levels.value.map(level => ({ value: level, label: level }))
    ]
  }]
})
const sessionChanging = computed(() => (
  sessionStore.isTargetOpening(projectStore.currentProject?.path ?? null, workspaceTabsStore.activeSessionId)
  || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt
))
/** 切换失败的原因；成功与进行中都不给文案，胶囊宽度因此不随反馈变化。 */
const errorMessage = computed(() => (
  !props.newConversation && thinkingLevelView.value.phase === 'error' ? thinkingLevelView.value.error.message : null
))
const disabledReason = computed(() => {
  if (props.resetting || sessionViewStore.pendingPrompt?.phase === 'starting') return '正在准备发送，稍后可调整思考程度'
  if (isAgyDraft.value) {
    if (antigravityStore.loading) return '正在读取思考能力'
    if (antigravityStore.thinkingLevels.length <= 1) return '当前模型不支持调整思考程度'
    return null
  }
  if (props.newConversation) {
    if (identity.value === null) return '请先选择模型'
    if (modelPreviewView.value.phase === 'loading' || modelPreviewView.value.phase === 'idle') return '正在读取模型思考能力'
    if (modelPreviewView.value.phase === 'error') return modelPreviewView.value.error.message
    if (draftLevels.value === null) return '模型目录未提供思考能力信息'
    if (draftLevels.value.length <= 1) return '当前模型不支持调整思考程度'
    return null
  }
  if (sessionChanging.value) return '正在处理会话切换'
  if (!ready.value) return 'Pi 正在启动或关闭'
  if (availableThinkingLevels.value.length === 0) return '当前尚未读到会话思考能力'
  if (runtimeStore.modelSwitchView.phase === 'switching') return '正在切换模型…'
  if (thinkingLevelView.value.phase === 'switching') return '正在切换思考程度…'
  if (view.value.phase === 'ready' && view.value.snapshot.info?.isStreaming === true) {
    return 'Agent 运行中，本轮结束后才能调整思考程度'
  }
  if (runtimeStore.promptView.phase === 'sending') return 'Prompt 正在提交'
  return null
})

/** 新模型明确不接受原档位时清除旧选择；能力暂未读到不清除，也不写入默认值。 */
watch(() => [props.newConversation, isAgyDraft.value, draftLevels.value, selectedLevel.value] as const,
  ([isNew, agy, supported, selected]) => {
    if (agy) return
    if (isNew && supported !== null && selected !== null && !supported.includes(selected)) {
      sessionViewStore.updateFirstSelection({ thinkingLevel: null })
    }
  }, { immediate: true })

/** 草稿只记录手选；绑定之后按运行态切换，并允许更正尚未发送的首发选择。 */
function chooseLevel(value: string): void {
  if (disabledReason.value !== null) return
  if (props.newConversation && value === inherit) {
    sessionViewStore.updateFirstSelection(isAgyDraft.value ? { agyThinkingLevel: null } : { thinkingLevel: null })
    return
  }
  if (isAgyDraft.value) {
    const matched = antigravityStore.thinkingLevels.find(item => item.value === value)
    if (matched !== undefined) {
      sessionViewStore.updateFirstSelection({ agyThinkingLevel: matched.value })
    }
    return
  }
  const level = levels.value.find(candidate => candidate === value)
  if (level === undefined) return
  if (props.newConversation || sessionViewStore.currentFirstSelection !== null) {
    sessionViewStore.updateFirstSelection({ thinkingLevel: level })
  }
  if (!props.newConversation) void runtimeStore.switchThinkingLevel(level)
}
</script>

<template>
  <div v-if="visible" class="app-runtime-thinking">
    <AppSelect
      id="runtime-thinking-select"
      label="思考程度"
      :groups="groups"
      :model-value="isAgyDraft
        ? (agySelectedLevel ?? (antigravityStore.thinkingLevels.length > 1 ? inherit : antigravityStore.defaultThinkingLevel ?? ''))
        : (selectedLevel ?? (newConversation && levels.length > 1 ? inherit : currentLevel ?? ''))"
      :empty-label="currentLabel"
      :trigger-label="isAgyDraft
        ? (agySelectedLevel === null ? currentLabel : undefined)
        : (pendingLabel ?? (newConversation && selectedLevel === null ? currentLabel : undefined))"
      selected-meta="思考"
      :disabled="disabledReason !== null"
      :title="`${accessibilityLabel}；${errorMessage ?? disabledReason ?? '点击切换'}`"
      :aria-label="accessibilityLabel"
      @update:model-value="chooseLevel"
    />
    <p
      v-if="errorMessage !== null"
      class="sr-only"
      role="alert"
    >{{ errorMessage }}</p>
  </div>
</template>

<style scoped>
/* 与模型胶囊同一套几何：28px 高、胶囊圆角、独立卡片底色与描边，宽度随档位名自适应。 */
.app-runtime-thinking {
  position: relative;
  min-width: 0;
  flex: none;
}
.app-runtime-thinking :deep(.app-select-trigger) {
  min-width: 0;
  height: 28px;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: 999px;
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-raise);
  padding: 0 0.55rem;
  font-size: var(--text-xs);
  transition: border-color var(--default-transition-duration) ease,
    background-color var(--default-transition-duration) ease,
    box-shadow var(--default-transition-duration) ease;
}
.app-runtime-thinking :deep(.app-select-trigger:not(:disabled):hover) {
  border-color: color-mix(in srgb, var(--color-desk-accent) 45%, var(--color-desk-line-strong));
  background: var(--color-desk-surface-subtle);
}
.app-runtime-thinking :deep(.app-select-trigger[aria-expanded="true"]) {
  border-color: var(--color-desk-accent);
  box-shadow: var(--shadow-desk-raise), 0 0 0 1px var(--color-desk-accent);
}
.app-runtime-thinking :deep(.app-select-trigger:disabled) {
  cursor: not-allowed;
  border-color: var(--color-desk-line);
  background: transparent;
  opacity: 0.6;
}
/* 档位名用强调色，与模型名（等宽、墨色）区分：两者同在输入行右侧，靠颜色与字体分出主次。 */
.app-runtime-thinking :deep(.app-select-name) {
  color: var(--color-desk-accent);
  font-family: var(--font-sans);
  font-weight: 600;
}
</style>
