<!-- 输入坞内的思考程度胶囊：只改当前会话的思考档位，不写全局默认档位。
     档位候选一律来自能力清单的实际返回值（SDK 按模型目录的 reasoning 与 thinkingLevelMap 决定），
     页面不硬编码档位集合；只有 off 一个档位时整块不渲染，与「预期状态不占位」的口径一致。 -->
<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import type { ThinkingLevel } from '../../../../shared/runtime-api'
import { useRuntimeStore } from '../stores/runtime'
import { useSessionStore } from '../stores/session'
import AppSelect from '../../ui/AppSelect.vue'

const props = withDefaults(defineProps<{
  /** 旧实例结束或新绑定确认期间，禁止改选。 */
  readonly resetting?: boolean
}>(), { resetting: false })

const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()
const {
  view, thinkingLevelView, thinkingLevel, availableThinkingLevels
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

/** 只有 off 时模型不支持思考，整块不渲染；会话未就绪时读不到档位，同样不渲染。 */
const visible = computed(() => availableThinkingLevels.value.length > 1)
const ready = computed(() => view.value.phase === 'ready')
const currentLevel = computed(() => thinkingLevel.value)
const currentLabel = computed(() => (
  currentLevel.value === null ? '思考' : LEVEL_LABELS[currentLevel.value]
))
const groups = computed(() => [{
  options: availableThinkingLevels.value.map(level => ({
    value: level,
    label: LEVEL_LABELS[level]
  }))
}])
const sessionChanging = computed(() => sessionStore.opening || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt)
/** 切换失败的原因；成功与进行中都不给文案，胶囊宽度因此不随反馈变化。 */
const errorMessage = computed(() => (
  thinkingLevelView.value.phase === 'error' ? thinkingLevelView.value.error.message : null
))
const disabledReason = computed(() => {
  if (props.resetting) return '正在准备新对话，稍后可调整思考程度'
  if (sessionChanging.value) return '正在处理会话切换'
  if (!ready.value) return 'Pi 正在启动或关闭'
  if (thinkingLevelView.value.phase === 'switching') return '正在切换思考程度…'
  if (view.value.phase === 'ready' && view.value.snapshot.info?.isStreaming === true) {
    return 'Agent 运行中，本轮结束后才能调整思考程度'
  }
  if (runtimeStore.promptView.phase === 'sending') return 'Prompt 正在提交'
  return null
})

/** 切换后以返回的能力清单为准；失败原因交给触发键 title 与读屏提示，不改写当前档位。 */
function chooseLevel(value: string): void {
  if (disabledReason.value !== null) return
  void runtimeStore.switchThinkingLevel(value as ThinkingLevel)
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
