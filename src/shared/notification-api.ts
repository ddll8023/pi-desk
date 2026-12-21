/** 系统提醒的受限桌面接口，不允许页面自定义投递内容或外部地址。 */
export const NOTICE_CHANNEL = 'desktop:notice'
export const NOTICE_OPEN = 'desktop:notice-open'
export interface NoticeTarget { readonly projectPath: string; readonly sessionId: string }
export const NOTICE_CHANGED = 'desktop:notice-changed'
export type NoticePermission = 'unknown' | 'ask' | 'allowed' | 'denied' | 'focused'
export interface NoticeStatus {
  readonly permission: NoticePermission
  readonly focus: NoticePermission
  readonly supported: boolean
  readonly error: string | null
  readonly island: 'off' | 'starting' | 'ready' | 'no-screen' | 'unavailable'
}
export type NoticeAction = 'request-system' | 'request-focus' | 'status' | 'sample' | 'settings'

/** 点击目标和可见性上报使用同一身份。 */
export function isNoticeTarget(value: unknown): value is NoticeTarget {
  return typeof value === 'object' && value !== null
    && 'projectPath' in value && typeof value.projectPath === 'string' && value.projectPath.length > 0
    && 'sessionId' in value && typeof value.sessionId === 'string' && value.sessionId.length > 0
}

export interface NotificationApi {
  /** 来自预加载进程的固定平台标识，不代表辅助进程已连接。 */
  readonly hasMacNotificationSettings: boolean
  onNotificationChanged(listener: () => void): () => void
  notificationAction(action: NoticeAction): Promise<NoticeStatus>
  reportViewedSession(target: NoticeTarget | null): Promise<void>
  onNotificationOpen(listener: (target: NoticeTarget) => void): () => void
}
