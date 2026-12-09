<!-- 独立 ACP 会话面板，由正式入口按项目挂载，不写入 Pi 会话状态。 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { AGY_PROMPT_LIMIT, type AgySessionCommand, type AgySessionEvent } from '../../../../shared/antigravity-session-api'
import type { ProjectionMessage } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import MarkdownContent from '../../ui/MarkdownContent.vue'

const props = withDefaults(defineProps<{
  readonly projectPath: string
  readonly initialPrompt?: string
  readonly initialModelId?: string | null
}>(), {
  initialPrompt: '',
  initialModelId: null
})
const api = window.desktop
const draft = ref('')
const error = ref('')
const historyWarning = ref('')
const sessionId = ref<string | null>(null)
const state = ref<'draft' | 'opening' | 'idle' | 'running' | 'stopping' | 'closed'>('draft')
const messages = shallowRef<readonly ProjectionMessage[]>([])
const approvals = ref<Extract<AgySessionEvent, { kind: 'approval' }>[]>([])
const busy = computed(() => state.value === 'opening' || state.value === 'running' || state.value === 'stopping')
const responding = ref(false)
const activeApproval = computed(() => approvals.value[0] ?? null)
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
      ...(props.initialModelId ? { modelId: props.initialModelId } : {})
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
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col" aria-label="Antigravity 会话">
    <div class="min-h-0 flex-1 overflow-y-auto px-4 py-3">
      <article v-for="message in messages" :key="message.id" class="chat-column mx-auto pb-4">
        <h3 class="field-label">{{ message.role === 'user' ? '你' : 'Antigravity' }}</h3>
        <div v-for="block in message.blocks" :key="block.contentIndex">
          <MarkdownContent v-if="message.role === 'assistant'" :text="block.text" />
          <p v-else class="whitespace-pre-wrap break-words">{{ block.text }}</p>
          <p v-if="block.truncated" role="status">回复已截断。</p>
        </div>
        <p v-if="message.errorMessage" role="status">{{ message.errorMessage }}</p>
      </article>
    </div>
    <section v-if="activeApproval" :key="activeApproval.approvalId" class="chat-column mx-auto w-full px-4 py-2" aria-label="Antigravity 操作审批">
      <p role="status">Antigravity 请求一次性权限：{{ activeApproval.title }}</p>
      <ul class="list-inside list-disc break-all">
        <li v-for="path in new Set(activeApproval.paths)" :key="path">{{ path }}</li>
      </ul>
      <div class="mt-2 flex gap-2">
        <AppButton :disabled="responding" @click="respond(activeApproval.approvalId, false)">拒绝</AppButton>
        <AppButton variant="primary" :disabled="responding" @click="respond(activeApproval.approvalId, true)">仅允许本次</AppButton>
      </div>
    </section>
    <form class="chat-column mx-auto w-full px-4 pb-3" @submit.prevent="submit">
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="historyWarning" role="status">{{ historyWarning }}</p>
      <p v-if="state === 'opening'" role="status">正在建立 Antigravity 会话…</p>
      <p v-else-if="state === 'running' && !approvals.length" role="status">Antigravity 正在处理…</p>
      <p v-else-if="state === 'stopping'" role="status">已请求停止，等待 Antigravity 确认。</p>
      <p v-else-if="state === 'closed'" role="status">连接已关闭，仅可回看。</p>
      <label v-if="state !== 'closed' || draft" class="field-label block">
        消息
        <textarea v-model="draft" class="text-control block w-full" :maxlength="AGY_PROMPT_LIMIT" :readonly="busy || state === 'closed'" />
      </label>
      <AppButton v-if="state === 'running' || state === 'stopping'" type="button" :disabled="state === 'stopping'" @click="stop">停止</AppButton>
      <AppButton v-else-if="state !== 'closed'" type="submit" variant="primary" :disabled="busy || !draft.trim()">发送</AppButton>
    </form>
  </section>
</template>
