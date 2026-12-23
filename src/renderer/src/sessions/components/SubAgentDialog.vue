<!-- 子代理对话弹窗：把一次委派读成「按轮次组织的执行报告」。
     内容全部取自 SubAgentView 快照；执行中随宿主推送刷新，关闭弹窗不中断执行。
     结构固定为 头部身份 / 批次条 / 主体 / 底栏 四段，只有主体滚动；面板顶部锚定并锁定高度，
     运行中追加内容不会带动外框上下移动。
     批次内同名项按位置编号。主体依次展示任务目标、执行过程、结论、上次重试说明、未完成原因或错误、未解决事项、写入文件。
     过程按轮次分组——每轮是一条助手叙述加它发起的工具调用；轮头给意图与规模，轮内叙述是正文、
     工具调用是从属行。历史快照没有对话时间线时降级为工具活动列表，不猜测缺失的叙述。 -->
<script setup lang="ts">
import { subAgentLabel } from '../../../../shared/sub-agent-view'
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import type {
  SubAgentActivity,
  SubAgentPhase,
  SubAgentView
} from '../../../../shared/sub-agent-view'
import { formatDuration } from '../clock'
import { formatTokens } from '../usage-format'
import { getToolOperation } from '../tool-summary'
import { useRuntimeStore } from '../stores/runtime'
import TaskRunningBorder from './TaskRunningBorder.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'

const props = defineProps<{
  readonly open: boolean
  /** 一次委派内的全部子任务；批次时在弹窗内切换查看。 */
  readonly views: readonly SubAgentView[]
  /** 打开时定位的任务；为空时取批次第一项。 */
  readonly initialTaskId?: string | null
}>()

const emit = defineEmits<{ close: [] }>()

/** 阶段文案；`cancelling` 与 `aborted` 分开，请求停止不等于已经结束。 */
const PHASE_LABELS: Readonly<Record<SubAgentPhase, string>> = {
  queued: '等待派发',
  running: '执行中',
  cancelling: '已请求停止',
  succeeded: '已完成',
  partial: '部分完成',
  failed: '失败',
  aborted: '已中断'
}

/** 字形是第二通道：颜色缺失时仍能读出状态。 */
const PHASE_MARKS: Readonly<Record<SubAgentPhase, string>> = {
  queued: '·',
  running: '…',
  cancelling: '×',
  succeeded: '✓',
  partial: '◐',
  failed: '!',
  aborted: '–'
}


const titleId = useId()
const runtime = useRuntimeStore()
/** 打开前的焦点位置、Tab 循环与背景隔离统一由弹窗焦点底座维护。 */
const panel = ref<HTMLElement | null>(null)
const activeTaskId = ref<string | null>(null)
const stoppingTask = ref<string | null>(null)
const confirmingTask = ref<string | null>(null)
const stopError = ref<string | null>(null)
/** 展开的轮次键；新出现的轮次默认展开，用户收起后不再自动重开。 */
const openTurns = ref<ReadonlySet<string>>(new Set())

useDialogFocus(() => props.open, panel)

const activeView = computed<SubAgentView | null>(() => {
  const id = activeTaskId.value
  if (id !== null) {
    const found = props.views.find(view => view.taskId === id)
    if (found !== undefined) return found
  }
  return props.views[0] ?? null
})

const isBatch = computed(() => props.views.length > 1)

function isLive(view: SubAgentView): boolean {
  return view.phase === 'running' || view.phase === 'cancelling'
}

function viewElapsed(view: SubAgentView): string | null {
  const { startedAt, endedAt } = view
  if (startedAt === null || endedAt === null) return null
  return formatDuration(Math.max(0, endedAt - startedAt))
}

/** 用量缺失按未知展示，不写成 0。 */
function viewUsage(view: SubAgentView): string | null {
  const { totalTokens, inputTokens, outputTokens } = view.usage
  if (totalTokens !== null) return `${formatTokens(totalTokens)} tokens`
  if (inputTokens === null && outputTokens === null) return null
  return `输入 ${formatTokens(inputTokens)} / 输出 ${formatTokens(outputTokens)}`
}

/** 被上限挡掉的条目只报数量，不伪造条目。 */
function droppedTranscript(view: SubAgentView): number {
  return Math.max(0, view.transcriptTotal - view.transcript.length)
}

function droppedActivities(view: SubAgentView): number {
  return Math.max(0, view.activityTotal - view.activities.length)
}

/** 轮内单次工具调用：只保留展示所需字段。 */
interface TurnTool {
  readonly tool: string
  readonly target: string | null
  readonly durationMs: number | null
  readonly phase: SubAgentActivity['phase']
}

/** 一轮 = 一条助手叙述 + 它发起的工具调用；没有叙述的开头归为「准备工作」。 */
interface SubAgentTurn {
  readonly key: string
  /** 轮头意图：叙述首行截断；无叙述时为 null。 */
  readonly intent: string | null
  /** 轮内正文：叙述未被截断时与意图相同，不再重复展示。 */
  readonly text: string | null
  readonly tools: readonly TurnTool[]
  /** 工具耗时之和；一个都没报时为 null，不写成 0。 */
  readonly durationMs: number | null
  readonly live: boolean
}

/** 轮头最多显示的长度：超出的部分留在展开后的正文里。 */
const TURN_INTENT_LIMIT = 60

function firstLine(text: string): string {
  const line = text.split('\n').find(item => item.trim() !== '') ?? text
  return line.length > TURN_INTENT_LIMIT ? `${line.slice(0, TURN_INTENT_LIMIT)}…` : line
}

const turns = computed<readonly SubAgentTurn[]>(() => {
  const view = activeView.value
  if (view === null) return []
  const groups: { key: string; intent: string | null; text: string | null; tools: TurnTool[] }[] = []
  for (const item of view.transcript) {
    if (item.kind === 'assistant') {
      groups.push({ key: `turn-${groups.length}`, intent: firstLine(item.text), text: item.text, tools: [] })
      continue
    }
    const tool: TurnTool = { tool: item.tool, target: item.target, durationMs: item.durationMs, phase: item.phase }
    const current = groups[groups.length - 1]
    if (current === undefined) {
      groups.push({ key: 'turn-0', intent: null, text: null, tools: [tool] })
    } else {
      current.tools.push(tool)
    }
  }
  const lastKey = groups[groups.length - 1]?.key ?? null
  const live = isLive(view)
  return groups.map(group => ({
    key: group.key,
    intent: group.intent,
    text: group.text !== null && group.text !== group.intent ? group.text : null,
    tools: group.tools,
    durationMs: group.tools.reduce<number | null>(
      (sum, tool) => tool.durationMs === null ? sum : (sum ?? 0) + tool.durationMs,
      null
    ),
    live: live && group.key === lastKey
  }))
})

/** 过程规模：调用数、轮数、耗时三段拼一行；未知段直接省略。 */
const processSummary = computed(() => {
  const view = activeView.value
  if (view === null) return ''
  const parts = [`${view.activityTotal} 次调用`]
  if (turns.value.length > 0) parts.push(`${turns.value.length} 轮`)
  const elapsed = viewElapsed(view)
  if (elapsed !== null) parts.push(elapsed)
  return parts.join(' · ')
})

function turnMeta(turn: SubAgentTurn): string {
  if (turn.durationMs === null) return `${turn.tools.length} 次`
  return `${turn.tools.length} 次 · ${formatDuration(turn.durationMs)}`
}

function operationLabel(tool: string): string {
  return getToolOperation(tool).label
}

function operationTone(tool: string): string {
  return getToolOperation(tool).tone
}

/** 目标缺失时退回工具原名：中文类别已占一列，不能把这次调用显示成空。 */
function toolTarget(tool: string, target: string | null): string {
  return target ?? tool
}

function isTurnOpen(key: string): boolean {
  return openTurns.value.has(key)
}

function toggleTurn(key: string): void {
  const next = new Set(openTurns.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  openTurns.value = next
}

/** 只展开当前轮：新轮出现说明上一轮已经结束，不必继续占屏。 */
function focusLatestTurn(): void {
  const last = turns.value[turns.value.length - 1]
  openTurns.value = last === undefined ? new Set<string>() : new Set([last.key])
}

function activityText(activity: SubAgentActivity): string {
  return activity.target === null ? activity.tool : `${activity.tool} · ${activity.target}`
}

function activityDuration(activity: SubAgentActivity): string | null {
  return activity.durationMs === null ? null : formatDuration(activity.durationMs)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  if (confirmingTask.value !== null) confirmingTask.value = null
  else emit('close')
}

/** 只给重名项加批内位置，状态变化时编号不变。 */
function tabName(view: SubAgentView, index: number): string {
  const label = subAgentLabel(view)
  const repeated = props.views.some(other => other.taskId !== view.taskId && subAgentLabel(other) === label)
  return repeated ? `${index + 1} · ${label}` : label
}

function detach(): void {
  window.removeEventListener('keydown', onKeydown)
}

watch(() => props.open, open => {
  if (!open) {
    detach()
    return
  }
  activeTaskId.value = props.initialTaskId ?? props.views[0]?.taskId ?? null
  window.addEventListener('keydown', onKeydown)
  focusLatestTurn()
})

// 批次内任务被整体替换（新一次委派复用同一弹窗）时，回到第一项可看的内容。
watch(() => props.views, views => {
  if (!props.open) return
  if (activeTaskId.value === null || !views.some(view => view.taskId === activeTaskId.value)) {
    activeTaskId.value = views[0]?.taskId ?? null
  }
})

// 切换任务时重置展开状态；同一任务内新出现轮次时只展开最新的那一轮。
watch(() => activeView.value?.taskId ?? null, focusLatestTurn)
watch([() => props.open, () => activeView.value?.taskId, () => activeView.value?.phase], () => {
  confirmingTask.value = null
  stopError.value = null
})
watch(() => turns.value.map(turn => turn.key).join('|'), (next, previous) => {
  if (!props.open || next === previous) return
  focusLatestTurn()
})

onBeforeUnmount(detach)

/** 定向停止：只请求这一项；终态仍由快照事件决定。 */
async function stopTask(view: SubAgentView): Promise<void> {
  if (stoppingTask.value !== null) return
  stoppingTask.value = view.taskId
  try {
    stopError.value = null
    const result = await runtime.cancelSubAgents([view.taskId])
    if (!result.ok && props.open && activeView.value?.taskId === view.taskId && isLive(activeView.value)) {
      stopError.value = result.error.message
    }
  } finally {
    stoppingTask.value = null
  }
}

/** 弹窗底部的停止入口：当前任务不在执行中时什么都不做。 */
async function stopActive(): Promise<void> {
  const view = activeView.value
  if (view === null || !isLive(view) || view.phase === 'cancelling') return
  if (confirmingTask.value !== view.taskId) {
    stopError.value = null
    confirmingTask.value = view.taskId
    return
  }
  confirmingTask.value = null
  await stopTask(view)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="open" class="dialog-overlay subagent-overlay" @click.self="emit('close')">
        <Transition name="dialog-panel-motion" appear>
          <div
            ref="panel"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            tabindex="-1"
            class="dialog-panel subagent-panel"
          >
            <header class="dialog-header subagent-header">
              <div class="subagent-identity">
                <h2 :id="titleId" class="dialog-title">子代理执行</h2>
                <span v-if="activeView !== null" class="subagent-type">{{ subAgentLabel(activeView) }}</span>
              </div>
              <div v-if="activeView !== null" class="subagent-meta">
                <span class="subagent-phase" :class="`is-${activeView.phase}`">{{ PHASE_LABELS[activeView.phase] }}</span>
                <span v-if="activeView.attemptCount > 1" class="subagent-metric">第 {{ activeView.attemptCount }} 次尝试</span>
                <span v-if="viewElapsed(activeView) !== null" class="subagent-metric">{{ viewElapsed(activeView) }}</span>
                <span v-if="viewUsage(activeView) !== null" class="subagent-metric">{{ viewUsage(activeView) }}</span>
              </div>
              <button type="button" class="dialog-close-button" aria-label="关闭" @click="emit('close')"></button>
            </header>

            <!-- 批次切换固定在主体之上：长列表滚到底也还能换任务。 -->
            <div v-if="isBatch" class="subagent-tabs" role="group" aria-label="切换子任务">
              <button
                v-for="(view, index) in views"
                :key="view.taskId"
                type="button"
                :aria-pressed="view.taskId === activeView?.taskId"
                :aria-label="`${tabName(view, index)} · ${PHASE_LABELS[view.phase]}：${view.objective}`"
                class="subagent-tab"
                :class="view.taskId === activeView?.taskId ? 'subagent-tab-active' : ''"
                @click="activeTaskId = view.taskId"
              >
                <span class="subagent-tab-mark" :class="`is-${view.phase}`" aria-hidden="true">{{ PHASE_MARKS[view.phase] }}</span>
                {{ tabName(view, index) }}
              </button>
            </div>

            <div class="dialog-body subagent-body">
              <template v-if="activeView !== null">
                <p class="subagent-objective">
                  <span class="subagent-objective-label">任务</span>
                  <span>{{ activeView.objective }}</span>
                </p>

                <section class="subagent-section" aria-label="执行过程" :aria-busy="isLive(activeView)">
                  <div class="subagent-section-head">
                    <h3 class="subagent-section-title">执行过程</h3>
                    <span class="subagent-section-meta">{{ processSummary }}</span>
                  </div>

                  <ol v-if="turns.length > 0" class="subagent-turns">
                    <li
                      v-for="(turn, index) in turns"
                      :key="turn.key"
                      class="subagent-turn"
                      :class="turn.live ? 'is-live' : ''"
                    >
                      <button
                        type="button"
                        class="subagent-turn-head"
                        :aria-expanded="isTurnOpen(turn.key)"
                        @click="toggleTurn(turn.key)"
                      >
                        <span class="subagent-turn-index" aria-hidden="true">{{ index + 1 }}</span>
                        <span class="subagent-turn-intent">{{ turn.intent ?? '准备工作' }}</span>
                        <span class="subagent-turn-meta">{{ turnMeta(turn) }}</span>
                        <span class="subagent-turn-chev" :class="isTurnOpen(turn.key) ? 'is-open' : ''" aria-hidden="true"></span>
                      </button>
                      <div v-if="isTurnOpen(turn.key)" class="subagent-turn-body">
                        <p v-if="turn.text !== null" class="subagent-turn-text">{{ turn.text }}</p>
                        <ul v-if="turn.tools.length > 0" class="subagent-tools">
                          <li
                            v-for="(item, toolIndex) in turn.tools"
                            :key="`${turn.key}-${toolIndex}`"
                            class="subagent-tool-row"
                            :data-tone="operationTone(item.tool)"
                            :data-phase="item.phase"
                          >
                            <span class="subagent-tool-op">{{ operationLabel(item.tool) }}</span>
                            <span class="subagent-tool-target">{{ toolTarget(item.tool, item.target) }}</span>
                            <span class="subagent-tool-flag">{{ item.phase === 'blocked' ? '已拦截' : '' }}</span>
                            <span v-if="item.durationMs !== null" class="subagent-tool-duration">{{ formatDuration(item.durationMs) }}</span>
                          </li>
                        </ul>
                      </div>
                    </li>
                  </ol>

                  <!-- 历史记录只有工具活动，没有对话时间线：按活动列表降级展示。 -->
                  <ul v-else-if="activeView.activities.length > 0" class="subagent-tools is-flat">
                    <li
                      v-for="(activity, index) in activeView.activities"
                      :key="`${activity.tool}-${index}`"
                      class="subagent-tool-row"
                      :data-tone="operationTone(activity.tool)"
                      :data-phase="activity.phase"
                    >
                      <span class="subagent-tool-op">{{ operationLabel(activity.tool) }}</span>
                      <span class="subagent-tool-target">{{ activityText(activity) }}</span>
                      <span class="subagent-tool-flag">{{ activity.phase === 'blocked' ? '已拦截' : '' }}</span>
                      <span v-if="activityDuration(activity) !== null" class="subagent-tool-duration">{{ activityDuration(activity) }}</span>
                    </li>
                  </ul>
                  <p v-else class="subagent-note">暂无执行记录</p>

                  <p v-if="droppedTranscript(activeView) > 0" class="subagent-note">
                    另有 {{ droppedTranscript(activeView) }} 条早期记录未保留
                  </p>
                  <p v-if="activeView.transcript.length === 0 && droppedActivities(activeView) > 0" class="subagent-note">
                    另有 {{ droppedActivities(activeView) }} 次工具调用未保留
                  </p>
                </section>

                <section v-if="activeView.summary !== null" class="subagent-section" aria-label="结论">
                  <div class="subagent-section-head">
                    <h3 class="subagent-section-title">结论</h3>
                  </div>
                  <p class="subagent-summary">{{ activeView.summary }}</p>
                </section>

                <p v-if="activeView.lastRetryReason !== null" class="subagent-retry-note">
                  上次失败已重试：{{ activeView.lastRetryReason }}
                </p>

                <p v-if="activeView.errorCode !== null || activeView.errorMessage !== null" class="subagent-error">
                  {{ activeView.phase === 'partial' ? '未完成原因' : '错误' }}：{{ [activeView.errorCode, activeView.errorMessage].filter(Boolean).join('，') }}
                </p>

                <section v-if="activeView.pending.length > 0" class="subagent-section" aria-label="未解决事项">
                  <div class="subagent-section-head">
                    <h3 class="subagent-section-title">未解决</h3>
                    <span class="subagent-count">{{ activeView.pending.length }}</span>
                  </div>
                  <ul class="subagent-list">
                    <li v-for="(item, index) in activeView.pending" :key="index">{{ item }}</li>
                  </ul>
                </section>

                <section v-if="activeView.writes.length > 0" class="subagent-section" aria-label="写入文件">
                  <div class="subagent-section-head">
                    <h3 class="subagent-section-title">写入文件</h3>
                    <span class="subagent-count">{{ activeView.writes.length }}</span>
                  </div>
                  <ul class="subagent-list is-mono">
                    <li v-for="file in activeView.writes" :key="file">{{ file }}</li>
                  </ul>
                </section>
              </template>
              <p v-else class="subagent-note">这次委派没有可展示的子任务</p>
            </div>

            <footer class="dialog-footer subagent-footer">
              <span v-if="stopError" role="alert" class="text-sm text-desk-danger">{{ stopError }}</span>
              <template v-if="confirmingTask !== null">
                <span class="text-sm" role="status">中止当前子任务？已产生的输出将保留。</span>
                <button type="button" class="control-button" @click="confirmingTask = null">取消</button>
              </template>
              <button
                v-if="activeView !== null && isLive(activeView)"
                type="button"
                class="control-button subagent-stop"
                :disabled="stoppingTask !== null || activeView.phase === 'cancelling'"
                @click="stopActive()"
              >{{ stoppingTask === activeView.taskId || activeView.phase === 'cancelling' ? '正在中止…' : confirmingTask === activeView.taskId ? '确认中止' : '中止此任务' }}</button>
              <button type="button" class="control-button-primary" @click="emit('close')">关闭</button>
            </footer>

            <!-- 运行中的光点边框与主对话的「进行中」用同一资产；放在内容之后，描边才绘制在头尾底色之上。 -->
            <TaskRunningBorder v-if="activeView !== null" :active="isLive(activeView)" :radius="12" />
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 顶部锚定：运行中内容持续追加，居中会让上下边缘同时移动。 */
.dialog-overlay.subagent-overlay {
  align-items: flex-start;
  padding-top: max(6vh, 28px);
}
/* 固定高度：外框不随事件流增长而改变，滚动只发生在主体。 */
.dialog-panel.subagent-panel {
  position: relative;
  width: min(880px, calc(100vw - 48px));
  height: min(84dvh, 820px);
  overflow: hidden;
}
/* 头部：身份在左，状态与读数靠右；关闭按钮仍是最右一格。 */
.subagent-header {
  align-items: center;
  gap: 12px;
  padding: 13px 20px;
}
.subagent-identity {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}
.subagent-type {
  padding: 0 6px;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  line-height: 1.7;
  white-space: nowrap;
}
.subagent-meta {
  display: flex;
  margin-left: auto;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  color: var(--color-desk-muted);
}
/* 状态只用圆点与文字：描边药丸在头部会被读成按钮。 */
.subagent-phase {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
  white-space: nowrap;
}
.subagent-phase::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: currentColor;
}
.subagent-phase.is-running,
.subagent-phase.is-cancelling {
  color: var(--color-desk-accent);
}
.subagent-phase.is-running::before {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-desk-accent) 18%, transparent);
}
.subagent-phase.is-succeeded {
  color: var(--color-desk-success);
}
.subagent-phase.is-failed,
.subagent-phase.is-aborted {
  color: var(--color-desk-danger);
}
.subagent-metric {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* 批次条：沉陷槽里的分段按钮，滚动时钉在主体上方。 */
.subagent-tabs {
  display: flex;
  flex-wrap: wrap;
  flex-shrink: 0;
  gap: 2px;
  padding: 6px 20px;
  border-bottom: 1px solid var(--color-desk-line);
}
.subagent-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid transparent;
  border-radius: var(--radius-desk-sm);
  background: transparent;
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
  cursor: pointer;
  transition: background-color var(--default-transition-duration) ease, color var(--default-transition-duration) ease;
}
.subagent-tab:hover {
  background: color-mix(in srgb, var(--color-desk-surface-subtle) 70%, transparent);
  color: var(--color-desk-ink);
}
.subagent-tab-active {
  border-color: var(--color-desk-line-strong);
  background: var(--color-desk-surface);
  color: var(--color-desk-ink);
  box-shadow: var(--shadow-desk-raise);
}
.subagent-tab-mark {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
}
.subagent-tab-mark.is-succeeded {
  color: var(--color-desk-success);
}
.subagent-tab-mark.is-running,
.subagent-tab-mark.is-cancelling {
  color: var(--color-desk-accent);
}
.subagent-tab-mark.is-failed,
.subagent-tab-mark.is-aborted {
  color: var(--color-desk-danger);
}
.subagent-body {
  padding: 16px 20px 20px;
}
/* 任务目标：一行交代这是哪项工作，不再占一块通栏底色。 */
.subagent-objective {
  display: flex;
  gap: 8px;
  margin: 0;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--color-desk-line);
  color: var(--color-desk-ink);
  font-size: var(--text-sm);
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.subagent-objective-label {
  flex-shrink: 0;
  padding-top: 3px;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
.subagent-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.subagent-section-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.subagent-section-title {
  margin: 0;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  font-weight: 500;
  letter-spacing: 0.05em;
}
.subagent-section-meta {
  margin-left: auto;
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.subagent-count {
  padding: 0 5px;
  border-radius: 999px;
  background: var(--color-desk-canvas-sunken);
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
}
/* 轮次卡：轮头是这一轮的意图与规模，轮内才铺叙述与工具调用。 */
.subagent-turns {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.subagent-turn {
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
  transition: border-color var(--default-transition-duration) ease;
}
.subagent-turn.is-live {
  border-color: color-mix(in srgb, var(--color-desk-accent) 40%, var(--color-desk-line));
}
.subagent-turn-head {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font-size: var(--text-xs);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--default-transition-duration) ease;
}
.subagent-turn-head:hover {
  background: var(--color-desk-surface-subtle);
}
.subagent-turn-index {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--color-desk-canvas-sunken);
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}
.subagent-turn.is-live .subagent-turn-index {
  background: var(--color-desk-accent-soft);
  color: var(--color-desk-accent);
}
.subagent-turn-intent {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--color-desk-ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.subagent-turn-meta {
  flex-shrink: 0;
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* 折叠指示用一条 CSS 直角，不引入图标库；展开时转 90 度。 */
.subagent-turn-chev {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid var(--color-desk-muted);
  border-bottom: 1.5px solid var(--color-desk-muted);
  transform: rotate(-45deg);
  transition: transform var(--default-transition-duration) ease;
}
.subagent-turn-chev.is-open {
  transform: rotate(45deg);
}
.subagent-turn-body {
  padding: 0 10px 10px 36px;
}
.subagent-turn-text {
  margin: 0 0 6px;
  color: var(--color-desk-ink);
  font-size: var(--text-xs);
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
/* 工具调用是轮内的从属行：类别、目标、耗时三列对齐，右端等宽数字。 */
.subagent-tools {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.subagent-tools.is-flat {
  gap: 2px;
}
.subagent-tool-row {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: baseline;
  column-gap: 8px;
  padding: 3px 4px;
  border-radius: var(--radius-desk-sm);
}
.subagent-tool-row:hover {
  background: var(--color-desk-surface-subtle);
}
.subagent-tool-row::before {
  content: "";
  position: absolute;
  top: 9px;
  left: -20px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  border: 1.5px solid var(--color-desk-line-strong);
  background: var(--color-desk-surface);
}
.subagent-tool-row[data-tone="search"]::before {
  border-color: var(--color-desk-chart-1);
}
.subagent-tool-row[data-tone="write"]::before,
.subagent-tool-row[data-tone="edit"]::before {
  border-color: var(--color-desk-warning);
}
.subagent-tool-row[data-tone="terminal"]::before {
  border-color: var(--color-desk-chart-3);
}
.subagent-tool-row[data-phase="error"]::before {
  border-color: var(--color-desk-danger);
  background: var(--color-desk-danger);
}
.subagent-tool-row[data-phase="blocked"]::before {
  border-color: var(--color-desk-warning);
  background: var(--color-desk-warning);
}
.subagent-tool-flag {
  color: var(--color-desk-warning);
  font-size: var(--text-2xs);
  white-space: nowrap;
}
/* 历史降级列表没有轮次卡托底，缩进让出节点位置。 */
.subagent-tools.is-flat .subagent-tool-row {
  padding-left: 12px;
}
.subagent-tools.is-flat .subagent-tool-row::before {
  left: -8px;
}
.subagent-tool-op {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  white-space: nowrap;
}
.subagent-tool-target {
  min-width: 0;
  overflow: hidden;
  color: var(--color-desk-ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.subagent-tool-duration {
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* 结论是这次委派最该被读的一段，字号比工具行高一档。 */
.subagent-summary {
  margin: 0;
  color: var(--color-desk-ink);
  font-size: var(--text-sm);
  line-height: 1.75;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.subagent-list {
  margin: 0;
  padding-left: 14px;
  color: var(--color-desk-ink);
  font-size: var(--text-xs);
  line-height: 1.7;
}
.subagent-list.is-mono {
  padding-left: 0;
  list-style: none;
  font-family: var(--font-mono);
}
.subagent-list li {
  overflow-wrap: anywhere;
}
.subagent-note {
  margin: 0;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
/* 重试说明：成功时也保留上次失败原因，不掩盖曾经失败过。 */
.subagent-retry-note {
  margin: 0;
  padding: 6px 10px;
  border-left: 2px solid var(--color-desk-line-strong);
  border-radius: 0 var(--radius-desk-sm) var(--radius-desk-sm) 0;
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
  line-height: 1.6;
  overflow-wrap: anywhere;
}
/* 错误块：语义底色加左条，与失败状态同一套色。 */
.subagent-error {
  margin: 0;
  padding: 9px 11px;
  border-left: 2px solid var(--color-desk-danger);
  border-radius: 0 var(--radius-desk-sm) var(--radius-desk-sm) 0;
  background: var(--color-desk-danger-soft);
  color: var(--color-desk-danger);
  font-size: var(--text-xs);
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.subagent-footer {
  padding: 11px 20px;
}
/* 停止是次要操作：只换描边与文字色，几何仍走共享按钮契约。 */
.subagent-stop {
  border-color: color-mix(in srgb, var(--color-desk-danger) 40%, var(--color-desk-line-strong));
  color: var(--color-desk-danger);
}
.subagent-stop:not(:disabled):hover {
  border-color: var(--color-desk-danger);
  background: var(--color-desk-danger-soft);
}
@media (prefers-reduced-motion: reduce) {
  .subagent-turn,
  .subagent-turn-head,
  .subagent-tab,
  .subagent-turn-chev {
    transition: none;
  }
}
</style>
