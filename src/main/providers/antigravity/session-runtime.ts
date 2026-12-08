/**
 * Antigravity 独立会话运行时（阶段 3.1）：
 *
 * 1. 直接通过 `AgyAcpConnection` 管理联网隔离的 `agy acp` 进程，不经过 `sdk-host` 与 Pi SDK；
 * 2. 与 `SdkRuntimeBridge` 共用 `SessionRunRegistry` 登记运行实例与会话占用，保持应用级占用互斥；
 * 3. 将 ACP `session/update` 通知流实时映射为 `ProjectionBatch` 与 `RuntimeStatus`，复用共用聊天界面；
 * 4. 模型与思考选项取自当前 ACP 会话，不读写 Pi 的 `models.json` 与 `settings.json`。
 */
import { randomUUID } from 'node:crypto'
import type {
  AgentCapabilities,
  HistoryData,
  HistoryQuery,
  ModelSummary,
  ProjectionBatch,
  ProjectionBlock,
  ProjectionMessage,
  ProjectionSnapshot,
  ProjectionUpdate,
  PromptImageInput,
  PromptResult,
  RuntimeError,
  RuntimeResult,
  RuntimeSetModelRequest,
  RuntimeSetThinkingLevelRequest,
  RuntimeStatus,
  RuntimeTarget,
  SessionUsage,
  ThinkingLevel,
  ToolExecution
} from '../../../shared/runtime-api'
import { isThinkingLevel, THINKING_LEVELS } from '../../../shared/runtime-api'
import type { SessionRunRegistry } from '../../sessions/session-run-registry'
import type { SdkHostManager } from '../../sessions/sdk-host-manager'
import {
  AgyAcpConnection,
  AgyAcpError,
  type AcpConfigOption,
  type AcpConfigOptionGroup,
  type AcpConfigOptionValue,
  type AcpNewSessionResult,
  type AcpSessionUpdate
} from './acp-client'
import {
  readAntigravitySession,
  readAntigravitySessionHistory,
  writeAntigravitySession,
  type AntigravitySessionRecord,
  type AntigravityStoredTurn
} from './session-store'
import {
  applyWorkspaceWriteback,
  buildWorkspaceDiffPreview,
  packAuthorizedWorkspaceContext,
  type AuthorizedWorkspaceSnapshot,
  type WorkspaceDiffPreview
} from './workspace-bridge'
import type {
  AntigravityIssueCode,
  AntigravityResult,
  AntigravityWorkspaceApplyRequest,
  AntigravityWorkspaceDiffPreview,
  AntigravityWorkspacePreviewRequest,
  AntigravityWorkspaceWritebackResult
} from '../../../shared/antigravity-api'

const ANTIGRAVITY_PROVIDER_ID = 'antigravity-acp'

export interface AntigravitySessionRuntimeOptions {
  readonly runs: SessionRunRegistry<SdkHostManager>
  readonly onStatusChanged: (status: RuntimeStatus) => void
  readonly onProjectionBatch: (batch: ProjectionBatch) => void
}

interface LiveTurnState {
  readonly turnId: string
  readonly userMessage: ProjectionMessage
  assistantMessage: ProjectionMessage
  readonly tools: Map<string, ToolExecution>
  textBlockIndex: number | null
  thoughtBlockIndex: number | null
  nextBlockIndex: number
}

interface AntigravityLiveSession {
  readonly runId: number
  readonly runtimeId: number
  readonly projectPath: string
  readonly sessionId: string
  readonly workspaceId: string | null
  readonly connection: AgyAcpConnection
  acpSessionId: string | null
  resumable: boolean
  isStreaming: boolean
  lastError: string | null
  models: ModelSummary[]
  currentModelId: string | null
  thinkingLevel: ThinkingLevel | null
  availableThinkingLevels: ThinkingLevel[]
  seq: number
  messages: ProjectionMessage[]
  tools: ToolExecution[]
  liveTurn: LiveTurnState | null
  record: AntigravitySessionRecord
  authorizedSnapshot: AuthorizedWorkspaceSnapshot | null
  readonly previews: Map<string, WorkspaceDiffPreview>
}

const FILE_REF_PATTERN = /(?:^|\s)@([^\s"'`<>|*?]+)/g

function extractReferencedPaths(text: string): string[] {
  const paths: string[] = []
  const seen = new Set<string>()
  for (const match of text.matchAll(FILE_REF_PATTERN)) {
    const raw = match[1]?.replace(/[.,;:!?)\]}>]+$/, '') ?? ''
    if (raw !== '' && !seen.has(raw)) {
      seen.add(raw)
      paths.push(raw)
    }
  }
  return paths
}

function mergeAuthorizedSnapshots(
  existing: AuthorizedWorkspaceSnapshot | null,
  incoming: AuthorizedWorkspaceSnapshot
): AuthorizedWorkspaceSnapshot {
  if (existing === null || existing.projectPath !== incoming.projectPath) return incoming
  const byPath = new Map(existing.entries.map(entry => [entry.relativePath, entry]))
  for (const entry of incoming.entries) {
    byPath.set(entry.relativePath, entry)
  }
  return {
    projectPath: incoming.projectPath,
    createdAt: incoming.createdAt,
    entries: [...byPath.values()]
  }
}

function mapBridgeErrorCode(code: string): AntigravityIssueCode {
  switch (code) {
    case 'FORBIDDEN':
    case 'INVALID_REQUEST':
    case 'CONFLICT':
    case 'NOT_FOUND':
    case 'TRUST_REQUIRED':
    case 'INTERNAL_ERROR':
      return code
    default:
      return 'INTERNAL_ERROR'
  }
}

function emptyUsage(): SessionUsage {
  return {
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    cost: 0,
    context: null,
    subAgents: null
  }
}

function flattenConfigValues(options?: readonly (AcpConfigOptionValue | AcpConfigOptionGroup)[]): AcpConfigOptionValue[] {
  if (!Array.isArray(options)) return []
  const result: AcpConfigOptionValue[] = []
  for (const item of options) {
    if ('options' in item && Array.isArray(item.options)) {
      result.push(...item.options)
    } else if ('value' in item) {
      result.push(item)
    }
  }
  return result
}

function parseSessionCapabilities(
  result: AcpNewSessionResult,
  fallbackModelId: string | null,
  fallbackThinking: ThinkingLevel | null
): {
  readonly models: ModelSummary[]
  readonly currentModelId: string | null
  readonly thinkingLevel: ThinkingLevel | null
  readonly availableThinkingLevels: ThinkingLevel[]
} {
  const models: ModelSummary[] = []
  let currentModelId = result.models?.currentModelId ?? fallbackModelId
  let thinkingLevel: ThinkingLevel | null = fallbackThinking
  let availableThinkingLevels: ThinkingLevel[] = []

  if (Array.isArray(result.models?.availableModels)) {
    for (const item of result.models.availableModels) {
      models.push({
        provider: ANTIGRAVITY_PROVIDER_ID,
        id: item.modelId,
        name: item.name ?? item.modelId,
        contextWindow: null,
        imageInput: true
      })
    }
  }

  if (Array.isArray(result.configOptions)) {
    for (const opt of result.configOptions) {
      if (opt.id === 'model' || opt.category === 'model') {
        if (typeof opt.currentValue === 'string' && opt.currentValue !== '') {
          currentModelId = opt.currentValue
        }
        if (models.length === 0) {
          for (const val of flattenConfigValues(opt.options)) {
            models.push({
              provider: ANTIGRAVITY_PROVIDER_ID,
              id: val.value,
              name: val.name ?? val.value,
              contextWindow: null,
              imageInput: true
            })
          }
        }
      } else if (opt.id === 'thought_level' || opt.category === 'thought_level') {
        if (isThinkingLevel(opt.currentValue)) {
          thinkingLevel = opt.currentValue
        }
        const parsedLevels = flattenConfigValues(opt.options)
          .map(val => val.value)
          .filter((val): val is ThinkingLevel => isThinkingLevel(val))
        if (parsedLevels.length > 0) {
          availableThinkingLevels = parsedLevels
        }
      }
    }
  }

  if (availableThinkingLevels.length === 0 && thinkingLevel !== null) {
    availableThinkingLevels = [...THINKING_LEVELS]
  }

  return { models, currentModelId, thinkingLevel, availableThinkingLevels }
}

function runtimeError(code: RuntimeError['code'], message: string): RuntimeError {
  return { code, message }
}

export class AntigravitySessionRuntime {
  private readonly options: AntigravitySessionRuntimeOptions
  private readonly sessions = new Map<number, AntigravityLiveSession>()

  constructor(options: AntigravitySessionRuntimeOptions) {
    this.options = options
  }

  hasRun(runId: number): boolean {
    return this.sessions.has(runId)
  }

  private buildStatus(session: AntigravityLiveSession): RuntimeStatus {
    return {
      state: session.connection.isAlive ? 'ready' : session.lastError !== null ? 'failed' : 'idle',
      runId: session.runId,
      runtimeId: session.runtimeId,
      sessionId: session.sessionId,
      backend: 'antigravity',
      resumable: session.resumable,
      info: {
        modelProvider: session.currentModelId ? ANTIGRAVITY_PROVIDER_ID : null,
        modelId: session.currentModelId,
        sessionId: session.sessionId,
        messageCount: session.messages.length,
        isStreaming: session.isStreaming,
        isCompacting: false,
        pendingMessages: 0,
        usage: emptyUsage(),
        rate: { average: null }
      },
      sdkVersion: null,
      startupStage: null,
      lastError: session.lastError,
      resourceIssues: []
    }
  }

  private emitStatus(session: AntigravityLiveSession): void {
    this.options.onStatusChanged(this.buildStatus(session))
  }

  private emitUpdates(session: AntigravityLiveSession, updates: readonly ProjectionUpdate[]): void {
    if (updates.length === 0) return
    session.seq += 1
    this.options.onProjectionBatch({
      runId: session.runId,
      runtimeId: session.runtimeId,
      seq: session.seq,
      updates,
      resyncRequired: false
    })
  }

  private checkTarget(target: RuntimeTarget): AntigravityLiveSession | RuntimeError {
    const session = this.sessions.get(target.runId)
    if (!session || target.runtimeId === null || session.runtimeId !== target.runtimeId) {
      return runtimeError('RUNTIME_NOT_READY', '目标 Antigravity 会话尚未就绪或已失效。')
    }
    return session
  }

  async openSession(params: {
    readonly projectPath: string
    readonly sessionId: string | null
    readonly workspaceId: string | null
    readonly allowInterrupt: boolean
  }): Promise<{
    readonly ok: true
    readonly runId: number
    readonly runtimeId: number
    readonly sessionId: string
    readonly status: RuntimeStatus
    readonly resumable: boolean
  } | {
    readonly ok: false
    readonly code: 'SESSION_SWITCH_BLOCKED' | 'SESSION_NOT_FOUND' | 'RUNTIME_SPAWN_FAILED'
    readonly message: string
  }> {
    // 若该会话已在运行中，直接切前台返回
    if (params.sessionId !== null) {
      for (const existing of this.sessions.values()) {
        if (existing.sessionId === params.sessionId && existing.projectPath === params.projectPath) {
          this.options.runs.markForeground(existing.runId)
          return {
            ok: true,
            runId: existing.runId,
            runtimeId: existing.runtimeId,
            sessionId: existing.sessionId,
            status: this.buildStatus(existing),
            resumable: existing.resumable
          }
        }
      }
      const occupied = this.options.runs.runOfSession(params.projectPath, params.sessionId)
      if (occupied !== null) {
        return { ok: false, code: 'SESSION_SWITCH_BLOCKED', message: '该会话正在其他运行实例中执行。' }
      }
    }

    let existingRecord: AntigravitySessionRecord | null = null
    if (params.sessionId !== null) {
      existingRecord = await readAntigravitySession(params.projectPath, params.sessionId)
      if (existingRecord === null) {
        return { ok: false, code: 'SESSION_NOT_FOUND', message: '未找到对应的 Antigravity 会话记录。' }
      }
    }

    const sessionId = existingRecord?.sessionId ?? randomUUID()
    const runId = this.options.runs.allocateRunId()
    // 在注册表占坑，保持与 Pi 运行实例同一互斥视图
    this.options.runs.registerRun(runId, null as unknown as SdkHostManager)
    const runtimeId = this.options.runs.allocateGeneration(runId)

    const connection = new AgyAcpConnection()
    let capabilities
    try {
      capabilities = await connection.start()
    } catch (error) {
      this.options.runs.unregisterRun(runId)
      const message = error instanceof AgyAcpError ? error.message : '无法启动官方 agy ACP 进程。'
      return { ok: false, code: 'RUNTIME_SPAWN_FAILED', message }
    }

    const initialMessages: ProjectionMessage[] = []
    const initialTools: ToolExecution[] = []
    if (existingRecord !== null) {
      for (const turn of existingRecord.turns) {
        initialMessages.push(turn.userMessage)
        if (turn.assistantMessage) initialMessages.push(turn.assistantMessage)
        initialTools.push(...turn.tools)
      }
    }

    const record: AntigravitySessionRecord = existingRecord ?? {
      version: 1,
      sessionId,
      projectPath: params.projectPath,
      acpSessionId: null,
      createdAt: new Date().toISOString(),
      updatedAt: Date.now(),
      modelId: null,
      thinkingLevel: null,
      turns: []
    }

    const live: AntigravityLiveSession = {
      runId,
      runtimeId,
      projectPath: params.projectPath,
      sessionId,
      workspaceId: params.workspaceId,
      connection,
      acpSessionId: record.acpSessionId,
      resumable: true,
      isStreaming: false,
      lastError: null,
      models: [],
      currentModelId: record.modelId,
      thinkingLevel: record.thinkingLevel,
      availableThinkingLevels: [],
      seq: 0,
      messages: initialMessages,
      tools: initialTools,
      liveTurn: null,
      record,
      authorizedSnapshot: null,
      previews: new Map()
    }

    const onUpdate = (update: AcpSessionUpdate): void => this.handleAcpUpdate(live, update)

    try {
      if (existingRecord === null) {
        const created = await connection.newSession({ cwd: params.projectPath }, onUpdate)
        live.acpSessionId = created.sessionId
        const caps = parseSessionCapabilities(created, live.currentModelId, live.thinkingLevel)
        live.models = caps.models
        live.currentModelId = caps.currentModelId
        live.thinkingLevel = caps.thinkingLevel
        live.availableThinkingLevels = caps.availableThinkingLevels
        live.record = {
          ...live.record,
          acpSessionId: created.sessionId,
          modelId: live.currentModelId,
          thinkingLevel: live.thinkingLevel
        }
        await writeAntigravitySession(live.record)
      } else if ((capabilities.session.resume || capabilities.loadSession) && existingRecord.acpSessionId !== null) {
        try {
          const resumed = await connection.resumeSession(
            { sessionId: existingRecord.acpSessionId, cwd: params.projectPath },
            onUpdate
          )
          live.acpSessionId = resumed.sessionId
          const caps = parseSessionCapabilities(resumed, live.currentModelId, live.thinkingLevel)
          live.models = caps.models
          live.currentModelId = caps.currentModelId
          live.thinkingLevel = caps.thinkingLevel
          live.availableThinkingLevels = caps.availableThinkingLevels
          live.resumable = true
        } catch {
          // 远端恢复失败时不重放旧历史，保留本地历史只读可看
          live.resumable = false
          live.lastError = '远端 Antigravity 会话已失效，当前仅可阅读本地历史。'
        }
      } else {
        live.resumable = false
        live.lastError = '当前 agy 运行时未声明会话恢复能力，仅可阅读本地历史。'
      }
    } catch (error) {
      connection.close()
      this.options.runs.unregisterRun(runId)
      const message = error instanceof Error ? error.message : '建立 Antigravity 会话失败。'
      return { ok: false, code: 'RUNTIME_SPAWN_FAILED', message }
    }

    connection.onClose((error) => {
      live.isStreaming = false
      if (live.liveTurn !== null) {
        void this.finalizeLiveTurn(live, 'aborted', error.message)
      }
      live.lastError = error.message
      this.emitStatus(live)
    })

    this.options.runs.beginOpen(runId, params.projectPath, sessionId, params.workspaceId)
    this.options.runs.finishOpen(runId, runtimeId, sessionId)
    this.options.runs.markForeground(runId)
    this.sessions.set(runId, live)

    const status = this.buildStatus(live)
    this.emitStatus(live)
    return {
      ok: true,
      runId,
      runtimeId,
      sessionId,
      status,
      resumable: live.resumable
    }
  }

  getStatus(runId: number): RuntimeStatus | null {
    const session = this.sessions.get(runId)
    return session ? this.buildStatus(session) : null
  }

  getProjection(target: RuntimeTarget): { readonly ok: true; readonly data: ProjectionSnapshot } | { readonly ok: false; readonly error: RuntimeError } {
    const checked = this.checkTarget(target)
    if ('code' in checked) return { ok: false, error: checked }
    return {
      ok: true,
      data: {
        runId: checked.runId,
        runtimeId: checked.runtimeId,
        seq: checked.seq,
        messages: checked.messages,
        tools: checked.tools,
        truncated: false,
        droppedMessages: 0,
        droppedTools: 0
      }
    }
  }

  getCapabilities(target: RuntimeTarget): { readonly ok: true; readonly data: AgentCapabilities } | { readonly ok: false; readonly error: RuntimeError } {
    const checked = this.checkTarget(target)
    if ('code' in checked) return { ok: false, error: checked }
    return {
      ok: true,
      data: {
        runtimeId: checked.runtimeId,
        models: checked.models,
        modelsError: null,
        thinkingLevel: checked.thinkingLevel,
        availableThinkingLevels: checked.availableThinkingLevels
      }
    }
  }

  async setModel(request: RuntimeSetModelRequest): Promise<RuntimeResult> {
    const checked = this.checkTarget({ runId: request.runId, runtimeId: request.runtimeId })
    if ('code' in checked) return { ok: false, error: checked }
    if (!checked.resumable || checked.acpSessionId === null) {
      return { ok: false, error: runtimeError('RUNTIME_COMMAND_REJECTED', '当前会话不可续跑，无法切换模型。') }
    }
    if (request.provider !== ANTIGRAVITY_PROVIDER_ID) {
      return { ok: false, error: runtimeError('INVALID_REQUEST', 'Antigravity 会话只接受 ACP 会话模型。') }
    }
    try {
      const updated = await checked.connection.setConfigOption(checked.acpSessionId, 'model', request.modelId)
      const parsed = parseSessionCapabilities(
        { sessionId: checked.acpSessionId, configOptions: updated },
        request.modelId,
        checked.thinkingLevel
      )
      if (parsed.models.length > 0) checked.models = parsed.models
      checked.currentModelId = parsed.currentModelId ?? request.modelId
      if (parsed.thinkingLevel !== null) checked.thinkingLevel = parsed.thinkingLevel
      if (parsed.availableThinkingLevels.length > 0) checked.availableThinkingLevels = parsed.availableThinkingLevels
      checked.record = {
        ...checked.record,
        modelId: checked.currentModelId,
        thinkingLevel: checked.thinkingLevel,
        updatedAt: Date.now()
      }
      await writeAntigravitySession(checked.record)
      const status = this.buildStatus(checked)
      this.emitStatus(checked)
      return { ok: true, data: status }
    } catch (error) {
      return {
        ok: false,
        error: runtimeError('RUNTIME_COMMAND_REJECTED', error instanceof Error ? error.message : '切换 Antigravity 模型失败。')
      }
    }
  }

  async setThinkingLevel(request: RuntimeSetThinkingLevelRequest): Promise<RuntimeResult> {
    const checked = this.checkTarget({ runId: request.runId, runtimeId: request.runtimeId })
    if ('code' in checked) return { ok: false, error: checked }
    if (!checked.resumable || checked.acpSessionId === null) {
      return { ok: false, error: runtimeError('RUNTIME_COMMAND_REJECTED', '当前会话不可续跑，无法切换思考档位。') }
    }
    try {
      const updated = await checked.connection.setConfigOption(checked.acpSessionId, 'thought_level', request.level)
      const parsed = parseSessionCapabilities(
        { sessionId: checked.acpSessionId, configOptions: updated },
        checked.currentModelId,
        request.level
      )
      checked.thinkingLevel = parsed.thinkingLevel ?? request.level
      if (parsed.availableThinkingLevels.length > 0) checked.availableThinkingLevels = parsed.availableThinkingLevels
      checked.record = {
        ...checked.record,
        thinkingLevel: checked.thinkingLevel,
        updatedAt: Date.now()
      }
      await writeAntigravitySession(checked.record)
      const status = this.buildStatus(checked)
      this.emitStatus(checked)
      return { ok: true, data: status }
    } catch (error) {
      return {
        ok: false,
        error: runtimeError('RUNTIME_COMMAND_REJECTED', error instanceof Error ? error.message : '切换思考档位失败。')
      }
    }
  }

  async prompt(
    target: RuntimeTarget,
    text: string,
    images: readonly PromptImageInput[]
  ): Promise<PromptResult> {
    const checked = this.checkTarget(target)
    if ('code' in checked) return { ok: false, error: checked }
    if (!checked.resumable || checked.acpSessionId === null) {
      return { ok: false, error: runtimeError('RUNTIME_COMMAND_REJECTED', '当前会话不可续跑，请新建 Antigravity 对话。') }
    }
    if (checked.isStreaming) {
      return { ok: false, error: runtimeError('RUNTIME_COMMAND_REJECTED', 'Antigravity 会话正在生成回复，请等待本轮结束或中止后再发送。') }
    }

    // 提取消息引用的相对路径并打包只读上下文；隔离容器无权直接读取宿主目录。
    const referencedPaths = extractReferencedPaths(text)
    let packedContextText = ''
    if (referencedPaths.length > 0) {
      const packed = await packAuthorizedWorkspaceContext(checked.projectPath, referencedPaths)
      if (!packed.ok) {
        return { ok: false, error: runtimeError('RUNTIME_COMMAND_REJECTED', packed.error.message) }
      }
      if (packed.data.entries.length > 0) {
        checked.authorizedSnapshot = mergeAuthorizedSnapshots(checked.authorizedSnapshot, packed.data)
        const sections = packed.data.entries.map(entry => (
          `[Authorized File: ${entry.relativePath} (sha256: ${entry.sha256})]\n\`\`\`\n${entry.content}\n\`\`\``
        ))
        packedContextText = `${sections.join('\n\n')}\n\n`
          + '[Workspace Policy] 当前运行在只读隔离环境，不能直接写入项目文件。若需修改、创建或删除文件，请在回复末尾输出一个 ```antigravity-changes JSON 数组块（元素含 relativePath、operation: "create"|"modify"|"delete" 与完整 content），由用户在桌面端确认后写回。'
      }
    }

    const now = Date.now()
    const turnId = randomUUID()
    const userBlocks: ProjectionBlock[] = []
    let blockIdx = 0
    if (text !== '') {
      userBlocks.push({
        contentIndex: blockIdx++,
        kind: 'text',
        text,
        truncated: false,
        toolCallId: null,
        toolName: null,
        image: null,
        notice: false
      })
    }
    for (const img of images) {
      userBlocks.push({
        contentIndex: blockIdx++,
        kind: 'text',
        text: '',
        truncated: false,
        toolCallId: null,
        toolName: null,
        image: {
          dataUrl: `data:${img.mimeType};base64,${img.data}`,
          mimeType: img.mimeType,
          bytes: Math.ceil((img.data.length * 3) / 4)
        },
        notice: false
      })
    }

    const userMessage: ProjectionMessage = {
      id: `user-${turnId}`,
      role: 'user',
      blocks: userBlocks,
      timestamp: now,
      generation: null,
      usage: null,
      turn: { startedAt: now, endedAt: null },
      stopReason: null,
      errorMessage: null,
      compaction: null,
      entryId: turnId,
      turnEntryId: turnId
    }
    const assistantMessage: ProjectionMessage = {
      id: `assistant-${turnId}`,
      role: 'assistant',
      blocks: [],
      timestamp: now,
      generation: { phase: 'running', startedAt: now, endedAt: null },
      usage: null,
      turn: null,
      stopReason: null,
      errorMessage: null,
      compaction: null,
      entryId: `${turnId}-assistant`,
      turnEntryId: turnId
    }

    checked.liveTurn = {
      turnId,
      userMessage,
      assistantMessage,
      tools: new Map(),
      textBlockIndex: null,
      thoughtBlockIndex: null,
      nextBlockIndex: 0
    }
    checked.messages = [...checked.messages, userMessage, assistantMessage]
    checked.isStreaming = true
    checked.lastError = null

    this.emitStatus(checked)
    this.emitUpdates(checked, [
      { kind: 'message', message: userMessage },
      { kind: 'message', message: assistantMessage }
    ])

    const acpPrompt: unknown[] = []
    if (packedContextText !== '') acpPrompt.push({ type: 'text', text: packedContextText })
    if (text !== '') acpPrompt.push({ type: 'text', text })
    for (const img of images) {
      acpPrompt.push({ type: 'image', data: img.data, mimeType: img.mimeType })
    }

    void checked.connection.prompt(checked.acpSessionId, acpPrompt)
      .then((res) => this.finalizeLiveTurn(checked, res.stopReason, null))
      .catch((error) => this.finalizeLiveTurn(
        checked,
        'error',
        error instanceof Error ? error.message : 'Antigravity 请求失败。'
      ))

    return { ok: true, data: { accepted: true, disposition: 'started' } }
  }

  previewWorkspaceChanges(
    request: AntigravityWorkspacePreviewRequest
  ): AntigravityResult<AntigravityWorkspaceDiffPreview> {
    const checked = this.checkTarget({ runId: request.runId, runtimeId: request.runtimeId })
    if ('code' in checked) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: checked.message } }
    }
    const snapshot: AuthorizedWorkspaceSnapshot = checked.authorizedSnapshot ?? {
      projectPath: checked.projectPath,
      createdAt: new Date().toISOString(),
      entries: []
    }
    const built = buildWorkspaceDiffPreview(snapshot, request.proposals)
    if (!built.ok) {
      return { ok: false, error: { code: mapBridgeErrorCode(built.error.code), message: built.error.message } }
    }
    const previewId = randomUUID()
    checked.previews.set(previewId, built.data)
    return {
      ok: true,
      data: {
        previewId,
        projectPath: built.data.projectPath,
        createdAt: built.data.createdAt,
        entries: built.data.entries
      }
    }
  }

  async applyWorkspaceChanges(
    request: AntigravityWorkspaceApplyRequest
  ): Promise<AntigravityResult<AntigravityWorkspaceWritebackResult>> {
    const checked = this.checkTarget({ runId: request.runId, runtimeId: request.runtimeId })
    if ('code' in checked) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: checked.message } }
    }
    const preview = checked.previews.get(request.previewId)
    if (!preview) {
      return { ok: false, error: { code: 'NOT_FOUND', message: '未找到对应的差异预览快照，请重新生成预览。' } }
    }
    const applied = await applyWorkspaceWriteback(checked.projectPath, preview)
    if (!applied.ok) {
      return { ok: false, error: { code: mapBridgeErrorCode(applied.error.code), message: applied.error.message } }
    }
    checked.previews.delete(request.previewId)
    // 写回成功后刷新已授权路径的基线，避免连续两轮编辑因旧基线冲突。
    if (checked.authorizedSnapshot !== null) {
      const paths = checked.authorizedSnapshot.entries
        .map(entry => entry.relativePath)
        .filter(path => !preview.entries.some(diff => diff.operation === 'delete' && diff.relativePath === path))
      if (paths.length > 0) {
        const refreshed = await packAuthorizedWorkspaceContext(checked.projectPath, paths)
        if (refreshed.ok) checked.authorizedSnapshot = refreshed.data
      } else {
        checked.authorizedSnapshot = null
      }
    }
    return { ok: true, data: applied.data }
  }

  abort(target: RuntimeTarget): RuntimeResult {
    const checked = this.checkTarget(target)
    if ('code' in checked) return { ok: false, error: checked }
    if (checked.acpSessionId !== null && checked.isStreaming) {
      checked.connection.cancel(checked.acpSessionId)
    }
    return { ok: true, data: this.buildStatus(checked) }
  }

  async readHistory(
    projectPath: string,
    sessionId: string,
    query: HistoryQuery
  ): Promise<HistoryData | null> {
    return readAntigravitySessionHistory(projectPath, sessionId, query)
  }

  async closeRun(runId: number): Promise<void> {
    const session = this.sessions.get(runId)
    if (!session) return
    this.sessions.delete(runId)
    if (session.acpSessionId !== null) {
      await session.connection.closeSession(session.acpSessionId)
    }
    session.connection.close()
    this.options.runs.unregisterRun(runId)
  }

  async disposeAll(): Promise<void> {
    const runIds = [...this.sessions.keys()]
    await Promise.all(runIds.map(id => this.closeRun(id)))
  }

  private handleAcpUpdate(session: AntigravityLiveSession, update: AcpSessionUpdate): void {
    const turn = session.liveTurn
    if (update.sessionUpdate === 'config_option_update' && Array.isArray(update.configOptions)) {
      const parsed = parseSessionCapabilities(
        { sessionId: session.acpSessionId ?? '', configOptions: update.configOptions as readonly AcpConfigOption[] },
        session.currentModelId,
        session.thinkingLevel
      )
      if (parsed.models.length > 0) session.models = parsed.models
      session.currentModelId = parsed.currentModelId
      session.thinkingLevel = parsed.thinkingLevel
      if (parsed.availableThinkingLevels.length > 0) session.availableThinkingLevels = parsed.availableThinkingLevels
      this.emitStatus(session)
      return
    }

    if (!turn) return

    if (update.sessionUpdate === 'agent_message_chunk' || update.sessionUpdate === 'message_chunk') {
      const text = typeof update.content?.text === 'string' ? update.content.text : ''
      if (text === '') return
      if (turn.textBlockIndex === null) {
        const idx = turn.nextBlockIndex++
        turn.textBlockIndex = idx
        const block: ProjectionBlock = {
          contentIndex: idx,
          kind: 'text',
          text,
          truncated: false,
          toolCallId: null,
          toolName: null,
          image: null,
          notice: false
        }
        turn.assistantMessage = {
          ...turn.assistantMessage,
          blocks: [...turn.assistantMessage.blocks, block]
        }
        this.replaceAssistantMessage(session, turn.assistantMessage)
        this.emitUpdates(session, [{ kind: 'block', messageId: turn.assistantMessage.id, block }])
      } else {
        const idx = turn.textBlockIndex
        const blocks = turn.assistantMessage.blocks.map(b => (
          b.contentIndex === idx ? { ...b, text: b.text + text } : b
        ))
        turn.assistantMessage = { ...turn.assistantMessage, blocks }
        const targetBlock = blocks.find(b => b.contentIndex === idx)
        this.replaceAssistantMessage(session, turn.assistantMessage)
        if (targetBlock) {
          this.emitUpdates(session, [{
            kind: 'append',
            messageId: turn.assistantMessage.id,
            contentIndex: idx,
            text,
            length: targetBlock.text.length
          }])
        }
      }
      return
    }

    if (update.sessionUpdate === 'agent_thought_chunk' || update.sessionUpdate === 'thought_chunk') {
      const text = typeof update.content?.text === 'string' ? update.content.text : ''
      if (text === '') return
      if (turn.thoughtBlockIndex === null) {
        const idx = turn.nextBlockIndex++
        turn.thoughtBlockIndex = idx
        const block: ProjectionBlock = {
          contentIndex: idx,
          kind: 'thinking',
          text,
          truncated: false,
          toolCallId: null,
          toolName: null,
          image: null,
          notice: false
        }
        turn.assistantMessage = {
          ...turn.assistantMessage,
          blocks: [...turn.assistantMessage.blocks, block]
        }
        this.replaceAssistantMessage(session, turn.assistantMessage)
        this.emitUpdates(session, [{ kind: 'block', messageId: turn.assistantMessage.id, block }])
      } else {
        const idx = turn.thoughtBlockIndex
        const blocks = turn.assistantMessage.blocks.map(b => (
          b.contentIndex === idx ? { ...b, text: b.text + text } : b
        ))
        turn.assistantMessage = { ...turn.assistantMessage, blocks }
        const targetBlock = blocks.find(b => b.contentIndex === idx)
        this.replaceAssistantMessage(session, turn.assistantMessage)
        if (targetBlock) {
          this.emitUpdates(session, [{
            kind: 'append',
            messageId: turn.assistantMessage.id,
            contentIndex: idx,
            text,
            length: targetBlock.text.length
          }])
        }
      }
      return
    }

    if (update.sessionUpdate === 'tool_call' || update.sessionUpdate === 'tool_call_update') {
      const toolCallId = typeof update.toolCallId === 'string' && update.toolCallId !== ''
        ? update.toolCallId
        : randomUUID()
      const existing = turn.tools.get(toolCallId)
      const status = typeof update.status === 'string' ? update.status : 'running'
      const phase = status === 'completed' || status === 'succeeded'
        ? 'succeeded'
        : status === 'failed' || status === 'error'
          ? 'failed'
          : 'running'
      const tool: ToolExecution = {
        toolCallId,
        toolName: typeof update.name === 'string' && update.name !== '' ? update.name : existing?.toolName ?? 'tool',
        operation: existing?.operation ?? 'other',
        phase,
        startedAt: existing?.startedAt ?? Date.now(),
        endedAt: phase === 'running' ? null : Date.now(),
        durationMs: phase === 'running' || !existing ? null : Date.now() - existing.startedAt,
        summary: typeof update.title === 'string' ? update.title : existing?.summary ?? '',
        argsText: existing?.argsText ?? '',
        argsTruncated: false,
        argSummary: existing?.argSummary ?? [],
        requestPresentation: existing?.requestPresentation ?? null,
        resultPresentation: existing?.resultPresentation ?? null,
        outputText: existing?.outputText ?? '',
        outputKind: existing?.outputKind ?? 'none',
        outputTruncated: false,
        nonTextParts: existing?.nonTextParts ?? [],
        entryId: null,
        assistantMessageId: turn.assistantMessage.id,
        isError: phase === 'failed',
        subAgents: [],
        card: null
      }
      turn.tools.set(toolCallId, tool)
      const idx = session.tools.findIndex(t => t.toolCallId === toolCallId)
      if (idx === -1) session.tools = [...session.tools, tool]
      else session.tools = session.tools.map((t, i) => (i === idx ? tool : t))
      this.emitUpdates(session, [{ kind: 'tool', tool }])
    }
  }

  private replaceAssistantMessage(session: AntigravityLiveSession, updated: ProjectionMessage): void {
    session.messages = session.messages.map(msg => (msg.id === updated.id ? updated : msg))
  }

  private async finalizeLiveTurn(
    session: AntigravityLiveSession,
    stopReason: string,
    errorMessage: string | null
  ): Promise<void> {
    const turn = session.liveTurn
    if (!turn) return
    session.liveTurn = null
    session.isStreaming = false
    if (errorMessage !== null) session.lastError = errorMessage

    const endedAt = Date.now()
    const finalizedUser: ProjectionMessage = {
      ...turn.userMessage,
      turn: turn.userMessage.turn ? { ...turn.userMessage.turn, endedAt } : null
    }
    const finalizedAssistant: ProjectionMessage = {
      ...turn.assistantMessage,
      generation: turn.assistantMessage.generation
        ? {
            ...turn.assistantMessage.generation,
            phase: stopReason === 'cancelled' || stopReason === 'aborted' ? 'interrupted' : 'completed',
            endedAt
          }
        : null,
      stopReason,
      errorMessage
    }

    session.messages = session.messages.map((msg) => {
      if (msg.id === finalizedUser.id) return finalizedUser
      if (msg.id === finalizedAssistant.id) return finalizedAssistant
      return msg
    })

    const storedTurn: AntigravityStoredTurn = {
      turnId: turn.turnId,
      userMessage: finalizedUser,
      assistantMessage: finalizedAssistant,
      tools: [...turn.tools.values()]
    }
    session.record = {
      ...session.record,
      updatedAt: endedAt,
      modelId: session.currentModelId,
      thinkingLevel: session.thinkingLevel,
      turns: [...session.record.turns, storedTurn]
    }
    await writeAntigravitySession(session.record).catch(() => {})

    this.emitUpdates(session, [
      { kind: 'message', message: finalizedUser },
      { kind: 'message', message: finalizedAssistant }
    ])
    this.emitStatus(session)
  }
}
