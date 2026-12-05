<!-- 输入坞内的思考程度胶囊：新会话在首条消息前即可选择，运行中只改当前会话。 -->
<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { ThinkingLevel } from '../../../../shared/runtime-api'
import { useRuntimeStore } from '../stores/runtime'
import { useSessionStore } from '../stores/session'
import { useSessionViewStore } from '../stores/session-view'
import AppSelect from '../../ui/AppSelect.vue'

const props = withDefaults(defineProps<{
  /** 新会话草稿阶段也展示预读档位。 */
  readonly newConversation?: boolean
  /** 旧实例结束或新绑定确认期间，禁止改选。 */
  readonly resetting?: boolean
}>(), { newConversation: false, resetting: false })

const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()
const sessionViewStore = useSessionViewStore()
const {
  view, modelPreviewView, piDefaultModel, thinkingLevelView, thinkingLevel, availableThinkingLevels
} = storeToRefs(runtimeStore)

/** 档位中文名；取值与契约白名单一一对应，未列出的档位不渲染。 */
const LEVEL_LABELS: Readonly<Record<ThinkingLevel, string>> = {
  off: '关闭',
  minimal: '最小',
  low: '低',
  medium: '中',
  high: '高',
  xhigh: '极高',
  max: '最大'
}

const ready = computed(() => !props.newConversation && view.value.phase === 'ready')
const identity = computed(() => ready.value && view.value.phase === 'ready'
  ? view.value.snapshot.info?.modelProvider && view.value.snapshot.info.modelId
    ? { provider: view.value.snapshot.info.modelProvider, modelId: view.value.snapshot.info.modelId } : null
  : sessionViewStore.currentDraftModel ?? piDefaultModel.value
    ?? (modelPreviewView.value.phase === 'ready' ? modelPreviewView.value.data.defaultModel : null))
const draftLevels = computed(() => runtimeStore.previewThinkingLevels(identity.value))
const levels = computed<readonly ThinkingLevel[]>(() => ready.value
  ? availableThinkingLevels.value : draftLevels.value ?? [])
const currentLevel = computed(() => ready.value
  ? thinkingLevel.value
  : sessionViewStore.currentDraftThinkingLevel ?? runtimeStore.previewThinkingLevel(identity.value))
/** 新会话总是显示控件；已运行会话仍只在有可选档位时显示。 */
const visible = computed(() => props.newConversation || (ready.value && availableThinkingLevels.value.length > 1))
const currentLabel = computed(() => {
  if (currentLevel.value !== null) return LEVEL_LABELS[currentLevel.value]
  if (!props.newConversation) return '思考'
  if (identity.value === null) return '先选模型'
  if (modelPreviewView.value.phase === 'loading' || modelPreviewView.value.phase === 'idle') return '读取中…'
  if (modelPreviewView.value.phase === 'error') return '读取失败'
  if (draftLevels.value === null) return '能力未知'
  if (draftLevels.value.length === 1 && draftLevels.value[0] === 'off') return '不支持'
  return '默认'
})
const groups = computed(() => [{
  options: levels.value.map(level => ({ value: level, label: LEVEL_LABELS[level] }))
}])
const sessionChanging = computed(() => sessionStore.opening || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt)
/** 切换失败的原因；成功与进行中都不给文案，胶囊宽度因此不随反馈变化。 */
const errorMessage = computed(() => (
  !props.newConversation && thinkingLevelView.value.phase === 'error' ? thinkingLevelView.value.error.message : null
))
const disabledReason = computed(() => {
  if (props.resetting) return '正在准备新对话，稍后可调整思考程度'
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
  if (thinkingLevelView.value.phase === 'switching') return '正在切换思考程度…'
  if (view.value.phase === 'ready' && view.value.snapshot.info?.isStreaming === true) {
    return 'Agent 运行中，本轮结束后才能调整思考程度'
  }
  if (runtimeStore.promptView.phase === 'sending') return 'Prompt 正在提交'
  return null
})

/** 模型变化后保留仍受支持的选择，否则回到预读默认值；能力最终以绑定后 SDK 返回为准。 */
watch(() => [props.newConversation, identity.value?.provider, identity.value?.modelId, draftLevels.value] as const,
  ([isNew, , , supported]) => {
    if (!isNew || supported === null || supported.length === 0) return
    const selected = sessionViewStore.getDraftThinkingLevel(sessionViewStore.key)
    if (selected !== null && supported.includes(selected)) return
    sessionViewStore.setDraftThinkingLevel(sessionViewStore.key, runtimeStore.previewThinkingLevel(identity.value))
  }, { immediate: true })

/** 草稿态只写当前输入上下文；绑定后切换走既有 Runtime API。 */
function chooseLevel(value: string): void {
  if (disabledReason.value !== null) return
  const level = value as ThinkingLevel
  if (props.newConversation) sessionViewStore.setDraftThinkingLevel(sessionViewStore.key, level)
  else void runtimeStore.switchThinkingLevel(level)
}
</script>

<template>
  <div v-if="visible" class="app-runtime-thinking">
    <AppSelect
      id="runtime-thinking-select"
      label="思考程度"
      :groups="groups"
      :model-value="currentLevel ?? ''"
      :empty-label="currentLabel"
      :selected-meta="'思考'"
      :disabled="disabledReason !== null"
      :title="errorMessage !== null ? `思考程度：${currentLabel}；${errorMessage}` : disabledReason !== null ? `思考程度：${currentLabel}；${disabledReason}` : `思考程度：${currentLabel}；点击切换`"
      :aria-label="`思考程度：${currentLabel}`"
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
  font-size: 0.75rem;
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
