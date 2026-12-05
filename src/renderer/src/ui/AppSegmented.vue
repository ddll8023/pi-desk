<!-- 分段控制器：≤4 项短标签单选，平铺展示，不把少量选项藏进下拉。
     键盘按 WAI-ARIA 单选组：方向键在组内移动并即时提交，Tab 只落在当前项上，离开即离开整组。
     尺寸对齐 .text-control 单行口径（36px、圆角 8px）；选中由位移指示块表达位置，不用强调色填充。 -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/** 分段项：只有短标签，长文案或多列信息改用 AppSelect。 */
export interface SegmentedOption {
  readonly value: string
  readonly label: string
}

const props = withDefaults(defineProps<{
  readonly id: string
  /** 整组无障碍名称；组内各项只有可见标签。 */
  readonly label: string
  readonly options: readonly SegmentedOption[]
  readonly modelValue: string
  readonly disabled?: boolean
}>(), {
  disabled: false
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const group = ref<HTMLElement | null>(null)
/** 当前值对应项；值不在选项内时退回首项，保证整组始终有一项可聚焦。 */
const activeIndex = computed(() => {
  const index = props.options.findIndex((option) => option.value === props.modelValue)
  return index >= 0 ? index : 0
})

/** 指示块的位置与宽度：只跟随当前项，宽度变化不参与过渡，避免逐帧重排。 */
const thumbLeft = ref(0)
const thumbWidth = ref(0)

function measureThumb(): void {
  const el = group.value?.querySelectorAll<HTMLElement>('[role="radio"]')[activeIndex.value]
  if (el === undefined) return
  thumbLeft.value = el.offsetLeft
  thumbWidth.value = el.offsetWidth
}

function scheduleMeasure(): void {
  void nextTick(measureThumb)
}

onMounted(() => {
  scheduleMeasure()
  window.addEventListener('resize', scheduleMeasure)
  // 字体加载会改变项宽，首屏测量会偏窄，加载完成后再测一次。
  void document.fonts?.ready.then(scheduleMeasure)
})

onBeforeUnmount(() => window.removeEventListener('resize', scheduleMeasure))

watch(() => [props.modelValue, props.options] as const, scheduleMeasure, { deep: true })

function select(index: number): void {
  const option = props.options[index]
  if (props.disabled || option === undefined || option.value === props.modelValue) return
  emit('update:modelValue', option.value)
}

function focusItem(index: number): void {
  group.value?.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus()
}

/** 方向键移动即选中：与原生单选组、分段控制器的既有心智一致。 */
function onKeydown(event: KeyboardEvent): void {
  const count = props.options.length
  if (count === 0) return
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    const next = (activeIndex.value + 1) % count
    select(next)
    focusItem(next)
    return
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    const next = (activeIndex.value - 1 + count) % count
    select(next)
    focusItem(next)
  }
}
</script>

<template>
  <div
    :id="props.id"
    ref="group"
    class="segmented"
    role="radiogroup"
    :aria-label="props.label"
    :aria-disabled="props.disabled || undefined"
  >
    <span
      class="segmented-thumb"
      aria-hidden="true"
      :style="{ transform: `translateX(${thumbLeft}px)`, width: `${thumbWidth}px` }"
    />
    <button
      v-for="(option, index) in props.options"
      :key="option.value"
      type="button"
      role="radio"
      class="segmented-item"
      :class="{ 'is-active': option.value === props.modelValue }"
      :aria-checked="option.value === props.modelValue"
      :tabindex="index === activeIndex && !props.disabled ? 0 : -1"
      :disabled="props.disabled"
      @click="select(index)"
      @keydown="onKeydown"
    >{{ option.label }}</button>
  </div>
</template>

<style scoped>
/* 轨道与分段项相加等于 36px：2px 描边 + 2px 内边距 + 28px 项高，与单行输入等高。 */
.segmented {
  display: inline-flex;
  position: relative;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface-subtle);
}

/* 指示块：只过渡 transform，选中是位置指示而非强调色填充。 */
.segmented-thumb {
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  border-radius: calc(var(--radius-desk-md) - 2px);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-raise);
  transition: transform var(--motion-duration-base) cubic-bezier(0.32, 0.72, 0, 1);
  pointer-events: none;
}

.segmented-item {
  display: inline-flex;
  position: relative;
  z-index: 1;
  min-width: 0;
  min-height: 28px;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: calc(var(--radius-desk-md) - 2px);
  background: transparent;
  padding: 0 0.8125rem;
  color: var(--color-desk-muted);
  font: inherit;
  font-size: var(--text-md);
  line-height: 1.5;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--motion-duration-fast) cubic-bezier(0.32, 0.72, 0, 1);
}

.segmented-item:not(:disabled):hover {
  color: var(--color-desk-ink);
}

.segmented-item.is-active {
  color: var(--color-desk-ink);
  font-weight: 600;
}

.segmented-item:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: -2px;
}

.segmented-item:disabled {
  cursor: not-allowed;
  color: var(--color-desk-muted);
  opacity: 0.42;
}

@media (prefers-reduced-motion: reduce) {
  .segmented-thumb,
  .segmented-item {
    transition: none;
  }
}
</style>
