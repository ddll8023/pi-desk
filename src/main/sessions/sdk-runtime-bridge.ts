/**
 * SDK 宿主到既有页面契约的适配层：按会话运行注册表定位目标运行实例，把宿主与会话状态映射为
 * RuntimeStatus，把宿主失败分类映射为 Runtime/Session 错误码，转发投影批次与 Extension UI 快照，
 * 并向页面提供全部运行实例的粗粒度状态列表。
 *
 * 页面用二维身份寻址：`runId` 定位运行实例，`runtimeId` 固定发起时所见绑定代际；动作只在两者都
 * 与该实例当前状态一致时才发给宿主，不向旧目标转发。投影批次与 Extension UI 快照按来源实例转发，
 * 页面按来源会话分片保存，只有前台实例的内容进入展示；运行状态列表覆盖全部实例，只含低频字段。
 *
 * 状态映射要点：页面 `runtimeId` 是注册表分配的应用级绑定代际（能力清单、投影快照与投影批次都按
 * 绑定代际对齐）；宿主就绪只代表 SDK 已加载，只有会话绑定完成才对页面表示 `ready`。
 *
 * 后台新建或接入已有会话按目标取得、建立或恢复运行实例，不参与桌面前台选择，也不清扫或占用桌面空白会话。
 * 前台选择由项目切换驱动：当前项目变化时切到该项目最近一次前台的实例，未命中则清空前台。
 * 项目切换只改执行实例的展示归属，不建立执行宿主、不重绑会话、不中断任何后台实例。
 * 前台实例不参与空闲回收：切走或清空前台后才重新计时。
 * 空会话释放是唯一例外：绑定还没有任何消息落盘的会话且完全空闲的实例，在让出前台或切换会话时
 * 直接解除占用——这类会话没有文件、无法从列表重开，保留只会留下「未命名会话」占位行。
 *
 * 查看历史不新增执行占用：优先复用原服务宿主，再借同项目执行宿主或只读池，不改变前台选择；
 * 池中宿主不登记运行实例，打开已有会话时优先按原日志宿主接管、未命中时与新建会话一样接管同项目池中可用进程，
 * 进程内缓存与检查点因此可以继续复用。
 */
import { recordSession } from './performance-recorder'
import { HOST_IDLE_RECLAIM_MS, SdkHostError, SDK_HOST_FAILURE_MESSAGES } from './sdk-host-manager'
import type { SdkHostErrorCode, SdkHostManager, SdkHostStatus } from './sdk-host-manager'
import { turnSnapshotService } from '../services'
import { isSdkHostFailureCode, emptySdkSessionStatus } from '../../sdk-host/protocol'
import type {
  SdkInterruptConfirmation, SdkLogTarget, SdkSessionReference, SdkSessionStatus
} from '../../sdk-host/protocol'
import { SessionRunConflict } from './session-run-registry'
import type { LogHostHandle, LogHostPool } from './log-host-pool'
import type { SessionRunRecord, SessionRunRegistry } from './session-run-registry'
import type {
  BackgroundOutputRequest,
  BackgroundOutputResult,
  BackgroundStopRequest,
  BackgroundTasksResult,
  BackgroundTasksSnapshot,
  CapabilitiesResult,
  McpCommandAction,
  McpCommandResult,
  McpStatusResult,
  OutputRate,
  ProjectionBatch,
  ProjectionResult,
  ProjectionSnapshot,
  PromptBehavior,
  PromptImageInput,
  PromptResult,
  QueueAction,
  QueueViewResult,
  ResourcesResult,
  RuntimeCompactRequest,
  RuntimeDiagnosticsResult,
  RuntimeError,
  RuntimeErrorCode,
  RuntimeInfo,
  RuntimeResult,
  RuntimeRewindRequest,
  RuntimeSubAgentCancelRequest,
  RuntimeRewindResult,
  RuntimeSetModelRequest,
  RuntimeSetThinkingLevelRequest,
  ResourceIssue,
  RuntimeState,
  RuntimeStatus,
  RuntimeTarget,
  HistoryData,
  HistoryQuery,
  SessionUsage
} from '../../shared/runtime-api'
import type { ExtensionDialogResponseInput, ExtensionUiSnapshot } from '../../shared/extension-ui-api'
import type { SessionError, SessionErrorCode } from '../../shared/session-api'
import type { SessionRunState, SessionRunsSnapshot } from '../../shared/session-run-api'
import type { WorkspaceManager } from '../workspaces/workspace-manager'

/** 页面 Runtime 通道可见的宿主失败分类；表是穷尽 Record，新增分类会在编译期暴露。 */
const RUNTIME_ERROR_CODES: Record<SdkHostErrorCode, RuntimeErrorCode> = {
  SDK_LOAD_FAILED: 'RUNTIME_SPAWN_FAILED',
  AGENT_DIR_MISMATCH: 'RUNTIME_SPAWN_FAILED',
  HOST_NOT_READY: 'RUNTIME_NOT_READY',
  INVALID_SESSION_TARGET: 'RUNTIME_NOT_READY',
  TRUST_REQUIRED: 'TRUST_REQUIRED',
  SESSION_NOT_FOUND: 'RUNTIME_NOT_READY',
  SESSION_BUSY: 'RUNTIME_COMMAND_REJECTED',
  STALE_SESSION: 'RUNTIME_NOT_READY',
  SESSION_OPERATION_CONFLICT: 'RUNTIME_COMMAND_REJECTED',
  SESSION_CREATE_FAILED: 'RUNTIME_SPAWN_FAILED',
  SESSION_BIND_FAILED: 'RUNTIME_SPAWN_FAILED',
  SESSION_CLOSE_FAILED: 'RUNTIME_EXITED',
  SESSION_RECOVERY_REQUIRED: 'RUNTIME_NOT_READY',
  AUTHORIZATION_FAILED: 'RUNTIME_NOT_READY',
  INTERACTION_INVALID: 'INVALID_REQUEST',
  HOST_ENTRY_MISSING: 'RUNTIME_SPAWN_FAILED',
  HOST_START_FAILED: 'RUNTIME_SPAWN_FAILED',
  HOST_PROTOCOL_ERROR: 'RUNTIME_PROTOCOL_ERROR',
  HOST_TIMEOUT: 'RUNTIME_TIMEOUT',
  HOST_EXITED: 'RUNTIME_EXITED',
  HOST_CLOSED: 'RUNTIME_EXITED',
  HOST_STOP_TIMEOUT: 'RUNTIME_EXITED'
}

/**
 * 会话通道沿用同一批分类，只把会话专有语义换成 Session 错误码：
 * 会话仍在执行必须落到 `SESSION_SWITCH_BLOCKED`，页面据此发起中断确认后重试。
 */
const SESSION_ERROR_CODES: Record<SdkHostErrorCode, SessionErrorCode> = {
  ...RUNTIME_ERROR_CODES,
  INVALID_SESSION_TARGET: 'INVALID_PROJECT_PATH',
  AUTHORIZATION_FAILED: 'INVALID_PROJECT_PATH',
  SESSION_NOT_FOUND: 'SESSION_NOT_FOUND',
  SESSION_BUSY: 'SESSION_SWITCH_BLOCKED'
}

/** 未携带管理器文案的分类（如目标授权失败）只给安全默认文案。 */
const BARE_FAILURE_TEXT = '会话后端拒绝了该目标或授权。'

/**
 * 目标不成立：实例不存在或退出未确认。动作一律不发送，
 * 也不用本地猜测的目标替代页面所指的运行实例。
 */
const TARGET_CHANGED_ERROR: RuntimeError = {
  code: 'RUNTIME_NOT_READY',
  message: '目标运行实例已变化或尚未就绪，未发送该操作。'
}

/** 目标实例存在但没有活动绑定；读取资源、提交与交互都要求已绑定会话。 */
const UNBOUND_ERROR: RuntimeError = {
  code: 'RUNTIME_NOT_READY',
  message: '目标运行实例尚未绑定会话，未发送该操作。'
}

/** 只接受已声明的失败分类；未声明分类的异常按内部错误收敛，不向页面搬运原始文本。 */
function hostFailure(error: unknown): { readonly code: SdkHostErrorCode; readonly message: string } | null {
  if (error instanceof SdkHostError) return { code: error.code, message: error.message }
  if (typeof error === 'object' && error !== null && 'code' in error && isSdkHostFailureCode(error.code)) {
    return { code: error.code, message: BARE_FAILURE_TEXT }
  }
  return null
}

/** 运行通道失败结果；页面只看到固定分类与受控文案。 */
export function runtimeErrorOf(error: unknown): RuntimeError {
  const failure = hostFailure(error)
  if (failure === null) return { code: 'INTERNAL_ERROR', message: '会话后端发生未预期的内部错误。' }
  return { code: RUNTIME_ERROR_CODES[failure.code], message: failure.message }
}

/** 会话通道失败结果；由会话编排复用同一批分类。 */
export function sessionErrorOf(error: unknown): SessionError {
  const failure = hostFailure(error)
  if (failure === null) return { code: 'INTERNAL_ERROR', message: '会话后端发生未预期的内部错误。' }
  return { code: SESSION_ERROR_CODES[failure.code], message: failure.message }
}

/** 池租约与执行宿主的统一读取句柄；执行宿主的回收由读取收尾重新安排。 */
type LogReadLease = Pick<LogHostHandle, 'host' | 'release'>

/** 日志宿主记忆键：项目与会话都可能含任意字符，用 NUL 分隔避免拼接歧义。 */
function logHostKey(projectPath: string, sessionId: string): string {
  return `${projectPath}\u0000${sessionId}`
}

/** 日志宿主记忆条数上限：只需要覆盖最近查看过的会话。 */
const LOG_HOST_MEMORY = 32

/** 路径比较与注册表一致：Windows 折叠大小写，其他平台严格比较；用于实例能否跨项目复用。 */
function sameProjectPath(left: string, right: string): boolean {
  return process.platform === 'win32' ? left.toLowerCase() === right.toLowerCase() : left === right
}

/** 宿主状态与会话阶段共同决定页面状态：绑定的会话才表示可提交。 */
function mapState(host: SdkHostStatus['state'], session: SdkSessionStatus): RuntimeState {
  if (host === 'starting' || host === 'recovering') return 'starting'
  if (host === 'stopping') return 'stopping'
  if (host === 'failed') return 'failed'
  if (host === 'idle') return 'idle'
  if (session.phase === 'bound') return 'ready'
  if (session.phase === 'empty') return 'idle'
  if (session.phase === 'blocked' || session.phase === 'failed') return 'failed'
  // preparing 与 invalid 都是切换过程中的瞬态，按启动中展示而不是报故障。
  return 'starting'
}

/**
 * 无活动绑定时页面期望的空基准：与页面既有空投影形状一致，
 * 页面把 `runtimeId: null` 当作有效空基准（不触发换代冲突）。
 */
const EMPTY_PROJECTION: ProjectionSnapshot = {
  runId: null,
  runtimeId: null,
  seq: 0,
  messages: [],
  tools: [],
  truncated: false,
  droppedMessages: 0,
  droppedTools: 0,
  history: { before: null, revision: 0 }
}

/** 会话状态直接提供模型身份、用量与速率；消息条数沿用投影的展示口径。 */
function mapInfo(session: SdkSessionStatus): RuntimeInfo {
  return {
    modelProvider: session.modelProvider,
    modelId: session.modelId,
    sessionId: session.sessionId,
    messageCount: session.messageCount,
    isStreaming: !session.isIdle,
    isCompacting: session.isCompacting,
    pendingMessages: session.pendingMessages,
    usage: session.usage,
    rate: session.rate
  }
}

/** 页面状态映射；故障码只用于可读提示，不代表可执行入口仍然有效。 */
function mapStatus(host: SdkHostStatus, session: SdkSessionStatus, runId: number): RuntimeStatus {
  // 宿主进程已释放但会话身份仍在：这是空闲回收后的挂起态，页面按「上次 Runtime 已关闭」展示。
  const suspended = host.hostId === null && session.sessionId !== null
  const state = suspended ? 'idle' : mapState(host.state, session)
  // 宿主级失败码更接近根因；宿主健康时它为空，仍回落到会话级原因。
  const failure = host.lastError ?? session.lastError
  return {
    state,
    runId,
    runtimeId: session.bindingId,
    sessionId: session.sessionId,
    info: state === 'ready' ? mapInfo(session) : null,
    sdkVersion: host.sdkVersion,
  // 启动阶段只用于把等待文案细化；非启动中恒为 null，旧主进程也不带该字段。
  startupStage: host.startupStage ?? null,
    // 资源装配诊断与会话绑定无关：建立失败时页面也必须能列出冲突来源与工具名。
    // 旧宿主可能不带该字段，归一为空数组，避免下游拿到 undefined。
    resourceIssues: session.resourceIssues ?? [],
    projectionSeq: state === 'ready' ? session.projectionSeq : 0,
    lastError: failure === null
      ? null
      : `会话后端故障（${failure}）：请重新打开会话或重启应用。`
        + (session.lastErrorDetail ? ` 原因：${session.lastErrorDetail}` : '')
  }
}

/** 状态订阅去重：运行实例、SDK 版本或投影序号变化均须广播，页面据此发现遗漏的增量。 */
function sameStatus(left: RuntimeStatus, right: RuntimeStatus): boolean {
  return left.state === right.state
    && left.runId === right.runId
    && left.runtimeId === right.runtimeId
    && left.sessionId === right.sessionId
    && left.sdkVersion === right.sdkVersion
    && left.lastError === right.lastError
    && left.startupStage === right.startupStage
    && sameResourceIssues(left.resourceIssues, right.resourceIssues)
    && left.projectionSeq === right.projectionSeq
    && left.info?.sessionId === right.info?.sessionId
    && left.info?.isStreaming === right.info?.isStreaming
    && left.info?.isCompacting === right.info?.isCompacting
    // 排队条数变化必须广播，否则页面上的排队条不会随派发回落。
    && left.info?.pendingMessages === right.info?.pendingMessages
    && left.info?.modelProvider === right.info?.modelProvider
    && left.info?.modelId === right.info?.modelId
    && left.info?.messageCount === right.info?.messageCount
    // 用量与速率是对象：按值比较，否则每次统计刷新都会被当成新状态广播。
    && sameUsage(left.info?.usage ?? null, right.info?.usage ?? null)
    && sameRate(left.info?.rate, right.info?.rate)
}

/**
 * 资源诊断只含有限字段：按字段逐项比较，避免同一份诊断在每次状态刷新时都被当成新广播。
 */
function sameResourceIssues(left: readonly ResourceIssue[], right: readonly ResourceIssue[]): boolean {
  if (left.length !== right.length) return false
  return left.every((issue, index) => {
    const other = right[index]
    return other !== undefined && issue.kind === other.kind && issue.componentId === other.componentId
      && issue.tool === other.tool && issue.productPath === other.productPath && issue.otherPath === other.otherPath
  })
}

/** 用量按每个数值字段比较；未知与全零必须区分。 */
function sameUsage(left: SessionUsage | null, right: SessionUsage | null): boolean {
  if (left === null || right === null) return left === right
  return left.input === right.input
    && left.output === right.output
    && left.cacheRead === right.cacheRead
    && left.cacheWrite === right.cacheWrite
    && left.cost === right.cost
    && left.context?.tokens === right.context?.tokens
    && left.context?.contextWindow === right.context?.contextWindow
    && left.context?.percent === right.context?.percent
}

/** 速率按上一轮平均值比较。 */
function sameRate(left: OutputRate | undefined, right: OutputRate | undefined): boolean {
  if (left === undefined || right === undefined) return left === right
  return left.average === right.average
}

/** 运行状态列表去重：只比较展示字段，顺序由注册表登记顺序决定。 */
function sameRuns(left: readonly SessionRunState[], right: readonly SessionRunState[]): boolean {
  if (left.length !== right.length) return false
  return left.every((run, index) => {
    const other = right[index]
    return other !== undefined
      && run.runId === other.runId
      && run.projectPath === other.projectPath
      && run.sessionId === other.sessionId
      && run.phase === other.phase
      && run.workspaceId === other.workspaceId
      && run.isForeground === other.isForeground
      && run.isStreaming === other.isStreaming
      && run.hasMessages === other.hasMessages
      && run.waitingDialogs === other.waitingDialogs
      && run.hostState === other.hostState
  })
}

/** 会话切换只表达目标与是否允许中断；身份与中断确认在提交前一刻由本层固定。 */
type SessionSwitchAction = 'new' | 'open' | 'reload'

/** 会话归属：调用方按来源会话给出项目与会话身份，本层只按它寻址运行实例。 */
interface SessionOwner {
  readonly projectPath: string
  readonly sessionId: string | null
  readonly workspaceId: string
}

/** 无前台运行实例时的页面状态：与宿主已建立但会话为空时一致。 */
const IDLE_STATUS: RuntimeStatus = {
  state: 'idle', runId: null, runtimeId: null, sessionId: null, info: null, sdkVersion: null, lastError: null,
  startupStage: null, resourceIssues: []
}

/**
 * 空闲回收宽限期：宿主空闲这段时间后释放进程，下一次需要宿主的动作再恢复。
 * 时限取 `HOST_IDLE_RECLAIM_MS`，与只读解析宿主共用，两处不会各写一个数而悄悄漂移。
 */

/** 无运行实例时的 Extension UI 快照：没有来源、没有代际也没有状态。 */
const EMPTY_EXTENSION_UI: ExtensionUiSnapshot = {
  runId: null,
  runtimeId: null,
  seq: 0,
  state: { runtimeId: null, dialogs: [], notifications: [], statuses: [], widgets: [], editorText: null, invalidCount: 0 }
}

export interface SdkRuntimeBridgeOptions {
  /** 会话运行注册表：运行身份、绑定代际与会话占用的唯一登记处（独立后端实例的 owner 为 null）。 */
  readonly runs: SessionRunRegistry<SdkHostManager | null>
  /** 宿主按需建立；运行身份由注册表分配，授权回路由组合根接线。 */
  readonly createHost: (runId: number) => SdkHostManager
  /**
   * 接上授权回路：新建宿主与从只读池接管宿主都走同一处接线，
   * 「查看」与「执行」因此共用一套进程而不会出现两种身份。
   */
  readonly prepareHost: (host: SdkHostManager) => void
  /** 只读宿主池：查看历史使用的解析进程，不属于运行实例，也不参与占用判定。 */
  readonly logHosts: LogHostPool
  readonly workspaces: Pick<WorkspaceManager, 'authorize' | 'bindSession'>
}

/**
 * 页面会话后端：按运行实例寻址；查询只读已持有状态，写操作只提交一次且不自动重发。
 * 目标不成立时按未就绪拒绝，不建立宿主也不伪造空结果。
 */
export class SdkRuntimeBridge {
  private readonly statusListeners = new Set<(status: RuntimeStatus) => void>()
  private readonly runStatusListeners = new Set<(status: RuntimeStatus) => void>()
  private readonly publishedRunStatuses = new Map<number, RuntimeStatus>()
  private readonly turnListeners = new Set<(run: SessionRunState, failed: boolean, preview: string) => void>()

  /** 以事件发生时的注册表快照定位会话，不跟随后续前台切换。 */
  onTurnNotice(listener: (run: SessionRunState, failed: boolean, preview: string) => void): () => void {
    this.turnListeners.add(listener)
    return () => this.turnListeners.delete(listener)
  }

  private readonly projectionListeners = new Set<(batch: ProjectionBatch) => void>()
  private readonly uiListeners = new Set<(snapshot: ExtensionUiSnapshot) => void>()
  private readonly backgroundListeners = new Set<(snapshot: BackgroundTasksSnapshot) => void>()
  private readonly runsListeners = new Set<(snapshot: SessionRunsSnapshot) => void>()
  private status: RuntimeStatus = IDLE_STATUS
  /** 标题单独变化时通知订阅者重新取值，不传递消息正文。 */
  private readonly previewListeners = new Set<() => void>()
  /** 上一次广播的运行实例状态列表；只比较展示字段。 */
  private runs: readonly SessionRunState[] = []
  /** 运行实例到事件订阅的映射：每个实例只在建立时挂接一次，停止时逐个释放。 */
  private readonly detachers = new Map<number, () => void>()
  /** 按运行实例的空闲回收计时器；到期后复核空闲并释放宿主进程。 */
  private readonly reclaimTimers = new Map<number, ReturnType<typeof setTimeout>>()

  /**
   * 记忆配置变化：推给所有已就绪的受管宿主。
   * 未就绪宿主在下次初始化时自然读到新值；有宿主推送失败时向上报告，由调用方标为未确认生效。
   */
  async notifyMemoryConfiguration(): Promise<void> {
    const results = await Promise.allSettled(
      this.sdkRuns().map(run => run.owner.refreshMemoryConfiguration()))
    if (results.some(result => result.status === 'rejected')) {
      throw new Error('部分运行中的会话未确认采纳新的记忆配置。')
    }
  }
  /** 正在进行的回收：新的提交等它收敛后再恢复，不与释放竞争。 */
  private readonly reclaiming = new Map<number, Promise<void>>()
  private shuttingDown = false
  private readonly workspaceBindings = new Map<number, Promise<void>>()
  /** 发送（含插队 promote）尚未确认期间不允许生命周期清理越过状态事件的传输窗口。 */
  private readonly submittingRuns = new Map<number, number>()
  /** 前台选择序号：打开与重载提交时递增，用于不让先提交后完成的选择把前台改回旧目标。 */
  private selectionSeed = 0
  /** 按对象记住原服务宿主；读取与绑定都能复用，池身份移交后也不会留下过期编号。 */
  private readonly logHosts = new Map<string, SdkHostManager>()
  /** 只读池关闭只启动一次；立即接住拒绝并保留结果，关闭时统一等待。 */
  private logHostShutdown: Promise<PromiseSettledResult<void>> | null = null

  constructor(private readonly options: SdkRuntimeBridgeOptions) {}

  /** 前台运行实例的运行身份；没有前台实例时为 null。页面据此过滤事件来源。 */
  foregroundRunId(): number | null {
    return this.options.runs.foreground()?.runId ?? null
  }

  /**
   * 开始一次前台选择：返回本次选择的序号，提交方在完成后凭它判断自己是否已被更晚的选择取代。
   * 序号只在主进程内有效，不交给页面，因此页面不能影响前台的先后顺序。
   */
  beginSelection(): number {
    return ++this.selectionSeed
  }

  /** 在改变前台之前拦截迟到选择；已经开始的绑定只收敛自身，不再重新选择项目。 */
  private requireCurrentSelection(selection: number | null): void {
    if (selection !== null && selection !== this.selectionSeed) {
      throw new SdkHostError('SESSION_OPERATION_CONFLICT', '已切换到其他会话，未执行旧选择。')
    }
  }

  /** 全部属于 SDK 宿主的运行实例（跳过独立后端实例）。 */
  private sdkRuns(): readonly SessionRunRecord<SdkHostManager>[] {
    return this.options.runs.allRuns().filter(
      (run): run is SessionRunRecord<SdkHostManager> => run.owner !== null
    )
  }

  /** 前台属于 SDK 宿主的运行实例；若当前前台为独立后端实例则返回 null。 */
  private foregroundSdkRun(): SessionRunRecord<SdkHostManager> | null {
    const run = this.options.runs.foreground()
    return run !== null && run.owner !== null ? (run as SessionRunRecord<SdkHostManager>) : null
  }

  /** 指定身份的 SDK 运行实例；未知身份或非 SDK 实例返回 null，查询不建立宿主。 */
  private runOf(runId: number): SessionRunRecord<SdkHostManager> | null {
    const found = this.options.runs.allRuns().find(run => run.runId === runId)
    return found !== undefined && found.owner !== null ? (found as SessionRunRecord<SdkHostManager>) : null
  }

  /**
   * 目标实例与绑定代际复核：实例必须存在且不是未确认退出，`runtimeId` 非空时必须与当前绑定一致。
   * 返回当前绑定编号（未绑定时为 null），让调用方区分「实例存在但尚未绑定」与「目标不成立」。
   */
  private matchedRun(target: RuntimeTarget): {
    readonly run: SessionRunRecord<SdkHostManager>
    readonly bindingId: number | null
  } | null {
    const run = this.runOf(target.runId)
    if (run === null || run.phase === 'unconfirmed') return null
    const bindingId = run.owner.getSessionStatus().bindingId
    if (target.runtimeId !== null && bindingId !== target.runtimeId) return null
    return { run, bindingId }
  }

  /** 宿主尚未建立或已失败：不再等待它的结果，也不再向它提交动作。 */
  private hostUnavailable(run: SessionRunRecord<SdkHostManager>): boolean {
    const host = run.owner.getStatus()
    return host.hostId === null || host.state === 'failed'
  }

  /** 前台实例的状态映射；没有前台实例（或前台为独立后端）时是空闲空基准。 */
  private foregroundStatus(): RuntimeStatus {
    const run = this.foregroundSdkRun()
    if (run === null) return IDLE_STATUS
    return mapStatus(run.owner.getStatus(), run.owner.getSessionStatus(), run.runId)
  }

  /** 标题单独变化时通知主进程展示层重新取值，不向运行列表广播用户文本。 */
  onPreviewOnlyChanged(listener: () => void): () => void {
    this.previewListeners.add(listener)
    return () => this.previewListeners.delete(listener)
  }

  /** 每个运行实例只挂接一次：状态、会话、投影与交互都按实例订阅，便于按实例释放。 */
  private attachRun(runId: number, host: SdkHostManager): void {
    this.detachers.get(runId)?.()
    const offStatus = host.onStatusChanged(status => {
      // 未确认退出的运行实例保留占用，未确认前不建立替代实例。
      if (status.state === 'failed') this.options.runs.markUnconfirmed(runId)
      this.publishState()
      this.scheduleReclaim(runId)
    })
    let previousPreview = host.getSessionStatus().sessionPreview
    const offSession = host.onSessionChanged(({ sessionPreview }) => {
      const previewChanged = previousPreview !== sessionPreview
      previousPreview = sessionPreview
      const previousRuns = this.runs
      this.syncRunSession(runId)
      this.publishState()
      // publishRuns 仅在广播时替换数组；已随列表更新的标题无需再次刷新。
      if (previewChanged && this.runs === previousRuns) {
        for (const listener of this.previewListeners) {
          try { listener() } catch { /* 展示失败不影响宿主事件。 */ }
        }
      }
      this.scheduleReclaim(runId)
    })
    const offTurn = host.onTurnNotice((failed, preview) => {
      const target = this.listRunStates().find(item => item.runId === runId)
      if (!target) return
      for (const listener of this.turnListeners) {
        try { listener(target, failed, preview) } catch { /* 通知失败不阻断宿主事件。 */ }
      }
    })
    const offProjection = host.onProjectionBatch(batch => this.forwardBatch(runId, batch))
    const offUi = host.onExtensionUi(snapshot => this.forwardUi(runId, snapshot))
    const offBackground = host.onBackgroundTasks(snapshot => this.forwardBackground(runId, snapshot))
    this.detachers.set(runId, () => {
      offStatus(); offSession(); offTurn(); offProjection(); offUi(); offBackground()
      this.cancelReclaim(runId)
    })
    this.publishState()
  }

  /**
   * 解除一个运行实例的全部订阅。释放失败时保留订阅：未确认的实例还要靠事件收敛状态。
   * 重新接管同一宿主或复用空闲实例时由 `attachRun` 重新挂接。
   */
  private detachRun(runId: number): void {
    const detach = this.detachers.get(runId)
    if (detach === undefined) return
    this.detachers.delete(runId)
    try { detach() } catch { /* 订阅释放失败不影响占用解除。 */ }
  }

  /**
   * 宿主侧会话替换（回退的 fork、扩展新建或切换会话）会换掉会话身份，登记必须跟上：
   * 只收敛运行中的实例，不干扰打开、关闭与未确认窗口；身份一致时不动作。
   */
  private syncRunSession(runId: number): void {
    const run = this.runOf(runId)
    if (run === null || run.phase !== 'running') return
    const status = run.owner.getSessionStatus()
    // 只采纳宿主已确认绑定的身份：替换过程中会先上报一次无会话，不能当作新占用。
    if (status.phase !== 'bound' || status.sessionId === run.sessionId) return
    this.options.runs.settleOpen(runId, status.sessionId)
    void this.recordWorkspaceBinding(runId).catch(error => console.error('[workspace] 会话绑定未保存：', error))
  }

  /** 内部派生、恢复和首次打开共用同一个持久绑定链；保存失败阻断后续发送。 */
  private recordWorkspaceBinding(runId: number): Promise<void> {
    const run = this.runOf(runId)
    if (run === null || run.projectPath === null || run.workspaceId === null) {
      return Promise.reject(new SdkHostError('AUTHORIZATION_FAILED', '运行实例缺少已授权工作区。'))
    }
    const { projectPath, sessionId, workspaceId } = run
    const previous = this.workspaceBindings.get(runId) ?? Promise.resolve()
    const task = previous.catch(() => {}).then(async () => {
      try { await this.options.workspaces.bindSession(projectPath, sessionId, workspaceId) }
      catch { throw new SdkHostError('AUTHORIZATION_FAILED', '工作区绑定未能保存；已阻止继续发送，请重新打开会话。') }
    }).finally(() => {
      if (this.workspaceBindings.get(runId) === task) this.workspaceBindings.delete(runId)
    })
    this.workspaceBindings.set(runId, task)
    return task
  }

  /**
   * 空闲回收计时：只在真正空闲时安排，其他情况取消已有时计。
   * 当前显示的前台实例豁免回收，避免用户正在看的对话被挂起；它随前台切换交还资格。
   * 状态查询与投影读取不调用它，因此渲染不会无限延长宿主寿命。
   */
  private scheduleReclaim(runId: number): void {
    if (this.shuttingDown) return
    const run = this.runOf(runId)
    if (run === null || this.foregroundRunId() === runId || !run.owner.isIdleForReclaim()) {
      this.cancelReclaim(runId)
      return
    }
    if (this.reclaimTimers.has(runId)) return
    const timer = setTimeout(() => {
      this.reclaimTimers.delete(runId)
      void this.reclaimRun(runId)
    }, HOST_IDLE_RECLAIM_MS)
    this.reclaimTimers.set(runId, timer)
  }

  /** 取消该实例的回收计时；没有计时时无副作用。 */
  private cancelReclaim(runId: number): void {
    const timer = this.reclaimTimers.get(runId)
    if (timer === undefined) return
    clearTimeout(timer)
    this.reclaimTimers.delete(runId)
  }

  /**
   * 空会话判定：绑定还没有任何消息落盘的会话且完全空闲（无排队、无独立 Bash、无等待交互）。
   * 这类会话在 Pi 侧尚未写入文件、无法从列表重开，保留运行实例绑定只会让侧栏留下永远无法打开的占位行。
   */
  private isEmptyBoundSession(run: SessionRunRecord<SdkHostManager>): boolean {
    const session = run.owner.getSessionStatus()
    if (session.phase !== 'bound' || session.sessionId === null) return false
    return session.messageCount === 0
      && session.isIdle
      && session.pendingMessages === 0
      && session.isBashRunning === false
      && session.waitingDialogs === 0
  }

  /**
   * 空会话释放：内容为零时解除占用不需要中断也不需要保留绑定；失败时退回常规空闲回收，
   * 由占用门禁如实报告，不在切换链路里重试。
   */
  private releaseIfEmpty(runId: number): void {
    const run = this.runOf(runId)
    if (run === null || this.shuttingDown) return
    if (run.phase !== 'running' || !this.isEmptyBoundSession(run)) return
    this.cancelReclaim(runId)
    void this.releaseRun(runId, false).then(result => {
      if (!result.ok) this.scheduleReclaim(runId)
    })
  }

  /** 清扫全部空会话实例：供会话切换前调用，释放后的空闲实例正好成为复用目标，不额外建宿主。 */
  private releaseEmptySessionRuns(): void {
    for (const run of this.sdkRuns()) {
      if (run.runId === this.foregroundRunId()) continue
      this.releaseIfEmpty(run.runId)
    }
  }

  /** 显式需要宿主的动作：取消旧计时后重新起表，不让刚被使用的宿主立刻到期；前台实例因豁免不再起表。 */
  private keepAlive(runId: number): void {
    this.cancelReclaim(runId)
    this.scheduleReclaim(runId)
  }

  /**
   * 回收一个空闲实例：复核空闲后释放宿主进程，占用与会话身份保留，恢复由下一次动作触发。
   * 计时到期前它若已切到前台，放弃本次回收，交还给下一次前台切换重新计时。
   */
  private async reclaimRun(runId: number): Promise<void> {
    const run = this.runOf(runId)
    if (run === null || this.shuttingDown) return
    if (this.foregroundRunId() === runId) return
    const pending = (async () => {
      try {
        this.options.runs.beginClose(runId)
      } catch {
        return
      }
      let suspended = false
      try {
        suspended = await run.owner.suspend()
      } catch {
        // 关闭未确认：保留占用，不建立替代实例，交给下一次动作或应用退出收敛。
        this.options.runs.markUnconfirmed(runId)
        this.publishState()
        return
      }
      // 挂起成功与「有在途工作所以放弃回收」都要把登记收敛回运行中。
      this.options.runs.settleOpen(runId, run.owner.getSessionStatus().sessionId)
      this.publishState()
      if (!suspended) this.scheduleReclaim(runId)
    })()
    this.reclaiming.set(runId, pending)
    try {
      await pending
    } finally {
      if (this.reclaiming.get(runId) === pending) this.reclaiming.delete(runId)
    }
  }

  /** 等该实例正在进行的回收收敛；没有回收时立即返回，不与释放竞争。 */
  private async awaitReclaim(runId: number): Promise<void> {
    const pending = this.reclaiming.get(runId)
    if (pending !== undefined) await pending
  }

  /**
   * 该实例是否需要重新建立宿主：宿主进程已释放（空闲回收）或已失败，
   * 或宿主侧要求重建上下文。命中时必须重绑会话，不能只转前台。
   */
  private runNeedsRebind(run: SessionRunRecord<SdkHostManager>): boolean {
    const status = run.owner.getStatus()
    return status.hostId === null || status.state === 'failed'
      || run.owner.getSessionStatus().needsHostRebuild
  }

  /** 投影批次按来源实例转发；后台批次也交给页面，由页面更新来源会话的分片，不覆盖前台展示。 */
  private forwardBatch(runId: number, batch: ProjectionBatch): void {
    const payload: ProjectionBatch = { ...batch, runId }
    for (const listener of [...this.projectionListeners]) {
      try { listener(payload) } catch { /* 展示消费者不能改变会话所有权。 */ }
    }
  }

  /** 后台任务快照按来源实例转发；页面按 runId 丢弃非当前实例的快照。 */
  private forwardBackground(runId: number, snapshot: BackgroundTasksSnapshot): void {
    const payload: BackgroundTasksSnapshot = { ...snapshot, runId }
    for (const listener of [...this.backgroundListeners]) {
      try { listener(payload) } catch { /* 展示消费者不能改变会话所有权。 */ }
    }
  }

  /** Extension UI 快照同样按来源实例转发；后台交互进入来源会话的分片，不抢占前台展示。 */
  private forwardUi(runId: number, snapshot: ExtensionUiSnapshot): void {
    const payload: ExtensionUiSnapshot = { ...snapshot, runId }
    for (const listener of [...this.uiListeners]) {
      try { listener(payload) } catch { /* 展示消费者不能改变会话所有权。 */ }
    }
  }

  /**
   * 前台切换：先发布状态再补发该实例的交互快照，页面才能把这两类事件归到同一来源；
   * 顺序反过来时页面会因尚未得知新前台而丢弃快照。
   */
  focusRun(runId: number): void {
    const previous = this.foregroundRunId()
    this.options.runs.setForeground(runId)
    this.keepAlive(runId)
    // 旧前台随切换交还回收资格：空会话实例立即释放，其余按同一个宽限期起表。
    if (previous !== null && previous !== runId) this.releaseIfEmpty(previous)
    this.publishState()
    const run = this.runOf(runId)
    if (run !== null) this.forwardUi(runId, run.owner.getExtensionUiSnapshot())
  }

  /**
   * 前台实例跟随项目：命中该项目最近一次前台实例时切到它（与 `focusRun` 同一条顺序），
   * 该项目没有承载会话的实例时清空前台选择，页面回到该项目的空状态。
   * 不建立执行宿主、不重绑会话、不中断任何后台实例。
   */
  focusProject(projectPath: string): void {
    // 项目切换时预热只读解析宿主，不建立会话；后续绑定可接管池中仍可用的宿主。
    this.prepareProject(projectPath)
    const run = this.options.runs.foregroundRunOfProject(projectPath)
    if (run === null) {
      const previous = this.foregroundRunId()
      this.options.runs.clearForeground()
      // 没有可展示的实例时前台为空：刚离开的实例如果是空会话立即释放，其余交还回收资格。
      if (previous !== null) this.releaseIfEmpty(previous)
      this.publishState()
      return
    }
    this.focusRun(run.runId)
  }

  /**
   * 项目预热：为指定项目准备只读解析宿主，减少后续历史读取的冷启动开销。
   * 预热不建立会话、不登记运行实例；失败、被回收或应用退出都只是退回冷启动。
   */
  prepareProject(projectPath: string): void {
    if (this.shuttingDown) return
    this.options.logHosts.warm(projectPath)
  }

  /**
   * 会话日志读取：先复用该会话的原服务宿主，再借同项目执行宿主或只读池。
   * 只有宿主失效才换一个宿主重读一次；文件版本、游标与解析错误原样交还，不盲目重试。
   * 读取不改变执行占用，池租约或管理器读取计数保护在途请求，收尾后再安排自动回收。
   */
  async readSessionLog(target: SdkLogTarget): Promise<HistoryData> {
    const key = logHostKey(target.projectPath, target.sessionId)
    let excluded: SdkHostManager | null = null
    for (let attempt = 0; ; attempt += 1) {
      if (this.shuttingDown) throw new SdkHostError('HOST_CLOSED', '应用正在退出，不能读取会话历史。')
      const lease = this.acquireLogHost(target.projectPath, this.logHosts.get(key), excluded)
      try {
        const data = await lease.host.readSessionLog(target)
        if (!this.shuttingDown) this.rememberLogHost(target.projectPath, target.sessionId, lease.host)
        return data
      } catch (error) {
        if (this.logHosts.get(key) === lease.host) this.logHosts.delete(key)
        if (attempt > 0 || this.shuttingDown || !(error instanceof SdkHostError)
          || (error.code !== 'HOST_EXITED' && error.code !== 'HOST_CLOSED' && error.code !== 'HOST_NOT_READY')) throw error
        excluded = lease.host
      } finally {
        lease.release()
        // 池宿主可能在等待期间被接管：按当前对象归属重新安排，而不是沿用旧池编号。
        const run = this.sdkRuns().find(candidate => candidate.owner === lease.host)
        if (run !== undefined) this.scheduleReclaim(run.runId)
      }
    }
  }

  /** 固定本次读取的宿主；未存活的执行宿主不因浏览其他历史而被重新启动。 */
  private acquireLogHost(projectPath: string, preferred: SdkHostManager | undefined, excluded: SdkHostManager | null): LogReadLease {
    let run: SessionRunRecord<SdkHostManager> | undefined
    if (preferred !== undefined && preferred !== excluded) {
      run = this.sdkRuns().find(candidate => candidate.owner === preferred && this.canReadLog(candidate, projectPath))
      if (run === undefined) {
        const lease = this.options.logHosts.acquireExisting(projectPath, preferred)
        if (lease !== null) return lease
      }
    }
    run ??= this.borrowableRun(projectPath, excluded) ?? undefined
    if (run !== undefined) {
      this.cancelReclaim(run.runId)
      return { host: run.owner, release: () => {} }
    }
    return this.options.logHosts.acquire(projectPath, excluded ?? undefined)
  }

  /** 读取只借仍在同项目服务的宿主，回收中、关闭中与退出未确认的实例都不可借。 */
  private canReadLog(run: SessionRunRecord<SdkHostManager>, projectPath: string): boolean {
    if (run.projectPath === null || !sameProjectPath(run.projectPath, projectPath)
      || run.phase === 'closing' || run.phase === 'unconfirmed' || this.reclaiming.has(run.runId)) return false
    const state = run.owner.getStatus().state
    return state === 'ready' || state === 'starting'
  }

  /** 没有原服务宿主时先借该项目最近的前台实例，再借同项目其余可用实例。 */
  private borrowableRun(projectPath: string, excluded: SdkHostManager | null): SessionRunRecord<SdkHostManager> | null {
    const usable = (run: SessionRunRecord<SdkHostManager>): boolean =>
      run.owner !== excluded && this.canReadLog(run, projectPath)
    const foreground = this.options.runs.foregroundRunOfProject(projectPath)
    if (foreground !== null && foreground.owner !== null && usable(foreground as SessionRunRecord<SdkHostManager>)) {
      return foreground as SessionRunRecord<SdkHostManager>
    }
    return this.sdkRuns().find(usable) ?? null
  }

  /** 只保留少量最近服务对象；接管改变登记身份但不改变对象，也不搬运进程内缓存。 */
  private rememberLogHost(projectPath: string, sessionId: string, host: SdkHostManager): void {
    const key = logHostKey(projectPath, sessionId)
    this.logHosts.delete(key)
    this.logHosts.set(key, host)
    while (this.logHosts.size > LOG_HOST_MEMORY) {
      const oldest = this.logHosts.keys().next().value
      if (oldest === undefined) break
      this.logHosts.delete(oldest)
    }
  }

  /**
   * 该会话最近服务日志读取的宿主：已经是运行实例时按常规复用判定；
   * 还在只读池里时把它接管成运行实例（登记身份、接上授权回路），
   * 这样绑定与查看落在同一个进程，宿主内的投影检查点才能被复用。
   */
  private logHostOf(owner: SessionOwner): SessionRunRecord<SdkHostManager> | null {
    if (owner.sessionId === null) return null
    const key = logHostKey(owner.projectPath, owner.sessionId)
    const origin = this.logHosts.get(key)
    if (origin === undefined) return null
    const run = this.sdkRuns().find(candidate => candidate.owner === origin)
    if (run !== undefined) {
      if (this.canReuse(run, owner.projectPath)) {
        // 曾释放的空闲实例可能已被解除订阅；复用前确保挂接，避免流式投影断流。
        if (!this.detachers.has(run.runId)) this.attachRun(run.runId, run.owner)
        return run
      }
      this.logHosts.delete(key)
      return null
    }
    const host = this.options.logHosts.claim(owner.projectPath, origin)
    if (host === null) { this.logHosts.delete(key); return null }
    return this.adoptHost(host)
  }

  /**
   * 把只读池里已启动的宿主登记成运行实例：进程与进程内缓存都不搬，只换上运行身份、
   * 授权回路与执行侧依赖，因此接管后的会话与新建宿主行为一致。宿主仍在启动时照样接管，
   * 由打开动作等它就绪。
   */
  private adoptHost(host: SdkHostManager): SessionRunRecord<SdkHostManager> {
    const runId = this.options.runs.allocateRunId()
    host.adoptRun(runId, this.options.runs)
    this.options.prepareHost(host)
    const record = this.options.runs.registerRun(runId, host)
    this.attachRun(runId, host)
    // 注册表泛型允许独立后端实例登记 null owner；这里登记的是真实宿主，按已带宿主的记录返回。
    return record as SessionRunRecord<SdkHostManager>
  }

  /** 实例释放后清理它的来源记录，不能把已解除项目归属的宿主继续当作原服务来源。 */
  private forgetLogHosts(runId: number): void {
    const host = this.runOf(runId)?.owner
    for (const [key, value] of this.logHosts) {
      if (value === host) this.logHosts.delete(key)
    }
  }

  /**
   * 全部运行实例的粗粒度状态：只读注册表与各宿主已持有的状态，不建立宿主。
   * 页面据此展示后台会话的运行、等待与未确认状态；只读解析宿主不在此列。
   */
  listRunStates(): readonly SessionRunState[] {
    const foreground = this.foregroundRunId()
    return this.sdkRuns().map(run => {
      const host = run.owner.getStatus()
      // 未建立或已失败的宿主没有可展示的会话活动，不把 failed 当作空闲执行。
      const usable = host.hostId !== null && host.state !== 'failed'
      const session = usable ? run.owner.getSessionStatus() : null
      return {
        runId: run.runId,
        projectPath: run.projectPath,
        sessionId: run.sessionId,
        workspaceId: run.workspaceId,
        phase: run.phase,
        isForeground: run.runId === foreground,
        isStreaming: session === null ? false : !session.isIdle,
        hasMessages: run.owner.getSessionStatus().messageCount > 0,
        waitingDialogs: session === null ? 0 : session.waitingDialogs,
        hostState: host.hostId === null || host.state === 'idle' ? 'none' : host.state
      }
    })
  }

  /** 运行状态订阅：列表内容变化时整体下发，页面自行按会话归集。 */
  onRunsChanged(listener: (snapshot: SessionRunsSnapshot) => void): () => void {
    this.runsListeners.add(listener)
    return () => this.runsListeners.delete(listener)
  }

  /**
   * 已占用会话的宿主：命中时由调用方按打开方式复用。退出未确认的实例仍保留占用，
   * 既不转前台也不允许重复接管，直到确认收敛。
   */
  private reuseOccupied(owner: SessionOwner): SessionRunRecord<SdkHostManager> | null {
    if (owner.sessionId === null) return null
    const occupied = this.options.runs.runOfSession(owner.projectPath, owner.sessionId)
    if (occupied === null) return null
    if (occupied.owner === null) {
      throw new SdkHostError('SESSION_OPERATION_CONFLICT', '该会话已被其他运行实例占用，不能重复打开。')
    }
    if (occupied.workspaceId !== owner.workspaceId) {
      throw new SdkHostError('INVALID_SESSION_TARGET', '会话运行实例与请求工作区不一致，未重新解释执行目录。')
    }
    if (occupied.phase === 'unconfirmed') {
      throw new SdkHostError('SESSION_OPERATION_CONFLICT',
        '该会话的上一运行实例尚未确认退出，未重复接管；请等它收敛后重试。')
    }
    return occupied as SessionRunRecord<SdkHostManager>
  }

  /**
   * 只取得或建立运行实例，不选择桌面前台；已占用的目标会话优先复用，避免重复接管。
   * reservedRunId 保留给桌面：后台新建或打开其他会话不能复用桌面尚未绑定的空白实例。
   * 应用退出编排开始后不再建立宿主。
   */
  private ensureRun(owner: SessionOwner, reservedRunId: number | null): SessionRunRecord<SdkHostManager> {
    if (this.shuttingDown) throw new SdkHostError('HOST_CLOSED', '应用正在退出，不能建立 SDK 宿主。')
    const occupied = this.reuseOccupied(owner)
    if (occupied !== null) return occupied
    // 优先复用原日志宿主：首页与稳定活动分别校验复用，但都不能替代 SDK 打开会话文件。
    const preferred = this.logHostOf(owner)
    if (preferred !== null && preferred.runId !== reservedRunId) {
      // 日志宿主直接接管为运行实例时补齐事件订阅。
      if (!this.detachers.has(preferred.runId)) this.attachRun(preferred.runId, preferred.owner)
      return preferred
    }
    const reusable = this.sdkRuns().find(run =>
      run.runId !== reservedRunId && this.canReuse(run, owner.projectPath))
    if (reusable !== undefined) {
      // 释放后的空闲实例保留在注册表中但已取消订阅：复用时必须补齐挂接，确保投影批次正常广播。
      if (!this.detachers.has(reusable.runId)) this.attachRun(reusable.runId, reusable.owner)
      return reusable
    }
    // 新建或原日志宿主未命中时，接管同项目池中的可用进程；不据此跳过会话文件校验。
    const warm = this.options.logHosts.take(owner.projectPath)
    if (warm !== null) {
      const adopted = this.adoptHost(warm)
      recordSession('warm', adopted.runId)
      return adopted
    }
    const runId = this.options.runs.allocateRunId()
    recordSession('cold', runId)
    const host = this.options.createHost(runId)
    this.options.prepareHost(host)
    const record = this.options.runs.registerRun(runId, host)
    this.attachRun(runId, host)
    // 注册表泛型允许独立后端实例登记 null owner；这里登记的是真实宿主，按已带宿主的记录返回。
    return record as SessionRunRecord<SdkHostManager>
  }

  /**
   * 可复用判定：实例没有未收敛的生命周期操作、宿主已就绪、空闲或仍在启动、且当前没有绑定会话。
   * 从只读池接管或刚建立的宿主往往还在启动，复用后由 `runSessionAction` 内的 `ensureStarted()`
   * 等它就绪，这样「展开项目后立刻点会话」不会另起第二个进程。仍承载其他项目会话的空绑定实例不复用，
   * 避免把闲宿主跨项目改绑。
   */
  private canReuse(run: SessionRunRecord<SdkHostManager>, projectPath: string): boolean {
    if (run.phase !== 'idle' && run.phase !== 'running') return false
    if (run.projectPath !== null && !sameProjectPath(run.projectPath, projectPath)) return false
    const host = run.owner.getStatus()
    if (host.state !== 'idle' && host.state !== 'ready' && host.state !== 'starting') return false
    return run.owner.getSessionStatus().bindingId === null
  }

  /** 状态查询不建立宿主，也不触发任何会话操作；只映射前台实例的当前状态。 */
  getStatus(): RuntimeResult {
    return { ok: true, data: this.foregroundStatus() }
  }

  /** 按实例查询完整状态，不改变前台、不建立宿主；网络调用方须先复核项目与会话授权。 */
  getStatusOfRun(runId: number): RuntimeStatus | null {
    const run = this.runOf(runId)
    return run === null ? null : mapStatus(run.owner.getStatus(), run.owner.getSessionStatus(), runId)
  }

  /** 后台实例也发布完整状态；与仅表达桌面前台的 onStatusChanged 分离。 */
  onRunStatusChanged(listener: (status: RuntimeStatus) => void): () => void {
    this.runStatusListeners.add(listener)
    return () => this.runStatusListeners.delete(listener)
  }

  /** 状态广播只在映射结果变化时发给页面；前台实例变化一定触发。 */
  onStatusChanged(listener: (status: RuntimeStatus) => void): () => void {
    this.statusListeners.add(listener)
    return () => this.statusListeners.delete(listener)
  }

  /** 投影批次按前台实例转发；主进程不重算投影。 */
  onProjectionBatch(listener: (batch: ProjectionBatch) => void): () => void {
    this.projectionListeners.add(listener)
    return () => this.projectionListeners.delete(listener)
  }

  /** Extension UI 快照按前台实例转发，与宿主镜像同源，不需要第二份状态机。 */
  onExtensionUi(listener: (snapshot: ExtensionUiSnapshot) => void): () => void {
    this.uiListeners.add(listener)
    return () => this.uiListeners.delete(listener)
  }

  /** 后台任务快照订阅；只在来源实例变化时触发，不随输出行刷屏。 */
  onBackgroundTasks(listener: (snapshot: BackgroundTasksSnapshot) => void): () => void {
    this.backgroundListeners.add(listener)
    return () => this.backgroundListeners.delete(listener)
  }

  /** 只读当前绑定的后台任务快照；目标不符时按目标已变化拒绝，不回退到其他实例。 */
  getBackgroundTasks(target: RuntimeTarget): BackgroundTasksResult {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    this.keepAlive(matched.run.runId)
    return { ok: true, data: { runId: matched.run.runId, runtimeId: matched.bindingId ?? 0,
      tasks: matched.run.owner.getBackgroundTasks() } }
  }

  /** 终止后台任务：进程树与结果都由宿主回报，成功后回传刷新后的清单。 */
  async stopBackgroundTask(request: BackgroundStopRequest): Promise<BackgroundTasksResult> {
    // 起停必须钉住页面看到的代际：runtimeId 缺失时按目标已变化拒绝，不用调用瞬间的绑定顶替。
    if (request.target.runtimeId === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    const matched = this.matchedRun(request.target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      const tasks = await host.stopBackgroundTask(
        { hostId: host.getSessionIdentity().hostId, bindingId: matched.bindingId }, request.taskId)
      return { ok: true, data: { runId: matched.run.runId, runtimeId: matched.bindingId, tasks } }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** 读取后台输出尾部：只回尾部，不返回完整日志。 */
  async readBackgroundOutput(request: BackgroundOutputRequest): Promise<BackgroundOutputResult> {
    if (request.target.runtimeId === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    const matched = this.matchedRun(request.target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      const output = await host.readBackgroundOutput(
        { hostId: host.getSessionIdentity().hostId, bindingId: matched.bindingId }, request.taskId, request.lines)
      return { ok: true, data: output }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 释放一个运行实例的活动会话并保留宿主：宿主未建立或已失败时只解除占用，
   * 其余情况经 SDK 释放后再解除；释放未确认时保留占用并如实返回错误。
   */
  async releaseRun(runId: number, allowInterrupt: boolean): Promise<RuntimeResult> {
    const run = this.runOf(runId)
    if (run === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    // 释放与回收互斥：先等正在进行的回收收敛，再按登记结果决定释放路径。
    await this.awaitReclaim(runId)
    this.cancelReclaim(runId)
    if (this.hostUnavailable(run)) {
      // 没有存活宿主可等待，占用可以安全解除。
      this.options.runs.release(runId)
      this.publishedRunStatuses.delete(runId)
      this.workspaceBindings.delete(runId)
      this.forgetLogHosts(runId)
      this.detachRun(runId)
      this.publishRuns()
      return { ok: true, data: this.foregroundStatus() }
    }
    try {
      const current = run.owner.getSessionStatus()
      const interrupt: SdkInterruptConfirmation | null = allowInterrupt && current.bindingId !== null
        ? { bindingId: current.bindingId, activityVersion: current.activityVersion }
        : null
      this.options.runs.beginClose(runId)
      const result = await run.owner.runSessionAction('release', { kind: 'new' }, run.owner.getSessionIdentity(), interrupt)
      this.options.runs.release(runId)
      this.publishedRunStatuses.delete(runId)
      this.workspaceBindings.delete(runId)
      this.forgetLogHosts(runId)
      // 占用解除后该实例不再承载会话：取消订阅，避免已释放实例继续向页面广播状态与快照。
      this.detachRun(runId)
      this.publishRuns()
      return { ok: true, data: mapStatus(run.owner.getStatus(), result.status, runId) }
    } catch (error) {
      this.options.runs.markUnconfirmed(runId)
      this.publishRuns()
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 结束一个运行实例：先按中断式释放解除占用与会话绑定，再后台异步关闭它的宿主进程，不阻塞前台响应。
   * 释放未确认时占用保留、宿主不动，错误如实返回；会话历史文件始终不动。
   */
  async closeRun(runId: number): Promise<RuntimeResult> {
    const result = await this.releaseRun(runId, true)
    if (!result.ok) return result
    // 释放后实例已不再承载会话：前台若仍指向它，页面会把空闲槽位读成前台会话。
    if (this.foregroundRunId() === runId) {
      this.options.runs.clearForeground()
      this.publishState()
    }
    const run = this.runOf(runId)
    if (run === null || this.hostUnavailable(run)) return result
    // 宿主退出等待耗时较长，由后台异步收敛，不阻塞页面对关闭标签的即时响应。
    void run.owner.suspend().catch(() => {
      // 宿主未确认关闭：占用已解除，空闲回收与应用退出链会继续收敛，不改写本次结束结果。
    }).finally(() => {
      // 宿主状态属于运行实例列表的展示字段，挂起后补发一次，页面才不会显示成仍就绪。
      this.publishState()
    })
    return result
  }

  /** 工作区销毁前先检查全部占用，再收敛空闲实例；不隐式中断任何任务。 */
  async closeWorkspaceRuns(workspaceIds: readonly string[]): Promise<void> {
    const ids = new Set(workspaceIds)
    const runs = this.sdkRuns().filter(run => run.workspaceId !== null && ids.has(run.workspaceId))
    for (const run of runs) {
      if (run.phase !== 'running' || this.runHasPendingWork(run.runId) || this.submittingRuns.has(run.runId)
        || ['preparing', 'blocked', 'failed'].includes(run.owner.getSessionStatus().phase)) {
        throw new Error('工作区仍有执行、打开或未确认的会话；未自动中断或删除。')
      }
    }
    for (const run of runs) {
      const result = await this.closeRun(run.runId)
      if (!result.ok) throw new Error(result.error.message)
    }
  }

  /**
   * 该实例是否有在途工作：排队消息、独立 Bash、等待中的审批或扩展输入都算；
   * 宿主已失败时按无在途工作处理，因为已无法确认它是否仍在工作。
   */
  runHasPendingWork(runId: number): boolean {
    const run = this.runOf(runId)
    if (run === null || this.hostUnavailable(run)) return false
    const session = run.owner.getSessionStatus()
    return !session.isIdle
      || session.pendingMessages > 0
      || session.isBashRunning
      || session.waitingDialogs > 0
  }

  /** 前台实例的会话状态；没有前台实例时是空会话状态，与宿主未建立时一致。 */
  getSessionStatus(): SdkSessionStatus {
    return this.foregroundSdkRun()?.owner.getSessionStatus() ?? emptySdkSessionStatus()
  }

  /** 指定实例的会话状态；未知实例返回 null，供编排层按实例复核绑定结果。 */
  sessionStatusOfRun(runId: number): SdkSessionStatus | null {
    return this.runOf(runId)?.owner.getSessionStatus() ?? null
  }

  /** 中止只作用于目标实例的当前绑定；目标不成立或未绑定时不做本地预检之外的动作。 */
  async abort(target: RuntimeTarget): Promise<RuntimeResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      const status = await host.abortSession({ hostId: host.getSessionIdentity().hostId, bindingId: matched.bindingId })
      return { ok: true, data: mapStatus(host.getStatus(), status, matched.run.runId) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** 取消指定子任务：主进程核对运行实例与绑定，宿主在对应绑定的登记表中匹配任务标识。 */
  async cancelSubAgents(request: RuntimeSubAgentCancelRequest): Promise<RuntimeResult> {
    const matched = this.matchedRun(request.target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      const status = await host.cancelSubAgents(
        { hostId: host.getSessionIdentity().hostId, bindingId: matched.bindingId }, request.taskIds)
      return { ok: true, data: mapStatus(host.getStatus(), status, matched.run.runId) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 提交只表达接受、排队或已处理；文本与图片仍由宿主再次校验。
   * 运行中缺省按 `followUp` 排队；`steer` 由宿主中止当前轮次并作为新一轮发送，主进程不做空闲判断。
   */
  async prompt(
    target: RuntimeTarget,
    message: string,
    images: readonly PromptImageInput[],
    behavior: PromptBehavior = 'followUp'
  ): Promise<PromptResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    const runId = matched.run.runId
    this.submittingRuns.set(runId, (this.submittingRuns.get(runId) ?? 0) + 1)
    try {
      await this.recordWorkspaceBinding(runId)
      const { projectPath, workspaceId } = matched.run
      if (projectPath === null || workspaceId === null) return { ok: false, error: TARGET_CHANGED_ERROR }
      await this.options.workspaces.authorize(projectPath, workspaceId)
      if (this.matchedRun(target)?.bindingId !== matched.bindingId) return { ok: false, error: TARGET_CHANGED_ERROR }
      const started = Date.now()
      const disposition = await matched.run.owner.prompt(message, images, behavior)
      recordSession('accepted', target.runId, target.runtimeId ?? 0, 0, Date.now() - started)
      return { ok: true, data: { disposition } }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    } finally {
      const remaining = (this.submittingRuns.get(runId) ?? 1) - 1
      if (remaining === 0) this.submittingRuns.delete(runId)
      else this.submittingRuns.set(runId, remaining)
    }
  }

  /** 排队输入的查询与操作；snapshot/clear/remove 只改队列，promote 会中止当前轮次并立即发送该条，结果只含文本。 */
  async queueCommand(target: RuntimeTarget, action: QueueAction, index: number): Promise<QueueViewResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    // promote 与 prompt 同属在途写：纳入 submittingRuns，空闲回收不把插队当作空闲。
    if (action !== 'promote') {
      try {
        return { ok: true, data: await matched.run.owner.queueCommand(action, index) }
      } catch (error) {
        return { ok: false, error: runtimeErrorOf(error) }
      }
    }
    const runId = matched.run.runId
    this.submittingRuns.set(runId, (this.submittingRuns.get(runId) ?? 0) + 1)
    try {
      return { ok: true, data: await matched.run.owner.queueCommand(action, index) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    } finally {
      const remaining = (this.submittingRuns.get(runId) ?? 1) - 1
      if (remaining === 0) this.submittingRuns.delete(runId)
      else this.submittingRuns.set(runId, remaining)
    }
  }

  /** 可用模型清单直接来自目标实例的当前绑定；runtimeId 即绑定编号。 */
  async readCapabilities(target: RuntimeTarget): Promise<CapabilitiesResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    this.keepAlive(matched.run.runId)
    try {
      return { ok: true, data: await matched.run.owner.readCapabilities() }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** 资源清单只读目标实例的当前绑定；未绑定时按未就绪返回，不向宿主发请求，也不伪造空清单。 */
  async readResources(target: RuntimeTarget): Promise<ResourcesResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    try {
      return { ok: true, data: await matched.run.owner.readResources() }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** 诊断只读目标实例当前绑定已持有的创建期诊断与 Extension 错误；
   * 实例存在但未绑定时返回空结果（`runtimeId: null`），不用错误冒充「没有诊断」。
   */
  async readDiagnostics(target: RuntimeTarget): Promise<RuntimeDiagnosticsResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) {
      return { ok: true, data: { runtimeId: null, stderrLines: [], extensionErrors: [] } }
    }
    this.keepAlive(matched.run.runId)
    try {
      return { ok: true, data: await matched.run.owner.readDiagnostics() }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** MCP 状态只读目标实例当前绑定内的固定 `/mcp` 命令；未绑定时按未就绪返回。 */
  async readMcpStatus(target: RuntimeTarget): Promise<McpStatusResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    try {
      return { ok: true, data: await matched.run.owner.readMcpStatus() }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** MCP 登录/退出/重连只提交受校验的动作与服务器名；命令文本与等待期限由宿主与主进程决定。 */
  async runMcpCommand(
    target: RuntimeTarget,
    action: McpCommandAction,
    serverName: string
  ): Promise<McpCommandResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) return { ok: false, error: UNBOUND_ERROR }
    this.keepAlive(matched.run.runId)
    try {
      return { ok: true, data: await matched.run.owner.runMcpCommand(action, serverName) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /** 模型切换只针对请求所固定的运行实例与绑定代际；身份不符时不发宿主请求。 */
  async setModel(request: RuntimeSetModelRequest): Promise<RuntimeResult> {
    const matched = this.matchedRun({ runId: request.runId, runtimeId: request.runtimeId })
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      const status = await host.setSessionModel(request.provider, request.modelId)
      return { ok: true, data: mapStatus(host.getStatus(), status, matched.run.runId) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 思考程度切换只针对请求所固定的运行实例与绑定代际；身份不符时不发宿主请求。
   * 成功返回切换后重新读到的能力清单：实际生效档位可能因模型能力被 clamp，页面以清单为准。
   */
  async setThinkingLevel(request: RuntimeSetThinkingLevelRequest): Promise<CapabilitiesResult> {
    const matched = this.matchedRun({ runId: request.runId, runtimeId: request.runtimeId })
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    this.keepAlive(matched.run.runId)
    try {
      await matched.run.owner.setSessionThinkingLevel(request.level)
      return { ok: true, data: await matched.run.owner.readCapabilities() }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 手动压缩当前会话上下文：说明可选，压缩完成后才返回；
   * 失败原因由结果表达，实际压缩过程与结果以投影中的压缩记录为准。
   */
  async compact(request: RuntimeCompactRequest): Promise<RuntimeResult> {
    const matched = this.matchedRun({ runId: request.runId, runtimeId: request.runtimeId })
    if (matched === null || matched.run.owner.getSessionStatus().sessionId !== request.sessionId) {
      return { ok: false, error: TARGET_CHANGED_ERROR }
    }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      await host.compact(request.instructions)
      return { ok: true, data: mapStatus(host.getStatus(), host.getSessionStatus(), matched.run.runId) }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 普通桌面桥接提交对话分支回退；内部收到 revertCode 时先尝试提交式快照恢复，再交给宿主回退消息。
   * 该条件分支不提供磁盘与对话的事务式恢复保证。目标消息按投影身份定位，结果未知时标记 blocked，
   * 页面据此停止后续写操作且不自动重发；追加窗口内到达的宿主结果帧仍按真实结果返回。
   * `text` 在未取消时按页面契约补空串（页面不消费该字段）。
   */
  async rewind(request: RuntimeRewindRequest): Promise<RuntimeRewindResult> {
    const matched = this.matchedRun({ runId: request.runId, runtimeId: request.runtimeId })
    if (matched === null || matched.run.owner.getSessionStatus().sessionId !== request.sessionId) {
      return { ok: false, error: TARGET_CHANGED_ERROR }
    }
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    const worktreePath = host.getCurrentTarget()?.worktreePath
    if (request.revertCode === true && worktreePath) {
      await turnSnapshotService.revertToTurnSnapshot(worktreePath, request.messageId)
    }
    try {
      const result = await host.rewind(request.messageId)
      // 宿主在结果帧之前已发布回退后的会话状态，因此这里读到的是权威实际状态。
      const status = mapStatus(host.getStatus(), host.getSessionStatus(), matched.run.runId)
      return {
        ok: true,
        data: {
          status,
          cancelled: result.cancelled,
          text: result.cancelled ? null : (result.text ?? '')
        }
      }
    } catch (error) {
      const blocked = error instanceof SdkHostError
        && (error.code === 'HOST_TIMEOUT' || error.code === 'HOST_EXITED' || error.code === 'HOST_CLOSED')
      const failure = runtimeErrorOf(error)
      // 结果未知会停止页面后续写入，文案必须给出唯一的恢复动作。
      return {
        ok: false,
        error: blocked
          ? { code: failure.code,
              message: `${failure.message} 回退结果未知；请重新打开会话恢复操作，不会自动重复回退。` }
          : failure,
        blocked
      }
    }
  }

  /**
   * 向目标实例现取基准快照；目标未绑定时返回该实例的空基准（无会话不等于读取失败），
   * 绑定后仍由宿主回答，不伪造内容。
   */
  async getProjection(target: RuntimeTarget): Promise<ProjectionResult> {
    const matched = this.matchedRun(target)
    if (matched === null) return { ok: false, error: TARGET_CHANGED_ERROR }
    if (matched.bindingId === null) {
      return { ok: true, data: { ...EMPTY_PROJECTION, runId: matched.run.runId } }
    }
    try {
      const snapshot = await matched.run.owner.refreshProjection()
      return { ok: true, data: { ...snapshot, runId: matched.run.runId } }
    } catch (error) {
      return { ok: false, error: runtimeErrorOf(error) }
    }
  }

  /**
   * 已接管会话的权威历史读取：页面只给项目与会话，这里按占用找到运行实例。
   * 未接管、无 SDK 宿主的独立后端实例、尚未绑定或宿主正在收敛时返回 null，由调用方退回日志解析；
   * 读取期间换绑或换会话按失效报告，不把旧分支的内容写进当前展示。
   */
  async readBoundHistory(request: {
    readonly projectPath: string
    readonly sessionId: string
    readonly query: HistoryQuery
  }): Promise<HistoryData | null> {
    const occupied = this.options.runs.runOfSession(request.projectPath, request.sessionId)
    if (occupied === null) return null
    if (occupied.phase !== 'running') return null
    const host = occupied.owner
    // 独立后端实例没有 SDK 宿主，读不到权威历史：按未接管处理，由调用方退回日志解析。
    if (host === null) return null
    const before = host.getSessionStatus()
    if (before.bindingId === null || before.sessionId !== request.sessionId
      || before.projectPath === null || !sameProjectPath(before.projectPath, request.projectPath)) return null
    this.cancelReclaim(occupied.runId)
    try {
      const data = await host.readHistory(request.sessionId, request.query)
      const after = host.getSessionStatus()
      if (after.bindingId !== before.bindingId || after.sessionId !== request.sessionId) {
        throw new SdkHostError('STALE_SESSION', SDK_HOST_FAILURE_MESSAGES.STALE_SESSION)
      }
      return data
    } finally {
      this.scheduleReclaim(occupied.runId)
    }
  }

  /** 确认只影响目标实例的未确认窗口；目标不成立或不属于该绑定的确认直接忽略。 */
  ackProjection(target: RuntimeTarget, seq: number): void {
    const matched = this.matchedRun(target)
    if (matched === null || matched.bindingId === null) return
    void matched.run.owner.ackProjection(seq).catch(() => {})
  }

  /** Extension UI 镜像查询不建立宿主或会话；未知实例返回空交互。 */
  getExtensionUiSnapshot(runId: number): ExtensionUiSnapshot {
    const run = this.runOf(runId)
    if (run === null) return EMPTY_EXTENSION_UI
    return { ...run.owner.getExtensionUiSnapshot(), runId }
  }

  /** 回应只在目标实例的当前绑定内提交；已失效或不存在的对话返回 null，其余失败由调用方转成错误结果。 */
  async respondExtensionDialog(
    target: { readonly runId: number; readonly runtimeId: number },
    dialogId: string,
    response: ExtensionDialogResponseInput
  ): Promise<ExtensionUiSnapshot | null> {
    const matched = this.matchedRun(target)
    if (matched === null || matched.bindingId === null) return null
    this.keepAlive(matched.run.runId)
    const host = matched.run.owner
    try {
      await host.respondDialog({ hostId: host.getSessionIdentity().hostId, bindingId: matched.bindingId }, dialogId, response)
    } catch (error) {
      if (error instanceof SdkHostError && (error.code === 'INTERACTION_INVALID' || error.code === 'STALE_SESSION')) return null
      throw error
    }
    return { ...host.getExtensionUiSnapshot(), runId: matched.run.runId }
  }

  /**
   * 会话新建、打开与重载共用登记、绑定和恢复链；selection 为 null 时可后台新建或接入已有会话，不允许重载与中断。
   * 只有桌面请求清扫空会话并参与前台选择；后台请求不改变选择序号或前台顺序。
   * 已绑定且生命周期收敛的目标直接复用，其余情况先登记占位，再由授权应答分配实际绑定代际。
   */
  async switchSession(
    action: SessionSwitchAction,
    reference: SdkSessionReference,
    allowInterrupt: boolean,
    owner: SessionOwner,
    selection: number | null
  ): Promise<{ readonly cancelled: boolean; readonly runId: number }> {
    if (this.shuttingDown) throw new SdkHostError('HOST_CLOSED', '应用正在退出，不能打开或恢复会话。')
    if (selection === null) {
      const openingExisting = action === 'open' && reference.kind === 'id'
        && owner.sessionId !== null && reference.sessionId === owner.sessionId
      const creatingNew = action === 'new' && reference.kind === 'new' && owner.sessionId === null
      if (allowInterrupt || (!openingExisting && !creatingNew)) {
        throw new SdkHostError('INVALID_SESSION_TARGET', '后台只能新建或接入指定会话，不能重载、中断或使用不匹配的会话身份。')
      }
    }
    this.requireCurrentSelection(selection)
    if (action !== 'reload') {
      // 只让桌面切换清扫空会话；手机接入不能释放桌面仍在准备的空白对话。
      if (selection !== null) this.releaseEmptySessionRuns()
      let occupied = this.reuseOccupied(owner)
      if (occupied !== null) {
        // 等回收收敛后重新查占用，不能把等待期间已释放或换绑的旧对象当作目标。
        await this.awaitReclaim(occupied.runId)
        this.requireCurrentSelection(selection)
        if (this.shuttingDown) throw new SdkHostError('HOST_CLOSED', '应用正在退出，不能打开或恢复会话。')
        occupied = this.reuseOccupied(owner)
        if (occupied !== null) {
          if (occupied.phase !== 'running') {
            throw new SdkHostError('SESSION_OPERATION_CONFLICT', '该会话正在打开或关闭，请等操作结束后重试。')
          }
          const session = occupied.owner.getSessionStatus()
          if (!this.runNeedsRebind(occupied) && session.phase === 'bound'
            && session.bindingId !== null && session.sessionId === owner.sessionId) {
            if (selection !== null) {
              this.focusRun(occupied.runId)
            } else {
              this.keepAlive(occupied.runId)
            }
            if (!this.detachers.has(occupied.runId)) this.attachRun(occupied.runId, occupied.owner)
            return { cancelled: false, runId: occupied.runId }
          }
        }
      }
    }

    const run = this.ensureRun(owner, selection === null ? this.foregroundRunId() : null)
    // 确保任何路径取得的目标运行实例均已建立主进程事件订阅。
    if (!this.detachers.has(run.runId)) this.attachRun(run.runId, run.owner)
    if (selection !== null) this.focusRun(run.runId)
    try {
      this.options.runs.beginOpen(run.runId, owner.projectPath, owner.sessionId, owner.workspaceId)
    } catch (error) {
      if (error instanceof SessionRunConflict) {
        throw new SdkHostError('SESSION_OPERATION_CONFLICT',
          '该会话或项目已有未收敛的运行实例，未重复接管；请等它结束后重试。')
      }
      throw error
    }
    this.cancelReclaim(run.runId)
    const host = run.owner
    try {
      if (host.getSessionStatus().needsHostRebuild) await host.resetSessionHost()
      const current = host.getSessionStatus()
      // 宿主刚重建为空实例时无法执行只对已绑定会话成立的 reload，改按原目标重新建立或打开会话。
      const rebuiltEmpty = action === 'reload' && current.sessionId === null && current.bindingId === null
      const effectiveAction: SessionSwitchAction = rebuiltEmpty
        ? (owner.sessionId !== null ? 'open' : 'new')
        : action
      const effectiveReference: SdkSessionReference = rebuiltEmpty
        ? (owner.sessionId !== null ? { kind: 'id', sessionId: owner.sessionId } : { kind: 'new' })
        : reference
      const interrupt: SdkInterruptConfirmation | null = allowInterrupt && current.bindingId !== null
        ? { bindingId: current.bindingId, activityVersion: current.activityVersion }
        : null
      const result = await host.runSessionAction(effectiveAction, effectiveReference, host.getSessionIdentity(), interrupt)
      if (result.cancelled) this.options.runs.failOpen(run.runId)
      else {
        this.options.runs.settleOpen(run.runId, host.getSessionStatus().sessionId)
        await this.recordWorkspaceBinding(run.runId)
      }
      this.publishState()
      return { cancelled: result.cancelled, runId: run.runId }
    } catch (error) {
      this.options.runs.failOpen(run.runId)
      this.publishRuns()
      throw error
    } finally {
      // 后台实例没有前台切换来安排回收，恢复或失败收尾后主动交还原有空闲回收规则。
      if (selection === null || selection !== this.selectionSeed) this.scheduleReclaim(run.runId)
    }
  }

  /** 退出编排入口：先阻止所有新建与恢复，再对全部运行实例启动关闭。 */
  beginShutdown(): void {
    this.shuttingDown = true
    for (const timer of this.reclaimTimers.values()) clearTimeout(timer)
    this.reclaimTimers.clear()
    for (const run of this.sdkRuns()) run.owner.beginShutdown()
    // 立即把拒绝转为结果记录，避免等待运行实例关闭期间产生未处理拒绝，同时保留原始错误。
    this.logHostShutdown ??= Promise.allSettled([this.options.logHosts.shutdown()])
      .then(([result]) => result)
    this.publishRuns()
  }

  /** 等待全部宿主关闭，汇总运行实例与只读池的失败并抛出首个原始错误。 */
  async shutdown(): Promise<void> {
    this.beginShutdown()
    const failures: unknown[] = []
    await Promise.all(this.sdkRuns().map(async run => {
      try {
        await run.owner.shutdown()
      } catch (error) {
        failures.push(error)
      }
    }))
    const logHostResult = await this.logHostShutdown
    if (logHostResult?.status === 'rejected') failures.push(logHostResult.reason)
    if (failures.length > 0) throw failures[0]
  }

  /** 任一实例状态变化后的统一广播入口：前台状态、运行实例列表与按实例完整状态各自去重。 */
  private publishState(): void {
    this.publishStatus()
    this.publishRuns()
    for (const run of this.sdkRuns()) {
      const status = mapStatus(run.owner.getStatus(), run.owner.getSessionStatus(), run.runId)
      const previous = this.publishedRunStatuses.get(run.runId)
      if (previous !== undefined && sameStatus(previous, status)) continue
      this.publishedRunStatuses.set(run.runId, status)
      for (const listener of [...this.runStatusListeners]) {
        try { listener({ ...status }) } catch { /* 远程消费者不能影响宿主监督。 */ }
      }
    }
  }

  /** 映射结果变化时广播副本；订阅者异常不能改变宿主生命周期。 */
  private publishStatus(): void {
    const next = this.foregroundStatus()
    if (sameStatus(next, this.status)) return
    this.status = next
    for (const listener of [...this.statusListeners]) {
      try {
        listener({ ...next })
      } catch {
        /* 消费者故障不影响宿主监督。 */
      }
    }
  }

  /** 运行实例列表变化时广播副本；列表只含粗粒度字段，流式期间不会逐条消息触发。 */
  private publishRuns(): void {
    const next = this.listRunStates()
    if (sameRuns(this.runs, next)) return
    this.runs = next
    const snapshot: SessionRunsSnapshot = { runs: next }
    for (const listener of [...this.runsListeners]) {
      try {
        listener(snapshot)
      } catch {
        /* 展示消费者故障不影响宿主监督。 */
      }
    }
  }
}
