/** 进程内仅保留数值环；异常时串行异步落盘，不阻塞消息与确认。 */
import { app } from 'electron'
import { appendFile, mkdir, rename, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { SessionRing, tracePriority, type SessionSample, type SessionStage } from '../../shared/runtime/performance'

const recent = new SessionRing()
interface Progress {
  binding: number
  ack: number
  sent: number
  timer: ReturnType<typeof setTimeout> | null
  reported: boolean
}

interface Incident {
  id: number
  at: number
  priority: number
  main: SessionSample[]
  page: readonly SessionSample[]
}

const progress = new Map<number, Progress>()
const pending = new Map<string, Incident>()
const lastIncident = new Map<string, { id: number; at: number }>()
let writing = false
let scheduled = false
let serial = Date.now()

/** 解绑或宿主退出后不再报告旧批次；已收集的异常仍允许异步写完。 */
export function releaseProgress(run: number): void {
  const state = progress.get(run)
  if (state?.timer) clearTimeout(state.timer)
  progress.delete(run)
}

/** 第一个未确认批次启动计时。只有确认推进才重新计时，不需要后续批次触发。 */
function monitor(run: number, state: Progress): void {
  if (state.timer || state.reported || state.sent <= state.ack) return
  state.timer = setTimeout(() => {
    state.timer = null
    if (progress.get(run) !== state || state.ack >= state.sent) return
    state.reported = true
    recent.push(['ack-lag', Date.now(), run, state.binding, state.sent, state.ack, 0])
    enqueue(run, state.binding, 3, [])
  }, 3000)
  state.timer.unref()
}

/** 记录主进程水位；迟到的旧代确认不改变当前计时器。 */
export function recordSession(stage: SessionStage, run = 0, binding = 0, seq = 0, value = 0): void {
  recent.push([stage, Date.now(), run, binding, seq, value, 0])
  if (!run || (stage !== 'forward' && stage !== 'ack')) return
  let state = progress.get(run)
  if (!state || state.binding !== binding) {
    if (stage === 'ack') return
    releaseProgress(run)
    state = { binding, ack: 0, sent: 0, timer: null, reported: false }
    progress.set(run, state)
  }
  if (stage === 'ack') {
    if (seq <= state.ack) return
    state.ack = seq
    if (state.timer) clearTimeout(state.timer)
    state.timer = null
    state.reported = false
  } else state.sent = Math.max(state.sent, seq)
  monitor(run, state)
}

/** 最后一项是本次上报触发点，不从整环中误取上一轮的异常。 */
export function saveSessionTrace(page: readonly SessionSample[]): void {
  const trigger = page[page.length - 1]
  if (!trigger) return
  const priority = tracePriority(trigger[0])
  if (priority) enqueue(trigger[2], trigger[3], priority, page)
}

/** 同绑定三秒内合并；已经写出的事件以同一编号追加补充记录，避免重写整份日志。 */
function enqueue(run: number, binding: number, priority: number, page: readonly SessionSample[]): void {
  const key = run + ':' + binding
  const now = Date.now()
  const previous = lastIncident.get(key)
  const queued = pending.get(key)
  if (queued) {
    if (page.length) {
      // 新报告的环可能已经覆盖旧触发点，合并时单独保留异常并限制总量。
      const triggers = queued.page.filter(row => tracePriority(row[0]) > 0 && !page.some(next =>
        next[0] === row[0] && next[1] === row[1] && next[2] === row[2] && next[3] === row[3]))
      const kept = triggers.slice(-32)
      queued.page = [...kept, ...page.slice(kept.length - 512)]
    }
    if (priority >= queued.priority) queued.main = recent.snapshot()
    queued.priority = Math.max(priority, queued.priority)
  } else {
    // 限制异常风暴下的暂存量，满时优先保留停滞报告。
    if (pending.size >= 32) {
      const victim = [...pending].sort((a, b) => a[1].priority - b[1].priority)[0]
      if (!victim || victim[1].priority > priority) return
      pending.delete(victim[0])
    }
    const id = previous && now - previous.at <= 3000 ? previous.id : ++serial
    pending.set(key, { id, at: now, priority, main: recent.snapshot(), page })
    if (lastIncident.size >= 128) lastIncident.delete(lastIncident.keys().next().value ?? '')
    lastIncident.set(key, { id, at: now })
  }
  if (writing || scheduled) return
  scheduled = true
  setTimeout(() => { scheduled = false; void drain() }, 150).unref()
}

/** 写盘期间的补交继续进入有界队列；失败不阻断下一条。 */
async function drain(): Promise<void> {
  writing = true
  try {
    while (pending.size) {
      const item = pending.entries().next().value
      if (!item) break
      pending.delete(item[0])
      await writeTrace(item[1]).catch(() => undefined)
    }
  } finally { writing = false }
}

/** 只轮转本模块独占的三个文件。 */
async function writeTrace(incident: Incident): Promise<void> {
  const line = JSON.stringify(incident) + '\n'
  const dir = join(app.getPath('userData'), 'logs')
  const path = join(dir, 'session-performance.log')
  await mkdir(dir, { recursive: true })
  const missing = (error: NodeJS.ErrnoException): number => {
    if (error.code !== 'ENOENT') throw error
    return 0
  }
  const size = await stat(path).then(info => info.size, missing)
  if (size + Buffer.byteLength(line) > 2 * 1024 * 1024) {
    await rename(path + '.1', path + '.2').catch(missing)
    await rename(path, path + '.1')
  }
  await appendFile(path, line, 'utf8')
}
