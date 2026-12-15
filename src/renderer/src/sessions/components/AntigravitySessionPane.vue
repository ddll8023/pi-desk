<!-- 独立 ACP 会话面板，由正式入口按项目挂载，不写入 Pi 会话状态。 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import {
  AGY_PROMPT_LIMIT,
  type AgyModelSummary,
  type AgySessionCommand,
  type AgySessionEvent,
  type AgyThinkingOption
} from '../../../../shared/antigravity-session-api'
import type { ProjectionMessage } from '../../../../shared/runtime-api'
import { useAntigravityStore } from '../../providers/stores/antigravity'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'
import MarkdownContent from '../../ui/MarkdownContent.vue'

const props = withDefaults(defineProps<{
  readonly projectPath: string
  readonly initialPrompt?: string
  readonly initialModelId?: string | null
  readonly initialThinkingLevel?: string | null
}>(), {
  initialPrompt: '',
  initialModelId: null,
  initialThinkingLevel: null
})
const api = window.desktop
const draft = ref('')
const error = ref('')
const historyWarning = ref('')
const sessionId = ref<string | null>(null)
const state = ref<'draft' | 'opening' | 'idle' | 'running' | 'stopping' | 'closed'>('draft')
const messages = shallowRef<readonly ProjectionMessage[]>([])
const approvals = ref<Extract<AgySessionEvent, { kind: 'approval' }>[]>([])
const models = shallowRef<readonly AgyModelSummary[]>([])
const thinkingLevels = shallowRef<readonly AgyThinkingOption[]>([])
const currentModelId = ref<string | null>(props.initialModelId ?? null)
const currentThinkingLevel = ref<string | null>(props.initialThinkingLevel ?? null)
const switching = ref<'model' | 'thinking' | null>(null)
const busy = computed(() =>
  state.value === 'opening' || state.value === 'running' || state.value === 'stopping' || switching.value !== null
)
const responding = ref(false)
const activeApproval = computed(() => approvals.value[0] ?? null)
const modelGroups = computed(() => [{
  label: 'Antigravity',
  options: models.value.map(item => ({
    value: item.id,
    label: item.name,
    badge: 'A',
    description: item.description
  }))
}])
const thinkingGroups = computed(() => [{
  options: thinkingLevels.value.map(item => ({
    value: item.value,
    label: item.name
  }))
}])
const currentModelLabel = computed(() => {
  if (!currentModelId.value) return '默认模型'
  return models.value.find(item => item.id === currentModelId.value)?.name ?? currentModelId.value
})
const currentThinkingLabel = computed(() => {
  if (!currentThinkingLevel.value) return '默认'
  return thinkingLevels.value.find(item => item.value === currentThinkingLevel.value)?.name ?? currentThinkingLevel.value
})
const antigravityStore = useAntigravityStore()
const { usage: agyUsage, usageLoading: agyUsageLoading } = storeToRefs(antigravityStore)
const usageSummary = computed(() => {
  const groups = agyUsage.value?.groups ?? []
  if (groups.length === 0) return ''
  const multiGroup = groups.length > 1
  return groups
    .flatMap(group => group.windows.map(item => {
      const label = item.window === '5h' ? '5h' : item.window === 'weekly' ? '周' : item.name
      const prefix = multiGroup ? `${group.name} ` : ''
      return `${prefix}${label} ${Math.round(item.remainingPercent)}%`
    }))
    .join(' · ')
})
let disposed = false
let unsubscribe: (() => void) | undefined
const closedWhileOpening = new Set<string>()

onMounted(() => {
  unsubscribe = api?.onAgySessionEvent(event => {
    if (event.sessionId !== sessionId.value) {
      if (state.value === 'opening' && event.kind === 'closed') closedWhileOpening.add(event.sessionId)
      return
    }
    switch (event.kind) {
      case 'config': {
        models.value = event.models
        thinkingLevels.value = event.thinkingLevels
        currentModelId.value = event.modelId
        currentThinkingLevel.value = event.thinkingLevel
        break
      }
      case 'message': {
        const index = messages.value.findIndex(item => item.id === event.message.id)
        messages.value = index < 0 ? [...messages.value, event.message]
          : messages.value.map(item => item.id === event.message.id ? event.message : item)
        break
      }
      case 'message-delta': {
        messages.value = messages.value.map(item => item.id !== event.messageId ? item : {
          ...item, blocks: item.blocks.map(block => block.contentIndex === 0 ? { ...block, text: block.text + event.text } : block)
        })
        break
      }
      case 'approval': approvals.value.push(event); break
      case 'approval-ended': approvals.value = approvals.value.filter(item => item.approvalId !== event.approvalId); break
      case 'closed': state.value = 'closed'; approvals.value = []; break
    }
  })
  void antigravityStore.refreshUsage(false)
  if (props.initialPrompt.trim()) {
    draft.value = props.initialPrompt
    void submit()
  }
})

async function invoke(command: AgySessionCommand) {
  if (!api) return { ok: false as const, message: '当前页面没有 Antigravity 桌面接口。' }
  try { return await api.agySessionCommand(command) } catch {
    return { ok: false as const, message: '无法联系 Antigravity 会话服务。' }
  }
}

onBeforeUnmount(() => {
  disposed = true
  unsubscribe?.()
  if (sessionId.value && state.value !== 'closed') void invoke({ kind: 'close', sessionId: sessionId.value })
})

async function submit(): Promise<void> {
  if (!draft.value.trim() || busy.value || state.value === 'closed') return
  const text = draft.value
  error.value = ''
  if (!sessionId.value) {
    state.value = 'opening'
    const result = await invoke({
      kind: 'open',
      projectPath: props.projectPath,
      ...(props.initialModelId ? { modelId: props.initialModelId } : {}),
      ...(props.initialThinkingLevel ? { thinkingLevel: props.initialThinkingLevel } : {})
    })
    if (disposed) {
      if (result.ok) void invoke({ kind: 'close', sessionId: result.sessionId })
      return
    }
    const closed = result.ok && closedWhileOpening.has(result.sessionId)
    closedWhileOpening.clear()
    if (!result.ok) { state.value = 'draft'; error.value = result.message; return }
    sessionId.value = result.sessionId
    if (closed) { state.value = 'closed'; return }
  }
  state.value = 'running'
  const result = await invoke({ kind: 'prompt', sessionId: sessionId.value, text })
  if (disposed) return
  if (result.ok) {
    if (draft.value === text) draft.value = ''
    historyWarning.value = result.historyWarning ?? ''
  } else error.value = result.message
  settlePrompt()
}

function settlePrompt(): void {
  if (state.value === 'running' || state.value === 'stopping') state.value = 'idle'
}

async function stop(): Promise<void> {
  if (!sessionId.value || state.value !== 'running') return
  state.value = 'stopping'
  const result = await invoke({ kind: 'stop', sessionId: sessionId.value })
  if (!disposed && !result.ok && state.value === 'stopping') { state.value = 'running'; error.value = result.message }
}

async function respond(approvalId: string, allow: boolean): Promise<void> {
  if (!sessionId.value || responding.value) return
  responding.value = true
  const result = await invoke({ kind: 'approve', sessionId: sessionId.value, approvalId, allow })
  if (disposed) return
  responding.value = false
  if (!result.ok) error.value = result.message
}

async function changeModel(modelId: string): Promise<void> {
  if (!sessionId.value || state.value !== 'idle' || switching.value !== null || modelId === currentModelId.value) return
  switching.value = 'model'
  error.value = ''
  const result = await invoke({ kind: 'set-model', sessionId: sessionId.value, modelId })
  if (disposed) return
  switching.value = null
  if (!result.ok) error.value = result.message
}

async function changeThinking(thinkingLevel: string): Promise<void> {
  if (!sessionId.value || state.value !== 'idle' || switching.value !== null || thinkingLevel === currentThinkingLevel.value) return
  switching.value = 'thinking'
  error.value = ''
  const result = await invoke({ kind: 'set-thinking', sessionId: sessionId.value, thinkingLevel })
  if (disposed) return
  switching.value = null
  if (!result.ok) error.value = result.message
}
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col" aria-label="Antigravity 会话">
    <div class="antigravity-session-scroll scroll-area min-h-0 flex-1 overflow-y-auto py-6">
      <article v-for="message in messages" :key="message.id" class="agy-column text-sm leading-relaxed not-last:mb-6">
        <div :class="message.role === 'user' ? 'ml-auto w-fit max-w-[86%] rounded-desk-lg bg-desk-accent-soft px-4 py-2.5' : ''">
          <h3 v-if="message.role === 'user'" class="sr-only">你</h3>
          <h3 v-else class="mb-1.5 text-xs font-semibold text-desk-muted">Antigravity</h3>
          <div v-for="block in message.blocks" :key="block.contentIndex">
            <MarkdownContent v-if="message.role === 'assistant'" :text="block.text" />
            <p v-else class="whitespace-pre-wrap">{{ block.text }}</p>
            <p v-if="block.truncated" class="mt-2 text-xs text-desk-muted" role="status">回复已截断。</p>
          </div>
          <p v-if="message.errorMessage" class="mt-2 text-sm text-desk-danger" role="status">{{ message.errorMessage }}</p>
        </div>
      </article>
    </div>
    <section v-if="activeApproval" :key="activeApproval.approvalId" class="agy-column mb-3" aria-label="Antigravity 操作审批">
      <div class="scroll-area max-h-[30vh] overflow-y-auto rounded-desk-lg border border-desk-line bg-desk-surface p-3 text-sm">
      <p class="mb-1 font-medium" role="status">Antigravity 请求一次性权限：{{ activeApproval.title }}</p>
      <ul class="list-inside list-disc break-all">
        <li v-for="path in new Set(activeApproval.paths)" :key="path">{{ path }}</li>
      </ul>
      <div class="mt-2 flex gap-2">
        <AppButton :disabled="responding" @click="respond(activeApproval.approvalId, false)">拒绝</AppButton>
        <AppButton variant="primary" :disabled="responding" @click="respond(activeApproval.approvalId, true)">仅允许本次</AppButton>
      </div>
      </div>
    </section>
    <form class="agy-column pb-4" @submit.prevent="submit">
      <div class="space-y-1 px-1 text-xs leading-5 text-desk-muted not-empty:pb-2">
      <p v-if="error" class="text-desk-danger" role="alert">{{ error }}</p>
      <p v-if="historyWarning" role="status">{{ historyWarning }}</p>
      <p v-if="state === 'opening'" role="status">正在建立 Antigravity 会话…</p>
      <p v-else-if="state === 'running' && !approvals.length" role="status">Antigravity 正在处理…</p>
      <p v-else-if="state === 'stopping'" role="status">已请求停止，等待 Antigravity 确认。</p>
      <p v-else-if="state === 'closed'" role="status">连接已关闭，仅可回看。</p>
      </div>
      <div v-if="state !== 'closed' || draft" class="prompt-composer-shell">
        <textarea
          v-model="draft"
          class="scroll-area w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
          rows="2"
          aria-label="消息"
          placeholder="输入消息…"
          :maxlength="AGY_PROMPT_LIMIT"
          :readonly="busy || state === 'closed'"
        />
        <div v-if="state !== 'closed'" class="flex items-end gap-2">
          <div class="agy-options flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <AppSelect
          v-if="models.length > 0"
          id="agy-session-model-select"
          label="Antigravity 会话模型"
          :groups="modelGroups"
          :model-value="currentModelId ?? ''"
          :empty-label="currentModelLabel"
          selected-meta="antigravity"
          selected-badge="A"
          :disabled="state !== 'idle' || switching !== null || models.length <= 1"
          aria-label="Antigravity 会话模型"
          @update:model-value="changeModel"
        />
        <AppSelect
          v-if="thinkingLevels.length > 0"
          id="agy-session-thinking-select"
          label="Antigravity 思考程度"
          :groups="thinkingGroups"
          :model-value="currentThinkingLevel ?? ''"
          :empty-label="currentThinkingLabel"
          selected-meta="思考"
          :disabled="state !== 'idle' || switching !== null || thinkingLevels.length <= 1"
          aria-label="Antigravity 思考程度"
          @update:model-value="changeThinking"
        />
          </div>
          <AppButton
            v-if="state === 'running' || state === 'stopping'"
            type="button" variant="icon-primary" class="prompt-composer-send" aria-label="停止"
            :disabled="state === 'stopping'" @click="stop"
          >
            <template #tooltip>停止</template>
            ■
          </AppButton>
          <AppButton v-else type="submit" variant="icon-primary" class="prompt-composer-send" aria-label="发送" :disabled="busy || !draft.trim()">
            <template #tooltip>发送</template>
            ↑
          </AppButton>
        </div>
      </div>
      <div
        v-if="state !== 'closed' && (models.length > 0 || thinkingLevels.length > 0) && usageSummary"
        class="mt-1 flex items-center gap-2 px-1 text-xs text-desk-muted tabular-nums"
      >
        <span>额度 {{ usageSummary }}</span>
        <AppButton
          type="button"
          variant="compact"
          :disabled="agyUsageLoading"
          aria-label="刷新 Antigravity 额度"
          @click="antigravityStore.refreshUsage(true)"
        >{{ agyUsageLoading ? '刷新中…' : '刷新' }}</AppButton>
      </div>
    </form>
  </section>
</template>

<style scoped>
.agy-column {
  width: min(100%, 56rem);
  margin-inline: auto;
  padding-inline: clamp(12px, 2vw, 24px);
  overflow-wrap: anywhere;
}

.agy-options :deep(.app-select-trigger) {
  width: fit-content;
  max-width: min(100%, 18rem);
  min-width: 0;
}
</style>
