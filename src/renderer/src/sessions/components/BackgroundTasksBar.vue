<!-- 会话内后台运行条：把「本会话仍在跑的命令与子任务」合成一行入口，收起时只占一行。
     命令条目来自宿主登记的真实进程（pid、端口、阶段），子任务条目来自工具投影的运行中快照；
     两者都不按输出或命令文本推断状态。停止与中止都要先确认，后果写在确认框里。 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { BackgroundTaskView, RuntimeTarget } from '../../../../shared/runtime-api'
import type { SubAgentPhase, SubAgentView } from '../../../../shared/sub-agent-view'
import { formatElapsedClock } from '../live-status'
import { useTickingNow } from '../clock'
import { useRuntimeStore } from '../stores/runtime'
import { useBackgroundTasksStore } from '../stores/background-tasks'
import AppButton from '../../ui/AppButton.vue'
import AlertDialog from '../../ui/AlertDialog.vue'
import SubAgentDialog from './SubAgentDialog.vue'

/** 一次委派内的全部子任务；点击条目时按委派打开同一个弹窗。 */
interface DelegateGroup {
  readonly key: string
  readonly views: readonly SubAgentView[]
}

const TASK_LABELS: Readonly<Record<SubAgentView['taskType'], string>> = {
  query: '代码查询',
  research: '技术调研',
  review: '代码审查',
  document: '文档编写'
}

const runtime = useRuntimeStore()
const store = useBackgroundTasksStore()

/** 目标身份只在前台实例就绪时存在；未就绪时不展示，也不发请求。 */
const target = computed<RuntimeTarget | null>(() => {
  const view = runtime.view
  if (view.phase !== 'ready') return null
  const { runId, runtimeId } = view.snapshot
  if (runId === null || runtimeId === null) return null
  return { runId, runtimeId }
})
const runId = computed(() => target.value?.runId ?? null)
const runtimeId = computed(() => target.value?.runtimeId ?? null)

/** 只列仍在进行的命令：已退出的不进这条，退出码与输出由工具卡片承担。 */
const commands = computed<readonly BackgroundTaskView[]>(() => store.liveTasksOf(runId.value, runtimeId.value))

/** 委派分组：只有含进行中子任务的委派才进入清单。 */
const delegateGroups = computed<readonly DelegateGroup[]>(() => {
  const groups: DelegateGroup[] = []
  for (const tool of runtime.tools) {
    if (tool.subAgents.length === 0) continue
    if (!tool.subAgents.some(isLiveAgent)) continue
    groups.push({ key: tool.toolCallId, views: tool.subAgents })
  }
  return groups
})

const liveAgents = computed<readonly SubAgentView[]>(() => (
  delegateGroups.value.flatMap(group => group.views.filter(isLiveAgent))
))

const totalCount = computed(() => commands.value.length + liveAgents.value.length)
const expanded = ref(false)
const openOutputId = ref<string | null>(null)
const outputText = ref<string | null>(null)
const outputLoading = ref(false)

/** 计时基准取最早开始的一项；没有开始时刻时不显示，避免编造时长。 */
const startedAt = computed<number | null>(() => {
  let earliest: number | null = null
  for (const task of commands.value) {
    if (task.startedAt <= 0) continue
    earliest = earliest === null ? task.startedAt : Math.min(earliest, task.startedAt)
  }
  for (const agent of liveAgents.value) {
    if (agent.startedAt === null) continue
    earliest = earliest === null ? agent.startedAt : Math.min(earliest, agent.startedAt)
  }
  return earliest
})

const now = useTickingNow(() => totalCount.value > 0)
const elapsedText = computed(() => (
  startedAt.value === null ? null : formatElapsedClock(Math.max(0, now.value - startedAt.value))
))

/** 摘要只写能一眼区分的东西：端口与子任务数；不再重复命令名。 */
const summary = computed(() => {
  const parts: string[] = []
  const ports = commands.value.map(task => task.port).filter((port): port is number => port !== null)
  if (ports.length > 0) parts.push(`端口 ${ports.join(' · ')}`)
  if (liveAgents.value.length > 0) parts.push(`子任务 ${liveAgents.value.length}`)
  return parts.join(' · ')
})

function isLiveAgent(view: SubAgentView): boolean {
  return view.phase === 'running' || view.phase === 'cancelling' || view.phase === 'queued'
}

function durationOf(started: number): string {
  return formatElapsedClock(Math.max(0, now.value - started))
}

function agentDuration(view: SubAgentView): string | null {
  if (view.startedAt === null) return null
  const end = view.endedAt ?? now.value
  return formatElapsedClock(Math.max(0, end - view.startedAt))
}

const PHASE_LABELS: Readonly<Record<SubAgentPhase, string>> = {
  queued: '等待派发',
  running: '执行中',
  cancelling: '已请求停止',
  succeeded: '已完成',
  failed: '失败',
  aborted: '已中断'
}

/** 命令阶段文案：颜色之外的第二通道，色弱与读屏都能区分。 */
const COMMAND_PHASE_LABELS: Readonly<Record<BackgroundTaskView['phase'], string>> = {
  starting: '启动中',
  running: '运行中',
  stopping: '停止中',
  exited: '已退出',
  failed: '启动失败',
  killed: '已终止'
}

/** 子代理详情弹窗：按委派打开，可切换同批次的其余任务。 */
const dialogOpen = ref(false)
const dialogTaskId = ref<string | null>(null)

/** 弹窗内容跟随投影刷新，不在打开瞬间冻结一份拷贝。 */
const dialogViews = computed<readonly SubAgentView[]>(() => {
  const group = delegateGroups.value.find(item => item.views.some(agent => agent.taskId === dialogTaskId.value))
  return group?.views ?? []
})

function openAgentDialog(view: SubAgentView): void {
  const group = delegateGroups.value.find(item => item.views.some(agent => agent.taskId === view.taskId))
  if (group === undefined) return
  dialogTaskId.value = view.taskId
  dialogOpen.value = true
}

/** 停止与中止共用同一个确认框，按待处理动作分派。 */
type PendingStop =
  | { readonly kind: 'command'; readonly taskId: string; readonly command: string; readonly label: string }
  | { readonly kind: 'agent'; readonly taskId: string; readonly objective: string }
const pendingStop = ref<PendingStop | null>(null)
const confirmOpen = computed(() => pendingStop.value !== null)
const stopping = ref(false)
const stopError = ref<string | null>(null)

/** 确认框文案在脚本里分支，模板不再对可空对象做条件访问。 */
const confirmCopy = computed(() => {
  const pending = pendingStop.value
  if (pending === null) return { title: '', description: '', detail: '', confirmLabel: '' }
  if (pending.kind === 'command') {
    return {
      title: '停止后台命令',
      description: `将终止「${pending.label}」的整棵进程树，端口随后释放。`,
      detail: pending.command,
      confirmLabel: '停止'
    }
  }
  return {
    title: '中止子任务',
    description: '将请求停止这个子任务；已产生的输出与结论保留。',
    detail: pending.objective,
    confirmLabel: '中止'
  }
})

function askStopCommand(task: BackgroundTaskView): void {
  pendingStop.value = { kind: 'command', taskId: task.taskId, command: task.command, label: task.label }
}

function askStopAgent(view: SubAgentView): void {
  pendingStop.value = { kind: 'agent', taskId: view.taskId, objective: view.objective }
}

/** 取消确认：同时清掉上一次的失败原因，避免下次打开还挂着旧错误。 */
function cancelStop(): void {
  pendingStop.value = null
  stopError.value = null
}

async function confirmStop(): Promise<void> {
  const pending = pendingStop.value
  const current = target.value
  if (pending === null || stopping.value) return
  // 目标已失效：关掉确认框并说明原因，不让按钮点了没反应。
  if (current === null) {
    stopError.value = '当前会话已不在可操作状态，未发出停止请求。'
    return
  }
  stopping.value = true
  stopError.value = null
  try {
    if (pending.kind === 'command') {
      const reason = await store.stop(current, pending.taskId)
      if (reason !== null) { stopError.value = reason; return }
      if (openOutputId.value === pending.taskId) {
        openOutputId.value = null
        outputText.value = null
      }
    } else {
      // 中止只发请求：真正的终态由工具快照给出，这里不改写阶段。
      await runtime.cancelSubAgents([pending.taskId])
    }
    pendingStop.value = null
  } finally {
    stopping.value = false
  }
}

/** 输出按需拉取一次：常驻日志不做实时推送，界面标注为最近输出。 */
async function toggleOutput(task: BackgroundTaskView): Promise<void> {
  if (openOutputId.value === task.taskId) {
    openOutputId.value = null
    outputText.value = null
    return
  }
  const current = target.value
  if (current === null) return
  openOutputId.value = task.taskId
  outputText.value = null
  outputLoading.value = true
  try {
    const output = await store.readOutput(current, task.taskId, 60)
    // 返回前已切到别的条目：丢弃这份结果，不写进另一个任务的展开区。
    if (openOutputId.value !== task.taskId) return
    outputText.value = output?.text ?? '输出不可读：任务可能已结束或超出保留上限。'
  } finally {
    if (openOutputId.value === task.taskId) outputLoading.value = false
  }
}

/** 先订阅再取基准：订阅只覆盖建立之后的变化，顺序反了会让基准把新推送盖回去。 */
store.initialize()
onMounted(() => {
  // 组件重建时订阅已在 setup 建立；这里只补一次当前实例的基准。
  const current = target.value
  if (current !== null) void store.refresh(current)
})
// 状态广播会整体替换 runtime.view，按对象监听会让每次广播都重发一次请求；只认两个原始值。
watch([runId, runtimeId], ([nextRun, nextRuntime]) => {
  if (nextRun === null || nextRuntime === null) return
  void store.refresh({ runId: nextRun, runtimeId: nextRuntime })
})
onBeforeUnmount(() => { store.dispose() })
</script>

<template>
  <!-- 根容器常驻：条目全部结束时不卸载弹层，避免确认框或子代理弹窗连同焦点一起消失。 -->
  <div class="bg-tasks-root">
    <div v-if="totalCount > 0" class="bg-tasks">
      <button
        type="button"
        class="bg-strip"
        :aria-expanded="expanded"
        :aria-label="`后台运行 ${totalCount} 项${summary === '' ? '' : `，${summary}`}，${expanded ? '收起' : '展开'}清单`"
        @click="expanded = !expanded"
      >
        <span class="bg-led" aria-hidden="true"></span>
        <span class="bg-count">{{ totalCount }} 项后台运行</span>
        <span v-if="summary !== ''" class="bg-summary">{{ summary }}</span>
        <span v-if="elapsedText !== null" class="bg-timer">{{ elapsedText }}</span>
        <span class="bg-caret" aria-hidden="true">{{ expanded ? '▾' : '▸' }}</span>
      </button>

      <div v-if="expanded" class="bg-panel">
        <template v-if="commands.length > 0">
          <p class="bg-group">
            <span class="bg-group-title">命令 {{ commands.length }}</span>
            <span class="bg-group-hint">由本会话启动，状态来自真实进程</span>
          </p>
          <div v-for="task in commands" :key="task.taskId" class="bg-item">
            <div class="bg-row">
              <span class="bg-dot" :class="`is-${task.phase}`" aria-hidden="true"></span>
              <span class="bg-name">
                <code>{{ task.command }}</code>
                <span class="bg-label">{{ task.label }}</span>
              </span>
              <span class="bg-status">{{ COMMAND_PHASE_LABELS[task.phase] }}</span>
              <span v-if="task.port !== null" class="bg-port">:{{ task.port }}</span>
              <span class="bg-dur">{{ durationOf(task.startedAt) }}</span>
              <AppButton variant="compact" @click="toggleOutput(task)">
                {{ openOutputId === task.taskId ? '收起输出' : '最近输出' }}
              </AppButton>
              <AppButton
                variant="compact"
                :disabled="store.isStopping(task.taskId) || task.phase === 'stopping'"
                @click="askStopCommand(task)"
              >
                {{ store.isStopping(task.taskId) || task.phase === 'stopping' ? '停止中' : '停止' }}
              </AppButton>
            </div>
            <div v-if="openOutputId === task.taskId" class="bg-output">
              <pre v-if="outputLoading">正在读取最近输出…</pre>
              <pre
                v-else
                class="scroll-area"
                tabindex="0"
                role="region"
                :aria-label="`${task.label} 的最近输出`"
              >{{ outputText }}</pre>
            </div>
          </div>
        </template>

        <template v-if="liveAgents.length > 0">
          <p class="bg-group">
            <span class="bg-group-title">子任务 {{ liveAgents.length }}</span>
            <span class="bg-group-hint">点击查看执行过程</span>
          </p>
          <div v-for="agent in liveAgents" :key="agent.taskId" class="bg-row">
            <span class="bg-dot" :class="`is-${agent.phase}`" aria-hidden="true"></span>
            <button type="button" class="bg-agent" @click="openAgentDialog(agent)">
              <span class="bg-agent-type">{{ TASK_LABELS[agent.taskType] }}</span>
              <span class="bg-agent-objective">{{ agent.objective }}</span>
            </button>
            <span class="bg-status">{{ PHASE_LABELS[agent.phase] }}</span>
            <span v-if="agentDuration(agent) !== null" class="bg-dur">{{ agentDuration(agent) }}</span>
            <AppButton variant="compact" @click="askStopAgent(agent)">中止</AppButton>
          </div>
        </template>

        <p v-if="stopError !== null" class="bg-error" role="alert">{{ stopError }}</p>
      </div>
    </div>

    <SubAgentDialog
      :open="dialogOpen"
      :views="dialogViews"
      :initial-task-id="dialogTaskId"
      @close="dialogOpen = false"
    />

    <!-- 确认框自身不带 Teleport：由这里统一挂到 body，避免被输入区容器裁剪。 -->
    <Teleport to="body">
      <AlertDialog
        :open="confirmOpen"
        :title="confirmCopy.title"
        :description="confirmCopy.description"
        :detail="confirmCopy.detail"
        :confirm-label="confirmCopy.confirmLabel"
        :confirm-disabled="stopping"
        @confirm="confirmStop"
        @cancel="cancelStop"
      >
        <template #body>
          <p v-if="stopError !== null" class="bg-dialog-error" role="alert">{{ stopError }}</p>
        </template>
      </AlertDialog>
    </Teleport>
  </div>
</template>

      <template v-if="liveAgents.length > 0">
        <p class="bg-group">
          <span class="bg-group-title">子任务 {{ liveAgents.length }}</span>
          <span class="bg-group-hint">点击查看执行过程</span>
        </p>
        <div v-for="agent in liveAgents" :key="agent.taskId" class="bg-row">
          <span class="bg-dot" :class="`is-${agent.phase}`" aria-hidden="true"></span>
          <button type="button" class="bg-agent" @click="openAgentDialog(agent)">
            <span class="bg-agent-type">{{ TASK_LABELS[agent.taskType] }}</span>
            <span class="bg-agent-objective">{{ agent.objective }}</span>
          </button>
          <span class="bg-status">{{ PHASE_LABELS[agent.phase] }}</span>
          <span v-if="agentDuration(agent) !== null" class="bg-dur">{{ agentDuration(agent) }}</span>
          <AppButton variant="compact" @click="askStopAgent(agent)">中止</AppButton>
        </div>
      </template>

      <p v-if="stopError !== null" class="bg-error" role="alert">{{ stopError }}</p>
    </div>

    <SubAgentDialog
      :open="dialogOpen"
      :views="dialogViews"
      :initial-task-id="dialogTaskId"
      @close="dialogOpen = false"
    />

    <!-- 确认框自身不带 Teleport：由这里统一挂到 body，避免被输入区容器裁剪。 -->
    <Teleport to="body">
      <AlertDialog
        :open="confirmOpen"
        :title="confirmCopy.title"
        :description="confirmCopy.description"
        :detail="confirmCopy.detail"
        :confirm-label="confirmCopy.confirmLabel"
        :confirm-disabled="stopping"
        @confirm="confirmStop"
        @cancel="pendingStop = null"
      />
    </Teleport>
  </div>
</template>

<style scoped>
/* 列宽与左右内边距由挂载处的 .chat-column 与 px-* 提供，这里只管与输入坞之间的间距。 */
.bg-tasks { margin-bottom: .375rem; }
.bg-strip {
  display: flex;
  align-items: center;
  gap: .5rem;
  width: 100%;
  padding: .3125rem .625rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-dock);
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  text-align: left;
  cursor: pointer;
  transition: border-color var(--default-transition-duration) ease;
}
.bg-strip:hover { border-color: var(--color-desk-line-strong); }
.bg-led {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-desk-accent);
  animation: bg-pulse 1.6s ease-in-out infinite;
}
@keyframes bg-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: .35; transform: scale(.82); }
}
@media (prefers-reduced-motion: reduce) {
  .bg-led { animation: none; }
}
.bg-count { color: var(--color-desk-ink); font-weight: 600; }
.bg-summary { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bg-timer { flex: none; font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.bg-caret { flex: none; width: .75rem; text-align: center; }
.bg-panel {
  margin-top: .25rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-lg);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-pop);
  overflow: hidden;
}
.bg-group {
  display: flex;
  align-items: baseline;
  gap: .5rem;
  margin: 0;
  padding: .5rem .75rem .25rem;
  font-size: var(--text-2xs);
  color: var(--color-desk-muted);
}
.bg-group-title { color: var(--color-desk-ink); font-weight: 600; }
.bg-group-hint { color: var(--color-desk-muted); }
.bg-item + .bg-item { border-top: 1px solid color-mix(in srgb, var(--color-desk-line) 70%, transparent); }
.bg-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .5rem;
  padding: .4375rem .75rem;
  font-size: var(--text-xs);
}
.bg-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--color-desk-muted); }
.bg-dot.is-running, .bg-dot.is-starting { background: var(--color-desk-accent); }
.bg-dot.is-stopping, .bg-dot.is-cancelling, .bg-dot.is-queued { background: var(--color-desk-warning); }
.bg-name { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: .375rem; overflow: hidden; }
.bg-name code {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  color: var(--color-desk-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bg-label { flex: none; color: var(--color-desk-muted); font-size: var(--text-2xs); }
.bg-port {
  flex: none;
  padding: .0625rem .25rem;
  border-radius: 4px;
  background: var(--color-desk-accent-soft);
  color: var(--color-desk-accent);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
}
.bg-dur {
  flex: none;
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
}
.bg-status { flex: none; color: var(--color-desk-muted); font-size: var(--text-2xs); }
.bg-agent {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: .375rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.bg-agent-type {
  flex: none;
  padding: 0 .3125rem;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
.bg-agent-objective { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bg-agent:hover .bg-agent-objective { color: var(--color-desk-accent); text-decoration: underline; }
.bg-output {
  padding: .25rem .75rem .625rem 1.75rem;
  background: var(--color-desk-surface-subtle);
  border-top: 1px dashed var(--color-desk-line);
}
.bg-output pre {
  margin: 0;
  max-height: 12rem;
  overflow: auto;
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  line-height: 1.7;
  color: var(--color-desk-muted);
  white-space: pre;
}
.bg-error {
  margin: 0;
  padding: .375rem .75rem .5rem;
  border-top: 1px solid var(--color-desk-line);
  color: var(--color-desk-danger);
  font-size: var(--text-2xs);
}
/* 停止失败时确认框仍开着，错误必须出现在遮罩之内，否则用户只看到按钮没反应。 */
.bg-dialog-error {
  margin: .5rem 0 0;
  color: var(--color-desk-danger);
  font-size: var(--text-2xs);
  line-height: 1.6;
}
</style>
