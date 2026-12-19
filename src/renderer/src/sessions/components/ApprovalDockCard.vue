<!-- 输入坞上方停靠确认卡：承接 request_confirmation 的结构化门禁批准，不压暗上方正文，便于对照阅读方案。
     共用 Extension UI FIFO 队列与收起态（原位新草稿不渲染）；支持批准、带意见退回（Alt+R 展开、Ctrl/⌘+Enter 提交）、拒绝与取消（Esc 在输入法组合态不生效，意见框展开时优先收起意见输入，否则取消）。
     输入坞尝试发送新消息时触发轻抖提示，避免绕过待确认请求。 -->
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import type {
  ExtensionApprovalItemOp,
  ExtensionDialogRequest,
  ExtensionDialogResponseInput
} from '../../../../shared/extension-ui-api'
import { useExtensionUiStore } from '../stores/extension-ui'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import AppButton from '../../ui/AppButton.vue'

const OP_LABELS: Readonly<Record<ExtensionApprovalItemOp, string>> = {
  add: '新增',
  edit: '修改',
  delete: '删除',
  run: '运行',
  info: '说明'
}

const extensionStore = useExtensionUiStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const { respondState, guardPulseSeq } = storeToRefs(extensionStore)

const titleId = useId()
const panel = ref<HTMLElement | null>(null)
const feedbackInput = ref<HTMLTextAreaElement | null>(null)
const feedbackOpen = ref(false)
const feedbackDraft = ref('')
const guardVisible = ref(false)
let guardTimer: ReturnType<typeof setTimeout> | null = null

/** 队首停靠确认卡；原位新建草稿与收起态不渲染，请求仍留在队列等待。 */
const dialog = computed<ExtensionDialogRequest | null>(() => {
  if (workspaceTabsStore.isChatNewDraft) return null
  const current = extensionStore.dockApprovalDialog
  if (current === null) return null
  if (extensionStore.minimizedDialogId === current.id) return null
  return current
})

const approval = computed(() => dialog.value?.approval ?? null)
const queueTotal = computed(() => extensionStore.dialogs.length)
const busy = computed(() => respondState.value.phase === 'sending')
const isHighRisk = computed(() => approval.value?.risk === 'high')
const canSubmitFeedback = computed(() => !busy.value && feedbackDraft.value.trim() !== '')

// 切换确认请求时重置意见输入与提示，避免把上一条草稿带到新审批上。
watch(
  () => dialog.value?.id ?? null,
  () => {
    feedbackOpen.value = false
    feedbackDraft.value = ''
    guardVisible.value = false
    if (guardTimer !== null) {
      clearTimeout(guardTimer)
      guardTimer = null
    }
  }
)

// 收到输入坞拦截脉冲时轻抖卡片并显示固定占位提示，提醒先回应或收起。
watch(guardPulseSeq, (seq) => {
  if (seq === 0 || dialog.value === null) return
  guardVisible.value = true
  if (guardTimer !== null) clearTimeout(guardTimer)
  guardTimer = setTimeout(() => {
    guardVisible.value = false
    guardTimer = null
  }, 2_600)
  const element = panel.value
  if (element === null || typeof element.animate !== 'function') return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const keyframes = reduced
    ? [{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }]
    : [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-3px)' },
        { transform: 'translateX(0)' }
      ]
  element.animate(keyframes, { duration: 300, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' })
})

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable
    || target instanceof HTMLInputElement
    || target instanceof HTMLTextAreaElement
    || target instanceof HTMLSelectElement
}

function opTagClass(op: ExtensionApprovalItemOp): string {
  if (op === 'add') return 'approval-dock-op-add'
  if (op === 'delete' || op === 'run') return 'approval-dock-op-warn'
  if (op === 'edit') return 'approval-dock-op-edit'
  return 'approval-dock-op-info'
}

async function respondCurrent(response: ExtensionDialogResponseInput): Promise<void> {
  const current = dialog.value
  if (current === null || busy.value) return
  await extensionStore.respond(current.id, response)
}

function approve(): void {
  void respondCurrent({ kind: 'confirm', confirmed: true })
}

function reject(): void {
  void respondCurrent({ kind: 'confirm', confirmed: false })
}

function cancel(): void {
  void respondCurrent({ kind: 'cancelled' })
}

function minimize(): void {
  const current = dialog.value
  if (current === null) return
  extensionStore.minimizeDialog(current.id)
}

async function openFeedback(): Promise<void> {
  if (busy.value || approval.value?.allowRevise !== true) return
  feedbackOpen.value = true
  await nextTick()
  feedbackInput.value?.focus()
}

function closeFeedback(): void {
  feedbackOpen.value = false
}

function submitFeedback(): void {
  const note = feedbackDraft.value.trim()
  if (note === '' || busy.value) return
  void respondCurrent({ kind: 'revise', feedback: note })
}

function onFeedbackKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    submitFeedback()
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (dialog.value === null) return
  if (event.isComposing) return
  if (event.key === 'Escape') {
    event.preventDefault()
    // 意见框展开时优先收起意见输入，避免误取消整条审批及丢失草稿。
    if (feedbackOpen.value) closeFeedback()
    else cancel()
    return
  }
  if (event.altKey
    && !event.ctrlKey
    && !event.metaKey
    && event.code === 'KeyR'
    && approval.value?.allowRevise === true
    && !feedbackOpen.value
    && !busy.value
    && !isTypingTarget(event.target)) {
    event.preventDefault()
    void openFeedback()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  if (guardTimer !== null) {
    clearTimeout(guardTimer)
    guardTimer = null
  }
})
</script>

<template>
  <Transition name="pop-motion">
    <section
      v-if="dialog !== null && approval !== null"
      ref="panel"
      role="region"
      :aria-labelledby="titleId"
      class="approval-dock-card"
      :class="{ 'is-high-risk': isHighRisk }"
    >
      <header class="approval-dock-header">
        <span class="sr-only" aria-live="polite">
          新的确认请求：{{ approval.category }}，{{ dialog.title }}
        </span>
        <div class="min-w-0 flex-1">
          <div class="approval-dock-meta">
            <span
              class="approval-dock-chip"
              :class="isHighRisk ? 'is-warning' : 'is-accent'"
            >{{ approval.category }}</span>
            <span v-if="queueTotal > 1" class="approval-dock-queue">待处理 1 / {{ queueTotal }}</span>
          </div>
          <h2 :id="titleId" class="approval-dock-title whitespace-pre-wrap break-words">{{ dialog.title }}</h2>
        </div>
        <AppButton variant="ghost" class="shrink-0" :disabled="busy" @click="minimize">
          收起
        </AppButton>
      </header>

      <div class="approval-dock-body scroll-area">
        <p v-if="approval.summary.trim() !== ''" class="approval-dock-summary whitespace-pre-wrap break-words">
          {{ approval.summary }}
        </p>

        <ul v-if="approval.items.length > 0" class="approval-dock-list">
          <li v-for="(item, index) in approval.items" :key="`${item.op}-${item.path}-${index}`" class="approval-dock-item">
            <span class="approval-dock-op" :class="opTagClass(item.op)">{{ OP_LABELS[item.op] }}</span>
            <div class="min-w-0 flex-1">
              <div class="approval-dock-path">{{ item.path }}</div>
              <div v-if="item.description.trim() !== ''" class="approval-dock-item-desc whitespace-pre-wrap break-words">
                {{ item.description }}
              </div>
            </div>
          </li>
        </ul>

        <pre v-if="approval.command !== null" class="approval-dock-command">{{ approval.command }}</pre>

        <dl v-if="approval.impact.length > 0" class="approval-dock-impact">
          <template v-for="(entry, index) in approval.impact" :key="`${entry.label}-${index}`">
            <dt class="approval-dock-impact-label">{{ entry.label }}</dt>
            <dd class="approval-dock-impact-value whitespace-pre-wrap break-words">{{ entry.value }}</dd>
          </template>
        </dl>

        <div v-if="approval.allowRevise && feedbackOpen" class="approval-dock-feedback">
          <div class="approval-dock-feedback-head">
            <span>修改意见（将随退回一并交给模型）</span>
            <AppButton variant="ghost" :disabled="busy" @click="closeFeedback">
              收起意见
            </AppButton>
          </div>
          <textarea
            ref="feedbackInput"
            v-model="feedbackDraft"
            rows="3"
            class="text-control resize-y"
            placeholder="说明需要调整的内容或边界…"
            autocomplete="off"
            :disabled="busy"
            @keydown="onFeedbackKeydown"
          ></textarea>
        </div>

        <p v-if="respondState.phase === 'error'" role="alert" class="status-notice status-notice-error">
          {{ respondState.message }}
        </p>

        <p
          class="confirm-guard-hint"
          role="status"
          aria-live="polite"
        >
          {{ guardVisible ? '请先处理或收起当前确认卡，再发送新消息（草稿已保留）。' : '' }}
        </p>
      </div>

      <footer class="approval-dock-footer">
        <span class="approval-dock-hint">
          <template v-if="approval.allowRevise && !feedbackOpen">Alt+R 写意见 · </template>Esc {{ feedbackOpen ? '收起意见' : '取消' }}<template v-if="approval.allowRevise && feedbackOpen"> · Ctrl/⌘+Enter 提交意见</template>
        </span>
        <div class="approval-dock-actions">
          <AppButton variant="quiet-danger" :disabled="busy" @click="reject">
            {{ approval.rejectLabel }}
          </AppButton>
          <span class="approval-dock-sep" aria-hidden="true"></span>
          <AppButton :disabled="busy" @click="cancel">
            取消
          </AppButton>
          <AppButton
            v-if="approval.allowRevise && !feedbackOpen"
            class="approval-dock-revise-btn"
            :disabled="busy"
            @click="openFeedback"
          >
            带意见退回
          </AppButton>
          <AppButton
            v-if="approval.allowRevise && feedbackOpen"
            variant="primary"
            :disabled="!canSubmitFeedback"
            @click="submitFeedback"
          >
            退回并发送意见
          </AppButton>
          <AppButton
            v-else
            variant="primary"
            :disabled="busy"
            @click="approve"
          >
            {{ approval.approveLabel }}
          </AppButton>
        </div>
      </footer>
    </section>
  </Transition>
</template>
