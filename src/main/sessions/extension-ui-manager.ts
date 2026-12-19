/**
 * 维护当前会话代际（`runtimeId`）的 Extension UI 状态：dialog 请求队列、通知、状态条、widget 与编辑器填充文本。
 *
 * 只消费已分类的 `extension_ui_request` 记录与页面提交的 dialog 响应，按代际持有状态并广播快照；
 * 不持有进程，不解析其他记录族，dialog 响应写回由持有者负责（SDK 宿主的 `respondDialog`）。
 * 随会话代际退出或切换清空，不持久化。`setTitle` 无桌面等价物，只计数不展示。
 * 普通展示文本先剥 ANSI 再截断；确认正文与 `approval` 结构化字段例外，仅剥 ANSI、在协议上限内原样保留，
 * 页面按纯文本插值并滚动展示，不能批准一份已经截断或改写的审批正文。
 * `respond()` 在出队前校验 `select` 候选与 `revise` 退回条件，避免镜像先出队而宿主拒绝。
 */
import type {
  ExtensionApprovalView,
  ExtensionDialogRequest,
  ExtensionDialogResponseInput,
  ExtensionNotifyEntry,
  ExtensionUiSnapshot,
  ExtensionUiState,
  ExtensionWidget
} from '../../shared/extension-ui-api'
import { projectExtensionUiRequest } from '../../shared/extension-ui-api'

/** 通知列表条数上限；超出丢弃最旧条目。 */
const MAX_NOTIFICATIONS = 10
/** 普通 Extension 展示文本上限；确认正文使用协议上限，不在此截断。 */
const MAX_TEXT_CHARS = 4_000
/** status 条目数上限；超出丢弃最旧 key。 */
const MAX_STATUSES = 16
/** 每侧 widget 数量上限；官方语义每侧一个，超出丢弃最旧。 */
const MAX_WIDGETS_PER_PLACEMENT = 4
/** dialog 队列上限：防止异常 Extension 无限叠加请求。 */
const MAX_DIALOGS = 8

/** ANSI SGR 颜色序列；与 auth-helper-process 对 stderr 诊断行的处理保持一致。 */
const ANSI_ESCAPE = /\u001b\[[0-9;]*m/g

interface MutableDialog {
  readonly id: string
  readonly method: ExtensionDialogRequest['method']
  readonly title: string
  readonly options: readonly string[]
  readonly message: string | null
  readonly placeholder: string | null
  readonly prefill: string | null
  readonly timeoutMs: number | null
  readonly approval: ExtensionApprovalView | null
}

interface ExtensionUiCallbacks {
  /** 状态变化后的快照广播；由 SDK 宿主接线到窗口。 */
  readonly onSnapshot: (snapshot: ExtensionUiSnapshot) => void
  /** dialog 响应写回；由 SDK 宿主提供回应写回。 */
  readonly onDialogResponse: (response: Record<string, unknown>) => void
}

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? text.slice(0, maxLength) : text
}

/** 展示文本的统一预处理：先去 ANSI 再截断，长度上限按清洗后的文本计。 */
function sanitizeText(text: string): string {
  return truncate(text.replace(ANSI_ESCAPE, ''), MAX_TEXT_CHARS)
}

/** 清洗审批载荷内的 ANSI 序列，但不截断摘要、清单与命令正文，避免批准与展示不一致。 */
function stripAnsi(text: string): string {
  return text.replace(ANSI_ESCAPE, '')
}

function sanitizeApproval(approval: ExtensionApprovalView): ExtensionApprovalView {
  return {
    ...approval,
    category: stripAnsi(approval.category),
    summary: stripAnsi(approval.summary),
    items: approval.items.map((item) => ({
      ...item,
      path: stripAnsi(item.path),
      description: stripAnsi(item.description)
    })),
    command: approval.command === null ? null : stripAnsi(approval.command),
    impact: approval.impact.map((entry) => ({
      label: stripAnsi(entry.label),
      value: stripAnsi(entry.value)
    })),
    approveLabel: stripAnsi(approval.approveLabel),
    rejectLabel: stripAnsi(approval.rejectLabel)
  }
}

/** 普通字段逐项清洗；confirm 正文、停靠审批正文及身份字段原样保留，上限由协议投影校验。 */
function sanitizeDialog(dialog: ExtensionDialogRequest): ExtensionDialogRequest {
  return {
    ...dialog,
    title: sanitizeText(dialog.title),
    options: dialog.options.map((option) => sanitizeText(option)),
    message: dialog.method === 'confirm' ? dialog.message
      : dialog.message === null ? null : sanitizeText(dialog.message),
    placeholder: dialog.placeholder === null ? null : sanitizeText(dialog.placeholder),
    prefill: dialog.prefill === null ? null : sanitizeText(dialog.prefill),
    approval: dialog.approval === null ? null : sanitizeApproval(dialog.approval)
  }
}

export class ExtensionUiManager {
  private runtimeId: number | null = null
  private seq = 0
  private dialogs: MutableDialog[] = []
  private notifications: ExtensionNotifyEntry[] = []
  private statuses = new Map<string, string>()
  private widgets = new Map<string, ExtensionWidget>()
  private editorText: string | null = null
  private invalidCount = 0
  private notifySeed = 0
  private disposed = false

  constructor(private readonly callbacks: ExtensionUiCallbacks) {}

  /** 开始新代际：清空上一代际全部状态；序号继续递增，渲染端按序丢弃旧快照。 */
  beginGeneration(runtimeId: number | null): void {
    this.disposed = false
    this.runtimeId = runtimeId
    this.dialogs = []
    this.notifications = []
    this.statuses = new Map()
    this.widgets = new Map()
    this.editorText = null
    this.invalidCount = 0
    this.publish()
  }

  /** Runtime 代际结束：清空状态并发布空快照，之后的请求不再受理。 */
  dispose(): void {
    this.disposed = true
    this.beginGeneration(null)
  }

  /** 应用一条 `extension_ui_request` 记录；形状不符或未知 method 只计数。 */
  applyRequest(payload: Record<string, unknown>): void {
    if (this.disposed || this.runtimeId === null) return
    const projected = projectExtensionUiRequest(payload)
    if (projected === null) {
      this.invalidCount += 1
      this.publish()
      return
    }

    if (projected.dialog !== null) {
      if (this.dialogs.length >= MAX_DIALOGS) {
        this.invalidCount += 1
        this.publish()
        return
      }
      // 同 id 重复投递按一次处理。
      if (this.dialogs.some((dialog) => dialog.id === projected.id)) return
      this.dialogs.push(sanitizeDialog(projected.dialog))
      this.publish()
      return
    }

    if (projected.notify !== null) {
      this.notifySeed += 1
      const message = sanitizeText(projected.notify.message)
      this.notifications.push({
        id: `ext-notify-${this.notifySeed}`,
        notifyType: projected.notify.notifyType,
        message
      })
      if (this.notifications.length > MAX_NOTIFICATIONS) this.notifications.shift()
      this.publish()
      return
    }

    if (projected.status !== null) {
      const { key, text } = projected.status
      if (text === '') {
        this.statuses.delete(key)
      } else {
        this.statuses.delete(key)
        this.statuses.set(key, sanitizeText(text))
        while (this.statuses.size > MAX_STATUSES) {
          const oldest = this.statuses.keys().next().value
          if (oldest === undefined) break
          this.statuses.delete(oldest)
          this.invalidCount += 1
        }
      }
      this.publish()
      return
    }

    if (projected.widget !== null) {
      const { placement, lines } = projected.widget
      const key = placement
      if (lines.length === 0) {
        this.widgets.delete(key)
      } else {
        const widget: ExtensionWidget = {
          placement,
          lines: lines.map((line) => sanitizeText(line))
        }
        this.widgets.delete(key)
        this.widgets.set(key, widget)
        while (this.widgets.size > MAX_WIDGETS_PER_PLACEMENT * 2) {
          const oldest = this.widgets.keys().next().value
          if (oldest === undefined) break
          this.widgets.delete(oldest)
          this.invalidCount += 1
        }
      }
      this.publish()
      return
    }

    if (projected.editorText !== null) {
      this.editorText = sanitizeText(projected.editorText)
      this.publish()
      return
    }

    // `setTitle` 没有桌面等价物：作为已识别的有效记录处理，不更新任何展示状态。
  }

  /**
   * 提交 dialog 响应：id 必须在队列中，响应形态必须与 method 匹配。
   * 校验通过即出队并把 wire 响应交给回调写回 Pi；写回失败由管道关闭路径收敛。
   */
  respond(
    dialogId: string,
    response: ExtensionDialogResponseInput
  ): { ok: true; snapshot: ExtensionUiSnapshot } | { ok: false; message: string } {
    if (this.disposed) {
      return { ok: false, message: '没有活动 Runtime，无法回应 Extension 对话。' }
    }
    const index = this.dialogs.findIndex((dialog) => dialog.id === dialogId)
    if (index < 0) {
      return { ok: false, message: '该 Extension 对话已结束或不存在。' }
    }
    const dialog = this.dialogs[index]
    if (dialog === undefined) {
      return { ok: false, message: '该 Extension 对话已结束或不存在。' }
    }

    const acceptsValue = dialog.method === 'select' || dialog.method === 'input' || dialog.method === 'editor'
    if (response.kind === 'value' && !acceptsValue) {
      return { ok: false, message: '该对话不接受文本值。' }
    }
    if (response.kind === 'value' && dialog.method === 'select' && !dialog.options.includes(response.value)) {
      return { ok: false, message: '选项不在当前候选内。' }
    }
    if (response.kind === 'confirm' && dialog.method !== 'confirm') {
      return { ok: false, message: '只有确认对话接受确认响应。' }
    }
    if (response.kind === 'revise') {
      if (dialog.method !== 'confirm' || dialog.approval?.allowRevise !== true) {
        return { ok: false, message: '该对话不支持带意见退回。' }
      }
      if (response.feedback.trim() === '') {
        return { ok: false, message: '退回时请填写修改意见。' }
      }
    }

    let wire: Record<string, unknown>
    if (response.kind === 'cancelled') {
      wire = { type: 'extension_ui_response', id: dialog.id, cancelled: true }
    } else if (response.kind === 'confirm') {
      wire = { type: 'extension_ui_response', id: dialog.id, confirmed: response.confirmed }
    } else if (response.kind === 'revise') {
      // 仅在宿主内部 ExtensionUiBridge 消费，不会透传给外部 RPC 客户端。
      wire = { type: 'extension_ui_response', id: dialog.id, revised: true, feedback: response.feedback }
    } else {
      wire = { type: 'extension_ui_response', id: dialog.id, value: response.value }
    }

    this.dialogs.splice(index, 1)
    this.callbacks.onDialogResponse(wire)
    this.publish()
    return { ok: true, snapshot: this.snapshot() }
  }

  /** 宿主已解除交互或已确认回应时只移除展示；不伪造一次发送到 Pi 的取消响应。 */
  dismissDialog(dialogId: string): void {
    const index = this.dialogs.findIndex(dialog => dialog.id === dialogId)
    if (index < 0) return
    this.dialogs.splice(index, 1)
    this.publish()
  }

  /** 当前快照；无代际时 runtimeId 为 null 且状态为空。 */
  snapshot(): ExtensionUiSnapshot {
    const state: ExtensionUiState = {
      runtimeId: this.runtimeId,
      dialogs: this.dialogs.map((dialog) => ({ ...dialog })),
      notifications: [...this.notifications],
      statuses: [...this.statuses].map(([key, text]) => ({ key, text })),
      widgets: [...this.widgets.values()],
      editorText: this.editorText,
      invalidCount: this.invalidCount
    }
    return { runtimeId: this.runtimeId, seq: this.seq, state }
  }

  /** 已应用的最高序号；供渲染端判断过期快照。 */
  get currentSeq(): number {
    return this.seq
  }

  private publish(): void {
    this.seq += 1
    this.callbacks.onSnapshot(this.snapshot())
  }
}
