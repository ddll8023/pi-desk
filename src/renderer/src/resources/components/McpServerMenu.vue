<!-- 单行操作菜单，复用锚定浮层定位，关闭后键盘焦点归还触发按钮。 -->
<script setup lang="ts">
import { nextTick, watch } from 'vue'
import { useAnchoredPopup } from '../../ui/anchored-popup'
import type { ActionItem, ServerAction } from '../services/mcp-server-display'

const props = defineProps<{ name: string; items: ActionItem[]; disabled: boolean }>()
const emit = defineEmits<{ action: [id: ServerAction] }>()
const { trigger, popup, isOpen, position, open, close } = useAnchoredPopup({ align: 'end', width: 174 })
watch(() => props.disabled, disabled => { if (disabled) close() })

function dismiss(): void {
  if (close()) trigger.value?.focus({ preventScroll: true })
}
function choose(id: ServerAction): void {
  dismiss()
  emit('action', id)
}
async function show(last = false): Promise<void> {
  if (isOpen.value) return dismiss()
  open()
  await nextTick()
  popup.value?.querySelector<HTMLElement>(last ? 'button:last-child' : 'button')?.focus()
}
function navigate(event: KeyboardEvent): void {
  if (event.key === 'Tab' || event.key === 'Escape') {
    if (event.key === 'Escape') event.preventDefault()
    dismiss()
    return
  }
  const buttons = Array.from(popup.value?.querySelectorAll('button') ?? [])
  if (!buttons.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const index = buttons.findIndex(item => item === document.activeElement)
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
  buttons[next]?.focus()
}
</script>

<template>
  <button ref="trigger" type="button" class="more" aria-haspopup="menu" :aria-expanded="isOpen"
    :aria-label="name + ' 更多操作'" :disabled="disabled" @click.stop="show()" @keydown.down.prevent="show()" @keydown.up.prevent="show(true)">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <circle v-for="x in [4, 10, 16]" :key="x" :cx="x" cy="10" r="1.6" />
    </svg>
  </button>
  <Teleport to="body">
    <div v-if="isOpen" ref="popup" role="menu" :aria-label="name + ' 操作'" class="menu scroll-area"
      :style="{ left: position.left + 'px', top: position.top + 'px', width: position.width + 'px', maxHeight: position.maxHeight + 'px' }"
      @keydown="navigate" @click.stop>
      <button v-for="item in items" :key="item.id" type="button" role="menuitem" tabindex="-1"
        :class="{ remove: item.id === 'remove' }" @click="choose(item.id)">{{ item.label }}</button>
    </div>
  </Teleport>
</template>

<style scoped>
.more { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.5rem; color: var(--color-desk-muted); }
.menu { position: fixed; z-index: 90; overflow-y: auto; padding: 0.3125rem; border-radius: var(--radius-desk-md); border: 1px solid var(--color-desk-line); background: var(--color-desk-surface); box-shadow: var(--shadow-desk-pop); }
.menu button { display: block; width: 100%; padding: 0.4375rem 0.625rem; text-align: left; font-size: 0.8125rem; border-radius: var(--radius-desk-sm); }
.menu button:hover, .menu button:focus-visible, .more:hover, .more[aria-expanded=true] { background: var(--color-desk-accent-soft); }
button { cursor: pointer; }
button:disabled { cursor: default; opacity: 0.5; }
button:focus-visible { outline: 2px solid var(--color-desk-accent); outline-offset: -2px; }
.remove { color: var(--color-desk-danger); border-top: 1px solid var(--color-desk-line); }
</style>
