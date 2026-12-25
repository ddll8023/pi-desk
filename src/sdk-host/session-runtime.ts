/** 单活动 SDK 会话的生命周期所有者：负责绑定、运行请求、按分支读取历史，页面级投影与 ready 由主进程映射。 */
import { userMessagePreview } from '../shared/user-message-text'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import type { AgentSession, AgentSessionEvent, AgentSessionRuntime, ExtensionCommandContextActions, ExtensionFactory, InlineExtension, SessionStats } from '@earendil-works/pi-coding-agent'
import { ExtensionUiBridge } from './extension-ui-bridge'
import { prepareProductResources } from './product-resources'
import { logHostTiming, logStreamTiming } from './host-timing'
import type { MemoryConfigurationHolder } from './memory-configuration'
import { ImageAnnotationContext } from './image-annotations'
// 上一轮改动面作为请求尾部 context 注入，不改输入与 transcript。
import { createTurnFilesHintExtension } from './turn-files-hint'
import { CODEX_INSTRUCTIONS_CACHE_EXTENSION_NAME, createCodexInstructionsCacheExtension } from './codex-instructions-cache'
import { PRODUCT_TOOLS_SECTION_KEY, productToolsSection } from './product-tools-hint'
import { SubAgentControlRegistry } from './sub-agent/control'
import { createSubAgentDelegationExtension } from './sub-agent/delegation-extension'
import { createPresentCardExtension } from './present-card-extension'
import { CONFIRM_EXTENSION_NAME, createConfirmExtension } from './confirm-extension'
import { TOOL_CALL_GUARD_EXTENSION_NAME, createToolCallGuardExtension } from './tool-call-guard'
// 后台任务：工具、进程登记与快照推送同属一个内联插件，由宿主在会话关闭时统一回收。
import { createBackgroundTasksExtension } from './background-tasks/extension'
import { BackgroundTaskRegistry } from './background-tasks/registry'
// 记忆归「记忆」插件：工具与 /memory 命令随插件停用快照整体装载或整体不注册。
import { createMemoryExtension, MEMORY_EXTENSION_NAME } from './memory'
// 待办清单与写操作门禁：写文件前的执行清单由它登记。
import { createTodoListExtension } from './todo-list'
import type { ImageAnnotationDocument } from '../shared/image-annotation'
import { MessageProjection } from './projection/message-projection'
import { ActivityProjection, matchesActivityPrefix } from './projection/activity-projection'
import type { ActivityCheckpointState } from './projection/activity-projection'
import { historyEntryId, readBranchHistory } from './projection/history-projection'
import { fileStampOf } from './projection/checkpoint'
import type { ActivityCheckpointIdentity, ProjectionCheckpoints } from './projection/checkpoint'
import { OutputRateTracker } from './projection/output-rate'
import { SDK_HOST_PROTOCOL_VERSION } from './protocol'
import type {
  SdkHostFailureCode, SdkMcpCommandAction, SdkPromptBehavior, SdkQueueAction,
  SdkSessionAuthorization, SdkSessionReference, SdkSessionRequest,
  SdkSessionStatus, SdkSessionTarget
} from './protocol'
import type {
  AgentCapabilities, BackgroundTaskView, ExtensionErrorEntry, McpStatus, ModelSummary, OutputRate, PiResourceEntry, PiResources,
  ProjectionBatch, ProjectionSnapshot, PromptDisposition, ResourceIssue, RuntimeDiagnostics, SessionActivity, SessionUsage, SubAgentUsageTotals, HistoryData, HistoryPage, HistoryQuery,
  ThinkingLevel
} from '../shared/runtime-api'
import { readAvailableThinkingLevels } from '../shared/runtime-api'
import { parseSubAgentView } from '../shared/sub-agent-view'
import { readMcpSessionConfig } from '../shared-process/mcp-session-config'
import type { McpSessionConfig } from '../shared-process/mcp-session-config'
import type { ExtensionDialogResponseInput } from '../shared/extension-ui-api'
import type { McpExtensionOptions } from '@earendil-works/pi-coding-agent'

type Sdk = typeof import('@earendil-works/pi-coding-agent')
type RuntimeFactory = Parameters<Sdk['createAgentSessionRuntime']>[0]
/** `McpExtensionOptions.loadConfig` 的返回形状；SDK 没有导出 LoadedMcpConfig 类型，只能从选项推导。 */
type LoadedMcpShape = ReturnType<NonNullable<McpExtensionOptions['loadConfig']>>

/**
 * 把本地合并结果转成 MCP 扩展要求的形状。
 * 服务器 `config` 原样透传、只在收窄时改过 `enabled`，字段语义由 Pi 的文档保证，
 * 所以这里只做一次结构转换；不逐一重建每个字段，避免把 SDK 的默认值固化在本仓库。
 */
function toLoadedMcpConfig(config: McpSessionConfig): LoadedMcpShape {
  return {
    servers: config.servers.map(server => ({
      name: server.name,
      config: server.config,
      source: server.source,
      scope: server.scope,
      ...(server.override === null ? {} : { override: server.override })
    })),
    errors: [...config.errors],
    ...(config.projectConfig === null ? {} : { projectConfig: config.projectConfig })
  } as unknown as LoadedMcpShape
}

/** 静态提示分段与每轮需求理解隐藏消息正文：只描述整理要求，不重复授权规则。 */
const PROMPT_HINTS_EXTENSION_NAME = 'prompt-hints'
const TODO_LIST_EXTENSION_NAME = 'todo-list'
const TURN_CONTEXT_CUSTOM_TYPE = 'runtime.turn-context.v1'
const INTENT_SUMMARY_SECTION = '需求理解（本条优先于系统提示中「省略需求复述」「最短回答」的通用约定，因为整理是为了暴露歧义而不是重复措辞）：每轮收到用户输入先在回复开头用简短条目给出需求理解——目标、范围与不做项、输入里模糊或有多解之处、你采用的默认假设；随后在同一回合内紧接着给出本轮产出，不停下等待单独确认。用户指出理解有误时以其纠正为准并重做后续产出。'

/** 启动期插件停用快照：主进程注入的环境变量是唯一来源，与主进程 plugin-gate 同口径。 */
function isPluginDisabled(id: string): boolean {
  return (process.env.PI_DESK_DISABLED_PLUGINS ?? '')
    .split(',')
    .map(item => item.trim())
    .includes(id)
}
interface RuntimeOptions {
  readonly hostId: number
  readonly agentDir: string
  /** 终端 CLI 的目录，只读加载用户级 `AGENTS.md` 与 `skills/`；不是产品目录。 */
  readonly sharedAgentDir: string
  /** 主进程根据宿主产物定位的产品资源，不从会话 cwd 发现。 */
  readonly productResourcesDir: string
  /** 桌面记忆配置持有者；服务重建沿用同一总线，推送变更时已加载扩展能收到。 */
  readonly memory: MemoryConfigurationHolder
  readonly authorize: (reference: SdkSessionReference, bindingId: number | null, projectPath: string | null) => Promise<SdkSessionAuthorization>
  readonly onState: (status: SdkSessionStatus) => void
  readonly onUiRequest: (bindingId: number, payload: Record<string, unknown>) => void
  readonly onUiCancel: (bindingId: number, dialogId: string) => void
  readonly onTurnNotice: (bindingId: number, failed: boolean, preview: string) => void
  readonly onProjectionBatch: (bindingId: number, batch: ProjectionBatch) => void
  readonly onEntryMap: (bindingId: number, messageId: string, entryId: string) => void
  /** 后台任务快照：只在启动、停止与退出时推送，不随输出行变化。 */
  readonly onBackgroundTasks: (bindingId: number, tasks: readonly BackgroundTaskView[]) => void
  /** 进程内检查点：首页由日志读取提供，稳定活动由绑定累计；两类状态分别复用。 */
  readonly checkpoints: ProjectionCheckpoints
}
const SETTLE_TIMEOUT_MS = 5_000
/** 会话统计补读的最小间隔：状态推送频繁，不能每次取状态都遍历会话条目。 */
const USAGE_REFRESH_MS = 1_000
/**
 * 等待官方接受回执的兜底上限。
 *
 * 官方在扩展 input handler、凭据校验与 before_agent_start 钩子之后才回报接受结果，
 * 冷启动或首次连接供应商时可能明显超过一秒，因此这里的到期不是失败判定：
 * 只有到期且会话确实没有进入运行态，才可以按冲突收敛。
 */
const PROMPT_ACCEPT_TIMEOUT_MS = 30_000

/**
 * 入队深度上限：队列本身没有官方上限，队列帧的文本校验按有界数组设计，
 * 这里收窄到更小的深度，保证合法入队的队列一定落在队列帧的校验范围内。
 */
const QUEUE_DEPTH_MAX = 32

/** 队列派发空档的等待上限：官方在 agent_settled 钩子与自动压缩判定之间会短暂离开流式态。 */
const QUEUE_DISPATCH_WAIT_MS = 400

/** 助手消息的事件身份；只有它参与速率结算与统计。 */
function isAssistantMessage(message: unknown): boolean {
  return typeof message === 'object' && message !== null
    && (message as { readonly role?: unknown }).role === 'assistant'
}

/** 助手消息的累计输出 token；未上报或形状不符时按未知处理，不猜造。 */
function readAssistantOutput(message: unknown): number | null {
  if (typeof message !== 'object' || message === null) return null
  const usage = (message as { readonly usage?: unknown }).usage
  if (typeof usage !== 'object' || usage === null) return null
  const output = (usage as { readonly output?: unknown }).output
  return typeof output === 'number' && Number.isFinite(output) && output >= 0 ? output : null
}

/** 模型身份只在有非空取值时投影；官方尚未选定模型时保持 null。 */
function readModelIdentity(model: { readonly provider?: unknown; readonly id?: unknown } | undefined): {
  readonly provider: string | null
  readonly id: string | null
} {
  const provider = typeof model?.provider === 'string' && model.provider !== '' ? model.provider : null
  const id = typeof model?.id === 'string' && model.id !== '' ? model.id : null
  return { provider, id }
}

/** 子代理用量累计项：同一子任务的进度与结束快照可重复上报，按任务键覆盖而不是相加。 */
interface SubAgentUsageEntry {
  readonly inputTokens: number | null
  readonly outputTokens: number | null
  readonly totalTokens: number | null
}

/** 从工具结果里读取子任务用量：进度用 `partialResult`、结束用 `result`，两条路径都可能带上快照。 */
function readSubAgentUsages(result: unknown): readonly { readonly taskId: string; readonly usage: SubAgentUsageEntry }[] {
  if (typeof result !== 'object' || result === null) return []
  const details = (result as { readonly details?: unknown }).details
  if (typeof details !== 'object' || details === null) return []
  const { subAgents, subAgent } = details as { readonly subAgents?: unknown; readonly subAgent?: unknown }
  const source = Array.isArray(subAgents) ? subAgents : [subAgent]
  const usages: { readonly taskId: string; readonly usage: SubAgentUsageEntry }[] = []
  for (const item of source) {
    const view = parseSubAgentView(item)
    if (view !== null) usages.push({ taskId: view.taskId, usage: view.usage })
  }
  return usages
}

/** 官方统计到页面用量的投影：缺失的累计值按 0，未知的上下文占用保持 null。 */
function toSessionUsage(stats: SessionStats, subAgents: SubAgentUsageTotals | null): SessionUsage {
  const context = stats.contextUsage
  return {
    input: stats.tokens.input,
    output: stats.tokens.output,
    cacheRead: stats.tokens.cacheRead,
    cacheWrite: stats.tokens.cacheWrite,
    cost: stats.cost,
    context: context === undefined ? null : {
      tokens: context.tokens, contextWindow: context.contextWindow, percent: context.percent
    },
    subAgents
  }
}

/** 只用固定分类跨出宿主，原始 SDK 异常可能带敏感配置。 */
export class SdkSessionFailure extends Error {
  constructor(readonly code: SdkHostFailureCode) { super(code) }
}

/** 排队条目只带文本与原排队方式；图片不进入重排视图，页面据此禁用含图片的队列操作。 */
interface QueueEntry {
  readonly text: string
  readonly steer: boolean
}

/** 插队发送的单次登记：停止键据此取消待启动发送，并等待中止与启动落定。 */
interface InterruptHandle {
  readonly token: { cancelled: boolean }
  readonly done: Promise<void>
  /** 取消信号：停止键置位 token 时立即解除插队等待，不再等满接受回执期限。 */
  readonly cancelled: Promise<void>
  readonly settle: () => void
  readonly cancel: () => void
}

/** 绑定阶段标识：失败时仅作为固定分类进入状态通道，不携带任何异常正文。 */
type BindStage = 'theme' | 'projection' | 'history' | 'activity' | 'bridge' | 'subscribe'

/** 阶段的中文说明；页面只看到这一类固定文本，原始异常仍只进宿主 stderr。 */
const BIND_STAGE_LABELS: Readonly<Record<BindStage, string>> = {
  theme: '主题初始化',
  projection: '投影装配',
  history: '历史装载',
  activity: '活动恢复',
  bridge: '交互桥接',
  subscribe: '事件订阅'
}

/** 只比较已经明确的绝对身份，项目规范形式仍由主进程负责。 */
function samePath(left: string, right: string): boolean {
  const a = resolve(left)
  const b = resolve(right)
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b
}

/**
 * 把 SDK 事件归一为与 RPC 事件相同的形状后再送入投影：不搬运原始 partial/
 * 大型对象，只保留展示所需的增量字段。
 */
function toProjectionEvent(event: AgentSessionEvent): Record<string, unknown> | null {
  if (event.type !== 'message_update') return event as unknown as Record<string, unknown>
  const raw = event.assistantMessageEvent as Record<string, unknown>
  // 事件联合不保证 message 为助手消息；用量缺失时不伪造字段。
  const usage = 'usage' in event.message ? event.message.usage : undefined
  const { partial: _partial, ...rest } = raw
  if (raw.type === 'toolcall_start') {
    const partial = raw.partial as { content?: { type?: string; id?: string; name?: string }[] } | undefined
    const toolCall = partial?.content?.[raw.contentIndex as number]
    if (toolCall?.type !== 'toolCall' || typeof toolCall.id !== 'string' || typeof toolCall.name !== 'string') {
      return null
    }
    return { type: 'message_update', usage,
      assistantMessageEvent: { ...rest, id: toolCall.id, toolName: toolCall.name } }
  }
  return { type: 'message_update', usage, assistantMessageEvent: rest }
}

/** 有限等待不取消底层任务；调用方必须保留受阻状态，不能据此重复操作。 */
function bounded<T>(task: Promise<T>): Promise<T> {
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')), SETTLE_TIMEOUT_MS)
    void task.then(value => { clearTimeout(timer); resolvePromise(value) }, error => { clearTimeout(timer); reject(error) })
  })
}

/** 资源清单条目上限；超出截断并如实标记，不伪装成完整清单。 */
const RESOURCE_ENTRY_LIMIT = 500

/** 诊断展示行数与 Extension 错误条数上限；超出只保留最近的部分。 */
const DIAGNOSTIC_VIEW_LINES = 20
const EXTENSION_ERROR_LIMIT = 20
/** 单条 Extension 错误文本上限：旧路径没有上限，这里收紧以免超长文本进入 IPC。 */
const EXTENSION_ERROR_MESSAGE_LIMIT = 2_000
/** SDK 诊断级别到展示前缀；级别是穷尽联合。 */
const DIAGNOSTIC_PREFIXES: Readonly<Record<'info' | 'warning' | 'error', string>> = {
  info: '提示', warning: '警告', error: '错误'
}

/** `/mcp` 是读取 MCP 状态的唯一固定命令；命令文本不接受页面传入。 */
const MCP_STATUS_PROMPT = '/mcp'

/** MCP 命令文本由宿主拼出；动作与服务器名都已由主进程校验。 */
function mcpCommandPrompt(action: SdkMcpCommandAction, serverName: string): string {
  return `/mcp ${action} ${serverName}`
}

/** 资源条目的来源字段；非字符串或空串一律为 null，不用空串冒充来源信息。 */
interface ResourceSourceFields {
  readonly path?: unknown
  readonly scope?: unknown
  readonly origin?: unknown
  readonly baseDir?: unknown
}

/** 资源条目的来源信息取自官方 `sourceInfo`；缺失字段保持 null。 */
function sourceFields(info: ResourceSourceFields): Pick<PiResourceEntry, 'path' | 'scope' | 'origin' | 'baseDir'> {
  return {
    path: optionalText(info.path),
    scope: optionalText(info.scope),
    origin: optionalText(info.origin),
    baseDir: optionalText(info.baseDir)
  }
}

/** 只接受非空字符串；其余取值按未知处理。 */
function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null
}

/**
 * 会话已加载资源到页面清单的映射：扩展命令、提示词与技能三类，
 * 技能名补齐 `skill:` 前缀（页面按该前缀把技能与斜杠命令分开搜索）。
 * 名称为空的条目直接丢弃：页面契约要求非空名称，不用空名冒充一条资源。
 */
function sessionResources(session: AgentSession): PiResourceEntry[] {
  const entries: PiResourceEntry[] = []
  for (const command of session.extensionRunner.getRegisteredCommands()) {
    const name = optionalText(command.invocationName)
    if (name === null) continue
    entries.push({ kind: 'extension', name,
      description: optionalText(command.description), ...sourceFields(command.sourceInfo) })
  }
  for (const template of session.promptTemplates) {
    const name = optionalText(template.name)
    if (name === null) continue
    entries.push({ kind: 'prompt', name,
      description: optionalText(template.description), ...sourceFields(template.sourceInfo) })
  }
  for (const skill of session.resourceLoader.getSkills().skills) {
    const name = optionalText(skill.name)
    if (name === null) continue
    entries.push({ kind: 'skill', name: `skill:${name}`,
      description: optionalText(skill.description), ...sourceFields(skill.sourceInfo) })
  }
  return entries
}

export class SdkSessionRuntime {
  private runtime: AgentSessionRuntime | null = null
  private session: AgentSession | null = null
  private bridge: ExtensionUiBridge | null = null
  private projection: MessageProjection | null = null
  private requestAt = 0
  private firstUpdateAt = 0
  private lastStreamLog = 0
  private progressTimer: ReturnType<typeof setTimeout> | null = null
  private activity: ActivityProjection | null = null
  private activityView: SessionActivity | null = null
  private savedActivityState: ActivityCheckpointState | null = null
  /** 候选只由已通过文件戳及前缀复核的预检产生；不会携带旧绑定的实时状态。 */
  private preparedActivity: (ActivityCheckpointIdentity & {
    readonly fileStamp: string
    readonly state: ActivityCheckpointState
  }) | null = null
  private historyTail: string | null = null
  private historyRevision = 0
  private unsubscribe: (() => void) | null = null
  private target: SdkSessionTarget | null = null
  /** 准备目标与实际活动项目分开，前置钩子取消时不能把旧对象改称新目标。 */
  private factoryTarget: SdkSessionTarget | null = null
  /** 主进程注册表为该次重绑分配的应用级绑定代际；绑定成功前为空。 */
  private pendingGeneration: number | null = null
  private creationSeed = 0
  private currentCreation: number | null = null
  private readonly creations = new WeakMap<AgentSession, number>()
  /** 刚结束的展示消息等待官方条目落盘；只保留一条，不无界缓存消息对象。 */
  private pendingEntryLookup: { readonly messageId: string; readonly message: unknown } | null = null
  /** 本条事件对应的消息对象；只在单次事件处理内有效。 */
  private lastEndedMessage: unknown = null
  /** 只缓存当前绑定最后一条助手消息的短文本，不采集工具参数或思考。 */
  private noticeTurn: { bindingId: number; failed: boolean; cancelled: boolean; preview: string } | null = null
  private bindingId: number | null = null
  private activityVersion = 0
  private lastBusy = false
  private lastQueueCount = 0
  private operationId: string | null = null
  private operationDone: Promise<void> | null = null
  private closing = false
  private phase: SdkSessionStatus['phase'] = 'empty'
  private lastError: SdkHostFailureCode | null = null
  /** 失败时的原始原因摘要；错误码只说明分类，这里保留可定位的那一句。 */
  private lastErrorDetail: string | null = null
  private needsHostRebuild = false
  private valid = false
  /** 速率结算与用量缓存都只属于当前绑定；换代或失效时一并清空。 */
  private rate: OutputRateTracker | null = null
  private rateSnapshot: OutputRate = { average: null }
  private usage: SessionUsage | null = null
  /** 子代理用量：按「工具调用 + 任务」去重，只保留每个任务最新的累计值。 */
  private readonly subAgentUsage = new Map<string, SubAgentUsageEntry>()
  private usageReadAt = 0
  private usageTimer: ReturnType<typeof setTimeout> | null = null
  /** 子代理取消登记：宿主失效时整体清空；正常换绑时由每个任务结束时自行注销。 */
  private readonly subAgentControl = new SubAgentControlRegistry()
  /** 当前绑定的后台进程登记表；绑定失效或会话关闭时整体回收，不跨会话沿用。 */
  private background: BackgroundTaskRegistry | null = null
  /** 投影上报的展示消息条数；未绑定时为 0。 */
  private projectedMessageCount = 0
  private sessionPreview: string | undefined
  /** 当前代际收到的 Extension 运行时错误；绑定换代时清空。 */
  private extensionErrors: ExtensionErrorEntry[] = []
  /** 本代际的资源装配诊断；建立失败时也保留，页面据此列出冲突来源。 */
  private resourceIssues: ResourceIssue[] = []
  /** Prompt 提交、插队发送与 MCP 调用互斥：同一时刻只允许一个发送在途。 */
  private promptInFlight = false
  /** 插队单飞登记：停止键据此取消待启动发送并等待落定，避免与清队/中止交叉。 */
  private interrupt: InterruptHandle | null = null
  private readonly imageAnnotations = new ImageAnnotationContext()

  constructor(private readonly sdk: Sdk, private readonly options: RuntimeOptions) {}

  /** 实际对象与绑定状态分别表达；未取得历史基准时仍不会生成可提交状态。 */
  getStatus(): SdkSessionStatus {
    const session = this.session
    const model = readModelIdentity(session?.model)
    return {
      phase: this.phase, bindingId: this.bindingId, activityVersion: this.activityVersion,
      operationId: this.operationId, projectPath: this.target?.projectPath ?? null,
      sessionId: session?.sessionId ?? null, sessionFile: session?.sessionFile ?? null,
      isIdle: this.operationId === null && !this.isBusy(), pendingMessages: session?.pendingMessageCount ?? 0,
      isCompacting: session?.isCompacting ?? false,
      isBashRunning: session?.isBashRunning ?? false, waitingDialogs: this.bridge?.waitingCount ?? 0,
      needsHostRebuild: this.needsHostRebuild, lastError: this.lastError, lastErrorDetail: this.lastErrorDetail,
      sessionPreview: this.sessionPreview,
      sessionName: session?.sessionName?.trim().slice(0, 96) || undefined,
      modelProvider: model.provider, modelId: model.id, messageCount: this.projectedMessageCount,
      usage: this.usage, rate: this.rateSnapshot, resourceIssues: this.resourceIssues.map(issue => ({ ...issue })),
      projectionSeq: this.projection?.emittedSeq ?? 0
    }
  }

  /** 根生命周期操作互斥；不排队改写用户已经固定的目标。 */
  async execute(request: SdkSessionRequest): Promise<{ status: SdkSessionStatus; cancelled: boolean }> {
    if (this.closing) throw new SdkSessionFailure('HOST_NOT_READY')
    if (request.expectedBindingId !== this.bindingId) throw new SdkSessionFailure('STALE_SESSION')
    if (this.operationId !== null) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    if (this.needsHostRebuild) throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    // 在途插队/提交持有会话收敛权：旧轮次未收敛时，生命周期操作不能并发改写目标或回收会话。
    if (this.promptInFlight || this.interrupt !== null) throw new SdkSessionFailure('SESSION_BUSY')
    const initialActivity = this.activityVersion
    const confirmed = request.interrupt !== null && request.interrupt.bindingId === this.bindingId
      && request.interrupt.activityVersion === initialActivity
    if (this.isBusy() && !confirmed) throw new SdkSessionFailure('SESSION_BUSY')
    this.operationId = request.requestId
    this.phase = 'preparing'
    this.lastError = null
    this.lastErrorDetail = null
    let finish: () => void = () => {}
    this.operationDone = new Promise<void>(resolvePromise => { finish = resolvePromise })
    this.publish()
    let cancelled = false
    try {
      if (request.action !== 'release') {
        if (request.target === null) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
        const reference: SdkSessionReference = request.action === 'open' && request.target.sessionFile !== null
          ? { kind: 'file', sessionFile: request.target.sessionFile } : { kind: 'new' }
        const authorized = await this.options.authorize(reference, this.bindingId, request.target.projectPath)
        const fresh = authorized.target
        if (!samePath(fresh.projectPath, request.target.projectPath)
          || fresh.trusted !== request.target.trusted
          || (request.action === 'open' && (fresh.sessionId !== request.target.sessionId
            || fresh.fileStamp !== request.target.fileStamp))) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
        await this.precheck(fresh)
        // 授权等待期间出现的新执行不在旧中断确认范围内。
        if (this.activityVersion !== initialActivity && this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
        if (this.isBusy()) {
          if (!confirmed) throw new SdkSessionFailure('SESSION_BUSY')
          await this.settleCurrent()
        }
        if (this.closing) throw new SdkSessionFailure('HOST_NOT_READY')
        // 代际紧邻实际重绑前固定；取消确认或前置检查失败时不会建立绑定。
        this.pendingGeneration = authorized.generation
        if (request.action === 'reload') await this.reload(fresh)
        else {
          this.factoryTarget = fresh
          const effectiveCwd = (typeof fresh.worktreePath === 'string' && fresh.worktreePath.trim() !== '')
            ? fresh.worktreePath.trim()
            : fresh.projectPath
          if (request.action === 'open') {
            if (fresh.sessionFile === null) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
            if (this.runtime !== null && this.valid) {
              const result = await this.runtime.switchSession(fresh.sessionFile, { cwdOverride: effectiveCwd })
              cancelled = result.cancelled
            } else await this.createInitial(this.sdk.SessionManager.open(fresh.sessionFile, fresh.sessionDir, effectiveCwd))
          } else if (this.runtime !== null && this.valid && samePath(this.runtime.cwd, effectiveCwd)) {
            const result = await this.runtime.newSession()
            cancelled = result.cancelled
          } else {
            await this.closeCurrent()
            await this.createInitial(this.sdk.SessionManager.create(effectiveCwd, fresh.sessionDir))
          }
        }
      } else {
        if (this.isBusy()) await this.settleCurrent()
        await this.closeCurrent()
      }
    } catch (error) {
      const failure = error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_CREATE_FAILED')
      this.lastError = failure.code
      if (this.needsHostRebuild) this.phase = 'blocked'
      else this.phase = this.valid ? 'bound' : 'failed'
      throw failure
    } finally {
      this.operationId = null
      this.operationDone = null
      if (this.phase === 'preparing') this.phase = this.valid ? 'bound' : 'empty'
      finish()
      this.publish()
    }
    return { status: this.getStatus(), cancelled }
  }

  /** 中止与 UI 回应不占生命周期锁，必须能解除正在等待它们的操作。 */
  async abort(bindingId: number): Promise<void> {
    if (bindingId !== this.bindingId || this.session === null) throw new SdkSessionFailure('STALE_SESSION')
    const pending = this.interrupt
    if (pending !== null) {
      // 先取消待启动的插队并等它落定，再走原停止流程，避免新一轮在清队与中止之后启动。
      pending.cancel()
      try { await bounded(pending.done) } catch {
        this.needsHostRebuild = true
        this.phase = 'blocked'
        this.lastError = 'SESSION_RECOVERY_REQUIRED'
        this.publish()
        throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
      }
      if (bindingId !== this.bindingId || this.session === null) throw new SdkSessionFailure('STALE_SESSION')
    }
    try { await this.settleCurrent() } catch {
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_RECOVERY_REQUIRED'
      this.publish()
      throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    }
    this.publish()
  }

  /** 终止一个后台任务：只按登记表执行，任务不在当前绑定内时报找不到。 */
  async stopBackgroundTask(bindingId: number, taskId: string): Promise<readonly BackgroundTaskView[]> {
    if (bindingId !== this.bindingId) throw new SdkSessionFailure('STALE_SESSION')
    if (this.background === null) throw new SdkSessionFailure('SESSION_NOT_FOUND')
    const stopped = await this.background.stop(taskId)
    if (stopped === null) throw new SdkSessionFailure('SESSION_NOT_FOUND')
    return this.background.snapshot()
  }

  /** 读取后台任务输出尾部；只回尾部，不返回完整日志。 */
  readBackgroundOutput(bindingId: number, taskId: string, lines: number): { taskId: string; text: string; truncated: boolean } {
    if (bindingId !== this.bindingId) throw new SdkSessionFailure('STALE_SESSION')
    const tail = this.background?.tail(taskId, lines) ?? null
    if (tail === null) throw new SdkSessionFailure('SESSION_NOT_FOUND')
    return { taskId, text: tail.text, truncated: tail.truncated }
  }

  /**
   * 只取消指定子任务：全部未命中时沿用任务不存在的失败通道，不中断当前轮。
   * 是否真的停下仍由工具快照的终态表达，本方法只负责把请求送到对应委派。
   */
  async cancelSubAgents(bindingId: number, taskIds: readonly string[]): Promise<void> {
    if (bindingId !== this.bindingId || !this.valid) throw new SdkSessionFailure('STALE_SESSION')
    if (this.subAgentControl.cancel(taskIds) === 0) throw new SdkSessionFailure('SESSION_NOT_FOUND')
  }

  /** 投影快照只在已绑定代际有效；未绑定时返回 null，不由宿主凭空造空基准。 */
  getProjection(bindingId: number): ProjectionSnapshot | null {
    if (bindingId !== this.bindingId || this.projection === null) return null
    this.refreshActivity()
    return this.projection.snapshot()
  }

  /**
   * 只读取当前绑定、当前会话的原始分支，不接受历史文件路径。
   * 分支版本随请求传入已取消：游标若不属于当前分支，`readBranchHistory` 会拒绝，页面据此重取首页。
   */
  readHistory(bindingId: number, sessionId: string, query: HistoryQuery): HistoryData {
    const session = this.requireBoundSession(bindingId)
    this.refreshActivity()
    if (session.sessionManager.getSessionId() !== sessionId) throw new SdkSessionFailure('STALE_SESSION')
    try { return readBranchHistory(session.sessionManager.getBranch(), query, bindingId) }
    catch { throw new SdkSessionFailure('STALE_SESSION') }
  }

  /**
   * 绑定用的首页：与检查点一致时直接复用日志解析结果，避免同一会话在「查看」与「绑定」两处各投影一次。
   * 检查点只是派生数据——文件戳或分支尾不一致、或文件读不到时，按当前分支重建，不改变绑定结果。
   */
  private async seedPage(session: AgentSession, bindingId: number): Promise<{
    readonly page: HistoryPage
    readonly fileStamp: string | null
    readonly tailEntryId: string | null
  }> {
    const branch = session.sessionManager.getBranch()
    const tailEntryId = branch.at(-1)?.id ?? null
    const sessionFile = session.sessionFile
    let fileStamp: string | null = null
    if (sessionFile !== undefined) {
      try {
        fileStamp = await fileStampOf(sessionFile)
        const reused = this.options.checkpoints.take(session.sessionId, fileStamp, tailEntryId)
        if (reused !== null) return { page: reused, fileStamp, tailEntryId }
      } catch {
        // 文件不可读或已被移除：按重建处理，绑定自身仍会复核会话目标。
        fileStamp = null
      }
    }
    const page = readBranchHistory(branch, { kind: 'page', before: null }, bindingId)
    if (page.kind === 'text') throw new SdkSessionFailure('SESSION_BIND_FAILED')
    return { page, fileStamp, tailEntryId }
  }

  private refreshActivity(): void {
    const session = this.session
    const target = this.target
    const activity = this.activity
    if (session === null || target === null || activity === null) return
    const branch = session.sessionManager.getBranch()
    if (this.historyTail !== null && !branch.some(entry => entry.id === this.historyTail) && this.bindingId !== null) {
      this.historyRevision++
      this.pendingEntryLookup = null
      const page = readBranchHistory(branch, { kind: 'page', before: null }, this.bindingId)
      if (page.kind !== 'text') this.projection?.replaceProjectedHistory(page, this.historyRevision)
    }
    this.historyTail = branch.at(-1)?.id ?? null
    const view = activity.refresh(branch, target.projectPath, session.sessionId, session.sessionManager)
    if (view !== this.activityView) {
      this.projection?.setActivity(view)
      this.activityView = view
    }
    const sessionFile = session.sessionFile
    if (sessionFile === undefined) return
    const state = activity.snapshot()
    if (state === this.savedActivityState) return
    const identity = { projectPath: target.projectPath, sessionId: session.sessionId, sessionFile }
    if (state === null) {
      if (this.savedActivityState !== null) this.options.checkpoints.forgetActivity(identity, this.savedActivityState)
    } else {
      this.options.checkpoints.rememberActivity(identity, state)
    }
    this.savedActivityState = state
  }

  /** 确认只影响未确认窗口；不属于当前代际的确认直接忽略。 */
  ackProjection(bindingId: number, seq: number): void {
    if (bindingId !== this.bindingId) return
    this.projection?.ack(bindingId, seq)
  }

  /**
   * 提交只返回接受、排队或已处理：本轮完成由官方事件表达，不把回答结束当作提交成功。
   * 运行中缺省排队（`followUp`：等当前 run 结束再作为下一轮）；带 `steer` 则中止当前轮次
   * （流式回复与工具调用），空闲后立即把该条作为新一轮发送，其余排队项保留在新一轮之后。
   * 仍然直接拒绝的只有：并发提交、压缩进行中、非流式忙碌（独立 Bash、等待交互、队列派发空档）、
   * `followUp` 队列已满。图片标注随该条启动用户轮次时附带；只排队、未启动用户轮次的 followUp 不保留标注。
   *
   * 接受回执可能晚于扩展钩子与凭据校验，因此等待期限只是兜底：
   * 到期时若会话已在流式态，说明 Prompt 已被接住——排队按排队回报，插队或普通启动按已开始回报。
   */
  async submit(bindingId: number, message: string, images: readonly { readonly data: string; readonly mimeType: string;
    readonly annotations?: ImageAnnotationDocument }[], behavior: SdkPromptBehavior = 'followUp'):
    Promise<'started' | 'queued' | 'handled'> {
    const session = this.requireBoundSession(bindingId)
    if (this.needsHostRebuild || this.operationId !== null) throw new SdkSessionFailure('SESSION_BUSY')
    if (this.promptInFlight) throw new SdkSessionFailure('SESSION_BUSY')
    // 队列仍在派发时官方会短暂离开流式态：先等窗口打开，避免把用户输入当成失败退回草稿。
    if (!session.isStreaming) await this.waitForDispatchWindow(session)
    // 排队的唯一入口是官方流式态：非流式忙碌（独立 Bash、等待交互、队列已排空但仍在收尾）仍按原语义拒绝。
    if (!session.isStreaming && this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
    const interrupt = behavior === 'steer' && session.isStreaming
    // 队列深度上限保证撤回帧始终落在协议校验范围内；插队不入队，不受此限。
    if (!interrupt && session.isStreaming && session.pendingMessageCount >= QUEUE_DEPTH_MAX) {
      throw new SdkSessionFailure('SESSION_BUSY')
    }
    const streamingBehavior = behavior === 'followUp' && session.isStreaming ? 'followUp' : undefined
    this.promptInFlight = true
    const handle = interrupt ? this.beginInterrupt() : null
    try {
      if (handle !== null) await this.abortCurrentRun(session, handle)
      return await this.submitAndAwait(session, message, images, streamingBehavior, handle)
    } finally {
      this.promptInFlight = false
      if (handle !== null) this.endInterrupt(handle)
    }
  }

  /**
   * 提交一次 Prompt 并等待官方接受回执，不等待本轮结束。
   * 成功只认官方回执或会话已进入流式态：官方明确拒绝、接受等待被停止取消或兜底到期仍无启动证据时，
   * 一律按冲突收敛，避免把未启动的输入伪装成已开始；原始错误不外传，只映射到既有分类。
   */
  private async submitAndAwait(
    session: AgentSession, message: string,
    images: readonly { readonly data: string; readonly mimeType: string; readonly annotations?: ImageAnnotationDocument }[],
    streamingBehavior: 'followUp' | undefined, handle: InterruptHandle | null
  ): Promise<'started' | 'queued' | 'handled'> {
    let disposition: 'started' | 'queued' | 'handled' | null = null
    let rejection: unknown = null
    let reportAccepted: () => void = () => {}
    const accepted = new Promise<void>(resolvePromise => { reportAccepted = resolvePromise })
    const prompt = this.imageAnnotations.run(images, () => session.prompt(message, {
      images: images.map(image => ({ type: 'image' as const, data: image.data, mimeType: image.mimeType })),
      source: 'rpc',
      // 只有常规 followUp 显式排队；插队已在空闲后启动新一轮，不携带排队方式。
      ...(streamingBehavior === undefined ? {} : { streamingBehavior }),
      // 接受结果与拒绝都以官方回调为准；原始错误不外传，只映射到既有分类。
      preflightResult: value => { disposition = value; reportAccepted() }
    }))
    // 执行失败与结果未知都不重发，由状态与事件收敛。
    let acceptTimer: ReturnType<typeof setTimeout> | null = null
    try {
      await Promise.race([accepted, prompt.then(() => undefined, (error: unknown) => { rejection = error }),
        ...(handle === null ? [] : [handle.cancelled]),
        new Promise<void>(resolvePromise => {
          acceptTimer = setTimeout(resolvePromise, PROMPT_ACCEPT_TIMEOUT_MS)
        })])
    } finally {
      if (acceptTimer !== null) clearTimeout(acceptTimer)
    }
    void prompt.catch(() => {})
    if (disposition !== null) {
      this.publish()
      return disposition
    }
    // 官方明确拒绝：不等满窗口、不重发，分类保持在既有集合内。
    if (rejection !== null) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    // 停止已取消这次插队：不再把等待中的提交伪装成成功，由页面交回输入。
    if (handle !== null && handle.token.cancelled) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    // 兜底到期但会话仍在流式态：回执只是晚到，按排队或已开始回报；无启动证据时按冲突收敛，不把其他忙碌源当成已开始。
    if (session.isStreaming) {
      this.publish()
      return streamingBehavior === 'followUp' ? 'queued' : 'started'
    }
    throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
  }

  /**
   * 排队输入的操作入口：`snapshot` 只读，`clear` 撤回全部，`remove` 删除指定条目，
   * `promote` 立即中止当前轮次并把该条作为新一轮发送。返回的文本按 steer 在前、followUp 在后，
   * 页面据此逐条渲染。
   *
   * 官方只提供「清空全部」，删除与插队重建队列时都以「清空 → 按原行为重入剩余条目」实现
   * （插队目标随后作为新一轮发送）：
   * 队列里的图片不参与重入，会随重排丢弃，页面在有图片入队时禁用这两个动作。
   * 在途提交与插队期间任何操作都会与正在启动的输入竞态，因此统一拒绝。
   */
  async queueCommand(bindingId: number, action: SdkQueueAction, index: number):
    Promise<{ steering: readonly string[]; followUp: readonly string[] }> {
    const session = this.requireBoundSession(bindingId)
    if (this.promptInFlight) throw new SdkSessionFailure('SESSION_BUSY')
    if (action === 'snapshot') return this.readQueue(session)
    if (action === 'clear') {
      session.clearQueue()
      this.publish()
      return { steering: [], followUp: [] }
    }
    const entries: readonly QueueEntry[] = [
      ...session.getSteeringMessages().map(text => ({ text, steer: true })),
      ...session.getFollowUpMessages().map(text => ({ text, steer: false }))
    ]
    // 重排与插队依赖已有活动轮次；会话已不在跑时重排会把条目变成新一轮，语义不同，直接拒绝。
    if (!session.isStreaming || index >= entries.length) {
      throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    }
    const target = entries[index]
    if (target === undefined) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    const remaining = entries.filter((_, position) => position !== index)
    if (action === 'remove') {
      try {
        await this.rewriteQueue(session, remaining)
      } catch {
        // 重入期间运行结束或状态变化：队列已清空，剩下的条目无法再入队，按冲突回报而不是伪装成功。
        this.publish()
        throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
      }
      this.publish()
      return this.readQueue(session)
    }
    if (this.needsHostRebuild || this.operationId !== null) throw new SdkSessionFailure('SESSION_BUSY')
    // promote：先中止当前轮次（期间队列不动），空闲后取出目标并立即作为新一轮发送。
    this.promptInFlight = true
    const handle = this.beginInterrupt()
    let touched = false
    try {
      await this.abortCurrentRun(session, handle)
      if (handle.token.cancelled) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
      touched = true
      await this.rewriteQueue(session, remaining)
      if (handle.token.cancelled) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
      await this.submitAndAwait(session, target.text, [], undefined, handle)
      this.publish()
      return this.readQueue(session)
    } catch (error) {
      // 目标被取出后任何失败或取消都把原队列放回，避免条目从页面静默消失。
      if (touched) {
        try { await this.rewriteQueue(session, entries) } catch { /* 恢复失败仍按原错误收敛 */ }
      }
      this.publish()
      throw error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    } finally {
      this.promptInFlight = false
      this.endInterrupt(handle)
    }
  }

  /** 官方只支持全量清空；按原顺序与行为重入条目，图片不参与重入。 */
  private async rewriteQueue(session: AgentSession, entries: readonly QueueEntry[]): Promise<void> {
    session.clearQueue()
    for (const entry of entries) {
      if (entry.steer) await session.steer(entry.text)
      else await session.followUp(entry.text)
    }
  }

  /** 登记一次插队发送，供停止键取消并等待落定。 */
  private beginInterrupt(): InterruptHandle {
    let settle: () => void = () => {}
    let settleCancelled: () => void = () => {}
    const done = new Promise<void>(resolvePromise => { settle = resolvePromise })
    const cancelled = new Promise<void>(resolvePromise => { settleCancelled = resolvePromise })
    const handle: InterruptHandle = { token: { cancelled: false }, done, cancelled,
      settle: () => settle(), cancel: () => { handle.token.cancelled = true; settleCancelled() } }
    this.interrupt = handle
    return handle
  }

  /** 插队落定后释放登记；只清理自己那一次，避免覆盖后续流程。 */
  private endInterrupt(handle: InterruptHandle): void {
    if (this.interrupt === handle) this.interrupt = null
    handle.settle()
  }

  /**
   * 中止当前轮次并等待空闲；不清空队列，其余排队项保留到新一轮之后。
   * 独立 Bash 一并中止并等待结束，与停止语义一致；等待上限与恢复判定沿用停止路径，
   * 旧轮次未停下时不启动新轮次，按恢复受阻收敛。
   */
  private async abortCurrentRun(session: AgentSession, handle: InterruptHandle): Promise<void> {
    this.bridge?.cancelPending()
    try {
      await bounded((async () => {
        session.abortBash()
        await session.abort()
        while (!session.isIdle || session.isBashRunning) {
          await new Promise<void>(resolvePromise => setTimeout(resolvePromise, 25))
        }
      })())
    } catch {
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_RECOVERY_REQUIRED'
      this.publish()
      throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    }
    if (handle.token.cancelled) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
  }

  /** 当前排队文本：只读快照，不改变队列与运行状态。 */
  private readQueue(session: AgentSession): { steering: readonly string[]; followUp: readonly string[] } {
    return { steering: [...session.getSteeringMessages()], followUp: [...session.getFollowUpMessages()] }
  }

  /**
   * 队列尚有条目但官方暂时不在流式态时，等派发窗口重新打开。
   * 队列排空同样算窗口打开：此时按普通启动路径提交，而不是当成冲突。
   */
  private async waitForDispatchWindow(session: AgentSession): Promise<void> {
    const deadline = Date.now() + QUEUE_DISPATCH_WAIT_MS
    while (Date.now() < deadline) {
      if (session.isStreaming || session.pendingMessageCount === 0) return
      await new Promise<void>(resolvePromise => setTimeout(resolvePromise, 15))
    }
  }

  /** 模型切换以官方实际状态为准；凭据不足由官方拒绝，不在宿主内旁路校验。 */
  async setModel(bindingId: number, provider: string, modelId: string): Promise<void> {
    const session = this.requireBoundSession(bindingId)
    if (this.operationId !== null || this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
    if (this.needsHostRebuild) throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    const model = session.modelRuntime.getModel(provider, modelId)
    if (model === undefined) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    this.operationId = randomUUID()
    this.publish()
    try {
      await session.setModel(model)
    } catch {
      throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    } finally {
      this.operationId = null
      this.publish()
    }
  }

  /**
   * 思考程度切换：只写当前会话，不传 `persist`，因此不改全局默认档位。
   * 官方会按模型能力 clamp 到实际可用档位；宿主不旁路校验，实际值由调用方重读能力清单确认。
   */
  async setThinkingLevel(bindingId: number, level: ThinkingLevel): Promise<void> {
    const session = this.requireBoundSession(bindingId)
    if (this.operationId !== null || this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
    if (this.needsHostRebuild) throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    this.operationId = randomUUID()
    this.publish()
    try {
      session.setThinkingLevel(level)
    } catch {
      throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    } finally {
      this.operationId = null
      this.publish()
    }
  }

  /**
   * 回退对话分支：只接受已映射且确为官方用户消息条目的目标；
   * 回退由官方生命周期收敛（中止、失效、重绑与基准重建），失败保持真实状态且不自动重复。
   */
  async rewind(bindingId: number, messageId: string): Promise<{ cancelled: boolean; text: string | null }> {
    const session = this.requireBoundSession(bindingId)
    if (this.operationId !== null || this.needsHostRebuild) throw new SdkSessionFailure('SESSION_BUSY')
    if (this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
    const entryId = historyEntryId(messageId) ?? this.projection?.entryIdOf(messageId) ?? null
    const entry = entryId === null ? undefined : session.sessionManager.getBranch().find(candidate => candidate.id === entryId)
    if (entry === undefined || entry.type !== 'message' || entry.message.role !== 'user') {
      throw new SdkSessionFailure('STALE_SESSION')
    }
    this.operationId = randomUUID()
    this.phase = 'preparing'
    let finish: () => void = () => {}
    this.operationDone = new Promise<void>(resolvePromise => { finish = resolvePromise })
    this.publish()
    try {
      // 分叉会替换当前绑定，因此同样要先经注册表授权并取得新的绑定代际。
      const authorized = await this.options.authorize({ kind: 'new' }, this.bindingId, this.target?.projectPath ?? null)
      this.factoryTarget = authorized.target
      this.pendingGeneration = authorized.generation
      const result = await this.runtimeRequired().fork(entry.id, { position: 'before' })
      return { cancelled: result.cancelled, text: result.selectedText ?? null }
    } catch (error) {
      this.lastError = error instanceof SdkSessionFailure ? error.code : 'SESSION_CREATE_FAILED'
      if (!this.valid) this.needsHostRebuild = true
      throw error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_CREATE_FAILED')
    } finally {
      this.operationId = null
      this.operationDone = null
      this.phase = this.needsHostRebuild ? 'blocked' : this.valid ? 'bound' : 'empty'
      finish()
      this.publish()
    }
  }

  /**
   * 手动压缩上下文：只在会话空闲时发起，避免从文本命令里静默中断正在执行的轮次。
   * 说明文本交给 Pi 作为摘要聚焦条件；摘要与终态由投影中的压缩记录表达，因此这里不返回内容。
   * 官方拒绝（上下文太小、刚压缩过、被取消）按冲突码收敛，页面不重复播报通用文案。
   */
  async compact(bindingId: number, instructions: string | null): Promise<void> {
    const session = this.requireBoundSession(bindingId)
    if (this.operationId !== null || this.needsHostRebuild) throw new SdkSessionFailure('SESSION_BUSY')
    if (this.isBusy()) throw new SdkSessionFailure('SESSION_BUSY')
    try {
      await session.compact(instructions ?? undefined)
    } catch (error) {
      throw error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    }
  }

  /**
   * 当前绑定的可用模型清单：只读该会话的模型目录，失败以 `modelsError` 表达，
   * 不返回伪造的空清单。展示名、上下文窗口与图片输入能力缺失时保持 null。
   * 同时返回当前思考档位与该模型实际可用的档位；读取失败时两者为空，不伪造档位。
   */
  capabilities(bindingId: number): AgentCapabilities {
    const session = this.requireBoundSession(bindingId)
    const models: ModelSummary[] = []
    let modelsError: string | null = null
    try {
      for (const model of session.modelRuntime.getAvailableSnapshot()) {
        const availableThinkingLevels = readAvailableThinkingLevels(model)
        models.push({
          provider: model.provider,
          id: model.id,
          name: typeof model.name === 'string' && model.name !== '' ? model.name : null,
          contextWindow: typeof model.contextWindow === 'number'
            && Number.isFinite(model.contextWindow) && model.contextWindow > 0 ? model.contextWindow : null,
          imageInput: Array.isArray(model.input) ? model.input.includes('image') : null,
          ...(availableThinkingLevels === undefined ? {} : { availableThinkingLevels })
        })
      }
    } catch {
      modelsError = '无法读取当前会话的模型目录。'
    }
    // 思考档位与模型绑定：可用档位由模型目录的 reasoning 与 thinkingLevelMap 决定，
    // 无推理模型只有 off；读取失败时退回空清单，页面按「不支持」不渲染控件，不伪造档位。
    let thinkingLevel: ThinkingLevel | null = null
    let availableThinkingLevels: ThinkingLevel[] = []
    try {
      thinkingLevel = session.thinkingLevel
      availableThinkingLevels = session.getAvailableThinkingLevels()
    } catch {
      thinkingLevel = null
      availableThinkingLevels = []
    }
    return { runtimeId: bindingId, models, modelsError, thinkingLevel, availableThinkingLevels }
  }

  /**
   * 当前绑定会话已加载的资源清单：只读内存中的扩展命令、提示词与技能，
   * 不重新扫描磁盘、不建立第二份资源模型；读取失败以 `error` 表达，不返回伪造的空清单。
   */
  readResources(bindingId: number): PiResources {
    const session = this.requireBoundSession(bindingId)
    try {
      const entries = sessionResources(session)
      const truncated = entries.length > RESOURCE_ENTRY_LIMIT
      return { runtimeId: bindingId, entries: truncated ? entries.slice(0, RESOURCE_ENTRY_LIMIT) : entries,
        truncated, error: null }
    } catch {
      return { runtimeId: bindingId, entries: [], truncated: false,
        error: '无法读取当前会话已加载的资源清单。' }
    }
  }

  /**
   * 当前绑定会话的诊断：SDK 创建期诊断（settings 与资源加载告警）与已收集的 Extension 运行时错误。
   * 只读已持有数据，不为查询新建执行上下文；宿主进程自身的输出不进入本通道。
   */
  readDiagnostics(bindingId: number): RuntimeDiagnostics {
    this.requireBoundSession(bindingId)
    const lines: string[] = []
    for (const entry of this.runtime?.diagnostics ?? []) {
      const message = optionalText(entry.message)
      if (message === null) continue
      lines.push(`${DIAGNOSTIC_PREFIXES[entry.type]}：${message}`)
    }
    return { runtimeId: bindingId, stderrLines: lines.slice(-DIAGNOSTIC_VIEW_LINES),
      extensionErrors: this.extensionErrors.map(entry => ({ ...entry })) }
  }

  /** MCP 状态读取：固定命令 `/mcp` 的 notify 文本就是状态清单。 */
  async readMcpStatus(bindingId: number): Promise<McpStatus> {
    return this.runMcpPrompt(bindingId, MCP_STATUS_PROMPT)
  }

  /** MCP 登录/退出/重连：命令文本固定；浏览器授权与回调地址输入仍走既有 Extension UI 通道。 */
  async runMcpCommand(bindingId: number, action: SdkMcpCommandAction, serverName: string): Promise<McpStatus> {
    return this.runMcpPrompt(bindingId, mcpCommandPrompt(action, serverName))
  }

  /**
   * MCP 调用与页面提交共用同一条路径：官方 mcp 扩展在非 TUI 模式下用 notify 输出结果，
   * 而扩展命令是在 preflight 之前完成的，因此捕获窗口结束时文本已齐。
   * 期限由主进程的请求等待负责，这里不设第二套超时；超时后命令仍在运行、结果未知且不重发。
   */
  private async runMcpPrompt(bindingId: number, message: string): Promise<McpStatus> {
    const session = this.requireBoundSession(bindingId)
    if (this.needsHostRebuild) throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    if (this.operationId !== null || this.promptInFlight || this.isBusy()) {
      throw new SdkSessionFailure('SESSION_BUSY')
    }
    const bridge = this.bridge
    if (bridge === null) throw new SdkSessionFailure('SESSION_BIND_FAILED')
    let disposition: PromptDisposition | null = null
    let messages: readonly string[] = []
    const endCapture = bridge.beginNotifyCapture()
    this.promptInFlight = true
    try {
      await session.prompt(message, { source: 'rpc', preflightResult: value => { disposition = value } })
    } catch {
      throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    } finally {
      this.promptInFlight = false
      messages = endCapture()
    }
    if (disposition === null) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    return { disposition, messages }
  }

  /** 解析不到条目时保持未映射，不用摘要或位置猜测回退目标。 */
  private resolvePendingEntry(bindingId: number): void {
    const pending = this.pendingEntryLookup
    this.pendingEntryLookup = null
    const session = this.session
    if (pending === null || session === null || bindingId !== this.bindingId || this.projection === null) return
    const branch = session.sessionManager.getBranch()
    const index = branch.findLastIndex(candidate => candidate.type === 'message' && candidate.message === pending.message)
    const entry = branch[index]
    if (entry === undefined) return
    const turn = branch.slice(0, index + 1).findLast(candidate => candidate.type === 'message' && candidate.message.role === 'user')
    if (this.projection.assignEntryId(pending.messageId, entry.id, turn?.id ?? branch[0]?.id)) {
      this.options.onEntryMap(bindingId, pending.messageId, entry.id)
    }
  }

  /** 只有仍有效且绑定一致的会话可以接受提交或模型切换。 */
  private requireBoundSession(bindingId: number): AgentSession {
    if (bindingId !== this.bindingId || this.session === null || !this.valid) {
      throw new SdkSessionFailure('STALE_SESSION')
    }
    return this.session
  }

  /** 旧交互只作用于原绑定，无效回应不会消耗另一个 Promise。 */
  respond(bindingId: number, dialogId: string, response: ExtensionDialogResponseInput): boolean {
    return this.bridge?.respond(bindingId, dialogId, response) ?? false
  }

  /** 进程关闭先同步停止新交互，再等待已提交生命周期任务收敛，不自动重做会话操作。 */
  async shutdown(): Promise<void> {
    this.closing = true
    this.bridge?.cancelPending(true)
    // 先终止并等待后台进程收敛，再关闭会话：宿主退出后它们会变成孤儿进程。
    const background = this.background
    this.background = null
    if (background !== null) await background.dispose().catch(() => undefined)
    try {
      await bounded((async () => {
        if (this.operationDone !== null) await this.operationDone
        await this.settleCurrent()
        await this.closeCurrent()
      })())
    } catch {
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_CLOSE_FAILED'
      this.publish()
      throw new SdkSessionFailure('SESSION_CLOSE_FAILED')
    }
  }

  /** 流程在忙碌时占用会话；不能因短暂的 SDK 空闲而插入普通输入或回收宿主。 */
  private isBusy(): boolean {
    return this.session !== null && (!this.session.isIdle || this.session.pendingMessageCount > 0
      || this.session.isBashRunning || (this.bridge?.waitingCount ?? 0) > 0)
  }

  /** 后台任务快照只在绑定存在时推送；未绑定时没有归属，页面按空处理。 */
  private publishBackgroundTasks(): void {
    const bindingId = this.bindingId
    if (bindingId === null || this.closing) return
    this.options.onBackgroundTasks(bindingId, this.background?.snapshot() ?? [])
  }

  /** 常规状态（含消息结束）已携带最新进度，解绑时也不能留旧回调。 */
  private cancelProgress(): void {
    if (this.progressTimer !== null) clearTimeout(this.progressTimer)
    this.progressTimer = null
  }

  /** 同步读取执行变化；低层 agent_end 不能直接把会话标成空闲。 */
  private publish(): void {
    this.cancelProgress()
    const busy = this.isBusy()
    const queueCount = this.session?.pendingMessageCount ?? 0
    if ((busy && !this.lastBusy) || queueCount !== this.lastQueueCount) this.activityVersion += 1
    this.lastBusy = busy
    this.lastQueueCount = queueCount
    this.options.onState(this.getStatus())
  }

  /** 预检不使用持久化 SDK manager，避免把检查变成迁移或初始化文件。 */
  private async precheck(target: SdkSessionTarget): Promise<void> {
    this.preparedActivity = null
    if (!isAbsolute(target.projectPath) || !isAbsolute(target.sessionDir)
      || !samePath(target.sessionDir, resolve(this.options.agentDir, 'sessions',
        `--${target.projectPath.replace(/^[\\/]/, '').replace(/[\\/:]/g, '-')}--`))) {
      throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    }
    const cwd = await realpath(target.projectPath)
    if (!samePath(cwd, target.projectPath) || !(await stat(cwd)).isDirectory()) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    const executionRoot = target.worktreePath?.trim() || target.projectPath
    if (!isAbsolute(executionRoot) || !samePath(await realpath(executionRoot), executionRoot)
      || !(await stat(executionRoot)).isDirectory()) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    if (target.sessionFile === null) return
    const filePath = await realpath(target.sessionFile)
    const directory = await realpath(target.sessionDir)
    if (!samePath(filePath, target.sessionFile) || !samePath(dirname(filePath), directory)) {
      throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    }
    const before = await stat(filePath, { bigint: true })
    const stamp = (info: typeof before): string => `${info.dev}:${info.ino}:${info.size}:${info.mtimeNs}:${info.ctimeNs}`
    if (!before.isFile() || target.fileStamp === null || target.sessionId === null
      || stamp(before) !== target.fileStamp) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    const entries = this.sdk.parseSessionEntries(await readFile(filePath, 'utf8'))
    const header = entries.find(entry => entry.type === 'session')
    const headerCwd = header?.type === 'session' && typeof header.cwd === 'string' && isAbsolute(header.cwd)
      ? await realpath(header.cwd) : null
    if (header?.type !== 'session' || header.id !== target.sessionId || headerCwd === null
      || (!samePath(headerCwd, target.projectPath) && !samePath(headerCwd, executionRoot))
      || (header.version !== undefined && header.version > this.sdk.CURRENT_SESSION_VERSION)) {
      throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    }
    const preview = this.sdk.SessionManager.inMemory(executionRoot, undefined, entries)
    preview.buildSessionContext()
    const identity = { projectPath: target.projectPath, sessionId: target.sessionId, sessionFile: filePath }
    const state = this.options.checkpoints.activityOf(identity)
    // 使用这次预检已经解析的分支，不为活动恢复额外读取一遍日志。
    const matches = state !== null && matchesActivityPrefix(state, preview.getBranch())
    if (stamp(await stat(filePath, { bigint: true })) !== target.fileStamp) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    if (state !== null) {
      if (matches) this.preparedActivity = { ...identity, fileStamp: target.fileStamp, state }
      else this.options.checkpoints.forgetActivity(identity, state)
    }
  }

  /** services 每次重建；项目 provider 不注册进全局查询容器。 */
  private readonly createRuntime: RuntimeFactory = async ({ cwd, agentDir, sessionManager, sessionStartEvent }) => {
    const target = this.factoryTarget
    const executionRoot = target?.worktreePath?.trim() || target?.projectPath
    if (target === null || executionRoot === undefined || !samePath(cwd, executionRoot)
      || !samePath(agentDir, this.options.agentDir)) {
      throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    }
    const creation = ++this.creationSeed
    // 分段计时只用于定位首次会话的等待；各段立即取值，不影响装配顺序。
    const assemblyStartedAt = Date.now()
    // 只守住有效绑定与必要交互，不引入新的权限规则；工具调用仍由 SDK 管线处理。
    const bindingGuard: ExtensionFactory = pi => {
      pi.on('tool_call', () => {
        if (!this.valid || this.currentCreation !== creation || this.needsHostRebuild
          || this.operationId !== null || this.closing) {
          return { block: true, reason: '桌面会话绑定或必要交互不可用，未执行工具。' }
        }
        return undefined
      })
    }
    try {
      // 台账按宿主分文件：同一 agent 目录会被多个会话宿主共用，共用一份会让启动清理互相杀掉对方的进程。
      const background = new BackgroundTaskRegistry({
        cwd,
        ledgerPath: join(this.options.agentDir, 'runtime', 'background-tasks', `${this.options.hostId}.json`),
        onChange: () => this.publishBackgroundTasks()
      })
      this.background = background
      const settingsManager = this.sdk.SettingsManager.create(cwd, agentDir, { projectTrusted: target.trusted })
      const extensionFactories: InlineExtension[] = [
          // 产品工具时机段留在静态提示分段，需求理解在每轮开始以隐藏消息追加。
          { name: PROMPT_HINTS_EXTENSION_NAME, builtin: true, replaceable: true, factory: pi => {
            pi.on('before_provider_request', () => {
              this.requestAt = Date.now()
              this.firstUpdateAt = 0
            })
            pi.on('before_agent_start', event => {
              // 记忆、委派与后台命令工具随应用提供，其他宿主没有；使用时机写进分段，不写全局 AGENTS.md。
              const productSection = productToolsSection({
                memory: !isPluginDisabled(MEMORY_EXTENSION_NAME)
              })
              if (productSection !== '') {
                event.systemPromptOptions.sections[PRODUCT_TOOLS_SECTION_KEY] = productSection
              }
              if (event.messageType !== 'user') return undefined
              // 需求理解以隐藏消息追加在用户轮次后，不改写系统提示前缀，也不在工具循环间挪动。
              return {
                message: {
                  customType: TURN_CONTEXT_CUSTOM_TYPE,
                  content: INTENT_SUMMARY_SECTION,
                  display: false,
                  details: { version: 1 }
                }
              }
            })
          } },
          { name: 'codemode', factory: this.sdk.createCodemodeExtension(), builtin: true, replaceable: true },
          { name: 'tool-search', factory: this.sdk.createToolSearchExtension(), builtin: true, replaceable: true },
          // 会话内卡片：模型只能提交枚举内的卡片类型与动作，按钮落点由渲染层转发到既有通道。
          { name: 'present-card', builtin: true, replaceable: true,
            factory: createPresentCardExtension(!isPluginDisabled(MEMORY_EXTENSION_NAME)) },
          // 流程门禁确认：方案确认、执行清单与运行授权走输入坞停靠卡，与问询工具职责分离。
          { name: CONFIRM_EXTENSION_NAME, builtin: true, replaceable: true,
            factory: createConfirmExtension() },
          // 未知工具调用守卫：首次报错附可用工具清单，重复调用同一未知工具时移除该调用并收敛本轮。
          { name: TOOL_CALL_GUARD_EXTENSION_NAME, builtin: true, replaceable: true,
            factory: createToolCallGuardExtension() },
          // 记忆：工具与 /memory 命令同属一个插件，停用时整组不注册。
          ...(isPluginDisabled(MEMORY_EXTENSION_NAME) ? [] : [{
            name: MEMORY_EXTENSION_NAME, builtin: true, replaceable: true, factory: createMemoryExtension(resolve(this.options.agentDir, 'sessions'))
          } as InlineExtension]),
          // 委派工具由宿主注入子进程入口与取消控制端：页面只能按任务标识取消，不能指定路径或进程。
          { name: 'sub-agent-delegation', builtin: true, replaceable: true,
            factory: createSubAgentDelegationExtension({
              entryPath: resolve(this.options.productResourcesDir, '../pi-cli.mjs'),
              skillsDir: resolve(this.options.productResourcesDir, 'skills'),
              guardPath: resolve(this.options.productResourcesDir, '../sub-agent-write-guard.mjs'),
              runtimeGuardPath: resolve(this.options.productResourcesDir, '../sub-agent-runtime-guard.mjs'),
              productResourcesDir: this.options.productResourcesDir,
              agentDir: this.options.agentDir,
              sharedAgentDir: this.options.sharedAgentDir,
              projectTrusted: target.trusted,
              modelPreference: target.subAgentModelPreference
            }, this.subAgentControl) },
          { name: 'mcp', factory: this.sdk.createMcpExtension({
            loadConfig: () => toLoadedMcpConfig(readMcpSessionConfig({
              agentDir: this.options.agentDir, cwd: executionRoot, projectTrusted: target.trusted
            }))
          }), builtin: true, replaceable: true },
          // 图片资料是独立上下文消息，不改写提示词，也不提供新的模型工具。
          this.imageAnnotations.extension,
          // 上一轮文件改动提示：只注入投影已有的改动事实，不含对话摘要。
          createTurnFilesHintExtension(() => this.activityView),
          // 待办清单：写文件前先提交执行清单，与审批授权无关。
          { name: TODO_LIST_EXTENSION_NAME, factory: createTodoListExtension(), builtin: true, replaceable: true },
          { name: CODEX_INSTRUCTIONS_CACHE_EXTENSION_NAME, builtin: true, replaceable: true,
            factory: createCodexInstructionsCacheExtension() },
          // 后台任务：把常驻命令登记成可核实进程，界面据此展示，不靠命令文本推断。
          { name: 'background-tasks', builtin: true, replaceable: true,
            factory: createBackgroundTasksExtension({ registry: background }) },
          bindingGuard
      ]
      const definitionsAt = Date.now()
      // 两条准备路径独立；失败也等双方收敛，优先保留资源诊断，不让旧任务越过本次装配。
      const [resources, model] = await Promise.allSettled([
        prepareProductResources(this.sdk, {
          directory: this.options.productResourcesDir, cwd, agentDir,
          sharedAgentDir: this.options.sharedAgentDir,
          settingsManager, extensionFactories,
          eventBus: this.options.memory.bus, memory: this.options.memory.effective()
        }).then(product => ({ product, at: Date.now() })),
        // 模型运行时仍由本次会话独占，扩展注册后由 SDK 统一刷新。
        this.sdk.ModelRuntime.create({
          authPath: join(agentDir, 'auth.json'), modelsPath: join(agentDir, 'models.json'), refreshOnCreate: false
        }).then(modelRuntime => ({ modelRuntime, at: Date.now() }))
      ])
      if (resources.status === 'rejected') throw resources.reason
      if (model.status === 'rejected') throw model.reason
      const { product, at: resourcesAt } = resources.value
      const { modelRuntime, at: modelCreatedAt } = model.value
      const assemblyAt = Date.now()
      const services = await this.sdk.createAgentSessionServices({ cwd, agentDir, settingsManager, modelRuntime,
        resourceLoaderOptions: product.options })
      const servicesAt = Date.now()
      if (this.closing) throw new SdkSessionFailure('HOST_NOT_READY')
      // 来源筛选在扩展求值之前完成；只有产品件损坏或争用产品工具名才拒绝绑定，其余问题进诊断。
      try {
        product.assertLoaded(services.resourceLoader)
      } catch (error) {
        // fatal 项已由 assertLoaded 记入 product.issues，这里整份取回，避免重复添加。
        this.resourceIssues = product.issues.map(issue => ({ ...issue }))
        // 失败原因必须留在状态里：页面只拿到固定失败码时，无法区分冲突来源与安装损坏。
        this.lastErrorDetail = (error instanceof Error ? error.message : String(error)).slice(0, 400)
        console.error(`[sdk-host] 产品资源未通过核验：${this.lastErrorDetail}`)
        this.publish()
        throw new SdkSessionFailure('SESSION_BIND_FAILED')
      }
      // 核验已把致命项与外来扩展问题都放进同一份 issues；绑定阶段不再清空，否则页面看不到原因。
      this.resourceIssues = product.issues.map(issue => ({ ...issue }))
      services.diagnostics.push(...product.diagnostics.map(message => ({ type: 'info' as const, message })))
      const scope = await this.sdk.resolveModelScopeWithDiagnostics(settingsManager.getEnabledModels() ?? [], services.modelRuntime)
      const scopeAt = Date.now()
      const result = await this.sdk.createAgentSessionFromServices({ services, sessionManager,
        scopedModels: scope.scopedModels, ...(sessionStartEvent === undefined ? {} : { sessionStartEvent }) })
      logHostTiming('session-create', {
        hostId: this.options.hostId,
        definitions: definitionsAt - assemblyStartedAt,
        prepare: assemblyAt - definitionsAt,
        resources: resourcesAt - definitionsAt,
        modelCreate: modelCreatedAt - definitionsAt,
        services: servicesAt - assemblyAt,
        modelScope: scopeAt - servicesAt,
        session: Date.now() - scopeAt
      })
      if (this.closing) {
        result.session.dispose()
        throw new SdkSessionFailure('HOST_NOT_READY')
      }
      this.creations.set(result.session, creation)
      return { ...result, services, diagnostics: services.diagnostics }
    } catch (error) {
      this.needsHostRebuild = true
      // 装配失败时本次登记的进程表没有归属，随失败一起回收，不留到下一次绑定。
      this.releaseBackground()
      // 装配阶段（清单、服务创建、模型作用域）的失败也在这一层：不写原因就只剩固定文案。
      if (!(error instanceof SdkSessionFailure)) {
        this.lastErrorDetail = (error instanceof Error ? error.message : String(error)).slice(0, 400)
        console.error(`[sdk-host] 会话创建失败：${this.lastErrorDetail}`)
      }
      throw error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_CREATE_FAILED')
    }
  }

  /** 初次建立与释放后的建立使用官方 factory；不会为预检创建第二个 Agent。 */
  private async createInitial(manager: AgentSession['sessionManager'], reason: 'startup' | 'reload' = 'startup'): Promise<void> {
    const target = this.factoryTarget
    if (target === null) throw new SdkSessionFailure('INVALID_SESSION_TARGET')
    const effectiveCwd = (typeof target.worktreePath === 'string' && target.worktreePath.trim() !== '')
      ? target.worktreePath.trim()
      : target.projectPath
    this.runtime = await this.sdk.createAgentSessionRuntime(this.createRuntime, {
      cwd: effectiveCwd, agentDir: this.options.agentDir, sessionManager: manager,
      ...(reason === 'reload' ? { sessionStartEvent: { type: 'session_start' as const, reason: 'reload' as const } } : {})
    })
    this.runtime.setBeforeSessionInvalidate(() => this.invalidateCurrent())
    this.runtime.setRebindSession(session => this.bind(session))
    await this.bind(this.runtime.session)
  }

  /** 订阅先于 bindExtensions，启动钩子触发的事件和弹窗不能丢失。 */
  private async bind(session: AgentSession): Promise<void> {
    this.valid = false
    const bindStartedAt = Date.now()
    this.session = session
    // 与侧栏按文件顺序取首条有效用户消息，只在绑定时读取一次。
    this.sessionPreview = undefined
    for (const entry of session.sessionManager.getEntries()) {
      if (entry.type !== 'message' || entry.message.role !== 'user') continue
      this.sessionPreview = userMessagePreview(entry.message.content) ?? undefined
      if (this.sessionPreview) break
    }
    this.target = this.factoryTarget
    this.currentCreation = this.creations.get(session) ?? null
    this.phase = 'preparing'
    this.lastError = null
    this.lastErrorDetail = null
    this.extensionErrors = []
    // 绑定代际只能来自主进程注册表；缺失时不自行编号，按绑定失败收敛。
    const generation = this.pendingGeneration
    this.pendingGeneration = null
    if (generation === null) {
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_BIND_FAILED'
      // 主进程已完成授权却不给绑定代际时，宿主拿不到任何可执行入口；留一句原因供页面定位。
      this.lastErrorDetail = '绑定代际缺失：宿主未收到主进程的 authorization'
      console.error(`[sdk-host] ${this.lastErrorDetail}`)
      this.publish()
      throw new SdkSessionFailure('SESSION_BIND_FAILED')
    }
    this.firstUpdateAt = this.requestAt = 0
    this.bindingId = generation
    this.activityVersion += 1
    const bindingId = this.bindingId
    // 阶段标识用于把失败归到固定分类；异常正文不进状态通道。
    let stage: BindStage = 'theme'
    try {
      if (this.closing || this.currentCreation === null) throw new SdkSessionFailure('STALE_SESSION')
      this.sdk.initTheme(session.settingsManager.getTheme(), false)
      stage = 'projection'
      const projection = new MessageProjection(bindingId, {
        onResync: (outstanding, reason) => {
          if (Date.now() - this.lastStreamLog < 3000) return
          this.lastStreamLog = Date.now()
          logStreamTiming(this.options.hostId, bindingId, { outstanding, [reason]: 1,
            seq: this.projection?.emittedSeq ?? 0, requestAt: this.requestAt, firstUpdateAt: this.firstUpdateAt })
        },
        onBatch: batch => {
          this.options.onProjectionBatch(bindingId, batch)
          // 连续文本或工具增量不逐批广播状态；即使只剩最后一批，也要公布其序号。
          if (this.bindingId !== bindingId || this.progressTimer !== null) return
          this.progressTimer = setTimeout(() => {
            this.progressTimer = null
            if (this.bindingId === bindingId && this.projection !== null) this.publish()
          }, 500)
          this.progressTimer.unref()
        },
        // SDK 会话状态是执行态的权威来源，不再由展示事件反推 isStreaming；消息条数仍取投影。
        onStatusHint: hint => {
          if (hint.messageCount === undefined) return
          this.projectedMessageCount = hint.messageCount
        },
        onMessageEnded: messageId => {
          const message = this.lastEndedMessage
          if (message !== null) this.pendingEntryLookup = { messageId, message }
          this.lastEndedMessage = null
          queueMicrotask(() => this.resolvePendingEntry(bindingId))
        }
      })
      // 展示历史与模型上下文分开；官方当前分支是历史唯一来源，不自行重建会话树。
      stage = 'history'
      const seeded = await this.seedPage(session, bindingId)
      projection.seedProjectedHistory(seeded.page)
      if (seeded.fileStamp !== null) {
        this.options.checkpoints.remember(session.sessionId, {
          fileStamp: seeded.fileStamp, tailEntryId: seeded.tailEntryId, page: seeded.page
        })
      }
      this.projection = projection
      stage = 'activity'
      const prepared = this.preparedActivity
      this.preparedActivity = null
      const canRestore = prepared !== null && this.target !== null
        && prepared.sessionId === session.sessionId && session.sessionFile !== undefined
        && samePath(prepared.projectPath, this.target.projectPath) && samePath(prepared.sessionFile, session.sessionFile)
        && prepared.fileStamp === this.target.fileStamp && prepared.fileStamp === seeded.fileStamp
      // 即使预检命中，累计器仍会核对实际 SDK 分支；失效时正常重建，不影响绑定。
      this.activity = new ActivityProjection(canRestore ? prepared?.state : undefined)
      this.activityView = null
      this.savedActivityState = null
      this.historyTail = null
      this.historyRevision = 0
      this.refreshActivity()
      // 速率结算随绑定建立：订阅方只在仍是当前绑定时改写快照。
      const rate = new OutputRateTracker(snapshot => {
        if (this.rate !== rate) return
        this.rateSnapshot = snapshot
        this.publish()
      })
      this.rate = rate
      this.rateSnapshot = { average: null }
      this.usage = null
      this.subAgentUsage.clear()
      stage = 'bridge'
      this.bridge = new ExtensionUiBridge(session.extensionRunner.getUIContext(), {
        bindingId, onRequest: this.options.onUiRequest, onCancel: this.options.onUiCancel,
        onWaitingChanged: () => this.publish(), onUnavailable: () => this.blockUnavailableInteraction()
      })
      stage = 'subscribe'
      this.unsubscribe = session.subscribe(event => this.onSdkEvent(session, bindingId, event))
    } catch (error) {
      this.needsHostRebuild = true
      this.lastError = 'SESSION_BIND_FAILED'
      this.phase = 'blocked'
      // 绑定阶段的异常可能来自 SDK 或扩展运行路径：页面通道只接受本模块自造的失败码，
      // 其余原文只进宿主 stderr，避免第三方正文与路径经常态通道进入页面。
      const detail = error instanceof SdkSessionFailure
        ? error.message
        : `绑定阶段异常（${BIND_STAGE_LABELS[stage]}）`
      this.lastErrorDetail = detail.slice(0, 400)
      console.error(`[sdk-host] 绑定失败：${(error instanceof Error ? error.message : String(error)).slice(0, 400)}`)
      this.publish()
      throw new SdkSessionFailure('SESSION_BIND_FAILED')
    }
    this.publish()
    const actions: ExtensionCommandContextActions = {
      waitForIdle: () => session.waitForIdle(),
      newSession: options => this.extensionAction(async () => this.runtimeRequired().newSession(options)),
      switchSession: (path, options) => this.extensionAction(async () => {
        const authorized = await this.options.authorize({ kind: 'file', sessionFile: path }, this.bindingId, this.target?.projectPath ?? null)
        await this.precheck(authorized.target)
        this.factoryTarget = authorized.target
        this.pendingGeneration = authorized.generation
        const effectiveCwd = (typeof authorized.target.worktreePath === 'string' && authorized.target.worktreePath.trim() !== '')
          ? authorized.target.worktreePath.trim()
          : authorized.target.projectPath
        return this.runtimeRequired().switchSession(authorized.target.sessionFile ?? path, { ...options, cwdOverride: effectiveCwd })
      }),
      fork: (entryId, options) => this.extensionAction(async () => this.runtimeRequired().fork(entryId, options)),
      navigateTree: (entryId, options) => this.extensionAction(async () => {
        if (session !== this.session || session.sessionManager.getEntry(entryId) === undefined) throw new SdkSessionFailure('STALE_SESSION')
        return session.navigateTree(entryId, options)
      }),
      reload: async () => {
        const result = await this.extensionAction(async () => {
          const authorized = await this.options.authorize({ kind: 'new' }, this.bindingId, this.target?.projectPath ?? null)
          this.pendingGeneration = authorized.generation
          await this.reload(authorized.target)
          return { cancelled: false }
        })
        if (result.cancelled) throw new SdkSessionFailure('SESSION_BUSY')
      }
    }
    try {
      if (this.bridge === null) throw new SdkSessionFailure('SESSION_BIND_FAILED')
      await session.bindExtensions({ uiContext: this.bridge.ui, mode: 'rpc', commandContextActions: actions,
        abortHandler: () => { void this.abort(bindingId).catch(() => {}) },
        shutdownHandler: () => this.requestExtensionRelease(bindingId),
        onError: error => {
          // tool_call 失败意味着必要交互无法表达；其他扩展错误不静默当作已获批准。
          if (error.event === 'tool_call' || !this.valid) this.blockUnavailableInteraction()
          else { this.lastError = 'SESSION_BIND_FAILED'; this.publish() }
          // 只留来源、事件与截断后的消息；堆栈可能带路径与凭据，不进入页面。
          const message = optionalText(error.error)
          if (message === null) return
          this.extensionErrors.push({ path: optionalText(error.extensionPath), event: optionalText(error.event),
            error: message.slice(0, EXTENSION_ERROR_MESSAGE_LIMIT) })
          if (this.extensionErrors.length > EXTENSION_ERROR_LIMIT) this.extensionErrors.shift()
        } })
      if (this.closing || this.session !== session || this.needsHostRebuild) throw new SdkSessionFailure('STALE_SESSION')
      this.valid = true
      this.phase = 'bound'
      // 绑定包含主题、投影、历史、活动与扩展求值：页面到 bound 才可提交，这段与首条消息的等待直接相关。
      logHostTiming('session-bind', { hostId: this.options.hostId, binding: bindingId, total: Date.now() - bindStartedAt })
      this.publish()
      // 绑定完成即补读一次会话统计：恢复历史时页面同样需要已有用量，不能等下一次输出。
      this.scheduleUsageRefresh()
    } catch {
      this.valid = false
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_BIND_FAILED'
      this.bridge?.invalidate()
      this.publish()
      throw new SdkSessionFailure('SESSION_BIND_FAILED')
    }
  }

  /** 扩展动作沿用同一互斥所有者；拒绝生命周期钩子递归替换，不把任务排在自己后面。 */
  private async extensionAction<T extends { cancelled: boolean }>(action: () => Promise<T>): Promise<T | { cancelled: true }> {
    if (this.operationId !== null) throw new SdkSessionFailure('SESSION_OPERATION_CONFLICT')
    if (!this.valid || this.closing || this.needsHostRebuild) throw new SdkSessionFailure('STALE_SESSION')
    // 在途插队/提交期间，扩展命令上下文的新建/切换/回退等动作同样不能并发改写会话。
    if (this.promptInFlight || this.interrupt !== null) throw new SdkSessionFailure('SESSION_BUSY')
    const bindingId = this.bindingId
    const activityVersion = this.activityVersion
    if (this.isBusy()) {
      const accepted = await this.bridge?.ui.confirm('停止当前操作？', '此扩展操作会改变当前会话；不会撤销项目文件。')
      if (!accepted) return { cancelled: true }
      if (bindingId !== this.bindingId || activityVersion !== this.activityVersion
        || this.operationId !== null) throw new SdkSessionFailure('STALE_SESSION')
    }
    this.operationId = randomUUID()
    this.phase = 'preparing'
    let finish: () => void = () => {}
    this.operationDone = new Promise<void>(resolvePromise => { finish = resolvePromise })
    this.publish()
    try {
      const authorized = await this.options.authorize({ kind: 'new' }, this.bindingId, this.target?.projectPath ?? null)
      if (bindingId !== this.bindingId || this.closing || this.needsHostRebuild
        || (this.isBusy() && activityVersion !== this.activityVersion)) throw new SdkSessionFailure('STALE_SESSION')
      this.factoryTarget = authorized.target
      this.pendingGeneration = authorized.generation
      await this.settleCurrent()
      return await action()
    } catch (error) {
      this.lastError = error instanceof SdkSessionFailure ? error.code : 'SESSION_CREATE_FAILED'
      if (!this.valid) this.needsHostRebuild = true
      throw error instanceof SdkSessionFailure ? error : new SdkSessionFailure('SESSION_CREATE_FAILED')
    } finally {
      this.operationId = null
      this.operationDone = null
      this.phase = this.needsHostRebuild ? 'blocked' : this.valid ? 'bound' : 'empty'
      finish()
      this.refreshActivity()
      this.publish()
    }
  }

  /** 扩展请求的 shutdown 释放原绑定，不把宿主永久设为退出态；不等待自身所在钩子。 */
  private requestExtensionRelease(bindingId: number): void {
    this.bridge?.cancelPending(true)
    const pending = this.operationDone
    void (async () => {
      if (pending !== null) await bounded(pending)
      if (bindingId !== this.bindingId || this.closing || !this.valid) return
      await this.execute({ version: SDK_HOST_PROTOCOL_VERSION, hostId: this.options.hostId, requestId: randomUUID(),
        type: 'session', action: 'release', expectedBindingId: bindingId,
        interrupt: { bindingId, activityVersion: this.activityVersion }, target: null })
    })().catch(() => {
      if (bindingId !== this.bindingId) return
      this.needsHostRebuild = true
      this.phase = 'blocked'
      this.lastError = 'SESSION_CLOSE_FAILED'
      this.publish()
    })
  }

  /** 回退等动作只能使用真实有效的 runtime，不能拿旧销毁指针充当活动对象。 */
  private runtimeRequired(): AgentSessionRuntime {
    if (this.runtime === null || !this.valid) throw new SdkSessionFailure('STALE_SESSION')
    return this.runtime
  }

  /** 只维护真实执行状态，不从低层事件拼造 Agent 队列或自动恢复语义。 */
  private onSdkEvent(session: AgentSession, bindingId: number, event: AgentSessionEvent): void {
    if (this.session !== session || this.bindingId !== bindingId) return
    if (!this.sessionPreview && event.type === 'message_start' && event.message.role === 'user') {
      this.sessionPreview = userMessagePreview(event.message.content) ?? undefined
      if (this.sessionPreview) this.publish()
    }
    if (event.type === 'agent_start') {
      this.noticeTurn = { bindingId, failed: false, cancelled: false, preview: '' }
    } else if (event.type === 'message_end' && event.message.role === 'assistant' && this.noticeTurn?.bindingId === bindingId) {
      const message = event.message
      this.noticeTurn.failed = message.stopReason === 'error'
      this.noticeTurn.cancelled = message.stopReason === 'aborted'
      const part = message.content.find(block => block.type === 'text')
      this.noticeTurn.preview = part?.type === 'text' ? part.text.trim().slice(0, 100) : ''
    } else if (event.type === 'agent_settled') {
      const turn = this.noticeTurn
      this.noticeTurn = null
      if (turn?.bindingId === bindingId && !event.aborted && !turn.cancelled) {
        this.options.onTurnNotice(bindingId, turn.failed, turn.failed ? '' : turn.preview)
      }
    }
    // 结束事件在投影消费前记录对象身份，供条目落盘后按同一性定位。
    this.lastEndedMessage = event.type === 'message_end' ? event.message : null
    const projected = toProjectionEvent(event)
    // 形状不合约定的增量不进入展示；基准仍可由快照重建，不用它反推消息内容。
    if (projected !== null) {
      this.activity?.observe(projected)
      this.projection?.applySessionEvent(projected)
    }
    this.lastEndedMessage = null
    if (event.type === 'agent_start' || event.type === 'compaction_start'
      || event.type === 'summarization_retry_attempt_start') this.activityVersion += 1
    // 速率只依据官方事件：平均值取助手消息自身的 usage，统计不从展示增量反推。
    if (event.type === 'message_start') {
      if (isAssistantMessage(event.message)) this.rate?.begin(Date.now())
    } else if (event.type === 'message_update') {
      if (this.requestAt && !this.firstUpdateAt) {
        this.firstUpdateAt = Date.now()
        if (this.firstUpdateAt - this.requestAt >= 3000) {
          logStreamTiming(this.options.hostId, bindingId, { requestAt: this.requestAt,
            firstUpdateAt: this.firstUpdateAt, seq: this.projection?.emittedSeq ?? 0 })
        }
      }
      this.scheduleUsageRefresh()
    } else if (event.type === 'message_end') {
      if (isAssistantMessage(event.message)) this.rate?.settle(readAssistantOutput(event.message), Date.now())
      this.scheduleUsageRefresh()
    } else if (event.type === 'tool_execution_update') {
      // 子代理用量随进度上报；同一任务的最新值覆盖旧值，不做累加。
      this.recordSubAgentUsage(event.toolCallId, event.partialResult)
    } else if (event.type === 'tool_execution_end') {
      this.recordSubAgentUsage(event.toolCallId, event.result)
    }
    if (event.type !== 'message_update' && event.type !== 'tool_execution_update') {
      this.publish()
      // 官方会在订阅回调返回后完成条目追加；不读取尚未落入分支的临时结果。
      queueMicrotask(() => {
        if (this.session !== session || this.bindingId !== bindingId) return
        if (event.type === 'compaction_end' && event.result) {
          const branch = session.sessionManager.getBranch()
          const entry = branch.findLast(candidate => candidate.type === 'compaction')
          const turn = branch.findLast(candidate => candidate.type === 'message' && candidate.message.role === 'user')
          if (entry) this.projection?.assignCompactionEntry(entry.id, turn?.id ?? branch[0]?.id)
        }
        this.refreshActivity()
      })
    }
  }

  /**
   * 记录子代理自身用量：与父会话累计分开，供界面单独展示。
   * 同一任务在进度与结束阶段都会上报快照，按「工具调用:任务」覆盖以保证只计一次。
   */
  private recordSubAgentUsage(toolCallId: string, result: unknown): void {
    for (const entry of readSubAgentUsages(result)) {
      this.subAgentUsage.set(`${toolCallId}:${entry.taskId}`, entry.usage)
    }
  }

  /** 汇总已发生的子代理用量；没有任何子任务时为 null，不伪装成零开销。 */
  private subAgentUsageTotals(): SubAgentUsageTotals | null {
    if (this.subAgentUsage.size === 0) return null
    let inputTokens: number | null = null
    let outputTokens: number | null = null
    let totalTokens: number | null = null
    for (const usage of this.subAgentUsage.values()) {
      if (usage.inputTokens !== null) inputTokens = (inputTokens ?? 0) + usage.inputTokens
      if (usage.outputTokens !== null) outputTokens = (outputTokens ?? 0) + usage.outputTokens
      if (usage.totalTokens !== null) totalTokens = (totalTokens ?? 0) + usage.totalTokens
    }
    return { calls: this.subAgentUsage.size, inputTokens, outputTokens, totalTokens }
  }

  /**
   * 会话累计用量按最小间隔补读一次：官方统计可能遍历条目，读一次缓存一次；
   * 读取失败保留上一次已确认的统计，不用空值或全零覆盖展示。
   */
  private scheduleUsageRefresh(): void {
    if (this.session === null || this.usageTimer !== null) return
    const wait = Math.max(0, USAGE_REFRESH_MS - (Date.now() - this.usageReadAt))
    this.usageTimer = setTimeout(() => {
      this.usageTimer = null
      this.usageReadAt = Date.now()
      const session = this.session
      if (session === null || !this.valid) return
      try {
        this.usage = toSessionUsage(session.getSessionStats(), this.subAgentUsageTotals())
      } catch {
        return
      }
      this.publish()
    }, wait)
  }

  /** 统计补读定时器只属于当前绑定；换代或关闭时必须停掉。 */
  private clearUsageTimer(): void {
    if (this.usageTimer !== null) clearTimeout(this.usageTimer)
    this.usageTimer = null
  }

  /** 审批或必要交互不可用时先限制执行，再由 SDK 中止；不伪造工具成功或重放请求。 */
  private blockUnavailableInteraction(): void {
    this.needsHostRebuild = true
    this.phase = 'blocked'
    this.lastError = 'SESSION_BIND_FAILED'
    this.bridge?.cancelPending(true)
    if (this.session !== null) void this.session.abort().catch(() => {})
    this.publish()
  }

  /** 官方失效钩子同步解绑，不让旧 SDK 事件或 UI 引用覆盖下一绑定。 */
  private invalidateCurrent(): void {
    this.valid = false
    this.unsubscribe?.()
    this.unsubscribe = null
    this.bridge?.invalidate()
    this.bridge = null
    // 投影随绑定代际失效：旧批次不得升到新会话；展示统计同样不能跨代际残留。
    this.cancelProgress()
    this.projection?.dispose()
    this.projection = null
    this.activity = null
    this.activityView = null
    this.savedActivityState = null
    // 预检候选属于下一次绑定，不能在旧会话的同步失效钩子里清掉。
    this.historyTail = null
    this.rate?.reset()
    this.rate = null
    this.rateSnapshot = { average: null }
    this.clearUsageTimer()
    this.usage = null
    this.subAgentUsage.clear()
    this.subAgentControl.clear()
    // 绑定结束即会话结束：后台进程随之终止，不让旧会话的服务留在端口上。
    this.releaseBackground()
    this.projectedMessageCount = 0
    // 资源诊断属于上一次装配结果，不能随绑定失效跟到新会话。
    this.resourceIssues = []
    this.session = null
    this.sessionPreview = undefined
    this.currentCreation = null
    this.phase = 'invalid'
    this.publish()
  }

  /**
   * 释放后台进程登记表：立即解除绑定，异步终止进程并把未收敛的条目写回台账。
   * 先置空再终止，避免终止过程中的退出事件回写到一个已经不存在的会话；
   * 未能确认退出的进程留给下次启动的孤儿清理，不在这里直接删记录。
   */
  private releaseBackground(): void {
    const registry = this.background
    this.background = null
    if (registry === null) return
    void registry.dispose().catch(() => undefined)
  }

  /** 取消实际交互与 SDK 工作，队列明确清理；等待独立 Bash 真正结束。 */
  private async settleCurrent(): Promise<void> {
    const session = this.session
    if (session === null) return
    this.bridge?.cancelPending()
    session.clearQueue()
    session.abortBash()
    let polling = true
    try {
      await bounded((async () => {
        await session.abort()
        while (polling && (!session.isIdle || session.isBashRunning || session.pendingMessageCount > 0)) {
          await new Promise<void>(resolvePromise => setTimeout(resolvePromise, 25))
        }
      })())
    } catch {
      this.needsHostRebuild = true
      this.phase = 'blocked'
      throw new SdkSessionFailure('SESSION_RECOVERY_REQUIRED')
    } finally { polling = false }
  }

  /** 资源重载重建 services；有会话消息却丢失文件时拒绝把它伪装成空会话。 */
  private async reload(fresh: SdkSessionTarget): Promise<void> {
    const session = this.session
    if (session === null || !this.valid) throw new SdkSessionFailure('STALE_SESSION')
    let manager = session.sessionManager
    if (session.sessionFile !== undefined && existsSync(session.sessionFile)) {
      const authorized = await this.options.authorize({ kind: 'file', sessionFile: session.sessionFile }, this.bindingId, fresh.projectPath)
      fresh = authorized.target
      this.pendingGeneration = authorized.generation
      await this.precheck(fresh)
      const effectiveCwd = (typeof fresh.worktreePath === 'string' && fresh.worktreePath.trim() !== '')
        ? fresh.worktreePath.trim()
        : fresh.projectPath
      manager = this.sdk.SessionManager.open(fresh.sessionFile ?? session.sessionFile, fresh.sessionDir, effectiveCwd)
    } else if (session.messages.some(message => message.role === 'user' || message.role === 'assistant')) {
      throw new SdkSessionFailure('SESSION_NOT_FOUND')
    }
    this.bridge?.cancelPending()
    await session.extensionRunner.emit({ type: 'session_shutdown', reason: 'reload' })
    this.invalidateCurrent()
    session.dispose()
    this.runtime = null
    this.factoryTarget = fresh
    await this.createInitial(manager, 'reload')
  }

  /** 释放会话不关闭宿主；无有效旧会话时不再次调用销毁对象的 shutdown 钩子。 */
  private async closeCurrent(): Promise<void> {
    if (this.runtime !== null && this.session !== null) {
      this.bridge?.cancelPending(true)
      try { await this.runtime.dispose() } catch {
        this.needsHostRebuild = true
        throw new SdkSessionFailure('SESSION_CLOSE_FAILED')
      }
    }
    this.invalidateCurrent()
    this.preparedActivity = null
    this.runtime = null
    this.target = null
    this.bindingId = null
    this.phase = this.operationId === null ? 'empty' : 'preparing'
    this.publish()
  }
}
