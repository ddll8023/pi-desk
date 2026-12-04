/** 上一轮改动面以请求级 context 注入：只补文件事实，不改写用户输入，也不往 transcript 追加消息。 */
import type { ExtensionFactory } from '@earendil-works/pi-coding-agent'
import type { SessionActivity, SessionTurnFiles } from '../shared/runtime-api'

/** 请求级消息类型用于识别隐藏的上下文提示，不进入 transcript。 */
const CUSTOM_TYPE = 'runtime.previous-turn-files.v1'

/**
 * 取最近一次有写入的轮次。调用发生在用户轮次的 `before_agent_start`，本轮工具尚未执行，
 * 因此这里取到的必然是已经结束的轮次；更早的无写入轮次不参与。
 */
export function lastTurnWithWrites(view: SessionActivity | null): SessionTurnFiles | null {
  if (view === null) return null
  for (let index = view.turns.length - 1; index >= 0; index -= 1) {
    const turn = view.turns[index]
    if (turn !== undefined && turn.files.length > 0) return turn
  }
  return null
}

/** 截断标记保留在计数里，避免把前若干项读成全部改动；条数上限沿用投影侧口径。 */
function describe(turn: SessionTurnFiles): string {
  const count = turn.files.length
  const lines = [turn.truncated ? `上一轮改动 ${count}+ 个文件` : `上一轮改动 ${count} 个文件`]
  for (const file of turn.files) lines.push(file.label)
  return lines.join('\n')
}

/**
 * 只补改动面，不摘要对话：上一轮正文已在历史消息里，重复注入只增加固定 token 与偏置。
 * 结果在用户轮次开始时固定，并在后续模型请求中追加到消息尾部，避免系统提示前缀变化。
 */
export function createTurnFilesHintExtension(readView: () => SessionActivity | null): ExtensionFactory {
  return pi => {
    let requestHint: string | null = null
    pi.on('before_agent_start', event => {
      requestHint = null
      // 自定义消息触发的运行没有用户轮次，注入会把旧改动挂到无关请求上。
      if (event.messageType !== 'user') return undefined
      const turn = lastTurnWithWrites(readView())
      if (turn !== null) requestHint = describe(turn)
      return undefined
    })
    pi.on('context', event => {
      if (requestHint === null) return undefined
      return {
        messages: [...event.messages, {
          role: 'custom' as const,
          customType: CUSTOM_TYPE,
          content: requestHint,
          display: false,
          details: { requestOnly: true, version: 1 },
          timestamp: Date.now()
        }]
      }
    })
  }
}
