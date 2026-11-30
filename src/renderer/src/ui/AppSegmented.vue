<!-- 分段控制器：≤4 项短标签单选，平铺展示，不把少量选项藏进下拉。
     键盘按 WAI-ARIA 单选组：方向键在组内移动并即时提交，Tab 只落在当前项上，离开即离开整组。
     尺寸对齐 .text-control 单行口径（36px、圆角 8px），状态集为 hover 提底色、选中用强调色、禁用降饱和。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'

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
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
}

.segmented-item {
  display: inline-flex;
  min-width: 0;
  min-height: 28px;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: calc(var(--radius-desk-md) - 2px);
  background: transparent;
  padding: 0 0.5rem;
  color: var(--color-desk-muted);
  font: inherit;
  font-size: 0.75rem;
  line-height: 1.5;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--motion-duration-fast) cubic-bezier(0.32, 0.72, 0, 1),
    color var(--motion-duration-fast) cubic-bezier(0.32, 0.72, 0, 1);
}

.segmented-item:not(:disabled):hover {
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-ink);
}

.segmented-item.is-active {
  background: var(--color-desk-accent-soft);
  color: var(--color-desk-accent);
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
  .segmented-item {
    transition: none;
  }
}
</style>
