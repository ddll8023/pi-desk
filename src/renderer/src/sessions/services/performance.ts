/** 页面只记录数值时序。以投影提交和列表更新分别计时，帧回调不代表像素已显示。 */
import { SessionRing, tracePriority, type SessionStage } from '../../../../shared/runtime/performance'
import type { ProjectionMessage } from '../../../../shared/runtime/projection'

interface Position { run: number; binding: number; seq: number; turn: number }
interface Response {
  binding: number
  turn: number
  at: number
  previous: Set<string>
  user?: string
}
const ring = new SessionRing()
const responses = new Map<number, Response>()
const nextReport = new Map<string, number>()
const empty: Position = { run: 0, binding: 0, seq: 0, turn: 0 }
let current = empty
let visible: (() => boolean) | undefined
let waitingSince = 0
let frame = 0

/** 同类低优先级事件限频，停滞由未完成水位触发一次，不能被长任务压掉。 */
export function sample(stage: SessionStage, value = 0, run = current.run, binding = current.binding,
  seq = current.seq, turn = run === current.run && binding === current.binding ? current.turn : 0): void {
  const now = Date.now()
  ring.push([stage, now, run, binding, seq, Math.max(0, Math.round(value)), turn])
  const priority = tracePriority(stage)
  if (!priority) return
  if (priority === 1) {
    const key = stage + ':' + run + ':' + binding
    if (now < (nextReport.get(key) ?? 0)) return
    if (nextReport.size >= 128) nextReport.clear()
    nextReport.set(key, now + 3000)
  }
  try { window.desktop?.reportSessionTrace?.(ring.snapshot()) } catch { /* 窗口关闭时放弃报告。 */ }
}

/** 同一实例只允许一个直接发送；迟到的取消不能清除新轮次。 */
export function beginResponse(run: number, binding: number, turn: number, at: number,
  previous: readonly string[]): () => void {
  const token: Response = { binding, turn, at, previous: new Set(previous) }
  responses.set(run, token)
  return () => {
    if (responses.get(run) !== token) return
    responses.delete(run)
    sample('cancel', Date.now() - at, run, binding, 0, turn)
  }
}

/** 退场不取消后台首字统计；释放或换代才移除。 */
export function selectProjection(run: number | null, binding: number | null, seq = 0): void {
  waitingSince = 0
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  if (run !== null && binding !== null) {
    const token = responses.get(run)
    if (token && token.binding !== binding) responses.delete(run)
    current = { run, binding, seq, turn: responses.get(run)?.turn ?? 0 }
  } else current = empty
}

export function pruneResponses(active: ReadonlySet<number>): void {
  for (const run of responses.keys()) if (!active.has(run)) responses.delete(run)
  if (!active.has(current.run)) selectProjection(null, null)
}

/** 快照、前台增量、后台分片共用同一首字边界；只认新用户消息后、本轮内的助手正文。 */
export function applied(run: number, binding: number, seq: number, messages: readonly ProjectionMessage[],
  foreground: boolean, affectsList = true): void {
  const token = responses.get(run)
  const response = token?.binding === binding ? token : undefined
  const same = current.run === run && current.binding === binding
  const turn = response?.turn ?? (same ? current.turn : 0)
  if (foreground) {
    if (!same) selectProjection(run, binding)
    current = { run, binding, seq, turn }
    if (affectsList && visible?.() && !globalThis.document?.hidden && waitingSince === 0) waitingSince = Date.now()
  }
  sample('apply', 0, run, binding, seq, turn)
  if (!response) return
  if (!response.user) {
    const user = messages.find(message => message.role === 'user' && !response.previous.has(message.id))
    if (!user) return
    response.user = user.id
    response.previous.clear()
  }
  const index = messages.findIndex(message => message.id === response.user)
  if (index < 0) return
  for (let i = index + 1; i < messages.length; i++) {
    const message = messages[i]
    if (!message) continue
    if (message.role === 'user') {
      responses.delete(run)
      break
    }
    if (message.role !== 'assistant' || !message.blocks.some(block => block.kind === 'text' && block.text.length)) continue
    responses.delete(run)
    const elapsed = Date.now() - response.at
    sample('first-text', elapsed, run, binding, seq, turn)
    if (elapsed >= 3000) sample('slow-first', elapsed, run, binding, seq, turn)
    break
  }
}

/** 只有当前绑定的列表更新能结束等待；同帧多次提交采用最新序号。 */
export function viewUpdated(run: number | null, binding: number | null): void {
  if (run !== current.run || binding !== current.binding) return
  // 主线程阻塞时 post 回调可能先于已到期的定时器运行，仍要记录这次迟到。
  if (waitingSince > 0 && Date.now() - waitingSince >= 3000 && !document.hidden && visible?.()) {
    sample('render-lag', Date.now() - waitingSince)
  }
  waitingSince = 0
  sample('vue')
  if (frame || document.hidden || typeof requestAnimationFrame !== 'function') return
  const start = performance.now()
  frame = requestAnimationFrame(() => {
    frame = 0
    const duration = performance.now() - start
    if (!document.hidden && visible?.()) sample(duration >= 200 ? 'frame-gap' : 'frame', duration)
  })
}

/** 只监视已经提交给可见列表的更新，不依赖下一批到达，也不对模型等待计时。 */
export function observeSession(isVisible: () => boolean): () => void {
  visible = isVisible
  const observer = typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('longtask')
    ? new PerformanceObserver(list => {
      if (!document.hidden && isVisible()) for (const entry of list.getEntries()) {
        if (entry.duration >= 50) sample('long-task', entry.duration)
      }
    }) : undefined
  observer?.observe({ type: 'longtask' })
  const timer = setInterval(() => {
    if (document.hidden || !isVisible()) waitingSince = 0
    else if (waitingSince > 0 && Date.now() - waitingSince >= 3000) {
      sample('render-lag', Date.now() - waitingSince)
      waitingSince = -1
    }
  }, 500)
  return () => {
    observer?.disconnect()
    clearInterval(timer)
    if (visible !== isVisible) return
    visible = undefined
    waitingSince = 0
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }
}
