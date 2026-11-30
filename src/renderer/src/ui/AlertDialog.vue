<!-- 确认弹窗：不可逆操作前的二次确认，role 用 alertdialog 让屏幕阅读器紧急播报。
     与内容型 Modal 分开——这里只承载「判」（删 / 清 / 丢弃），不承载「填」，不放输入控件：
     打开时焦点落在取消侧、遮罩点击拦截并给抖动反馈，这两条都会破坏填表流程。
     不自带 Teleport：由 AppDialogHost 或所在页面统一渲染到 body。 -->
<script setup lang="ts">
import { nextTick, onUnmounted, ref, useId, watch } from 'vue'
import AppButton from './AppButton.vue'
import { useDialogFocus } from './use-dialog-focus'

const props = withDefaults(defineProps<{
  /** 弹层由父级常驻挂载，`open` 控制进入/退出与焦点、快捷键生命周期。 */
  readonly open: boolean
  readonly title: string
  readonly description: string
  readonly detail: string
  readonly confirmLabel: string
  /** 状态未就绪或操作进行中时禁止确认。 */
  readonly confirmDisabled?: boolean
}>(), {
  confirmDisabled: false
})

defineSlots<{ body?: () => unknown }>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const panel = ref<HTMLElement | null>(null)
const cancelButton = ref<InstanceType<typeof AppButton> | null>(null)
const titleId = useId()
const descriptionId = useId()
const detailId = useId()

// 默认焦点落安全侧：键盘用户连按 Enter 不会误删。落在取消键而不是面板本身，
// 是为了让「当前焦点在哪」在打开瞬间就被读屏播报出来。
function initialFocus(): HTMLElement | null {
  return (cancelButton.value?.$el as HTMLElement | undefined) ?? null
}

useDialogFocus(() => props.open, panel, initialFocus)

function confirm(): void {
  if (!props.confirmDisabled) emit('confirm')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('cancel')
}

// 遮罩点击不关闭：确认框是最后一道闸，静默关掉会让用户以为点击没生效。
// 抖动是唯一允许的「拒绝」动效，降级偏好下换成无位移的透明度脉冲。
function onOverlayClick(): void {
  const element = panel.value
  if (element === null || typeof element.animate !== 'function') return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const keyframes = reduced
    ? [{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }]
    : [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(0)' }
      ]
  element.animate(keyframes, { duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' })
}

// 打开时接管 Escape；关闭时立即移除，避免同一页面多个实例重复响应。
watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  },
  { immediate: true }
)

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Transition name="dialog-fade">
    <div
      v-if="props.open"
      class="dialog-overlay"
      @click.self="onOverlayClick"
    >
      <Transition name="dialog-panel-motion" appear>
        <div
          ref="panel"
          role="alertdialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="`${descriptionId} ${detailId}`"
          tabindex="-1"
          class="dialog-panel max-w-[400px]"
        >
          <div class="dialog-header">
            <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
          </div>
          <div class="dialog-body">
            <p :id="descriptionId" class="text-sm">{{ description }}</p>
            <p :id="detailId" class="detail-note">{{ detail }}</p>
            <slot name="body" />
          </div>
          <div class="dialog-footer">
            <AppButton ref="cancelButton" @click="emit('cancel')">取消</AppButton>
            <AppButton variant="danger" :disabled="props.confirmDisabled" @click="confirm">
              {{ confirmLabel }}
            </AppButton>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>
