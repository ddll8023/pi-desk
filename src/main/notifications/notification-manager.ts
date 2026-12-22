/** 筛选并投递系统与灵动岛提醒；点击只传导航意图，切换保护和查看回执由渲染层负责。 */
import { basename } from 'node:path'
import { Notification } from 'electron'
import { permission } from './notification-permissions'
import { NotificationIsland } from './notification-island'
import { NOTICE_OPEN, type NoticeStatus, type NoticeTarget } from '../../shared/notification-api'
import type { SessionRunState } from '../../shared/session-run-api'
import { configStore, sdkRuntime } from '../services'
import { focusMainWindow, mainWindow } from '../window'

const titles = { completed: '对话完成', failed: '执行失败', confirmation: '等待你的确认', question: '等待你的回答' }
const failure = '系统通知发送失败，请检查系统通知权限及应用安装方式。'

interface TurnNotice {
  readonly run: SessionRunState
  readonly preview: string
  readonly current: () => boolean
}

/** 窗口销毁期间不读取失效的原生句柄。 */
function focusedWindow(): boolean {
  return !!mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()
    && mainWindow.isFocused() && mainWindow.isVisible() && !mainWindow.isMinimized()
}

/** 按运行实例追踪仍待处理的请求，前台切换补发快照时不重复提醒。 */
export class NotificationManager {
  private viewed: NoticeTarget | null = null
  private readonly completions = new Map<string, TurnNotice>()
  private readonly latest = new Map<number, symbol>()
  private flushTimer: ReturnType<typeof setTimeout> | undefined
  constructor(private readonly changed: () => void) {}

  /** 后台标签不等于已查看，窗口重新聚焦时再确认。 */
  view(target: NoticeTarget | null): void {
    this.viewed = target
    if (target && focusedWindow()) this.island?.acknowledge(target)
  }

  focus(): void { this.view(this.viewed) }
  private stopped = false
  private error: string | null = null
  private readonly live = new Set<Notification>()
  private readonly waiting = new Map<number, Map<string, Notification | null>>()
  private readonly island = process.platform === 'darwin' ? new NotificationIsland(target => this.navigate(target), () => this.changed()) : null
  private readonly unsubscribe = [
    sdkRuntime.onTurnNotice((run, failed, preview) => {
      const id = JSON.stringify([run.projectPath, run.sessionId])
      this.completions.delete(id)
      const status = sdkRuntime.sessionStatusOfRun(run.runId)
      if (!status || status.sessionId !== run.sessionId) return
      const token = Symbol()
      this.latest.set(run.runId, token)
      // 同一运行实例可以换绑；权限查询、聚合与异步降级都可能跨越下一轮执行。
      const current = (): boolean => {
        const now = sdkRuntime.sessionStatusOfRun(run.runId)
        return this.latest.get(run.runId) === token && now !== null && now.sessionId === run.sessionId
          && now.bindingId === status.bindingId && now.activityVersion === status.activityVersion
      }
      const entry = { run, preview, current }
      if (failed) {
        void this.deliver([entry], 'failed')
        return
      }
      this.completions.set(id, entry)
      this.flushTimer ??= setTimeout(() => {
        this.flushTimer = undefined
        const batch = [...this.completions.values()]
        this.completions.clear()
        void this.deliver(batch, 'completed')
      }, 900)
    }),
    sdkRuntime.onPreviewOnlyChanged(() => this.island?.refresh()),
    sdkRuntime.onRunsChanged(({ runs }) => {
      const active = new Set(runs.map(run => run.runId))
      for (const id of this.latest.keys()) if (!active.has(id)) this.latest.delete(id)
      for (const [key, entry] of this.completions) if (!entry.current()) this.completions.delete(key)
      this.island?.refresh()
      for (const id of this.waiting.keys()) {
        if (!runs.some(run => run.runId === id && run.waitingDialogs > 0)) this.clear(id)
      }
    }),
    sdkRuntime.onExtensionUi(snapshot => {
      const id = snapshot.runId
      if (id == null) return
      const run = sdkRuntime.listRunStates().find(item => item.runId === id)
      if (!run || !snapshot.state.dialogs.length) return this.clear(id)
      const pending = this.waiting.get(id) ?? new Map<string, Notification | null>()
      this.waiting.set(id, pending)
      const keys = new Set<string>()
      for (const dialog of snapshot.state.dialogs) {
        const key = snapshot.runtimeId + ':' + dialog.id
        keys.add(key)
        if (pending.has(key)) continue
        pending.set(key, null)
        void this.deliver([{ run, preview: dialog.title, current: () => pending.has(key) }],
          dialog.method === 'confirm' ? 'confirmation' : 'question', pending, key)
      }
      for (const [key, notice] of pending) {
        if (!keys.has(key)) {
          pending.delete(key)
          notice?.close()
        }
      }
    })
  ]

  private clear(id: number): void {
    const pending = this.waiting.get(id)
    this.waiting.delete(id)
    for (const notice of pending?.values() ?? []) notice?.close()
    pending?.clear()
  }

  async status(): Promise<NoticeStatus> {
    const [system, focus] = await Promise.all([permission(false), permission(true)])
    return { supported: Notification.isSupported(), error: this.error, island: this.island?.status ?? 'off',
      permission: system, focus }
  }

  /** 投递时按通知时机重新判断窗口焦点与会话可见性；「始终通知」不因用户切回会话而跳过。 */
  private async deliver(batch: readonly TurnNotice[], kind: keyof typeof titles,
    pending?: Map<string, Notification | null>, key = ''): Promise<void> {
    if (!batch.length) return
    try {
      const [ui, system] = await Promise.all([configStore.readUiPreferences(), permission(false)])
      const prefs = ui.notifications
      if (this.stopped || !prefs.enabled || !prefs[kind] || (pending && !pending.has(key))) return
      const focused = focusedWindow()
      if (prefs.timing === 'background' && focused) return
      const entries = batch.flatMap(({ run, preview: text, current }) => {
        if (!current()) return []
        const { projectPath, sessionId } = run
        if (!projectPath || !sessionId) return []
        if (prefs.timing === 'unseen' && focused && this.viewed?.sessionId === sessionId
          && this.viewed.projectPath === projectPath) return []
        const status = sdkRuntime.sessionStatusOfRun(run.runId)
        const name = status?.sessionId === sessionId ? status.sessionName?.replace(/\s+/gu, ' ') : null
        const label = basename(projectPath) + ' · ' + (name || '会话 ' + sessionId.slice(0, 8))
        return [{ run, current, label, target: { projectPath, sessionId }, text }]
      })
      const first = entries[0]
      if (!first) return
      const fallback = async (): Promise<void> => {
        if (!prefs.island || !this.island || await permission(true) !== 'allowed') return
        if (!this.stopped && entries.some(entry => entry.current())) this.island.refresh(true)
      }
      if (prefs.island) {
        for (const entry of entries) this.island?.notice(entry.run, titles[kind], false)
      }
      if (!prefs.system || !Notification.isSupported() || system === 'denied') {
        await fallback()
        return
      }
      const many = entries.length > 1
      const detail = prefs.preview ? first.text.replace(/\s+/gu, ' ').trim().slice(0, 60) : ''
      const body = many ? entries.slice(0, 3).map(entry => entry.label).join('、')
        : detail ? first.label + '\n' + detail : first.label
      const notice = this.show(many ? entries.length + ' 个会话已完成' : titles[kind], body,
        prefs.sound, many ? undefined : first.target, fallback)
      pending?.set(key, notice)
    } catch {
      this.error = '无法读取通知配置或会话状态，本次提醒未发送。'
      this.changed()
    }
  }

  /** 手动示例不依赖前台状态，也不读取会话内容。 */
  async sample(): Promise<void> {
    const { notifications } = await configStore.readUiPreferences()
    if (this.stopped || !notifications.enabled || !notifications.system || !Notification.isSupported()) {
      throw new Error('系统通知未启用')
    }
    this.show('pi-desk', '这是一条测试通知。', notifications.sound)
  }

  /** 汇总提醒只唤醒窗口；单条提醒另发会话导航意图，实际查看后才清除失败标记。 */
  private navigate(target?: NoticeTarget): void {
    if (this.stopped || !mainWindow || mainWindow.isDestroyed()) return
    focusMainWindow()
    if (target && mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send(NOTICE_OPEN, target)
    }
  }

  private show(title: string, body: string, sound: boolean, target?: NoticeTarget,
    fallback?: () => Promise<void>): Notification | null {
    let notice: Notification
    try {
      notice = new Notification({ title, body, silent: !sound })
    } catch {
      this.error = failure
      this.changed()
      void fallback?.()
      return null
    }
    this.live.add(notice)
    const release = (): void => { this.live.delete(notice) }
    notice.once('close', release)
    let failed = false
    const fail = (): void => {
      if (failed || this.stopped) return
      failed = true
      this.error = failure
      release()
      this.changed()
      void fallback?.()
    }
    notice.once('failed', fail)
    notice.once('show', () => {
      if (!failed && this.error) {
        this.error = null
        this.changed()
      }
    })
    notice.once('click', () => {
      release()
      this.navigate(target)
    })
    try { notice.show() } catch {
      fail()
      return null
    }
    return notice
  }

  dispose(): void {
    this.stopped = true
    clearTimeout(this.flushTimer)
    this.completions.clear()
    this.latest.clear()
    this.island?.dispose()
    for (const off of this.unsubscribe) off()
    for (const notice of this.live) notice.close()
    this.live.clear()
    this.waiting.clear()
  }
}
