/** macOS 刘海面板适配：仅经匿名管道发送用于展示的短标签，导航在主进程解析。 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { basename, join } from 'node:path'
import { createInterface } from 'node:readline'
import { app } from 'electron'
import type { NoticeTarget, NoticeStatus } from '../../shared/notification-api'
import type { NotificationPreferences } from '../../shared/preferences-api'
import type { SessionRunState } from '../../shared/session-run-api'
import { configStore, sdkRuntime } from '../services'

interface Marker {
  readonly sessionId: string
  readonly state: string
  readonly timer?: ReturnType<typeof setTimeout> | undefined
}

/** 运行状态直接读取注册表，只暂存提醒标记，不接管任务生命周期。 */
export class NotificationIsland {
  private child: ChildProcessWithoutNullStreams | null = null
  private prefs?: NotificationPreferences
  private readonly targets = new Map<number, NoticeTarget>()
  private streaming = new Set<number>()
  private readonly markers = new Map<number, Marker>()
  private readonly off: () => void
  private disposed = false
  private retry: ReturnType<typeof setTimeout> | undefined
  private stable: ReturnType<typeof setTimeout> | undefined
  private attempts = 0
  private state: NoticeStatus['island'] = 'off'
  get status(): NoticeStatus['island'] { return this.state }
  private set status(value: NoticeStatus['island']) {
    if (value === this.state) return
    this.state = value
    this.changed()
  }

  constructor(private readonly navigate: (target: NoticeTarget) => void, private readonly changed: () => void) {
    this.off = configStore.onNotificationPreferences(prefs => this.configure(prefs))
    void configStore.readUiPreferences().then(ui => {
      if (!this.prefs && !this.disposed) this.configure(ui.notifications)
    }).catch(() => { this.status = 'unavailable' })
  }

  private configure(prefs: NotificationPreferences): void {
    this.prefs = prefs
    if (!prefs.island) {
      this.stop()
      return
    }
    if (!this.child && !this.retry && this.attempts < 3) this.start()
    this.refresh()
  }

  /** 管道拥塞时仅记录刷新意图；恢复后从当前状态重建，不重放过期展开指令。 */
  private blocked = false
  private dirty = false
  private readonly drain = (): void => {
    this.blocked = false
    if (this.dirty) {
      this.dirty = false
      this.refresh()
    }
  }

  private start(): void {
    const path = app.isPackaged ? join(process.resourcesPath, 'bin', 'pi-island')
      : join(app.getAppPath(), 'out', 'notification-island', 'pi-island')
    this.status = 'starting'
    const child = spawn(path, [], { stdio: 'pipe', env: { PATH: '/usr/bin:/bin' } })
    this.child = child
    const lost = (): void => {
      if (this.child !== child) return
      child.stdin.off('drain', this.drain)
      this.blocked = this.dirty = false
      this.child = null
      clearTimeout(this.stable)
      this.status = 'unavailable'
      if (!this.disposed && this.prefs?.island && this.attempts < 3) {
        const delay = 1000 * 2 ** this.attempts++
        this.status = 'starting'
        this.retry = setTimeout(() => {
          this.retry = undefined
          if (!this.disposed && this.prefs?.island && !this.child) this.start()
        }, delay)
      }
      if (child.pid && child.exitCode === null) child.kill()
    }
    child.once('error', lost)
    child.once('exit', lost)
    child.stdin.on('error', lost)
    child.stderr.resume()
    createInterface({ input: child.stdout }).on('line', line => {
      if (this.child !== child) return
      if (line === 'ready' || line === 'no-screen') {
        clearTimeout(this.stable)
        this.stable = setTimeout(() => { this.attempts = 0 }, 30000)
        this.status = line
        this.refresh()
      } else if (/^open:\d+$/.test(line)) {
        const id = Number(line.slice(5))
        const target = this.targets.get(id)
        if (!target) return
        this.navigate(target)
      }
    })
  }

  /** 从侧栏、系统通知或灵动岛进入同一会话时统一清除失败标记。 */
  acknowledge(target: NoticeTarget): void {
    for (const [id, entry] of this.targets) {
      if (entry.projectPath === target.projectPath && entry.sessionId === target.sessionId
        && this.markers.get(id)?.state === '执行失败') {
        this.clear(id)
        this.refresh()
        return
      }
    }
  }

  private clear(id: number): void {
    clearTimeout(this.markers.get(id)?.timer)
    this.markers.delete(id)
  }

  /** 成功标记短暂停留，失败标记保留至查看或重新运行。 */
  notice(run: SessionRunState, state: string, alert: boolean): void {
    if (!this.prefs?.island || !run.sessionId) return
    this.clear(run.runId)
    const marker: Marker = { sessionId: run.sessionId, state,
      timer: state === '对话完成' ? setTimeout(() => {
        this.clear(run.runId)
        this.refresh()
      }, 4000) : undefined }
    this.markers.set(run.runId, marker)
    this.refresh(alert)
  }

  /** 等待优先，其次为异常、完成和运行；只使用本次快照中可导航的目标。 */
  refresh(alert = false): void {
    const prefs = this.prefs
    if (!this.child || !prefs) return
    this.targets.clear()
    const items: { id: number; label: string; project?: string; state: string; priority: number }[] = []
    const projects = new Set<string>()
    const titles = new Set<string>()
    const duplicates = new Set<string>()
    const runs = sdkRuntime.listRunStates()
    const streaming = new Set(runs.filter(run => run.isStreaming).map(run => run.runId))
    for (const id of streaming) if (!this.streaming.has(id) && !this.markers.get(id)?.state.startsWith('等待')) this.clear(id)
    this.streaming = streaming
    for (const [id, marker] of this.markers) {
      const run = runs.find(item => item.runId === id && item.sessionId === marker.sessionId)
      if (!run || !prefs.enabled || (marker.state.startsWith('等待') && !run.waitingDialogs)
        || (marker.state === '执行失败' && !prefs.failed) || (marker.state === '对话完成' && !prefs.completed)) this.clear(id)
    }
    for (const run of runs) {
      const { projectPath, sessionId, runId: id } = run
      if (!projectPath || !sessionId) continue
      const marker = this.markers.get(id)
      let state = marker?.state ?? ''
      if (run.waitingDialogs > 0) {
        const dialogs = sdkRuntime.getExtensionUiSnapshot(id).state.dialogs
        if (!prefs.enabled) continue
        if (prefs.confirmation && dialogs.some(item => item.method === 'confirm')) state = '等待确认'
        else if (prefs.question && dialogs.some(item => item.method !== 'confirm')) state = '等待回答'
        else continue
      } else if (!state && prefs.running && run.isStreaming) state = '执行中'
      if (!state) continue
      this.targets.set(id, { projectPath, sessionId })
      const session = sdkRuntime.sessionStatusOfRun(id)
      const label = (session?.sessionId === sessionId && session.sessionPreview?.trim()) || '未命名会话'
      projects.add(projectPath)
      if (titles.has(label)) duplicates.add(label)
      titles.add(label)
      items.push({ id, label, state,
        priority: state.startsWith('等待') ? 0 : state === '执行失败' ? 1 : state === '对话完成' ? 2 : 3 })
    }
    for (const item of items) {
      if (projects.size === 1 && !duplicates.has(item.label)) continue
      const target = this.targets.get(item.id)
      if (target) item.project = Array.from(basename(target.projectPath)).slice(0, 24).join('').replace(/\s+/gu, ' ')
    }
    items.sort((a, b) => a.priority - b.priority)
    const input = this.child.stdin
    if (!input.writable) return
    if (this.blocked) {
      this.dirty = true
      return
    }
    if (!input.write(JSON.stringify({ items, count: prefs.count, hover: prefs.hover, alert }) + '\n')) {
      this.blocked = true
      input.once('drain', this.drain)
    }
  }

  private stop(): void {
    clearTimeout(this.retry)
    clearTimeout(this.stable)
    this.retry = undefined
    this.attempts = 0
    const child = this.child
    this.child = null
    this.status = 'off'
    child?.stdin.off('drain', this.drain)
    this.blocked = this.dirty = false
    child?.stdin.end()
    this.targets.clear()
    for (const id of this.markers.keys()) this.clear(id)
  }

  dispose(): void {
    this.disposed = true
    this.off()
    this.stop()
  }
}
