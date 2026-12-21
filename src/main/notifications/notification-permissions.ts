/** 仅在 macOS 主进程读取自身权限，不把接口可用性当作授权。 */
import { app } from 'electron'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import type { NoticePermission } from '../../shared/notification-api'

interface NativePermissions {
  query(focus: boolean, request: boolean, done: (state: unknown) => void): void
}

/** 加载失败或系统没有在时限内响应时保持未知。 */
export function permission(focus: boolean, request = false): Promise<NoticePermission> {
  if (process.platform !== 'darwin') return Promise.resolve('unknown')
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve('unknown'), request ? 60000 : 1500)
    const done = (state: unknown): void => {
      clearTimeout(timer)
      resolve(state === 'ask' || state === 'denied' || state === 'allowed'
        || (focus && state === 'focused') ? state : 'unknown')
    }
    try {
      const path = app.isPackaged ? join(process.resourcesPath, 'bin', 'permissions.node')
        : join(app.getAppPath(), 'out', 'notification-island', 'permissions.node')
      const native: NativePermissions = createRequire(process.execPath)(path)
      native.query(focus, request, done)
    } catch { done('unknown') }
  })
}
