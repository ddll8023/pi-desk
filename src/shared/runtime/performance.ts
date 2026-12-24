/** 会话性能事件只允许固定阶段和数值，不接收任意日志文本。 */
const stages = ['submit', 'prepared', 'accepted', 'receive', 'apply', 'snapshot', 'switch', 'switch-ms',
  'projection-restore', 'history-load', 'retry',
  'vue', 'frame', 'markdown', 'math', 'layout', 'long-task', 'frame-gap', 'render-lag',
  'cancel', 'first-text', 'slow-first', 'ack-lag', 'start', 'warm', 'cold', 'host', 'forward', 'ack', 'resync'] as const
export type SessionStage = typeof stages[number]
export type SessionSample = readonly [SessionStage, number, number, number, number, number, number]

/** 停滞优先于慢首字和普通耗时，彼此不共享限流窗口。 */
export function tracePriority(stage: SessionStage): number {
  if (stage === 'render-lag' || stage === 'ack-lag') return 3
  if (stage === 'slow-first') return 2
  return stage === 'frame-gap' || stage === 'long-task' ? 1 : 0
}

/** 固定元组顺序：阶段、时间戳、实例、绑定、序号、耗时或计数、提交轮次（0 表示未知）。 */
export function isSessionTrace(value: unknown): value is SessionSample[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 512 && value.every(row =>
    Array.isArray(row) && row.length === 7 && stages.some(stage => stage === row[0])
    && [1, 2, 3, 4, 5, 6].every(i => Number.isSafeInteger(row[i]) && row[i] >= 0))
}

/** 两端均只保留最近 512 条，正常写入不移动历史数组。 */
export class SessionRing {
  private readonly rows: SessionSample[] = []
  private cursor = 0

  push(row: SessionSample): void {
    this.rows[this.cursor] = row
    this.cursor = (this.cursor + 1) % 512
  }

  snapshot(): SessionSample[] {
    return this.rows.slice(this.cursor).concat(this.rows.slice(0, this.cursor))
  }
}
