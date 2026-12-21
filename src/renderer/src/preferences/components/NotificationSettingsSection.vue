<!-- 会话提醒设置：区分系统接口支持与用户授权，投递结果由系统决定。 -->
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { NoticeAction, NoticeStatus } from '../../../../shared/notification-api'
import type { NotificationPreferences } from '../../../../shared/preferences-api'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'
import type { SelectGroup } from '../../ui/AppSelectList.vue'
import { usePreferencesStore } from '../stores/preferences'

const store = usePreferencesStore()
const isMac = window.desktop?.hasMacNotificationSettings === true
const island = ref<NoticeStatus['island']>('starting')
const descriptions = {
  off: '已关闭',
  starting: '正在连接灵动岛…',
  ready: '已连接。系统通知可用时不重复展开。',
  'no-screen': '未检测到刘海屏幕。打开内置屏幕后会自动恢复。',
  unavailable: '灵动岛未能启动，请重新开启或检查应用安装。'
}
const supported = ref<boolean | null>(null)
const busy = ref(false)
const feedback = ref('')
const systemPermission = ref<NoticeStatus['permission']>('unknown')
const focusPermission = ref<NoticeStatus['focus']>('unknown')
const permissionLabels = { allowed: '已允许', denied: '未允许', ask: '尚未申请', unknown: '状态未知', focused: '专注中' }
let refreshPending = false
let offChanged: (() => void) | undefined

/** 发送请求不等于系统展示成功，失败时仍保留系统设置入口。 */
async function notificationAction(action: NoticeAction): Promise<void> {
  if (busy.value) {
    if (action === 'status') refreshPending = true
    return
  }
  busy.value = true
  feedback.value = ''
  try {
    if (!window.desktop) throw new Error('桌面桥不可用')
    const result = await window.desktop.notificationAction(action)
    systemPermission.value = result.permission
    focusPermission.value = result.focus
    supported.value = result.supported
    island.value = result.island
    feedback.value = result.error ?? (action === 'sample' ? '已请求发送，请查看系统通知中心。' : '')
  } catch {
    feedback.value = action === 'settings' ? '请手动打开系统通知设置。' : '通知操作失败，请检查系统设置后重试。'
  } finally {
    busy.value = false
    if (refreshPending) {
      refreshPending = false
      refresh()
    }
  }
}

/** 系统偏好更改后回到窗口，或收到主进程失败/恢复事件时重新读取。 */
function refresh(): void { void notificationAction('status') }
onMounted(() => {
  offChanged = window.desktop?.onNotificationChanged(refresh)
  window.addEventListener('focus', refresh)
  refresh()
})
onUnmounted(() => {
  offChanged?.()
  window.removeEventListener('focus', refresh)
})

const timingGroups: readonly SelectGroup[] = [{
  options: [
    { value: 'unseen', label: '未查看对应会话时' },
    { value: 'background', label: '应用处于后台时' },
    { value: 'always', label: '始终通知' }
  ]
}]
type Flag = Exclude<keyof NotificationPreferences, 'timing'>
const groups: readonly { title: string; rows: readonly [Flag, string][] }[] = [
  { title: '通知偏好', rows: [['enabled', '启用通知'], ['sound', '通知声音'], ['preview', '显示消息预览']] },
  { title: '通知事件', rows: [['completed', '对话完成'], ['confirmation', '等待确认'], ['question', '等待回答'], ['failed', '执行失败']] },
  { title: '通知方式', rows: [['system', '系统通知']] },
  { title: '灵动岛', rows: [['island', '启用灵动岛'], ['running', '显示运行状态'], ['count', '显示运行中的会话数量'], ['hover', '鼠标悬停展开']] }
]

/** 只接收选择器允许的时机。 */
function setTiming(timing: string): void {
  if (timing === 'unseen' || timing === 'background' || timing === 'always') {
    void store.updateNotifications({ timing })
  }
}
</script>

<template>
  <header>
    <h1 class="text-xl font-semibold tracking-tight">通知</h1>
    <p v-if="store.actionError" role="alert" class="mt-2 text-sm text-desk-danger">{{ store.actionError.message }}</p>
  </header>
  <template v-for="group in groups" :key="group.title">
    <section v-if="group.title !== '灵动岛' || isMac" class="settings-section" :aria-label="group.title">
      <h2 class="settings-section-title">{{ group.title }}</h2>
      <p v-if="group.title === '灵动岛'" class="mt-2 text-sm text-desk-muted" role="status">
        {{ store.notifications.island ? descriptions[island] : descriptions.off }}
      </p>
      <template v-for="[key, label] in group.rows" :key="key">
        <div class="settings-row">
          <span class="text-sm font-medium">{{ label }}</span>
          <div class="segment w-full sm:w-40" role="group" :aria-label="label">
            <AppButton
              v-for="on in [true, false]" :key="String(on)" variant="unstyled" class="segment-option"
              :class="{ 'is-selected': store.notifications[key] === on }"
              :aria-pressed="store.notifications[key] === on"
              :disabled="!store.ready || (group.title === '灵动岛'
                ? (key !== 'island' && !store.notifications.island) || (key === 'count' && !store.notifications.running)
                : key !== 'enabled' && !store.notifications.enabled)"
              @click="store.notifications[key] !== on && store.updateNotifications({ [key]: on })"
            >
              {{ on ? '开' : '关' }}
            </AppButton>
          </div>
        </div>
        <div v-if="key === 'enabled'" class="settings-row">
          <span class="text-sm font-medium">通知时机</span>
          <div class="w-full sm:w-56">
            <AppSelect
              id="notification-timing" label="通知时机" :groups="timingGroups"
              :model-value="store.notifications.timing" :disabled="!store.ready || !store.notifications.enabled"
              @update:model-value="setTiming"
            />
          </div>
        </div>
      </template>
      <div v-if="group.title === '灵动岛' && store.notifications.island" class="settings-row">
        <span class="text-sm text-desk-muted">
          专注状态：{{ permissionLabels[focusPermission] }}。仅在确认未开启专注时主动展开。
        </span>
        <AppButton v-if="focusPermission === 'ask'" :disabled="busy" @click="notificationAction('request-focus')">
          申请读取专注状态
        </AppButton>
      </div>
      <div v-if="group.title === '通知方式'" class="mt-3 flex flex-wrap items-center gap-3">
        <span class="text-sm text-desk-muted">
          {{ supported === false ? '当前系统不支持桌面通知'
            : isMac ? '系统通知权限：' + permissionLabels[systemPermission] : '通知权限和展示方式由系统管理。' }}
        </span>
        <AppButton v-if="isMac && systemPermission === 'ask'" :disabled="busy" @click="notificationAction('request-system')">
          申请通知权限
        </AppButton>
        <AppButton :disabled="busy" @click="notificationAction('settings')">系统设置</AppButton>
        <AppButton
          :disabled="busy || !store.ready || systemPermission === 'denied' || supported === false || !store.notifications.enabled || !store.notifications.system"
          @click="notificationAction('sample')"
        >发送测试通知</AppButton>
        <p v-if="feedback" role="status" class="w-full text-sm text-desk-muted">{{ feedback }}</p>
      </div>
    </section>
  </template>
</template>
