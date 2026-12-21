<!-- 一轮对话：用户消息始终可见，回答与压缩记录由会话阅读状态控制展开；耗时和用量仅作次要信息。
     连续的纯过程消息统一默认收拢为无框画布流工作过程入口：运行态展示呼吸星芒、高对比标题呼吸与头部扫光、动词滚入、折叠态实时思考渐隐预览窗与展开态能量光束导轨；无实时摘要时仅由右侧胶囊显示耗时或统计，完成后默认收起以突出最终回答正文。
     含交付卡片的响应不进过程抽屉：卡片是成果，收进折叠区就变成必须先展开才能点的隐藏项。
     折叠状态不在这里持有：开合由消息列表按会话写入 session-view，本组件只渲染给定状态并发出开合意图，因此定位与状态隔离都在同一处处理。
     卡片的手动展开（思考、工具、技能、压缩摘要）只原样向上转发，滚动位置与跟随仍由消息列表决定。 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { HistoryChunk } from '../../../../shared/runtime-api'
import type { HistoryTurnState } from '../stores/runtime'
import HistoryLoadSentinel from './HistoryLoadSentinel.vue'
import type { ChatMessageView, ChatTurnView } from '../chat-view'
import { formatDuration, useTickingNow } from '../clock'
import { summarizeThinkingIntent, useSessionLiveStatus } from '../live-status'
import { formatTokens } from '../usage-format'
import ChatMessageItem from './ChatMessageItem.vue'
import { usePreferencesStore } from '../../preferences/stores/preferences'
import { useSessionBranchStore } from '../stores/session-branch'
import TurnBranchSwitcher from './TurnBranchSwitcher.vue'

const props = defineProps<{
  readonly turn: ChatTurnView
  /** 该轮 AI 内容是否展开；用户消息与摘要行始终渲染。 */
  readonly expanded: boolean
  /** 是否为当前轮（最后一轮）：当前轮展开时不显示摘要行，不给回答正文多加一层标题。 */
  readonly current: boolean
  readonly running?: boolean
  readonly actionsDisabled?: boolean
  /** 动作栏不可用的原因；禁用时替换默认 tooltip。 */
  readonly disabledReason?: string | null
  readonly detail?: HistoryTurnState | undefined
  readonly historyAvailable?: boolean
  readonly ownerKey: string
}>()

const emit = defineEmits<{
  toggle: []
  loadDetail: [more: boolean]
  visibility: [visible: boolean, ownerKey: string]
  loadChunk: [chunk: HistoryChunk]
  rewind: [messageId: string]
  submitEdit: [messageId: string, editedText: string]
  /** 某张卡片被手动展开；消息列表据此停止粘底，本组件不处理。 */
  userExpand: []
}>()

const preferencesStore = usePreferencesStore()
const sessionBranchStore = useSessionBranchStore()
const liveStatus = useSessionLiveStatus()
const branchState = computed(() => {
  return sessionBranchStore.getBranchState(props.ownerKey, props.turn.key, props.turn.responses)
})
const displayedResponses = computed(() => branchState.value.displayedResponses)

function handleSelectBranch(index: number): void {
  sessionBranchStore.selectBranch(props.ownerKey, props.turn.key, index)
}

/** 会话开头没有用户消息的前置轮：摘要文案要区分，不把历史残片说成某一轮回答。 */
const isLead = computed(() => props.turn.user === null)
const hasResponses = computed(() => displayedResponses.value.length > 0)
/**
 * 摘要行同时是收起与展开的入口：历史轮始终显示；当前轮展开时隐藏，
 * 否则会在回答正文上方多出一层无意义的标题。
 */
const recoverable = computed(() => props.turn.historyId !== null
  && (props.turn.user?.recoverable || props.turn.responses.some(message => message.recoverable)))
const showSummary = computed(() => (hasResponses.value || recoverable.value) && (!props.current || !props.expanded))
const userIncomplete = computed(() => props.turn.user?.blocks.some(block => block.kind === 'text' && block.truncated) === true)
const live = computed(() => props.current && (props.turn.turn?.endedAt === null || props.running === true))
const canLoadHistory = computed(() => props.historyAvailable === true && !live.value)
const needsInitialDetails = computed(() => canLoadHistory.value && recoverable.value && !props.detail?.loaded
  && (props.expanded || userIncomplete.value))
/** 工具结果的来源条目与助手消息不同，按调用身份送回原工具卡片。 */
function chunksOf(message: ChatMessageView): readonly HistoryChunk[] {
  if (live.value) return []
  const calls = new Set(message.blocks.flatMap(block => block.kind === 'toolcall' && block.toolCallId ? [block.toolCallId] : []))
  return (props.detail?.chunks ?? []).filter(chunk => chunk.entryId === message.entryId
    || (chunk.toolCallId !== undefined && calls.has(chunk.toolCallId)))
}
const root = ref<HTMLElement | null>(null)
let visible = false
let observer: IntersectionObserver | null = null
let readFrame: number | null = null
let initialRequested = false
/** 初次补齐直接由轮的可见性触发，正常加载不插入文字或占位行。 */
function scheduleInitialDetails(): void {
  if (readFrame !== null) cancelAnimationFrame(readFrame)
  readFrame = requestAnimationFrame(() => {
    readFrame = null
    if (!visible || !needsInitialDetails.value || initialRequested || props.detail?.loading || props.detail?.error) return
    initialRequested = true
    emit('loadDetail', false)
  })
}
watch(() => [props.turn.historyId, props.ownerKey, props.detail, needsInitialDetails.value,
  props.detail?.loading, props.detail?.error] as const, (next, previous) => {
  if (next[0] !== previous[0] || next[1] !== previous[1] || next[2] !== previous[2]) initialRequested = false
  emit('visibility', visible, props.ownerKey)
  scheduleInitialDetails()
}, { flush: 'post' })
onMounted(() => {
  observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting)
    emit('visibility', visible, props.ownerKey)
    scheduleInitialDetails()
  }, { rootMargin: '100px' })
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (readFrame !== null) cancelAnimationFrame(readFrame)
  emit('visibility', false, props.ownerKey)
})

/** 摘要标题直接表达当前状态，收起时不用再看三角猜内容去哪了。 */
const summaryTitle = computed(() => {
  const subject = isLead.value ? '较早的 AI 回答' : 'AI 回答'
  return props.expanded ? subject : `${subject}已折叠`
})

/** 多条 AI 消息（工具往返）时说明条数，单条不显示冗余的「1 条」。 */
const countText = computed(() => (displayedResponses.value.length > 1 ? `${displayedResponses.value.length} 条` : null))

/**
 * 本轮响应耗时：与消息头部同一口径，取自用户消息上的本轮计时。
 * 收起态仍可能在生成中，所以计时器只在结束时刻缺失时走刻度。
 */
const now = useTickingNow(() => props.turn.turn?.endedAt === null)
const durationText = computed(() => {
  const timing = props.turn.turn
  if (timing === null) return null
  const duration = formatDuration((timing.endedAt ?? now.value) - timing.startedAt)
  return timing.endedAt === null ? `响应中 ${duration}` : duration
})

/** 最后一次调用的用量；缺失时整段不渲染，不编造 token。 */
const usageText = computed(() => {
  const usage = props.turn.usage
  return usage === null ? null : `↑${formatTokens(usage.input)} ↓${formatTokens(usage.output)}`
})

/** 摘要行右侧的次要信息：耗时与用量，都缺失时整段为空。 */
const metaText = computed(() => [durationText.value, usageText.value].filter(part => part !== null).join(' · '))

/**
 * 判断一条助手消息是否为纯过程消息（只有工具调用或思考，没有正文文本）。
 * 交付卡片是成果而不是过程：含卡片的响应即使没有正文也不能收进抽屉，
 * 否则卡片会连同工具流水一起默认折叠，用户得先展开才能看到它。
 */
function isMessageProcessOnly(msg: ChatMessageView): boolean {
  if (msg.role !== 'assistant') return false
  // 与 `ChatMessageItem` 摘卡片的判定同源：都只看投影带出的 `execution.card`。
  if (msg.blocks.some(b => b.kind === 'toolcall' && b.execution?.card != null)) return false
  const hasText = msg.blocks.some(b => b.kind === 'text' && b.text.trim() !== '')
  return !hasText
}

interface ResponseGroup {
  readonly kind: 'process' | 'content'
  readonly key: string
  readonly messages: readonly ChatMessageView[]
}

/** 将同轮内的响应分组：连续的纯过程消息归入抽屉收纳，交付内容的响应直接呈现。 */
const responseGroups = computed<readonly ResponseGroup[]>(() => {
  const groups: ResponseGroup[] = []
  let currentProcess: ChatMessageView[] = []

  const flushProcess = (): void => {
    if (currentProcess.length > 0) {
      groups.push({
        kind: 'process',
        key: `process:${props.ownerKey}:${props.turn.key}:${currentProcess[0]?.id ?? ''}`,
        messages: [...currentProcess]
      })
      currentProcess = []
    }
  }

  for (const msg of displayedResponses.value) {
    if (isMessageProcessOnly(msg)) {
      currentProcess.push(msg)
    } else {
      flushProcess()
      groups.push({
        kind: 'content',
        key: `content:${msg.id}`,
        messages: [msg]
      })
    }
  }
  flushProcess()
  return groups
})

/** 开合优先保留局部手动操作，未手动切换时遵循外观设置中的「默认展开执行过程」。 */
const processOverrides = reactive(new Map<string, boolean>())

function isProcessGroupOpen(key: string): boolean {
  const manual = processOverrides.get(key)
  if (manual !== undefined) return manual
  return preferencesStore.defaultExpandProcess
}

function toggleProcessGroup(key: string): void {
  const next = !isProcessGroupOpen(key)
  processOverrides.set(key, next)
  if (next) emit('userExpand')
}

function processActive(group: ResponseGroup): boolean {
  return live.value && responseGroups.value.at(-1)?.key === group.key
}
function processGroupTitle(group: ResponseGroup): string {
  if (!processActive(group)) return '工作过程'
  return liveStatus.value.isActive ? liveStatus.value.label : '正在处理当前请求'
}
/** 折叠态下在工作过程头直接透出最新思考意图或当前运行工具参数，避免必须展开才能看到进展。 */
function processLiveDetail(group: ResponseGroup): string | null {
  if (!processActive(group) || isProcessGroupOpen(group.key)) return null
  for (let i = group.messages.length - 1; i >= 0; i -= 1) {
    const msg = group.messages[i]
    if (msg === undefined) continue
    for (let j = msg.blocks.length - 1; j >= 0; j -= 1) {
      const block = msg.blocks[j]
      if (block === undefined) continue
      if (block.kind === 'thinking') {
        const digest = summarizeThinkingIntent(block.text)
        if (digest !== null) return digest
      }
      if (block.kind === 'toolcall' && block.execution?.phase === 'running') {
        const subject = block.execution.presentation?.request?.subject
        if (subject) return subject
      }
    }
  }
  const count = group.messages.reduce((total, message) => total + message.blocks.filter(block => block.kind === 'toolcall').length, 0)
  return count > 0 ? `已完成 ${count} 项操作` : null
}
/** 折叠态下提取最新一段非空思考文本末尾，供实时渐隐预览窗展示。 */
function liveThinkingSnippet(group: ResponseGroup): string | null {
  if (!processActive(group) || isProcessGroupOpen(group.key)) return null
  const lastMsg = group.messages.at(-1)
  const lastBlock = lastMsg?.blocks.at(-1)
  if (lastBlock?.kind !== 'thinking') return null
  const cleaned = lastBlock.text.trim()
  if (cleaned === '') return null
  return cleaned.length > 260 ? cleaned.slice(-260) : cleaned
}
function processGroupStats(messages: readonly ChatMessageView[]): string {
  const count = messages.reduce((total, message) => total + message.blocks.filter(block => block.kind === 'toolcall').length, 0)
  return count > 0 ? `${count} 项操作` : '工作记录'
}
function processGroupMeta(group: ResponseGroup): string {
  if (processActive(group) && props.turn.turn !== null) {
    return formatDuration(Math.max(0, now.value - props.turn.turn.startedAt))
  }
  if (props.turn.turn !== null && props.turn.turn.endedAt !== null) {
    return formatDuration(Math.max(0, props.turn.turn.endedAt - props.turn.turn.startedAt))
  }
  return processGroupStats(group.messages)
}
</script>

<template>
  <div ref="root" class="chat-turn" :data-turn-key="turn.key" :aria-busy="detail?.loading === true">
    <ChatMessageItem
      v-if="turn.user !== null"
      :message="turn.user"
      :actions-disabled="actionsDisabled || userIncomplete"
      :disabled-reason="userIncomplete ? '正在加载完整消息内容，暂不能回退或修改重试。' : disabledReason"
      :data-message-id="turn.user.id"
      :history-chunks="chunksOf(turn.user)"
      :chunk-states="detail?.chunkStates"
      :history-enabled="canLoadHistory"
      :history-busy="detail?.loading"
      :history-more="detail?.next"
      :history-error="detail?.error"
      @load-more="emit('loadDetail', true)"
      @load-chunk="emit('loadChunk', $event)"
      @rewind="emit('rewind', $event)"
      @submit-edit="(messageId, text) => emit('submitEdit', messageId, text)"
      @user-expand="emit('userExpand')"
    />

    <TurnBranchSwitcher
      v-if="turn.user !== null"
      :current-index="branchState.currentIndex"
      :total="branchState.total"
      @select="handleSelectBranch"
    />

    <HistoryLoadSentinel
      v-if="needsInitialDetails && detail?.error"
      :cursor="turn.historyId ?? turn.key"
      :enabled="canLoadHistory"
      :loading="detail?.loading ?? false"
      :error="detail?.error"
      @load="emit('loadDetail', false)"
    />

    <button
      v-if="showSummary"
      type="button"
      class="chat-turn-summary"
      :aria-expanded="expanded"
      @click="emit('toggle')"
    >
      <span class="disclosure" :class="{ 'is-open': expanded }" aria-hidden="true"></span>
      <span class="chat-turn-summary-title">{{ summaryTitle }}</span>
      <span v-if="countText !== null" class="chat-turn-summary-count">{{ countText }}</span>
      <span v-if="metaText !== ''" class="chat-turn-summary-meta">{{ metaText }}</span>
    </button>

    <template v-if="expanded">
      <div v-if="hasResponses" class="chat-turn-responses">
        <template v-for="group in responseGroups" :key="group.key">
          <!-- 单条和连续过程都使用无框画布流入口，避免多层盒框争夺正文注意力。 -->
          <div v-if="group.kind === 'process'" class="turn-process-drawer">
            <button
              type="button"
              class="turn-process-header"
              :class="{ 'is-running': processActive(group), 'is-open': isProcessGroupOpen(group.key) }"
              :aria-expanded="isProcessGroupOpen(group.key)"
              @click="toggleProcessGroup(group.key)"
            >
              <span v-if="processActive(group)" class="cc-sparkle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2c.4 5.2 4.8 9.6 10 10-5.2.4-9.6 4.8-10 10-.4-5.2-4.8-9.6-10-10 5.2-.4 9.6-4.8 10-10Z" />
                </svg>
              </span>
              <svg v-else viewBox="0 0 16 16" class="check-pop is-pop" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.2 8.4 6.5 11.7 12.8 4.8" />
              </svg>
              <span
                :key="processGroupTitle(group)"
                class="turn-process-title"
                :class="{ 'cc-shimmer': processActive(group), 'verb-roll': processActive(group) }"
                :title="processGroupTitle(group)"
              >{{ processGroupTitle(group) }}</span>
              <template v-if="processLiveDetail(group) !== null">
                <span class="turn-process-sep" aria-hidden="true"></span>
                <span
                  class="turn-process-live-detail"
                  :title="processLiveDetail(group) ?? undefined"
                >{{ processLiveDetail(group) }}</span>
              </template>
              <span class="turn-process-meta">{{ processGroupMeta(group) }}</span>
              <svg viewBox="0 0 24 24" class="turn-process-head-chev" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m9 6 6 6-6 6" />
              </svg>
            </button>
            <div v-if="liveThinkingSnippet(group) !== null" class="live-thought-window" aria-hidden="true">
              {{ liveThinkingSnippet(group) }}<span class="live-thought-cursor"></span>
            </div>
            <div v-if="isProcessGroupOpen(group.key)" class="turn-process-body-wrap rail-v2">
              <span class="rail-v2-beam" :class="{ 'is-active': processActive(group) }" aria-hidden="true"></span>
              <div class="turn-process-body">
                <ChatMessageItem
                  v-for="message in group.messages"
                  :key="message.id"
                  :message="message"
                  :compact-header="true"
                  :actions-disabled="actionsDisabled"
                  :disabled-reason="disabledReason"
                  :history-chunks="chunksOf(message)"
                  :chunk-states="detail?.chunkStates"
                  :history-enabled="canLoadHistory"
                  :history-busy="detail?.loading"
                  :history-more="detail?.next"
                  :history-error="detail?.error"
                  @load-more="emit('loadDetail', true)"
                  @load-chunk="emit('loadChunk', $event)"
                  @rewind="emit('rewind', $event)"
                  @submit-edit="(messageId, text) => emit('submitEdit', messageId, text)"
                  @user-expand="emit('userExpand')"
                />
              </div>
            </div>
          </div>
          <!-- 正文直接呈现，不藏入工具过程。 -->
          <template v-else>
            <ChatMessageItem
              v-for="(message, responseIndex) in group.messages"
              :key="message.id"
              :message="message"
              :compact-header="responseIndex > 0"
              :actions-disabled="actionsDisabled"
              :disabled-reason="disabledReason"
              :history-chunks="chunksOf(message)"
              :chunk-states="detail?.chunkStates"
              :history-enabled="canLoadHistory"
              :history-busy="detail?.loading"
              :history-more="detail?.next"
              :history-error="detail?.error"
              @load-more="emit('loadDetail', true)"
              @load-chunk="emit('loadChunk', $event)"
              @rewind="emit('rewind', $event)"
              @submit-edit="(messageId, text) => emit('submitEdit', messageId, text)"
              @user-expand="emit('userExpand')"
            />
          </template>
        </template>
      </div>
      <HistoryLoadSentinel
        v-if="detail?.next && !live"
        :cursor="`${turn.historyId}:${detail.next}`"
        :enabled="canLoadHistory"
        :loading="detail.loading"
        :error="detail.error"
        @load="emit('loadDetail', true)"
      />
    </template>
  </div>
</template>
