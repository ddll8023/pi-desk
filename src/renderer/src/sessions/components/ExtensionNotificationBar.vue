<!-- Extension notify 浮动通知栈：会话右上角展示渲染 store 过滤后的可见通知（info/warning/error），
     纯文本插值；浮层不参与列布局、不抢焦点，语义色只落在图标上。关闭与自动关闭计时由 store 管理，
     组件只提供手动关闭入口；容器常驻作为播报区，同屏最多展示最新 3 条。 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useExtensionUiStore } from '../stores/extension-ui'
import AppButton from '../../ui/AppButton.vue'

/** 同屏最多展示的通知条数；error 常驻不自动关闭，超出时只保留最新条目，避免堆积覆盖正文。 */
const MAX_VISIBLE_NOTIFICATIONS = 3

const extensionStore = useExtensionUiStore()

const visibleNotifications = computed(() => extensionStore.notifications.slice(-MAX_VISIBLE_NOTIFICATIONS))

/** 存在 error 时用 assertive 播报，其余保持 polite；容器常驻，避免首条随容器同帧插入而不被播报。 */
const liveMode = computed(() =>
  extensionStore.notifications.some(entry => entry.notifyType === 'error') ? 'assertive' : 'polite'
)

/** 通知类型的色调类名。 */
function toneClass(notifyType: string): string {
  if (notifyType === 'error') return 'session-notice-error'
  if (notifyType === 'warning') return 'session-notice-warn'
  return 'session-notice-info'
}

/** 读屏器区分多个关闭键用的级别名。 */
function toneLabel(notifyType: string): string {
  if (notifyType === 'error') return '错误'
  if (notifyType === 'warning') return '警告'
  return '提示'
}
</script>

<template>
  <div class="session-notice-stack" :aria-live="liveMode">
    <TransitionGroup name="session-notice">
      <div
        v-for="entry in visibleNotifications"
        :key="entry.id"
        class="session-notice"
        :class="toneClass(entry.notifyType)"
      >
        <span class="session-notice-icon" aria-hidden="true">
          <svg v-if="entry.notifyType === 'error'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4">
            <circle cx="8" cy="8" r="6.4" />
            <path d="m5.7 5.7 4.6 4.6m0-4.6-4.6 4.6" stroke-linecap="round" />
          </svg>
          <svg v-else-if="entry.notifyType === 'warning'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4">
            <path d="M8 2.4 14 13.2H2L8 2.4Z" stroke-linejoin="round" />
            <path d="M8 6.4v3.4" />
            <circle cx="8" cy="11.4" r="0.8" fill="currentColor" stroke="none" />
          </svg>
          <svg v-else viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4">
            <circle cx="8" cy="8" r="6.4" />
            <path d="M8 7.2v4" />
            <circle cx="8" cy="5" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span class="session-notice-text">{{ entry.message }}</span>
        <AppButton
          variant="ghost"
          class="session-notice-close"
          :aria-label="`关闭${toneLabel(entry.notifyType)}通知：${entry.message}`"
          @click="extensionStore.dismissNotification(entry.id)"
        >
          <template #icon>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <path d="m4.2 4.2 7.6 7.6m0-7.6-7.6 7.6" stroke-linecap="round" />
            </svg>
          </template>
        </AppButton>
      </div>
    </TransitionGroup>
  </div>
</template>
