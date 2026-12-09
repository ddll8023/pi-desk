/** Windows ACP 会话状态、单次权限和独立历史的唯一写入方。 */
import { randomUUID } from 'node:crypto'
import type { AgyModelSummary, AgySessionEvent, AgySessionResult, AgyThinkingOption } from '../../../shared/antigravity-session-api'
import type { ProjectionMessage } from '../../../shared/runtime-api'
import { normalizeProjectPath } from '../../shared/project-path'
import { connectWindowsAgy } from './acp-connection'
import { parseAgySessionCapabilities } from './windows-discovery'
import type { WindowsAgyTarget } from './windows-runtime'
import { writeAntigravityAcpSession, type AntigravityStoredTurn } from './session-store'

export const agyFailure = (message: string): AgySessionResult => ({ ok: false, message })
const ok = (sessionId: string): AgySessionResult => ({ ok: true, sessionId })
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)
type Connection = Extract<Awaited<ReturnType<typeof connectWindowsAgy>>, { ok: true }>
type Owner = { readonly id: number; send(event: AgySessionEvent): void }
type Approval = { answer(allow: boolean): void }
type Session = {
  id: string; owner: Owner; projectPath: string; modelId: string | null; thinkingLevel: string | null
  models: readonly AgyModelSummary[]; thinkingLevels: readonly AgyThinkingOption[]; usesConfigOptions: boolean
  modelConfigId: string | null; thinkingConfigId: string | null; switching?: boolean
  createdAt: string; abort: AbortController
  nativeId: string | null; connection?: Connection; turn?: Promise<AgySessionResult>
  active?: { id: string; answer: string; truncated: boolean; stopping: boolean }
  approvals: Map<string, Approval>; turns: AntigravityStoredTurn[]
}

function message(id: string, role: 'user' | 'assistant', text: string, timestamp: number, truncated = false, errorMessage: string | null = null): ProjectionMessage {
  return { id: `${id}:${role}`, role, timestamp, generation: null, usage: null, turn: null, turnEntryId: id,
    stopReason: null, errorMessage, compaction: null,
    blocks: [{ kind: 'text', contentIndex: 0, text, truncated, toolCallId: null, toolName: null, image: null, notice: false }] }
}

export class AgySessionRuntime {
  private readonly sessions = new Map<string, Session>()
  private readonly pendingLifecycle = new Set<Promise<unknown>>()
  private closing = false

  constructor(private readonly dependencies: Pick<WindowsAgyTarget, 'projects' | 'trust'>,
    private readonly trustedCliPath: () => Promise<string | undefined> | string | undefined) {}

  isActive(id: string): boolean { return this.sessions.has(id) }

  /** 路径只来自主进程注入；未接通来源时不尝试启动。 */
  open(owner: Owner, projectPath: string, modelId?: string, thinkingLevel?: string): Promise<AgySessionResult> {
    const opening = this.openSession(owner, projectPath, modelId, thinkingLevel)
    this.trackLifecycle(opening)
    return opening
  }

  private emitConfig(session: Session): void {
    session.owner.send({
      kind: 'config',
      sessionId: session.id,
      modelId: session.modelId,
      thinkingLevel: session.thinkingLevel,
      models: session.models,
      thinkingLevels: session.thinkingLevels
    })
  }

  private async applyModel(
    connection: Connection,
    nativeId: string,
    modelId: string,
    modelConfigId: string | null
  ): Promise<void> {
    if (modelConfigId) {
      try {
        await connection.request('session/set_config_option', { sessionId: nativeId, configId: modelConfigId, value: modelId })
        return
      } catch {
        // 部分 CLI 版本仅支持旧版 session/set_model。
      }
    }
    await connection.request('session/set_model', { sessionId: nativeId, modelId })
  }

  private trackLifecycle(operation: Promise<unknown>): void {
    this.pendingLifecycle.add(operation)
    const release = (): void => { this.pendingLifecycle.delete(operation) }
    void operation.then(release, release)
  }

  private async openSession(owner: Owner, projectPath: string, modelId?: string, thinkingLevel?: string): Promise<AgySessionResult> {
    if (this.closing) return agyFailure('应用正在退出。')
    if (process.platform !== 'win32') return agyFailure('当前平台未接入 Antigravity ACP。')
    const cliPath = await this.trustedCliPath()
    if (!cliPath) return agyFailure('尚未接入受信的 Antigravity CLI 路径。')
    if ([...this.sessions.values()].some(session => session.owner.id === owner.id && !session.nativeId)) {
      return agyFailure('已有 Antigravity 会话正在创建。')
    }
    const normalizedModelId = modelId && modelId !== 'default' ? modelId : null
    const normalizedThinking = thinkingLevel?.trim() || null
    const session: Session = {
      id: randomUUID(), owner, projectPath, modelId: normalizedModelId, thinkingLevel: normalizedThinking,
      models: [], thinkingLevels: [], usesConfigOptions: false, modelConfigId: null, thinkingConfigId: null,
      createdAt: new Date().toISOString(), abort: new AbortController(), nativeId: null, approvals: new Map(), turns: []
    }
    this.sessions.set(session.id, session)
    try {
      session.projectPath = await normalizeProjectPath(projectPath)
      const connection = await connectWindowsAgy({ ...this.dependencies, cliPath, projectPath: session.projectPath }, {
        signal: session.abort.signal,
        onClose: () => this.retire(session),
        onChildExitPending: exited => this.trackLifecycle(exited),
        onUpdate: frame => this.update(session, frame),
        approveOnce: (permission, signal) => this.requestApproval(session, permission.title, permission.paths, signal)
      })
      if (!connection.ok) return agyFailure('message' in connection && typeof connection.message === 'string'
        ? connection.message : `无法连接 Antigravity（${connection.reason}）。`)
      session.connection = connection
      const created = await connection.request('session/new', {})
      if (!object(created) || typeof created.sessionId !== 'string' || !created.sessionId || created.sessionId.length > 4096 || session.abort.signal.aborted) {
        return agyFailure('Antigravity 未建立有效会话。')
      }
      session.nativeId = created.sessionId
      const capabilities = parseAgySessionCapabilities(created)
      session.models = capabilities.models
      session.thinkingLevels = capabilities.thinkingLevels
      session.usesConfigOptions = capabilities.usesConfigOptions
      session.modelConfigId = capabilities.modelConfigId
      session.thinkingConfigId = capabilities.thinkingConfigId
      session.modelId = normalizedModelId ?? capabilities.defaultModelId
      session.thinkingLevel = normalizedThinking ?? capabilities.defaultThinkingLevel

      if (normalizedModelId && normalizedModelId !== capabilities.defaultModelId) {
        try {
          await this.applyModel(connection, created.sessionId, normalizedModelId, capabilities.modelConfigId)
        } catch {
          // 部分 CLI 版本仅在默认模型下工作，不因设置失败阻断新建。
          session.modelId = capabilities.defaultModelId
        }
      }
      if (normalizedThinking && normalizedThinking !== capabilities.defaultThinkingLevel && capabilities.thinkingConfigId) {
        try {
          await connection.request('session/set_config_option', {
            sessionId: created.sessionId,
            configId: capabilities.thinkingConfigId,
            value: normalizedThinking
          })
        } catch {
          session.thinkingLevel = capabilities.defaultThinkingLevel
        }
      }
      if (session.abort.signal.aborted) return agyFailure('Antigravity 会话已取消。')
      this.emitConfig(session)
      return ok(session.id)
    } catch (error) {
      return agyFailure(error instanceof Error && 'code' in error && error.code === 'authentication-required'
        ? error.message : '无法创建 Antigravity 会话。')
    } finally {
      if (!session.nativeId) this.retire(session)
    }
  }

  /** 每个连接同时只处理一轮；本轮结束后可继续，断线不自动重发。 */
  async prompt(owner: number, id: string, text: string): Promise<AgySessionResult> {
    const session = this.owned(owner, id)
    if (!session?.connection || !session.nativeId || session.turn || session.switching) {
      return agyFailure('会话不可发送或已有请求正在运行。')
    }
    const connection = session.connection
    const nativeId = session.nativeId
    const active = { id: randomUUID(), answer: '', truncated: false, stopping: false }
    session.active = active
    const timestamp = Date.now()
    const userMessage = message(active.id, 'user', text, timestamp)
    const work = async (): Promise<AgySessionResult> => {
      let outcome: string | null = null
      session.owner.send({ kind: 'message', sessionId: id, message: userMessage })
      try {
        const reply = await connection.request('session/prompt', { sessionId: nativeId, prompt: [{ type: 'text', text }] })
        if (object(reply) && reply.stopReason === 'cancelled') outcome = '本轮已停止；已完成的操作不会撤销。'
        else if (!object(reply) || reply.stopReason !== 'end_turn') outcome = '本轮未正常完成。'
      } catch {
        outcome = '未收到完成回执，执行结果未知。'
      }
      const assistantMessage = message(active.id, 'assistant', active.answer, timestamp, active.truncated, outcome)
      session.owner.send({ kind: 'message', sessionId: id, message: assistantMessage })
      session.turns.push({ turnId: active.id, userMessage, assistantMessage, tools: [] })
      try {
        await writeAntigravityAcpSession({
          version: 1, sessionId: id, projectPath: session.projectPath,
          acpSessionId: null, createdAt: session.createdAt, updatedAt: Date.now(),
          modelId: session.modelId,
          thinkingLevel: session.thinkingLevel,
          turns: session.turns
        })
      } catch {
        return { ok: true, sessionId: id, historyWarning: '历史保存失败；当前会话仍显示已收到的内容。' }
      }
      return ok(id)
    }
    session.turn = Promise.resolve().then(work)
    try { return await session.turn } finally {
      delete session.turn
      delete session.active
      if (session.abort.signal.aborted) this.sessions.delete(id)
    }
  }

  private update(session: Session, frame: Record<string, unknown>): void {
    const active = session.active
    const update = frame.update
    if (!active || frame.sessionId !== session.nativeId || !object(update) || update.sessionUpdate !== 'agent_message_chunk'
      || !object(update.content) || update.content.type !== 'text' || typeof update.content.text !== 'string') return
    const remaining = 256 * 1024 - active.answer.length
    if (update.content.text.length > remaining) active.truncated = true
    const text = update.content.text.slice(0, remaining)
    if (!text) return
    if (!active.answer) {
      session.owner.send({ kind: 'message', sessionId: session.id,
        message: message(active.id, 'assistant', '', Date.now()) })
    }
    active.answer += text
    session.owner.send({ kind: 'message-delta', sessionId: session.id, messageId: `${active.id}:assistant`, text })
  }

  private requestApproval(session: Session, title: string, paths: readonly string[], signal: AbortSignal): Promise<boolean> {
    if (signal.aborted || !session.active || session.active.stopping) return Promise.resolve(false)
    const approvalId = randomUUID()
    return new Promise(resolve => {
      const answer = (allow: boolean): void => {
        if (!session.approvals.delete(approvalId)) return
        signal.removeEventListener('abort', cancel)
        resolve(allow && !signal.aborted && !session.abort.signal.aborted)
        session.owner.send({ kind: 'approval-ended', sessionId: session.id, approvalId })
      }
      const cancel = (): void => answer(false)
      session.approvals.set(approvalId, { answer })
      signal.addEventListener('abort', cancel, { once: true })
      session.owner.send({ kind: 'approval', sessionId: session.id, approvalId, title, paths })
    })
  }

  async setModel(owner: number, id: string, modelId: string): Promise<AgySessionResult> {
    const session = this.owned(owner, id)
    if (!session?.connection || !session.nativeId || session.turn || session.switching) {
      return agyFailure('当前会话状态不可切换模型。')
    }
    if (session.models.length > 0 && !session.models.some(item => item.id === modelId)) {
      return agyFailure('所选 Antigravity 模型不在当前可用列表中。')
    }
    session.switching = true
    try {
      await this.applyModel(session.connection, session.nativeId, modelId, session.modelConfigId)
      if (session.abort.signal.aborted) return agyFailure('Antigravity 会话已关闭。')
      session.modelId = modelId
      this.emitConfig(session)
      return ok(id)
    } catch {
      return agyFailure('切换 Antigravity 模型失败。')
    } finally {
      session.switching = false
    }
  }

  async setThinking(owner: number, id: string, thinkingLevel: string): Promise<AgySessionResult> {
    const session = this.owned(owner, id)
    if (!session?.connection || !session.nativeId || session.turn || session.switching) {
      return agyFailure('当前会话状态不可调整思考程度。')
    }
    if (!session.thinkingConfigId || !session.thinkingLevels.some(item => item.value === thinkingLevel)) {
      return agyFailure('当前 Antigravity 会话不支持此思考程度。')
    }
    session.switching = true
    try {
      await session.connection.request('session/set_config_option', {
        sessionId: session.nativeId,
        configId: session.thinkingConfigId,
        value: thinkingLevel
      })
      if (session.abort.signal.aborted) return agyFailure('Antigravity 会话已关闭。')
      session.thinkingLevel = thinkingLevel
      this.emitConfig(session)
      return ok(id)
    } catch {
      return agyFailure('切换 Antigravity 思考程度失败。')
    } finally {
      session.switching = false
    }
  }

  respond(owner: number, id: string, approvalId: string, allow: boolean): AgySessionResult {
    const approval = this.owned(owner, id)?.approvals.get(approvalId)
    if (!approval) return agyFailure('审批已失效。')
    approval.answer(allow)
    return ok(id)
  }

  stop(owner: number, id: string): AgySessionResult {
    const session = this.owned(owner, id)
    if (!session?.active || !session.nativeId || !session.connection) return agyFailure('当前没有可停止的轮次。')
    session.active.stopping = true
    session.connection.cancel(session.nativeId)
    return ok(id)
  }

  close(owner: number, id: string): AgySessionResult {
    const session = this.owned(owner, id)
    if (!session) return agyFailure('会话已关闭。')
    this.retire(session)
    return ok(id)
  }

  closeOwner(owner: number): void {
    for (const session of this.sessions.values()) if (session.owner.id === owner) this.retire(session)
  }

  async shutdown(): Promise<void> {
    this.closing = true
    const sessions = [...this.sessions.values()]
    for (const session of sessions) this.retire(session)
    await Promise.allSettled([...this.pendingLifecycle, ...sessions.map(session => session.turn)])
    // 握手中的启动请求可以在第一批等待期间才交回子进程退出回执。
    await Promise.allSettled(this.pendingLifecycle)
  }

  private owned(owner: number, id: string): Session | undefined {
    const session = this.sessions.get(id)
    return session?.owner.id === owner && !session.abort.signal.aborted ? session : undefined
  }

  private retire(session: Session): void {
    if (session.abort.signal.aborted) return
    session.abort.abort()
    session.connection?.close()
    if (!session.turn) this.sessions.delete(session.id)
    if (session.nativeId) session.owner.send({ kind: 'closed', sessionId: session.id, reason: '连接已关闭；当前会话仅可回看。' })
  }
}
