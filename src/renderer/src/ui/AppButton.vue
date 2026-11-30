<!-- 通用按钮：统一语义按钮的视觉变体（含方形图标键），同时透传原生属性、事件与调用方样式。
     几何与状态参数在 ui.css 的 control-button 家族；图标走 icon 插槽，提示走 tooltip 插槽，不再用原生 title。
     tooltipHidden 供自身带展开态的按钮使用：展开后提示已被浮层接管，留着只会与浮层抢位置。 -->
<script setup lang="ts">
import { computed, useAttrs } from 'vue'

type Variant = 'default' | 'primary' | 'danger' | 'compact' | 'ghost' | 'quiet-danger' | 'icon' | 'icon-primary' | 'unstyled'

const props = withDefaults(defineProps<{
  readonly variant?: Variant
  readonly disabled?: boolean
  readonly loading?: boolean
  readonly iconPosition?: 'start' | 'end'
  readonly tooltipHidden?: boolean
}>(), {
  variant: 'default',
  iconPosition: 'start'
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()
const attrs = useAttrs()

const variantClass = computed(() => {
  switch (props.variant) {
    case 'primary': return 'control-button-primary'
    case 'danger': return 'control-button-danger'
    case 'compact': return 'control-button-sm'
    case 'ghost': return 'control-button-ghost'
    case 'quiet-danger': return 'control-button-quiet-danger'
    case 'icon': return 'icon-button-square'
    case 'icon-primary': return 'icon-button-square-primary'
    case 'unstyled': return ''
    default: return 'control-button'
  }
})

// 纯图标变体没有可读文本，缺 aria-label 时屏幕阅读器只会念出符号；编辑期由调用方自查，运行时兜底告警。
if ((props.variant === 'icon' || props.variant === 'icon-primary') && attrs['aria-label'] === undefined) {
  console.warn('[AppButton] icon / icon-primary 变体必须提供 aria-label')
}

// loading 与 disabled 都要挡住重复提交：前者拦事件，后者由原生属性把按钮移出 Tab 序列。
function onClick(event: MouseEvent) {
  if (props.loading) return
  emit('click', event)
}
</script>

<template>
  <button
    type="button"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :class="[variantClass, 'group relative', loading && 'button-loading']"
    @click="onClick"
  >
    <span v-if="iconPosition === 'start' && $slots.icon" class="inline-flex shrink-0" aria-hidden="true"><slot name="icon" /></span>
    <slot />
    <span v-if="iconPosition === 'end' && $slots.icon" class="inline-flex shrink-0" aria-hidden="true"><slot name="icon" /></span>
    <span
      v-if="$slots.tooltip && !tooltipHidden"
      role="tooltip"
      class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 rounded-desk-sm bg-desk-ink px-2 py-1 text-2xs font-normal whitespace-nowrap text-desk-surface opacity-0 transition-opacity duration-150 motion-reduce:transition-none group-hover:opacity-100 group-focus-visible:opacity-100"
    ><slot name="tooltip" /></span>
  </button>
</template>
