<!-- 日期字段：文本输入 YYYY-MM-DD 与自绘月历浮层合一，不使用原生 date 控件。
     文本可手输，值由调用方校验；日历按钮打开锚定月历，方向键移动日期、Enter 选中、Esc 收起并回焦。
     浮层几何交给 useAnchoredPopup（Teleport 到 body），样式为组件内 scoped 块。 -->
<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useAnchoredPopup } from './anchored-popup'
import { parseIsoDate } from './iso-date'

const props = withDefaults(defineProps<{
  readonly id: string
  /** 字段的无障碍名称；文本输入与月历浮层共用。 */
  readonly label: string
  /** 已选日期，格式 YYYY-MM-DD；空串或非法值表示未选。 */
  readonly modelValue: string
  readonly disabled?: boolean
}>(), {
  disabled: false
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'] as const
/** 月历浮层宽度：七列日期格与两字月份标题并排所需的固定口径。 */
const POPUP_WIDTH = 264

const anchoredPopup = useAnchoredPopup({ width: POPUP_WIDTH, gap: 6, maxHeightCap: 360 })
const { trigger, popup, isOpen: open, position } = anchoredPopup
const grid = ref<HTMLElement | null>(null)
const cursor = ref({ year: 0, month: 0 })
const focusedDate = ref<string | null>(null)
const popupId = `app-date-popup-${props.id}`

const popupStyle = computed(() => ({
  left: `${position.value.left}px`,
  top: `${position.value.top}px`,
  width: `${position.value.width}px`,
  maxHeight: `${position.value.maxHeight}px`
}))

function iso(year: number, month: number, day: number): string {
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

function todayIso(): string {
  const now = new Date()
  return iso(now.getFullYear(), now.getMonth(), now.getDate())
}

/** 月历格子：周一起始，补齐前后月的日期；每格带是否本月与是否选中的判定。 */
interface DayCell {
  readonly date: string
  readonly day: number
  readonly inMonth: boolean
}

const cells = computed<readonly DayCell[]>(() => {
  const { year, month } = cursor.value
  const first = new Date(year, month, 1)
  // getDay() 周日为 0，换算成周一起始的列偏移。
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  const result: DayCell[] = []
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    result.push({
      date: iso(date.getFullYear(), date.getMonth(), date.getDate()),
      day: date.getDate(),
      inMonth: date.getMonth() === month
    })
  }
  return result
})

const monthTitle = computed(() => `${cursor.value.year} 年 ${cursor.value.month + 1} 月`)
const selected = computed(() => (parseIsoDate(props.modelValue) === null ? null : props.modelValue))

/** 打开时把游标落到已选日期所在月，否则落到当月；聚焦日优先已选，其次今天。 */
function prepareCursor(): void {
  const current = parseIsoDate(props.modelValue)
  const base = current ?? new Date()
  cursor.value = { year: base.getFullYear(), month: base.getMonth() }
  focusedDate.value = current !== null ? props.modelValue : todayIso()
}

function openPopup(): void {
  if (props.disabled || open.value) return
  prepareCursor()
  anchoredPopup.open()
  void nextTick(() => focusFocusedDate())
}

function closePopup(restoreFocus = false): void {
  const wasOpen = anchoredPopup.close()
  if (restoreFocus && wasOpen) trigger.value?.focus()
}

function togglePopup(): void {
  if (open.value) closePopup()
  else openPopup()
}

function focusFocusedDate(): void {
  const target = focusedDate.value
  if (target === null || grid.value === null) return
  const element = grid.value.querySelector<HTMLElement>(`[data-date="${target}"]`)
  element?.focus()
}

function choose(date: string): void {
  emit('update:modelValue', date)
  closePopup(true)
}

function shiftMonth(delta: number): void {
  const date = new Date(cursor.value.year, cursor.value.month + delta, 1)
  cursor.value = { year: date.getFullYear(), month: date.getMonth() }
  // 翻月后聚焦日回到新月的同一天，超出的日期被 Date 归一化到下月，再夹回本月最后一天。
  const focused = focusedDate.value === null ? null : parseIsoDate(focusedDate.value)
  const day = focused === null ? 1 : focused.getDate()
  const lastDay = new Date(cursor.value.year, cursor.value.month + 1, 0).getDate()
  focusedDate.value = iso(cursor.value.year, cursor.value.month, Math.min(day, lastDay))
  void nextTick(() => focusFocusedDate())
}

/** 日期格内的方向键移动：按自然日加减，跨月时游标跟随。 */
function moveFocus(days: number): void {
  const current = focusedDate.value === null ? new Date() : parseIsoDate(focusedDate.value) ?? new Date()
  const next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + days)
  const nextIso = iso(next.getFullYear(), next.getMonth(), next.getDate())
  focusedDate.value = nextIso
  if (next.getMonth() !== cursor.value.month || next.getFullYear() !== cursor.value.year) {
    cursor.value = { year: next.getFullYear(), month: next.getMonth() }
  }
  void nextTick(() => focusFocusedDate())
}

function onGridKeydown(event: KeyboardEvent): void {
  // 周一为列首：Home / End 分别落到本周第一天与最后一天。
  const focused = parseIsoDate(focusedDate.value ?? todayIso()) ?? new Date()
  const weekdayOffset = (focused.getDay() + 6) % 7
  switch (event.key) {
    case 'ArrowLeft': event.preventDefault(); moveFocus(-1); break
    case 'ArrowRight': event.preventDefault(); moveFocus(1); break
    case 'ArrowUp': event.preventDefault(); moveFocus(-7); break
    case 'ArrowDown': event.preventDefault(); moveFocus(7); break
    case 'Home': event.preventDefault(); moveFocus(-weekdayOffset); break
    case 'End': event.preventDefault(); moveFocus(6 - weekdayOffset); break
    case 'PageUp': event.preventDefault(); shiftMonth(-1); break
    case 'PageDown': event.preventDefault(); shiftMonth(1); break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (focusedDate.value !== null) choose(focusedDate.value)
      break
    case 'Escape':
      event.preventDefault()
      event.stopPropagation()
      closePopup(true)
      break
    default: break
  }
}

function onInput(event: Event): void {
  const target = event.target
  if (target instanceof HTMLInputElement) emit('update:modelValue', target.value)
}

watch(() => props.disabled, (disabled) => {
  if (disabled) closePopup()
})

/** 浮层根节点的 Esc：焦点在上下月/今天按钮时也能收起并回焦，不冒泡到父弹窗。 */
function onPopupKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  closePopup(true)
}

/** 焦点离开触发键与浮层范围就收起，避免 Teleport 浮层脱离父模态的焦点循环而滞留。 */
function onFocusIn(event: FocusEvent): void {
  const target = event.target
  if (!(target instanceof Node)) return
  if (popup.value?.contains(target) || trigger.value?.contains(target)) return
  anchoredPopup.close()
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('focusin', onFocusIn)
  else document.removeEventListener('focusin', onFocusIn)
})

onUnmounted(() => {
  document.removeEventListener('focusin', onFocusIn)
})
</script>

<template>
  <div class="app-date-field">
    <input
      :id="props.id"
      class="text-control app-date-input"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      spellcheck="false"
      placeholder="YYYY-MM-DD"
      :aria-label="props.label"
      :value="props.modelValue"
      :disabled="props.disabled"
      @input="onInput"
    >
    <button
      ref="trigger"
      type="button"
      class="app-date-trigger"
      :disabled="props.disabled"
      :aria-label="`${props.label}：打开日历`"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="popupId"
      @click="togglePopup"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        :id="popupId"
        ref="popup"
        class="app-date-popup"
        :style="popupStyle"
        role="dialog"
        :aria-label="`${props.label}日历`"
        @keydown="onPopupKeydown"
      >
        <div class="app-date-head">
          <button type="button" class="app-date-nav" aria-label="上个月" @click="shiftMonth(-1)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <span class="app-date-title" role="status">{{ monthTitle }}</span>
          <button type="button" class="app-date-nav" aria-label="下个月" @click="shiftMonth(1)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
        <div class="app-date-weekdays" aria-hidden="true">
          <span v-for="weekday in WEEKDAYS" :key="weekday">{{ weekday }}</span>
        </div>
        <div ref="grid" class="app-date-grid" role="group" :aria-label="monthTitle" @keydown="onGridKeydown">
          <button
            v-for="cell in cells"
            :key="cell.date"
            type="button"
            class="app-date-cell"
            :class="{ 'is-outside': !cell.inMonth, 'is-selected': cell.date === selected }"
            :data-date="cell.date"
            :tabindex="cell.date === focusedDate ? 0 : -1"
            :aria-label="cell.date"
            :aria-pressed="cell.date === selected"
            @click="choose(cell.date)"
          >
            {{ cell.day }}
          </button>
        </div>
        <div class="app-date-foot">
          <button type="button" class="app-date-today" @click="choose(todayIso())">今天</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* 自绘日期字段（AppDateField）：文本输入与日历触发键同一行，月历浮层锚定在字段下方；
   与 AppSelect 同层级（z-index 1000）与同圆角档，选中日占强调色底。 */
.app-date-field {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}
.app-date-input {
  width: 10rem;
  font-variant-numeric: tabular-nums;
}
.app-date-trigger {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
  color: var(--color-desk-muted);
  transition: background-color var(--motion-duration-fast) var(--motion-ease-entrance),
    color var(--motion-duration-fast) var(--motion-ease-entrance);
}
.app-date-trigger svg {
  width: 1rem;
  height: 1rem;
}
.app-date-trigger:not(:disabled):hover {
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-ink);
}
.app-date-trigger:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}
.app-date-popup {
  position: fixed;
  z-index: 1000;
  overflow: auto;
  padding: 0.625rem;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: var(--radius-desk-lg);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-pop);
  color: var(--color-desk-ink);
}
.app-date-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem;
}
.app-date-title {
  font-size: var(--text-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.app-date-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-desk-sm);
  color: var(--color-desk-muted);
}
.app-date-nav svg {
  width: 0.875rem;
  height: 0.875rem;
}
.app-date-nav:hover {
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-ink);
}
.app-date-weekdays,
.app-date-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}
.app-date-weekdays {
  margin-top: 0.375rem;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  text-align: center;
}
.app-date-grid {
  gap: 2px;
  margin-top: 2px;
}
.app-date-cell {
  height: 30px;
  border-radius: var(--radius-desk-sm);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
}
.app-date-cell:hover {
  background: var(--color-desk-surface-subtle);
}
.app-date-cell.is-outside {
  color: var(--color-desk-muted);
  opacity: 0.6;
}
.app-date-cell.is-selected,
.app-date-cell.is-selected:hover {
  background: var(--color-desk-accent);
  color: var(--color-desk-on-accent);
}
.app-date-foot {
  display: flex;
  justify-content: flex-start;
  margin-top: 0.375rem;
}
.app-date-today {
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-desk-sm);
  color: var(--color-desk-accent);
  font-size: var(--text-xs);
  font-weight: 600;
}
.app-date-today:hover {
  background: var(--color-desk-accent-soft);
}
</style>
