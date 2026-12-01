<!-- 轻提示：包裹触发元素，悬停与键盘聚焦时显示提示，替代原生 title 属性。
     inline（默认）用相对定位把气泡摆在触发元素上方，要求父容器不裁剪；
     floating 用于 Teleport 出去且自身绝对定位的元素：包裹层不生成盒子，气泡固定定位并按实测坐标摆放。
     显示延迟 400ms、隐藏即时：划过一排图标按钮时不会多个提示排队亮起；键盘聚焦不等延迟。
     触发元素的 aria-describedby 由组件注入，名称仍由调用方的 aria-label 提供，屏幕阅读器读的是它。
     hidden 供自身带展开态的触发元素使用：置 true 时气泡立即收起且不再响应悬停与聚焦，避免与浮层抢位置。
     触屏没有 hover 可依赖，这类设备不渲染气泡。 -->
<script setup lang="ts">
import { cloneVNode, computed, onUnmounted, ref, useId, useSlots, watch, type VNode } from 'vue'

/** 悬停显示延迟；隐藏不设延迟，鼠标移开立即消失。 */
const SHOW_DELAY_MS = 400

const props = withDefaults(defineProps<{
  readonly label: string
  readonly placement?: 'top' | 'bottom'
  readonly mode?: 'inline' | 'floating'
  /** 触发元素自身带展开态时置 true：气泡让位给浮层，不再显示。 */
  readonly hidden?: boolean
}>(), {
  placement: 'top',
  mode: 'inline',
  hidden: false
})

const slots = useSlots()
const tipId = useId()
const anchor = ref<HTMLElement | null>(null)
const visible = ref(false)
const coords = ref({ left: 0, top: 0 })
let showTimer: number | null = null

const floating = computed(() => props.mode === 'floating')
const hoverless = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches

/** 触发元素由调用方给，`aria-describedby` 只能注入到它的 vnode 上；已有值时保留原值再追加提示 id。 */
function triggerNodes(): VNode[] {
  const nodes = slots.default?.() ?? []
  const first = nodes[0]
  if (first === undefined) return nodes
  const existing = (first.props as Record<string, unknown> | null)?.['aria-describedby']
  const describedBy = typeof existing === 'string' && existing !== '' ? `${existing} ${tipId}` : tipId
  return [cloneVNode(first, { 'aria-describedby': describedBy }), ...nodes.slice(1)]
}

const wrapperClass = computed(() => (floating.value ? 'contents' : 'relative inline-flex'))

const bubbleClass = computed(() => {
  const base = 'pointer-events-none rounded-desk-sm bg-desk-ink px-2 py-1 text-2xs font-normal whitespace-nowrap text-desk-surface transition-opacity duration-100 motion-reduce:transition-none'
  if (floating.value) {
    const vertical = props.placement === 'bottom' ? '' : '-translate-y-full'
    return `${base} fixed z-50 -translate-x-1/2 ${vertical}`
  }
  const vertical = props.placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
  return `${base} absolute left-1/2 z-20 -translate-x-1/2 ${vertical}`
})

const bubbleStyle = computed(() => {
  if (!floating.value) return undefined
  return { left: `${coords.value.left}px`, top: `${coords.value.top}px` }
})

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') hide()
}

/** floating 模式没有可用于 CSS 定位的包裹盒，显示前按触发元素的实际位置推导气泡坐标。 */
function reveal(): void {
  if (floating.value) {
    const element = anchor.value?.firstElementChild
    if (!(element instanceof HTMLElement)) return
    const rect = element.getBoundingClientRect()
    coords.value = {
      left: rect.left + rect.width / 2,
      top: props.placement === 'bottom' ? rect.bottom + 6 : rect.top - 6
    }
  }
  visible.value = true
  window.addEventListener('keydown', onKeydown)
}

function scheduleShow(delay: number): void {
  if (hoverless || props.hidden) return
  if (showTimer !== null) window.clearTimeout(showTimer)
  if (delay <= 0) {
    showTimer = null
    reveal()
    return
  }
  showTimer = window.setTimeout(() => {
    showTimer = null
    reveal()
  }, delay)
}

function hide(): void {
  if (showTimer !== null) {
    window.clearTimeout(showTimer)
    showTimer = null
  }
  visible.value = false
  window.removeEventListener('keydown', onKeydown)
}

onUnmounted(() => {
  if (showTimer !== null) window.clearTimeout(showTimer)
  window.removeEventListener('keydown', onKeydown)
})

// 从「隐藏」变成「显示」不需要主动做什么；反向立即收起，避免气泡与自带的展开浮层同时在场。
watch(() => props.hidden, (hidden) => {
  if (hidden) hide()
})
</script>

<template>
  <span
    ref="anchor"
    :class="wrapperClass"
    @mouseenter="scheduleShow(SHOW_DELAY_MS)"
    @mouseleave="hide"
    @focusin="scheduleShow(0)"
    @focusout="hide"
  >
    <template v-for="(node, index) in triggerNodes()" :key="index">
      <component :is="node" />
    </template>
    <span
      v-if="!hoverless && !props.hidden && (!floating || visible)"
      :id="tipId"
      role="tooltip"
      :style="bubbleStyle"
      :class="[bubbleClass, visible ? 'opacity-100' : 'opacity-0']"
    >{{ label }}</span>
  </span>
</template>
