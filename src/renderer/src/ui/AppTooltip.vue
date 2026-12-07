<!-- 轻提示：包裹触发元素，悬停与键盘聚焦时显示提示，替代原生 title 属性。
     inline（默认）用相对定位把气泡摆在触发元素上方，要求父容器不裁剪；
     floating 用于必须脱离父容器坐标系的触发元素（自身 Teleport 出去的元素、窄滚动容器内的元素）：包裹层不生成盒子，
     气泡 Teleport 到 body 后固定定位并按实测坐标摆放，渲染后把水平中心夹在视口内边距以内，避免贴边时气泡越出窗口；
     显示期间滚动或改尺寸即收起，不跟随触发元素。
     显示延迟 400ms、隐藏即时：划过一排图标按钮时不会多个提示排队亮起；键盘聚焦不等延迟。
     触发元素的 aria-describedby 由组件注入，名称仍由调用方的 aria-label 提供，屏幕阅读器读的是它。
     hidden 供自身带展开态的触发元素使用：置 true 时气泡立即收起且不再响应悬停与聚焦，避免与浮层抢位置。
     触屏没有 hover 可依赖，这类设备不渲染气泡。 -->
<script setup lang="ts">
import { cloneVNode, computed, nextTick, onUnmounted, ref, useId, useSlots, watch, type VNode } from 'vue'

/** 悬停显示延迟；隐藏不设延迟，鼠标移开立即消失。 */
const SHOW_DELAY_MS = 400
/** 气泡贴到窗口左右边缘时保留的留白。 */
const VIEWPORT_MARGIN = 8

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
const bubble = ref<HTMLElement | null>(null)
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
    const top = props.placement === 'bottom' ? rect.bottom + 6 : rect.top - 6
    // 先摆到锚点再显示，避免气泡在首帧从坐标原点跳过来。
    coords.value = { left: rect.left + rect.width / 2, top }
    visible.value = true
    window.addEventListener('keydown', onKeydown)
    // 气泡宽度取决于文案，渲染后才能把中心夹回视口内；贴边时只平移，不改动锚点高度。
    void nextTick(() => {
      const half = (bubble.value?.offsetWidth ?? 0) / 2
      const min = VIEWPORT_MARGIN + half
      const max = Math.max(min, window.innerWidth - VIEWPORT_MARGIN - half)
      coords.value = { left: Math.min(Math.max(coords.value.left, min), max), top }
    })
    // 气泡已脱离容器坐标系，滚动或改尺寸后不再跟随触发元素，直接收起而不是留在错误位置。
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return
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
  window.removeEventListener('scroll', hide, true)
  window.removeEventListener('resize', hide)
}

onUnmounted(() => {
  if (showTimer !== null) window.clearTimeout(showTimer)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', hide, true)
  window.removeEventListener('resize', hide)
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
    <!-- floating：气泡挪到 body，脱离触发元素的滚动容器；inline：就地绝对定位，随触发元素一起裁剪。 -->
    <Teleport v-if="floating" to="body">
      <span
        v-if="visible && !hoverless && !props.hidden"
        ref="bubble"
        :id="tipId"
        role="tooltip"
        :style="bubbleStyle"
        :class="[bubbleClass, 'opacity-100']"
      >{{ label }}</span>
    </Teleport>
    <span
      v-else-if="!hoverless && !props.hidden"
      :id="tipId"
      role="tooltip"
      :style="bubbleStyle"
      :class="[bubbleClass, visible ? 'opacity-100' : 'opacity-0']"
    >{{ label }}</span>
  </span>
</template>
