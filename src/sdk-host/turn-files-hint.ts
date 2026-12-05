/** 上一轮改动面在用户轮次开始时以隐藏消息追加：只补文件事实，不改写用户输入，也不在请求间改写或移动历史消息。 */
import type { ExtensionFactory } from '@earendil-works/pi-coding-agent'
import type { SessionActivity, SessionTurnFiles } from '../shared/runtime-api'

/** 隐藏的上下文提示类型，在用户轮次开始时追加到分支后保持原地，不随工具循环挪动。 */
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
 * 在用户轮次开始时作为隐藏消息追加到分支并保持原地，避免系统提示前缀变化或破坏增量缓存。
 */
export function createTurnFilesHintExtension(readView: () => SessionActivity | null): ExtensionFactory {
  return pi => {
    pi.on('before_agent_start', event => {
      // 自定义消息触发的运行没有用户轮次，注入会把旧改动挂到无关请求上。
      if (event.messageType !== 'user') return undefined
      const turn = lastTurnWithWrites(readView())
      if (turn === null) return undefined
      return {
        message: {
          customType: CUSTOM_TYPE,
          content: describe(turn),
          display: false,
          details: { version: 1 }
        }
      }
    })
  }
}
