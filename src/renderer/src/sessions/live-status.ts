/**
 * 会话实时运行阶段与 Thinking 意图摘要派生。
 *
 * 纯展示层计算，不修改跨进程协议，也不改变会话控制流：
 * 1. 基于当前轮最后一条助手消息的块状态、扩展交互队列与最后活动时间戳，细化 `isStreaming` 为具体阶段；
 * 2. 在本地零 Token 提取英文 Thinking 的一句中文意图摘要，不改写原始思考正文；
 * 3. 复用 `useTickingNow` 共享刻度，不额外创建轮询或独立定时器。
 */
import { computed, ref, watch } from 'vue'
import type { ComputedRef } from 'vue'
import { storeToRefs } from 'pinia'
import type { ProjectionMessage } from '../../../shared/runtime-api'
import { useRuntimeStore } from './stores/runtime'
import { useExtensionUiStore } from './stores/extension-ui'
import { runtimeStageText } from './runtime-stage-text'
import { useTickingNow } from './clock'

export type LiveStatusPhase =
  | 'idle'
  | 'starting'
  | 'stopping'
  | 'ready'
  | 'thinking'
  | 'running_tool'
  | 'waiting_approval'
  | 'streaming'
  | 'compacting'
  | 'stalled'
  | 'done'
  | 'error'

export interface LiveStatusView {
  readonly phase: LiveStatusPhase
  readonly label: string
  readonly isActive: boolean
  readonly elapsedMs: number | null
}

/** 超过该时长无新消息或工具进度更新时，标记为疑似停滞提醒。 */
const STALL_THRESHOLD_MS = 30_000
/** 一轮结束后短时保留「已完成」状态，供离底浮岛与标题栏过渡。 */
const RECENT_DONE_WINDOW_MS = 12_000
const DIGEST_MAX_CHARS = 42

function truncateText(text: string, maxChars: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim()
  if (cleaned.length <= maxChars) return cleaned
  return `${cleaned.slice(0, maxChars - 1)}…`
}

function extractTargetHint(sentence: string): string | null {
  const backtickMatch = sentence.match(/`([^`]{2,48})`/)
  if (backtickMatch?.[1]) return backtickMatch[1].trim()
  const fileMatch = sentence.match(/\b([\w.-]+\.(?:ts|tsx|vue|js|mjs|css|json|md|py|rs))\b/)
  if (fileMatch?.[1]) return fileMatch[1]
  return null
}

/**
 * 纯本地提取 Thinking 末段当前意图的一句中文摘要。
 * 命中英文工程动作词时映射为简洁中文短句，否则截断返回原文末句。
 */
export function summarizeThinkingIntent(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null

  const lines = trimmed
    .split(/\r?\n/)
    .map(line => line.replace(/^[-*#>\s]+/, '').trim())
    .filter(Boolean)
  if (lines.length === 0) return null

  const lastLine = lines[lines.length - 1]
  // 包含中文时直接截取末句，避免二次改写。
  if (/[\u4e00-\u9fa5]/.test(lastLine)) {
    return truncateText(lastLine, DIGEST_MAX_CHARS)
  }

  const lower = lastLine.toLowerCase()
  const hint = extractTargetHint(lastLine)
  const suffix = hint ? ` ${hint}` : ''

  if (/\b(read|inspect|check|look|view|examine|analyze|understand)\b/.test(lower)) {
    return truncateText(`正在分析${suffix || '相关实现'}…`, DIGEST_MAX_CHARS)
  }
  if (/\b(edit|modify|update|write|refactor|fix|patch|implement|add|create)\b/.test(lower)) {
    return truncateText(`正在调整${suffix || '代码结构'}…`, DIGEST_MAX_CHARS)
  }
  if (/\b(search|find|grep|locate|scan|list)\b/.test(lower)) {
    return truncateText(`正在检索${suffix || '相关引用'}…`, DIGEST_MAX_CHARS)
  }
  if (/\b(run|test|build|lint|typecheck|verify|execute)\b/.test(lower)) {
    return truncateText(`正在准备执行${suffix || '检查步骤'}…`, DIGEST_MAX_CHARS)
  }
  if (/\b(plan|design|compare|decide|choose)\b/.test(lower)) {
    return truncateText('正在收敛实现方案…', DIGEST_MAX_CHARS)
  }

  return truncateText(lastLine, DIGEST_MAX_CHARS)
}

/** 格式化为等宽数字友好的 MM:SS 计时文本。 */
export function formatElapsedClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function resolveStreamingPhase(
  messages: readonly ProjectionMessage[],
  isCompacting: boolean,
  hasPendingDialog: boolean,
  stalled: boolean
): { readonly phase: LiveStatusPhase; readonly label: string } {
  if (hasPendingDialog) {
    return { phase: 'waiting_approval', label: '等待确认' }
  }
  if (isCompacting) {
    return { phase: 'compacting', label: '压缩上下文' }
  }
  if (stalled) {
    return { phase: 'stalled', label: '疑似停滞 · 无新事件' }
  }

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i]
    if (msg.role !== 'assistant') {
      if (msg.role === 'user') break
      continue
    }

    const runningTool = [...msg.toolExecutions]
      .reverse()
      .find(item => item.phase === 'running')
    if (runningTool) {
      return { phase: 'running_tool', label: `执行工具 · ${runningTool.toolName}` }
    }

    const lastBlock = msg.blocks[msg.blocks.length - 1]
    if (lastBlock?.kind === 'thinking') {
      return { phase: 'thinking', label: '思考中' }
    }
    if (lastBlock?.kind === 'text') {
      return { phase: 'streaming', label: '输出中' }
    }
    break
  }

  return { phase: 'streaming', label: '运行中' }
}

/**
 * 为标题栏状态胶囊与离底浮岛提供统一的实时阶段与计时视图。
 * 通过消息尾块特征签名跟踪真实进度，避免无新事件时误判活跃。
 */
export function useSessionLiveStatus(): ComputedRef<LiveStatusView> {
  const runtimeStore = useRuntimeStore()
  const extensionUiStore = useExtensionUiStore()
  const { view: runtimeView, messages } = storeToRefs(runtimeStore)
  const { dialogs } = storeToRefs(extensionUiStore)

  const turnStartedAt = ref<number | null>(null)
  const lastEventAt = ref<number>(Date.now())
  const lastFinishedAt = ref<number | null>(null)
  const lastDurationMs = ref<number | null>(null)

  const isStreaming = computed(() => (
    runtimeView.value.phase === 'ready' && runtimeView.value.snapshot.info?.isStreaming === true
  ))

  const progressSignature = computed(() => {
    const list = messages.value
    const last = list[list.length - 1]
    if (!last) return '0'
    if (last.role !== 'assistant') return `${list.length}:${last.id}:${last.role}`
    const lastBlock = last.blocks[last.blocks.length - 1]
    const blockLen = lastBlock && 'text' in lastBlock ? lastBlock.text.length : 0
    const runningCount = last.toolExecutions.filter(t => t.phase === 'running').length
    return `${list.length}:${last.id}:${last.blocks.length}:${blockLen}:${last.toolExecutions.length}:${runningCount}`
  })

  watch(isStreaming, (active, prev) => {
    const now = Date.now()
    if (active && !prev) {
      turnStartedAt.value = now
      lastEventAt.value = now
      lastFinishedAt.value = null
      lastDurationMs.value = null
    } else if (!active && prev) {
      lastFinishedAt.value = now
      lastDurationMs.value = turnStartedAt.value !== null ? Math.max(0, now - turnStartedAt.value) : null
      turnStartedAt.value = null
    }
  }, { immediate: true })

  watch(progressSignature, () => {
    if (isStreaming.value) {
      lastEventAt.value = Date.now()
    }
  })

  const needsTick = computed(() => (
    isStreaming.value
    || (lastFinishedAt.value !== null && Date.now() - lastFinishedAt.value <= RECENT_DONE_WINDOW_MS)
  ))
  const now = useTickingNow(() => needsTick.value)

  // 完成窗口过期后清理 finishedAt，避免切回页面或重计算时再次触发计时器。
  watch(now, (current) => {
    if (!isStreaming.value && lastFinishedAt.value !== null && current - lastFinishedAt.value > RECENT_DONE_WINDOW_MS) {
      lastFinishedAt.value = null
      lastDurationMs.value = null
    }
  })

  return computed<LiveStatusView>(() => {
    const runtime = runtimeView.value
    if (runtime.phase === 'starting') {
      return { phase: 'starting', label: runtimeStageText(runtime.startupStage).title, isActive: true, elapsedMs: null }
    }
    if (runtime.phase === 'stopping') {
      return { phase: 'stopping', label: 'Pi 关闭中', isActive: false, elapsedMs: null }
    }
    if (runtime.phase === 'failed') {
      return { phase: 'error', label: 'Pi 异常', isActive: false, elapsedMs: null }
    }
    if (runtime.phase !== 'ready') {
      return { phase: 'idle', label: 'Pi 未启动', isActive: false, elapsedMs: null }
    }

    const info = runtime.snapshot.info
    if (info?.isStreaming === true) {
      const stalled = now.value - lastEventAt.value >= STALL_THRESHOLD_MS
      const resolved = resolveStreamingPhase(
        messages.value,
        info.isCompacting === true,
        dialogs.value.length > 0,
        stalled
      )
      const elapsed = turnStartedAt.value !== null ? Math.max(0, now.value - turnStartedAt.value) : null
      return {
        phase: resolved.phase,
        label: resolved.label,
        isActive: true,
        elapsedMs: elapsed
      }
    }

    if (lastFinishedAt.value !== null && now.value - lastFinishedAt.value <= RECENT_DONE_WINDOW_MS) {
      return {
        phase: 'done',
        label: '本轮已完成',
        isActive: false,
        elapsedMs: lastDurationMs.value
      }
    }

    return { phase: 'ready', label: 'Pi 就绪', isActive: false, elapsedMs: null }
  })
}
