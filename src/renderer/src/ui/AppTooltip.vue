<!-- 轻提示：包裹触发元素，悬停与键盘聚焦时显示提示，替代原生 title 属性。
     inline（默认）用相对定位把气泡摆在触发元素上方，要求父容器不裁剪；
     floating 用于 Teleport 出去且自身绝对定位的元素：包裹层不生成盒子，气泡固定定位并按实测坐标摆放。
     只负责视觉提示，触发元素的 aria-label 仍需调用方提供，屏幕阅读器读的是它。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  readonly label: string
  readonly placement?: 'top' | 'bottom'
  readonly mode?: 'inline' | 'floating'
}>(), {
  placement: 'top',
  mode: 'inline'
})

const anchor = ref<HTMLElement | null>(null)
const visible = ref(false)
const coords = ref({ left: 0, top: 0 })

const floating = computed(() => props.mode === 'floating')

const bubbleStyle = computed(() => {
  if (!floating.value) return undefined
  return {
    left: `${coords.value.left}px`,
    top: `${coords.value.top}px`
  }
})

const wrapperClass = computed(() => floating.value ? 'contents' : 'group/tooltip relative inline-flex')

const bubbleClass = computed(() => {
  if (floating.value) return 'pointer-events-none fixed z-50 -translate-x-1/2'
  const vertical = props.placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
  return `pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 ${vertical} opacity-0 transition-opacity duration-150 motion-reduce:transition-none group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100`
})

// floating 模式没有可用于 CSS 定位的包裹盒，显示前按触发元素的实际位置推导气泡坐标。
function show(): void {
  const element = anchor.value?.firstElementChild
  if (!(element instanceof HTMLElement)) return
  const rect = element.getBoundingClientRect()
  coords.value = {
    left: rect.left + rect.width / 2,
    top: props.placement === 'bottom' ? rect.bottom + 6 : rect.top - 6
  }
  visible.value = true
}
</script>

<template>
  <span
    ref="anchor"
    :class="wrapperClass"
    @mouseenter="floating && show()"
    @mouseleave="floating && (visible = false)"
    @focusin="floating && show()"
    @focusout="floating && (visible = false)"
  >
    <slot />
    <span
      v-if="!floating || visible"
      role="tooltip"
      :style="bubbleStyle"
      :class="floating
        ? `${bubbleClass} ${placement === 'bottom' ? '' : '-translate-y-full'} rounded-desk-sm bg-desk-ink px-2 py-1 text-2xs font-normal whitespace-nowrap text-desk-surface`
        : `${bubbleClass} rounded-desk-sm bg-desk-ink px-2 py-1 text-2xs font-normal whitespace-nowrap text-desk-surface`"
    >{{ label }}</span>
  </span>
</template>
