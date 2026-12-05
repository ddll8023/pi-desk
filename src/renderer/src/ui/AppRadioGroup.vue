<!-- 卡片式单选组：2–7 个互斥选项平铺，每项可带一行说明，选中即写入、不额外确认。
     键盘按 WAI-ARIA 单选组：Tab 整体进出组、落在已选项（无选中落首个可用项），
     方向键移动焦点并同步选中、首尾循环，Home/End 跳首尾。
     外观沿用勾选格的卡片几何（描边、圆角、内边距），标记换成圆环与内点以区分「单选／多选」。 -->
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'

/** 一项候选：短标签 + 可选说明；说明作为可见文本随项朗读。 */
export interface RadioGroupOption {
  readonly id: string
  readonly label: string
  readonly description?: string | null
}

const props = withDefaults(defineProps<{
  readonly id: string
  /** 整组无障碍名称；组内各项只有可见标签。 */
  readonly label: string
  readonly options: readonly RadioGroupOption[]
  readonly modelValue: string
  readonly disabled?: boolean
}>(), {
  disabled: false
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const labelId = `${props.id}-label`
const items = ref<HTMLButtonElement[]>([])

const currentIndex = computed(() => props.options.findIndex((option) => option.id === props.modelValue))

/** roving tabindex：已选项为 0；无选中时回落到首项，整组才不会失焦。 */
const focusableIndex = computed(() => (currentIndex.value >= 0 ? currentIndex.value : 0))

function focusItem(index: number): void {
  void nextTick(() => items.value[index]?.focus())
}

function select(index: number): void {
  const option = props.options[index]
  if (props.disabled || option === undefined || option.id === props.modelValue) return
  emit('update:modelValue', option.id)
}

/** 方向键移动即选中：与原生单选组、分段控制器的既有心智一致。 */
function move(step: number): void {
  const count = props.options.length
  if (count === 0) return
  const next = (Math.max(0, currentIndex.value) + step + count) % count
  select(next)
  focusItem(next)
}

function jumpTo(index: number): void {
  if (props.options.length === 0) return
  select(index)
  focusItem(index)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
    return
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
    return
  }
  if (event.key === 'Home') {
    event.preventDefault()
    jumpTo(0)
    return
  }
  if (event.key === 'End') {
    event.preventDefault()
    jumpTo(props.options.length - 1)
  }
}
</script>

<template>
  <div
    :id="props.id"
    class="radio-group"
    role="radiogroup"
    :aria-labelledby="labelId"
    :aria-disabled="props.disabled || undefined"
    @keydown="onKeydown"
  >
    <span :id="labelId" class="radio-group-label">{{ props.label }}</span>
    <button
      v-for="(option, index) in props.options"
      :key="option.id"
      :ref="(el) => { if (el) items[index] = el as HTMLButtonElement }"
      type="button"
      role="radio"
      class="radio-option"
      :aria-checked="option.id === props.modelValue"
      :tabindex="index === focusableIndex && !props.disabled ? 0 : -1"
      :disabled="props.disabled"
      @click="select(index)"
    >
      <span class="radio-mark" :class="{ 'is-on': option.id === props.modelValue }" aria-hidden="true" />
      <span class="radio-option-text">
        <span class="radio-option-label">{{ option.label }}</span>
        <span v-if="option.description" class="radio-option-description">{{ option.description }}</span>
      </span>
    </button>
  </div>
</template>

<style scoped>
.radio-group-label {
  display: block;
  margin-bottom: 0.375rem;
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
}

/* 卡片几何对齐 .check-cell：同一对话框里的勾选格与单选项保持同一种落点尺寸。 */
.radio-option {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 0.5rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: transparent;
  padding: 0.5rem 0.625rem;
  color: var(--color-desk-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--motion-duration-fast) cubic-bezier(0.32, 0.72, 0, 1),
    border-color var(--motion-duration-fast) cubic-bezier(0.32, 0.72, 0, 1);
}

.radio-option:not(:disabled):hover {
  background: var(--color-desk-surface-subtle);
}

.radio-option:not(:disabled):hover .radio-mark {
  border-color: var(--color-desk-accent);
}

.radio-option:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: -2px;
}

.radio-option:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.radio-option-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.125rem;
}

.radio-option-label {
  font-size: var(--text-md);
  line-height: 1.4;
}

.radio-option-description {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  line-height: 1.45;
}

@media (prefers-reduced-motion: reduce) {
  .radio-option {
    transition: none;
  }
}
</style>
