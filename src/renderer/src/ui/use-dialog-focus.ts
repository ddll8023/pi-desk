/**
 * 弹窗焦点底座：弹层打开时记录触发元素并把焦点移入弹层，`Tab` 在弹层内循环，
 * 关闭时先解除背景 `inert` 再归还焦点——顺序反了 `focus()` 会静默失败。
 *
 * 背景 `inert` 只加在 body 下与弹层同级的节点（弹层经 Teleport 渲染到 body），
 * 并记录本次加过的节点，关闭时只移除自己加过的那部分，避免两个弹层互相解除。
 *
 * `Esc` 不在这里处理：各弹窗的取消语义与回调不同，由组件自己在 keydown 里接。
 * 只负责键盘与背景隔离，不渲染元素、不改视觉。
 */
import { nextTick, onUnmounted, watch, type Ref } from 'vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * @param open 弹层展开状态，用于驱动聚焦、归还与背景隔离的生命周期
 * @param panel 弹层面板节点，`Tab` 循环与背景锁都以它为中心
 * @param initialFocus 打开时的落焦点，缺省退到首个可交互元素，再退到面板本身
 * @param focusOptions 可选聚焦策略，供需要保持背景滚动位置的弹窗使用
 */
export function useDialogFocus(
  open: () => boolean,
  panel: Ref<HTMLElement | null>,
  initialFocus?: () => HTMLElement | null | undefined,
  focusOptions?: FocusOptions
): void {
  const inerted = new Set<HTMLElement>()
  let restoreTo: HTMLElement | null = null

  function focusableItems(): HTMLElement[] {
    const root = panel.value
    if (root === null) return []
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
      .filter(element => element.offsetParent !== null)
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return
    const items = focusableItems()
    if (items.length === 0) {
      event.preventDefault()
      return
    }
    const first = items[0] as HTMLElement
    const last = items[items.length - 1] as HTMLElement
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === panel.value)) {
      event.preventDefault()
      last.focus()
      return
    }
    if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function lockBackground(): void {
    const root = panel.value?.closest('.dialog-overlay') ?? panel.value
    if (root === null || root === undefined) return
    for (const child of Array.from(document.body.children)) {
      if (child === root || child.contains(root) || !(child instanceof HTMLElement)) continue
      // 其它弹层各自管理自己的可交互性：这里只隔离应用根，不互相 inert。
      if (child.classList.contains('dialog-overlay')) continue
      if (child.hasAttribute('inert')) continue
      child.setAttribute('inert', '')
      inerted.add(child)
    }
  }

  function unlockBackground(): void {
    for (const element of inerted) element.removeAttribute('inert')
    inerted.clear()
  }

  watch(open, (isOpen) => {
    if (isOpen) {
      restoreTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
      void nextTick(() => {
        if (!open()) return
        panel.value?.addEventListener('keydown', onKeydown)
        lockBackground()
        const target = initialFocus?.() ?? focusableItems()[0] ?? panel.value
        target?.focus(focusOptions)
      })
      return
    }
    panel.value?.removeEventListener('keydown', onKeydown)
    unlockBackground()
    // 触发元素可能随视图卸载（如切走的会话行），已脱离文档时不再抢焦点。
    if (restoreTo !== null && restoreTo.isConnected) restoreTo.focus(focusOptions)
    restoreTo = null
  }, { immediate: true })

  onUnmounted(() => {
    panel.value?.removeEventListener('keydown', onKeydown)
    unlockBackground()
  })
}
