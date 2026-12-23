/**
 * 未知工具调用守卫：拦截模型反复调用当前宿主不存在的工具名（如幻觉出的 Task/ToolSearch），避免空转死循环。
 *
 * 两段处理：
 * 1. 工具结果返回 `Tool <name> not found`（且确认为错误结果）时，改写该结果并附上当前可用工具清单与「不要再次调用」的明确说明；
 * 2. 同一未知工具在本轮内第二次出现在助手消息中时，从助手消息里移除该工具调用并附提示，必要时追加一次 steer 提示，
 *    让本轮收敛到正常回复或可用工具，而不是继续空转。用户发起新一轮时清空计数。
 */
import type { ExtensionAPI, ExtensionContext, ExtensionFactory, MessageEndEvent } from '@earendil-works/pi-coding-agent'
import type { AssistantMessage, TextContent, ToolResultMessage } from '@earendil-works/pi-ai'

export const TOOL_CALL_GUARD_EXTENSION_NAME = 'tool-call-guard'

/** 同一未知工具出现多少次后开始改写助手消息：首次错误先补提示，第二次仍调用就拦截。 */
const INTERVENTION_THRESHOLD = 2
/** 未知工具报错的正则：Pi 内核固定文案 `Tool <name> not found`。 */
const UNKNOWN_TOOL_PATTERN = /^Tool (.+?) not found$/

/** 从工具结果内容中读取全部文本块拼接结果。 */
function textOfContent(content: ToolResultMessage['content']): string {
  const parts: string[] = []
  for (const block of content) {
    if (block.type === 'text') parts.push(block.text)
  }
  return parts.join('')
}

/**
 * 当前可用工具名：只列声明的活跃工具，供模型改选正确工具。
 * 读取失败返回 null：调用方必须放行本次处理，不能把异常降级成「没有任何可用工具」。
 */
function activeToolNames(pi: ExtensionAPI): string[] | null {
  try {
    return pi.getActiveTools()
  } catch {
    return null
  }
}

function availableToolNote(names: readonly string[]): string {
  return names.length === 0
    ? '当前没有可用工具。'
    : `当前宿主可用工具：${names.join('、')}。`
}

/** 首次报错时的改写文案：说明工具不存在、不要再调用，并给出可用工具与委派入口。 */
function unknownToolResultText(toolName: string, names: readonly string[]): string {
  const delegateHint = names.includes('delegate_subagent')
    ? '需要委派子代理时只能使用 delegate_subagent（支持 query/research/review/document/custom），不要调用 Task、Agent、ToolSearch、DeferExecuteTool 等其它宿主的工具名。'
    : ''
  return `工具 ${toolName} 在当前宿主不存在，不要再次调用同名工具。${availableToolNote(names)}${delegateHint}`
}

/** 助手消息里去掉指定未知工具调用并附上说明文本；保留其它内容块不变。 */
function stripUnknownToolCalls(message: AssistantMessage, offending: ReadonlySet<string>,
  names: readonly string[]): AssistantMessage | null {
  let removed = false
  const next: AssistantMessage['content'] = []
  for (const block of message.content) {
    if (block.type === 'toolCall' && offending.has(block.name)) {
      removed = true
      continue
    }
    next.push(block)
  }
  if (!removed) return null
  const toolList = [...offending].join('、')
  const note: TextContent = {
    type: 'text',
    text: `已移除对不存在工具 ${toolList} 的重复调用（当前宿主没有这些工具）。${availableToolNote(names)}请改用可用工具或直接回复用户。`
  }
  next.push(note)
  return { ...message, content: next }
}

/** 工具结果分支：只改写内核未知工具错误，避免误伤正常工具输出。 */
function rewriteUnknownToolResult(message: ToolResultMessage,
  names: readonly string[]): { message: ToolResultMessage } | undefined {
  if (message.isError !== true) return undefined
  const match = UNKNOWN_TOOL_PATTERN.exec(textOfContent(message.content).trim())
  if (match === null) return undefined
  const toolName = match[1] ?? 'unknown'
  // 内核未知工具结果的 toolName 就是被调用的工具名；不一致说明是其它来源的文本，不改写。
  if (message.toolName !== toolName) return undefined
  const content: TextContent[] = [{ type: 'text', text: unknownToolResultText(toolName, names) }]
  return { message: { ...message, content } }
}

export function createToolCallGuardExtension(): ExtensionFactory {
  return pi => {
    /** 本轮内各未知工具名出现次数；用户发起新一轮时清零。 */
    const unknownCounts = new Map<string, number>()
    /** 本轮是否已改写过一次助手消息并追加 steer 提示，避免反复改写导致死循环。 */
    let steered = false

    const reset = (): void => {
      unknownCounts.clear()
      steered = false
    }

    /** 助手消息分支：同一未知工具达到阈值后移除该调用并附提示。 */
    const rewriteAssistant = (message: AssistantMessage, active: readonly string[],
      ctx: ExtensionContext): { message: AssistantMessage } | undefined => {
      const activeSet = new Set(active)
      const offending = new Set<string>()
      for (const block of message.content) {
        if (block.type !== 'toolCall' || activeSet.has(block.name)) continue
        const count = (unknownCounts.get(block.name) ?? 0) + 1
        unknownCounts.set(block.name, count)
        if (count >= INTERVENTION_THRESHOLD) offending.add(block.name)
      }
      if (offending.size === 0) return undefined
      const rewritten = stripUnknownToolCalls(message, offending, active)
      if (rewritten === null) return undefined
      if (!steered) {
        steered = true
        // 追加一次隐藏提示，让模型改用可用工具或直接回复，而不是停在被移除调用的空回合上。
        pi.sendMessage({
          customType: 'tool-call-guard.removed.v1',
          content: `上一轮对不存在工具 ${[...offending].join('、')} 的调用已被宿主移除。${availableToolNote(active)}请基于当前可用工具重新完成请求，或直接向用户说明限制。`,
          display: false,
          details: { version: 1 }
        }, { deliverAs: 'steer' })
      } else if (!ctx.isIdle()) {
        // 已经提示过一次仍然重复调用：直接中止本轮，避免继续空转消耗预算。
        ctx.abort()
      }
      return { message: rewritten }
    }

    pi.on('message_end', (event: MessageEndEvent, ctx) => {
      const message = event.message
      // 用户发起新一轮：上一轮的未知工具计数不再沿用。
      if (message.role === 'user') {
        reset()
        return undefined
      }
      if (message.role === 'toolResult') {
        const names = activeToolNames(pi)
        if (names === null) return undefined
        return rewriteUnknownToolResult(message, names)
      }
      if (message.role !== 'assistant') return undefined
      const active = activeToolNames(pi)
      if (active === null) return undefined
      return rewriteAssistant(message, active, ctx)
    })
  }
}
