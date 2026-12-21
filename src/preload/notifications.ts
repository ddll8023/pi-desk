/** 仅转发可信通知动作及校验后的导航目标。 */
import { ipcRenderer, type IpcRendererEvent } from 'electron'
import { NOTICE_CHANGED, NOTICE_CHANNEL, NOTICE_OPEN, type NoticePermission, isNoticeTarget, type NotificationApi } from '../shared/notification-api'

/** 不接受未知的原生授权枚举。 */
function validPermission(value: unknown): value is NoticePermission {
  return value === 'allowed' || value === 'denied' || value === 'ask' || value === 'unknown' || value === 'focused'
}

export const notificationsApi: NotificationApi = {
  hasMacNotificationSettings: process.platform === 'darwin',
  onNotificationChanged(listener) {
    const changed = (): void => listener()
    ipcRenderer.on(NOTICE_CHANGED, changed)
    return () => ipcRenderer.removeListener(NOTICE_CHANGED, changed)
  },
  async notificationAction(action) {
    if (!['sample', 'settings', 'status', 'request-focus', 'request-system'].includes(action)) throw new Error('无效的通知操作')
    const result: unknown = await ipcRenderer.invoke(NOTICE_CHANNEL, action)
    if (typeof result !== 'object' || !result || !('supported' in result) || typeof result.supported !== 'boolean'
      || !('permission' in result) || !validPermission(result.permission)
      || !('focus' in result) || !validPermission(result.focus)
      || !('island' in result) || !(result.island === 'off' || result.island === 'starting'
        || result.island === 'ready' || result.island === 'no-screen' || result.island === 'unavailable')
      || !('error' in result) || !(result.error === null || typeof result.error === 'string')) {
      throw new Error('通知状态无效')
    }
    return { supported: result.supported, error: result.error, island: result.island,
      permission: result.permission, focus: result.focus }
  },
  async reportViewedSession(target) {
    await ipcRenderer.invoke(NOTICE_CHANNEL, 'view', target)
  },
  onNotificationOpen(listener) {
    const receive = (_event: IpcRendererEvent, target: unknown): void => {
      if (isNoticeTarget(target)) listener(target)
    }
    ipcRenderer.on(NOTICE_OPEN, receive)
    return () => ipcRenderer.removeListener(NOTICE_OPEN, receive)
  }
}
