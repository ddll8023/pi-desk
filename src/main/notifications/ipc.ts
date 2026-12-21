/** 通知设置只开放固定操作，禁止将渲染层输入作为 URL 或通知正文。 */
import { app, ipcMain, shell } from 'electron'
import { permission } from './notification-permissions'
import { mainWindow } from '../window'
import { NOTICE_CHANGED, NOTICE_CHANNEL, isNoticeTarget } from '../../shared/notification-api'
import { handle, isTrustedCaller } from '../ipc/dispatch'
import { NotificationManager } from './notification-manager'

/** 与主窗口生命周期一起释放事件订阅。 */
export function registerNotificationHandlers(pageUrl: string): () => void {
  const manager = new NotificationManager(() => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send(NOTICE_CHANGED)
    }
  })
  const focus = (): void => manager.focus()
  app.on('browser-window-focus', focus)
  handle(NOTICE_CHANNEL, async (event, action, target) => {
    if (!isTrustedCaller(event, pageUrl)) throw new Error('通知请求来源无效')
    if (action === 'view' && (target === null || isNoticeTarget(target))) {
      manager.view(target)
      return
    }
    if (action === 'request-system' || action === 'request-focus') {
      if (process.platform !== 'darwin') throw new Error('当前平台请使用系统设置')
      await permission(action === 'request-focus', true)
    } else if (action === 'settings') {
      const url = process.platform === 'darwin'
        ? 'x-apple.systempreferences:com.apple.Notifications-Settings.extension'
        : process.platform === 'win32' ? 'ms-settings:notifications' : null
      if (!url) throw new Error('请手动打开系统通知设置')
      await shell.openExternal(url)
    } else if (action === 'sample') await manager.sample()
    else if (action !== 'status') throw new Error('不支持的通知操作')
    return manager.status()
  })
  return () => {
    ipcMain.removeHandler(NOTICE_CHANNEL)
    app.off('browser-window-focus', focus)
    manager.dispose()
  }
}
