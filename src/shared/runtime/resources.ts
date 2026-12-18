/** Pi 资源与 MCP 契约，以及 Runtime、消息／工具投影与历史载荷的集中跨进程校验。 */

import { COMPACT_INSTRUCTIONS_MAX_CHARS } from './status'
import type { PromptDisposition, PromptResult, QueueViewResult, ResourceIssue, RuntimeCompactRequest, RuntimeDiagnosticsResult, RuntimeError, RuntimeInfo, RuntimeResult, RuntimeRewindRequest, RuntimeRewindResult, RuntimeSetModelRequest, RuntimeSetThinkingLevelRequest, RuntimeState, RuntimeStatus, RuntimeSubAgentCancelRequest, RuntimeTarget } from './status'
import { isThinkingLevel } from './models'
import type { AgentCapabilities, CapabilitiesResult, ModelIdentity, ModelSummary, ThinkingLevel } from './models'
import type { ContextUsage, ExtensionErrorEntry, HistoryChunk, HistoryData, HistoryQuery, MessageGeneration, MessageUsage, OutputRate, ProjectionBatch, ProjectionBlock, ProjectionBlockKind, ProjectionCompaction, ProjectionMessage, ProjectionResult, ProjectionSnapshot, ProjectionUpdate, SessionActivity, SessionUsage, ToolArgSummaryEntry, ToolDiff, ToolDiffLine, ToolDiffLineKind, ToolExecution, ToolExecutionPhase, ToolExecutionTextKind, ToolNonTextPart, ToolPresentation, ToolPresentationFact, ToolRequestPresentation, ToolResultPresentation, ToolPresentationItem } from './projection'
import { TOOL_PRESENTATION_LIMITS as PRESENTATION_LIMITS } from './projection'
import { isSubAgentView } from '../sub-agent-view'
import { isPresentCardView } from '../present-card-view'
import { parseImageAnnotationAttachments } from '../image-annotation'


/** 二维目标只放行安全整数；`runtimeId` 为 null 表示该运行实例尚未绑定会话。 */
export function isRuntimeTarget(value: unknown): value is RuntimeTarget {
  if (!isRecord(value)) return false
  const generationOk = value.runtimeId === null
    || (typeof value.runtimeId === 'number' && Number.isSafeInteger(value.runtimeId) && value.runtimeId > 0)
  return typeof value.runId === 'number'
    && Number.isSafeInteger(value.runId)
    && value.runId > 0
    && generationOk
    && Object.keys(value).every(key => key === 'runId' || key === 'runtimeId')
}

/** 取消子任务请求：目标照旧校验，任务标识只接受有界非空字符串，不接受额外字段。 */
export function isSubAgentCancelRequest(value: unknown): value is RuntimeSubAgentCancelRequest {
  if (!isRecord(value)) return false
  if (!isRuntimeTarget(value.target)) return false
  const taskIds = value.taskIds
  if (!Array.isArray(taskIds) || taskIds.length === 0 || taskIds.length > 6) return false
  if (!taskIds.every(item => typeof item === 'string' && item.length > 0 && item.length <= 128)) return false
  return Object.keys(value).every(key => key === 'target' || key === 'taskIds')
}

/** 与模型切换入口保持相同长度边界，拒绝多余字段。 */
export function isModelIdentity(value: unknown): value is ModelIdentity {
  if (!isRecord(value)) return false
  return typeof value.provider === 'string'
    && value.provider.trim() !== ''
    && value.provider.length <= 256
    && typeof value.modelId === 'string'
    && value.modelId.trim() !== ''
    && value.modelId.length <= 1024
    && Object.keys(value).every(key => key === 'provider' || key === 'modelId')
}

/**
 * Pi 侧资源的来源分类；三类分别对应当前会话已注册的扩展命令、提示词模板与技能。
 * 其他来源（内置 TUI 命令等）不进入页面。
 */
export type PiResourceKind = 'skill' | 'prompt' | 'extension'

/**
 * 一条已加载的 Pi 资源条目，只来自当前会话已加载的扩展、提示词与技能投影。
 * `path` 是资源在磁盘上的绝对路径，`scope` 是 `user`/`project`/`temporary`，
 * `origin` 是 `top-level`/`package`，`baseDir` 只在包资源上有值；字段缺失一律为 null，不猜造。
 */
export interface PiResourceEntry {
  readonly kind: PiResourceKind
  readonly name: string
  readonly description: string | null
  readonly path: string | null
  readonly scope: string | null
  readonly origin: string | null
  readonly baseDir: string | null
}

/**
 * 当前代际已加载的 Pi 资源清单。清单只有一个来源，因此只有一个失败区：
 * `error` 非空时 `entries` 为空且不代表“没有资源”。
 */
export interface PiResources {
  readonly runtimeId: number
  readonly entries: readonly PiResourceEntry[]
  /** 超出条目上限被省略；不伪装成完整清单。 */
  readonly truncated: boolean
  readonly error: string | null
}

/**
 * `/mcp` 在非 TUI 模式下的状态读取结果：命令被 Pi 处理（`handled`），
 * 状态文本经 Extension UI 的 notify 捕获得到；`messages` 为空表示 Pi 没有输出文本。
 */
export interface McpStatus {
  readonly disposition: PromptDisposition
  readonly messages: readonly string[]
}

/** MCP 服务器的受支持动作；enable/disable/exposure 需要改配置，不在此范围。 */
export type McpCommandAction = 'login' | 'logout' | 'reconnect'

/**
 * MCP 登录/退出请求的结果。登录需要用户在浏览器里完成授权，期间浏览器地址、进度与
 * redirect URL 输入都经既有 Extension UI 通道展示；这里只回传命令被处理时的捕获文本。
 */
export type McpCommandResult =
  | { readonly ok: true; readonly data: McpStatus }
  | { readonly ok: false; readonly error: RuntimeError }

export type ResourcesResult =
  | { readonly ok: true; readonly data: PiResources }
  | { readonly ok: false; readonly error: RuntimeError }

/**
 * Runtime 未启动时的资源预读结果。`projectPath` 是主进程实际探测的项目，页面据此丢弃已切换项目的结果；
 * 未选项目时为 null，表示按全局范围只预读模型、默认身份与思考档位（此时 `entries` 恒为空）。
 * 资源、模型与默认信息分别来自 `get_commands`、`get_available_models` 和 `get_state`。
 * 预读不加载 Extension、不连接 MCP，不保证与运行中的 Runtime 完全一致；各项错误独立展示。
 */
export interface PiResourcePreview {
  readonly projectPath: string | null
  readonly entries: readonly PiResourceEntry[]
  /** 资源读取错误；非空时 entries 为空，但不影响其他预读结果。 */
  readonly entriesError: string | null
  readonly models: readonly ModelSummary[]
  /** 模型目录读取错误；非空时 models 为空，与目录确实为空保持区分。 */
  readonly modelsError: string | null
  /** Pi 的默认模型身份；没有选中模型时也可能为 null，读取错误单独表达。 */
  readonly defaultModel: ModelIdentity | null
  /** 预读进程报告的默认思考档位；缺失时为 null，不猜造默认值。 */
  readonly defaultThinkingLevel: ThinkingLevel | null
  readonly defaultModelError: string | null
}

export type ResourcePreviewResult =
  | { readonly ok: true; readonly data: PiResourcePreview }
  | { readonly ok: false; readonly error: RuntimeError }

/** 共享预读请求：`force` 为真时绕过进程内缓存，用于手动刷新或认证更新后重新探测。 */
export interface ResourcePreviewRequest {
  readonly force: boolean
}

export type McpStatusResult =
  | { readonly ok: true; readonly data: McpStatus }
  | { readonly ok: false; readonly error: RuntimeError }

/**
 * 官方 MCP 报告的桌面投影。全量检查跨进程返回前按配置来源过滤工具及覆盖表，
 * 清空传输摘要并将错误转为分类提示。探测状态不代表当前会话状态。
 */
export interface McpServerReport {
  readonly name: string
  readonly scope: string
  /** 定义该服务器的配置文件路径。 */
  readonly source: string
  /** 项目级覆盖的来源路径；无覆盖为 null。 */
  readonly override: string | null
  readonly enabled: boolean
  readonly exposure: string
  /** 仅在主进程解析阶段包含 CLI 传输摘要；全量检查返回页面时为空字符串。 */
  readonly transport: string
  readonly state: string
  readonly tools: readonly string[]
  /** 全量检查仅保留可展示工具的暴露策略；无覆盖时为 null，过滤后可为空对象。 */
  readonly toolExposure: Readonly<Record<string, string>> | null
  /** 该服务器是否提供资源；官方 CLI 只报告有无，不报告资源与模板数量。 */
  readonly hasResources: boolean
  /** 全量检查返回安全分类提示，无错误时为 null。 */
  readonly error: string | null
}

/**
 * 全量检查使用独立连接，不修改服务器配置。configErrors 以固定提示保留错误项数，
 * note 只提示检查范围差异；inspectedAt 是桌面生成报告的时间（纪元毫秒）。
 */
export interface McpInspection {
  readonly servers: readonly McpServerReport[]
  readonly configErrors: readonly string[]
  readonly note: string | null
  readonly inspectedAt: number
}

export type McpInspectionResult =
  | { readonly ok: true; readonly data: McpInspection }
  | { readonly ok: false; readonly error: RuntimeError }

/**
 * Pi 的 mcp.json 里配置的一条 MCP 服务器，只来自配置文件的浅层读取。
 * `enabled` 缺省视为启用；`transport` 是配置文本的摘要（不解析 `${VAR}`、不推断 exposure 默认值）；
 * `scope` 为 `global`（`<agent-dir>/mcp.json`）或 `project`（`<项目>/.pi/mcp.json`）。
 */
export interface McpConfigServer {
  readonly name: string
  readonly scope: string
  /** 定义该服务器的配置文件路径。 */
  readonly source: string
  readonly enabled: boolean
  /** 启动摘要：stdio 的 command 与 args，或 HTTP 的 url；两者都没有时为 null。 */
  readonly transport: string | null
  /** 配置里显式写出的 command；未写或非 stdio 为 null，不展开变量。 */
  readonly command: string | null
  /** 配置里显式写出的 args 字符串数组；未写为空数组。 */
  readonly args: readonly string[]
  /** 原始工作目录由 Pi 在会话中解析。 */
  readonly cwd: string | null
  /** 配置里显式写出的 env 键值对；未写为空对象，不展开变量。 */
  readonly env: Readonly<Record<string, string>>
  /** 配置里显式写出的 HTTP url；未写或非 HTTP 为 null。 */
  readonly url: string | null
  /** 配置里显式写出的 HTTP headers 键值对；未写为空对象。 */
  readonly headers: Readonly<Record<string, string>>
  readonly oauth: McpOAuth | null
  readonly authReadOnly: boolean
  /** 显式配置或从 Bearer 请求头提取的变量名。 */
  readonly bearerTokenEnvVar: string | null
  /** 配置里显式写出的说明文本；未写为 null，不从模板或探测结果补。 */
  readonly description: string | null
  /** 配置里显式写出的 exposure；未写为 null（Pi 的默认值由 Pi 决定，这里不推断）。 */
  readonly exposure: string | null
  /** 项目级条目覆盖同名全局条目时的项目文件路径；无覆盖为 null。 */
  readonly override: string | null
}

/**
 * 两处 mcp.json 的列举结果。`errors` 是被跳过的文件或条目的原因文本；
 * `projectConfigTrusted` 表示项目级配置在当前信任决定下是否会被 Pi 读取（未信任时不生效）。
 */
export interface McpConfigListing {
  readonly servers: readonly McpConfigServer[]
  readonly errors: readonly string[]
  readonly globalConfigPath: string
  readonly projectConfigPath: string | null
  readonly projectConfigTrusted: boolean
}

export type McpConfigResult =
  | { readonly ok: true; readonly data: McpConfigListing }
  | { readonly ok: false; readonly error: RuntimeError }

/** aborted 表示是否向匹配的探测发出中止请求；无任务或标识不匹配时为 false，不表示进程退出。 */
export type McpInspectAbortResult =
  | { readonly ok: true; readonly data: { readonly aborted: boolean } }
  | { readonly ok: false; readonly error: RuntimeError }

/** 内置模板的分组；与 Pi 无关，只用于界面归类。 */
export type McpCatalogCategory = 'files' | 'browser' | 'web' | 'search' | 'reasoning' | 'data' | 'platform' | 'design'

/**
 * 一条内置 MCP 模板。只描述「怎么启动」与「需要用户补什么」，不预置任何凭据；
 * 命令与包名按官方发行包给出，`requires` 是添加前必须满足的前置条件提示。
 */
export interface McpCatalogEntry {
  readonly id: string
  readonly name: string
  readonly category: McpCatalogCategory
  readonly description: string
  readonly transport: 'stdio' | 'http'
  /** stdio 的可执行文件；http 为 null。 */
  readonly command: string | null
  /** stdio 的固定参数；需要用户补的目录或路径以占位符写在 `requires` 里，不在这里猜。 */
  readonly args: readonly string[]
  /** http 的服务地址；stdio 为 null。 */
  readonly url: string | null
  /** 需要用户提供的环境变量名；无则空数组。 */
  readonly envKeys: readonly string[]
  /** 需要用户提供的 Bearer token 变量名；不需要为 null。 */
  readonly bearerTokenEnvVar: string | null
  /** 可选默认请求超时（秒）；未指定时沿用 Pi 默认值。 */
  readonly timeout?: number | null
  /** 前置条件或需要填写的值；无则为 null。 */
  readonly requires: string | null
}

/** 仅允许 CLI 能无损写回的 OAuth 字段；密钥只接受环境变量引用。 */
export interface McpOAuth {
  readonly clientId?: string
  readonly clientSecret?: string
  readonly callbackPort?: number
  readonly clientRegistration?: 'auto' | 'cimd' | 'dcr'
}

/** 预注册与显式动态注册互斥，未知字段不得在覆盖写入时丢失。 */
export function isMcpOAuth(value: unknown): value is McpOAuth {
  if (!isRecord(value) || Array.isArray(value)
    || Object.keys(value).some(key => !['clientId', 'clientSecret', 'callbackPort', 'clientRegistration'].includes(key))) return false
  const { clientId, clientSecret, callbackPort, clientRegistration } = value
  return (clientId === undefined || (typeof clientId === 'string' && clientId.trim() !== '' && !/[\r\n\0]/.test(clientId)))
    && (clientSecret === undefined || (clientId !== undefined && typeof clientSecret === 'string' && /^\$\{[A-Za-z_][A-Za-z0-9_]*\}$/.test(clientSecret)))
    && (callbackPort === undefined || (typeof callbackPort === 'number' && Number.isInteger(callbackPort) && callbackPort > 0 && callbackPort <= 65535))
    && (clientRegistration === undefined || clientRegistration === 'auto'
      || (clientId === undefined && (clientRegistration === 'cimd' || clientRegistration === 'dcr')))
}

/** 表单、导入、IPC 与覆盖写入共用同一认证边界。 */
export function isMcpHttpAuth(headers: unknown, bearer: unknown, oauth: unknown): boolean {
  if (!isStringRecord(headers) || Array.isArray(headers)) return false
  const auth = Object.entries(headers).filter(([key]) => key.trim().toLowerCase() === 'authorization')
  if (auth.length > 1 || auth.some(([key, val]) => key !== key.trim() || !/^Bearer\s+\S+$/i.test(val))) return false
  if (bearer !== null && (typeof bearer !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(bearer) || auth.length)) return false
  return oauth === null || (auth.length === 0 && bearer === null && isMcpOAuth(oauth))
}

/** 草稿检查沿用添加请求；标识用于防止过期取消误杀下一次检查。 */
export interface McpDraftRequest {
  readonly id: string
  readonly server: McpAddRequest
}

const draftStates = ['connected', 'needs-auth', 'invalid', 'missing-env', 'missing-command',
  'missing-directory', 'unauthorized', 'forbidden', 'timeout', 'exited', 'failed'] as const

export interface McpDraftReport {
  readonly state: typeof draftStates[number]
  readonly elapsedMs: number
  readonly tools: readonly string[]
  readonly message: string
}

export type McpDraftResult =
  | { readonly ok: true; readonly data: McpDraftReport }
  | { readonly ok: false; readonly error: RuntimeError }

/** 表单、导入和 IPC 共用地址边界，不允许在 URL 内嵌认证信息。 */
export function isMcpHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !/^https?:\/\/[^/\\?#\s]/i.test(value) || /[\s\\]/.test(value)) return false
  try {
    const url = new URL(value)
    return !!url.hostname && !url.username && !url.password && !/^https?:\/\/[^/?#]*@/i.test(value)
  } catch { return false }
}

export function isMcpDraftRequest(value: unknown): value is McpDraftRequest {
  return isRecord(value) && typeof value.id === 'string' && /^[a-f0-9-]{36}$/i.test(value.id)
    && isMcpAddRequest(value.server)
}

export function isMcpDraftResult(value: unknown): value is McpDraftResult {
  if (!isRecord(value)) return false
  if (value.ok !== true) return isRuntimeErrorResult(value)
  const data = value.data
  return isRecord(data) && draftStates.some(state => state === data.state)
    && typeof data.message === 'string' && isStringArray(data.tools)
    && typeof data.elapsedMs === 'number' && Number.isSafeInteger(data.elapsedMs) && data.elapsedMs >= 0
}

/** 新增、编辑及草稿检查共用的配置载荷。连接字段供 Pi 使用，createOnly 仅控制桌面写入。 */
export interface McpAddRequest {
  /** true 只新增，false 只编辑；未指定时按同名条目是否存在决定。 */
  readonly createOnly?: boolean
  readonly name: string
  readonly transport:
    | {
        readonly kind: 'stdio'
        readonly command: string
        readonly args: readonly string[]
        readonly cwd: string | null
        readonly env: Readonly<Record<string, string>>
      }
    | {
        readonly kind: 'http'
        readonly url: string
        readonly headers: Readonly<Record<string, string>>
        readonly bearerTokenEnvVar: string | null
        readonly oauth: McpOAuth | null
      }
  readonly exposure: string | null
  readonly description: string | null
  /** 可选请求超时（秒）；未传时新增不写、编辑保留原值，null 表示移除。 */
  readonly timeout?: number | null
}

/** 增删改的结果：成功时回传受影响的服务器名，`replaced` 表示覆盖了同名条目。 */
export type McpMutateResult =
  | { readonly ok: true; readonly data: { readonly name: string; readonly replaced: boolean } }
  | { readonly ok: false; readonly error: RuntimeError }

// 与 desktop-api.ts 的共享错误码保持一致，再追加 Runtime 启动与运行专有错误码。
const RUNTIME_ERROR_CODES: readonly string[] = [
  'FORBIDDEN',
  'INVALID_REQUEST',
  'INTERNAL_ERROR',
  'INVALID_RESPONSE',
  'BRIDGE_UNAVAILABLE',
  'BRIDGE_CALL_FAILED',
  'INVALID_PROJECT_PATH',
  'RUNTIME_NOT_READY',
  'RUNTIME_SPAWN_FAILED',
  'RUNTIME_EXITED',
  'RUNTIME_TIMEOUT',
  'RUNTIME_PROTOCOL_ERROR',
  'RUNTIME_COMMAND_REJECTED',
  'TRUST_REQUIRED'
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 切换参数只放行运行实例、代际与模型身份；字符串长度有界，保持自定义 Provider/模型名称兼容。 */
export function isRuntimeSetModelRequest(value: unknown): value is RuntimeSetModelRequest {
  if (!isRecord(value)) return false
  return typeof value.runId === 'number'
    && Number.isSafeInteger(value.runId)
    && value.runId > 0
    && typeof value.runtimeId === 'number'
    && Number.isSafeInteger(value.runtimeId)
    && value.runtimeId > 0
    && typeof value.provider === 'string'
    && value.provider.trim() !== ''
    && value.provider.length <= 256
    && typeof value.modelId === 'string'
    && value.modelId.trim() !== ''
    && value.modelId.length <= 1024
    && Object.keys(value).every(key => key === 'runId' || key === 'runtimeId' || key === 'provider' || key === 'modelId')
}

/** 思考程度切换只放行运行实例、代际与契约内档位；不接受模型身份或持久化开关。 */
export function isRuntimeSetThinkingLevelRequest(value: unknown): value is RuntimeSetThinkingLevelRequest {
  if (!isRecord(value)) return false
  return typeof value.runId === 'number'
    && Number.isSafeInteger(value.runId)
    && value.runId > 0
    && typeof value.runtimeId === 'number'
    && Number.isSafeInteger(value.runtimeId)
    && value.runtimeId > 0
    && isThinkingLevel(value.level)
    && Object.keys(value).every(key => key === 'runId' || key === 'runtimeId' || key === 'level')
}

/** 回退只接受明确的运行实例、Runtime、会话和投影消息身份。 */
export function isRuntimeRewindRequest(value: unknown): value is RuntimeRewindRequest {
  if (!isRecord(value)) return false
  const revertCodeOk = value.revertCode === undefined || typeof value.revertCode === 'boolean'
  return typeof value.runId === 'number' && Number.isSafeInteger(value.runId) && value.runId > 0
    && typeof value.runtimeId === 'number' && Number.isSafeInteger(value.runtimeId) && value.runtimeId > 0
    && typeof value.sessionId === 'string' && value.sessionId.trim() !== '' && value.sessionId.length <= 256
    && typeof value.messageId === 'string' && value.messageId.trim() !== '' && value.messageId.length <= 128
    && revertCodeOk
    && Object.keys(value).every(key => key === 'runId' || key === 'runtimeId' || key === 'sessionId' || key === 'messageId' || key === 'revertCode')
}

/** 压缩只接受明确的运行实例、Runtime、会话身份，以及有界或缺失的说明文本。 */
export function isRuntimeCompactRequest(value: unknown): value is RuntimeCompactRequest {
  if (!isRecord(value)) return false
  const instructionsOk = value.instructions === null
    || (typeof value.instructions === 'string' && value.instructions.length <= COMPACT_INSTRUCTIONS_MAX_CHARS)
  return typeof value.runId === 'number' && Number.isSafeInteger(value.runId) && value.runId > 0
    && typeof value.runtimeId === 'number' && Number.isSafeInteger(value.runtimeId) && value.runtimeId > 0
    && typeof value.sessionId === 'string' && value.sessionId.trim() !== '' && value.sessionId.length <= 256
    && instructionsOk
    && Object.keys(value).every(key => key === 'runId' || key === 'runtimeId' || key === 'sessionId' || key === 'instructions')
}

/** 成功、扩展取消与结果不确定分开表达，不能把取消当成修改成功。 */
export function isRuntimeRewindResult(value: unknown): value is RuntimeRewindResult {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    return isRecord(value.data) && isRuntimeStatus(value.data.status)
      && typeof value.data.cancelled === 'boolean'
      && (value.data.cancelled ? value.data.text === null : typeof value.data.text === 'string')
  }
  return (value.blocked === undefined || typeof value.blocked === 'boolean')
    && isRuntimeResult(value) && value.ok === false
}

function isRuntimeState(value: unknown): value is RuntimeState {
  return value === 'idle' || value === 'starting' || value === 'ready'
    || value === 'stopping' || value === 'failed'
}

/** 资源诊断条数与字段上限；页面最多展示三条，其余折叠为计数。 */
export const RESOURCE_ISSUE_LIMIT = 16
const RESOURCE_ISSUE_KINDS: readonly string[] = [
  'tool-conflict', 'tool-duplicate',
  'extension-load-failed'
]
const RESOURCE_ISSUE_PATH_MAX = 512

/** 路径字段只接受有界字符串；不要求在渲染端确认磁盘存在。 */
function isResourceIssuePath(value: unknown): boolean {
  return value === null
    || (typeof value === 'string' && value.length > 0 && value.length <= RESOURCE_ISSUE_PATH_MAX
      && !value.includes('\u0000'))
}

export function isResourceIssue(value: unknown): value is ResourceIssue {
  if (!isRecord(value)) return false
  if (typeof value.kind !== 'string' || !RESOURCE_ISSUE_KINDS.includes(value.kind)) return false
  if (value.componentId !== null
    && (typeof value.componentId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(value.componentId))) return false
  if (value.tool !== null && (typeof value.tool !== 'string' || value.tool.length === 0 || value.tool.length > 128)) return false
  if (!isResourceIssuePath(value.productPath) || !isResourceIssuePath(value.otherPath)) return false
  return Object.keys(value).every(key => ['kind', 'componentId', 'tool', 'productPath', 'otherPath'].includes(key))
}

/** 累计统计允收任意有限数（包含 0）；未知值必须是 null。 */
function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isNullableFiniteNumber(value: unknown): value is number | null {
  return value === null || isFiniteNumber(value)
}

export function isContextUsage(value: unknown): value is ContextUsage {
  if (!isRecord(value)) return false
  return isNullableFiniteNumber(value.tokens)
    && isNullableFiniteNumber(value.contextWindow)
    && isNullableFiniteNumber(value.percent)
}

/** 会话用量形状校验；宿主协议与页面契约共用同一判定，避免两套形状。 */
export function isSessionUsage(value: unknown): value is SessionUsage {
  if (!isRecord(value)) return false
  return isFiniteNumber(value.input)
    && isFiniteNumber(value.output)
    && isFiniteNumber(value.cacheRead)
    && isFiniteNumber(value.cacheWrite)
    && isFiniteNumber(value.cost)
    && (value.context === null || isContextUsage(value.context))
    && (value.subAgents === null || isSubAgentUsageTotals(value.subAgents))
}

/** 子代理用量桶：调用次数必为计数，token 字段允许未知。 */
function isSubAgentUsageTotals(value: unknown): boolean {
  if (!isRecord(value)) return false
  return isCount(value.calls)
    && isNullableFiniteNumber(value.inputTokens)
    && isNullableFiniteNumber(value.outputTokens)
    && isNullableFiniteNumber(value.totalTokens)
}

/** 输出速率形状校验；同上，宿主上报与页面消费共用。 */
export function isOutputRate(value: unknown): value is OutputRate {
  if (!isRecord(value)) return false
  return isNullableFiniteNumber(value.average)
}

function isRuntimeInfo(value: unknown): value is RuntimeInfo {
  if (!isRecord(value)) return false
  return (value.modelProvider === null || typeof value.modelProvider === 'string')
    && (value.modelId === null || typeof value.modelId === 'string')
    && (value.sessionId === null || typeof value.sessionId === 'string')
    && typeof value.messageCount === 'number'
    && typeof value.isStreaming === 'boolean'
    && typeof value.isCompacting === 'boolean'
    && typeof value.pendingMessages === 'number'
    && (value.usage === null || isSessionUsage(value.usage))
    && isOutputRate(value.rate)
}

export function isRuntimeStatus(value: unknown): value is RuntimeStatus {
  if (!isRecord(value) || !isRuntimeState(value.state)) return false
  if (value.runId !== null && (typeof value.runId !== 'number' || !Number.isSafeInteger(value.runId))) return false
  if (value.runtimeId !== null && typeof value.runtimeId !== 'number') return false
  if (value.sessionId !== null && typeof value.sessionId !== 'string') return false
  if (value.sdkVersion !== null && typeof value.sdkVersion !== 'string') return false
  if (value.lastError !== null && typeof value.lastError !== 'string') return false
  // 同上：旧主进程不带启动阶段时按「无阶段」处理，不让整帧失效。
  if (value.startupStage !== undefined && value.startupStage !== null
    && value.startupStage !== 'spawn' && value.startupStage !== 'initialize'
    && value.startupStage !== 'binding') return false
  // 混合构建时旧宿主/旧主进程不带该字段：缺字段只降级为「无诊断」，不让整帧失效。
  if (value.resourceIssues !== undefined
    && (!Array.isArray(value.resourceIssues) || value.resourceIssues.length > RESOURCE_ISSUE_LIMIT
      || !value.resourceIssues.every(isResourceIssue))) return false
  // 无宿主时允许没有水位；有值时须与宿主序号使用同一计数范围。
  if (value.projectionSeq !== undefined
    && (typeof value.projectionSeq !== 'number' || !Number.isSafeInteger(value.projectionSeq)
      || value.projectionSeq < 0)) return false
  return value.info === null || isRuntimeInfo(value.info)
}

// TypeScript 声明不能保证 invoke 的实际返回值；沙箱桥接只放行本契约。
export function isRuntimeResult(value: unknown): value is RuntimeResult {
  if (!isRecord(value)) return false

  if (value.ok === true) return isRuntimeStatus(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false

  return isRuntimeError(value.error)
}

/** 运行时错误对象校验：错误码必须在白名单内，供其他共享契约复用。 */
export function isRuntimeError(value: unknown): value is RuntimeError {
  if (!isRecord(value)) return false
  const { code, message } = value
  return typeof message === 'string'
    && typeof code === 'string'
    && RUNTIME_ERROR_CODES.includes(code)
}

function isPromptDisposition(value: unknown): value is PromptDisposition {
  return value === 'started' || value === 'queued' || value === 'handled'
}

function isProjectionBlockKind(value: unknown): value is ProjectionBlockKind {
  return value === 'text' || value === 'thinking' || value === 'toolcall'
}

function isProjectionBlock(value: unknown): value is ProjectionBlock {
  if (!isRecord(value)) return false
  if (typeof value.contentIndex !== 'number'
    || !Number.isInteger(value.contentIndex)
    || !isProjectionBlockKind(value.kind)
    || typeof value.text !== 'string'
    || typeof value.truncated !== 'boolean'
    || (value.toolCallId !== null && typeof value.toolCallId !== 'string')
    || (value.toolName !== null && typeof value.toolName !== 'string')
    || typeof value.notice !== 'boolean') return false
  if (value.image === null) return true
  return isRecord(value.image)
    && typeof value.image.dataUrl === 'string'
    && value.image.dataUrl !== ''
    && typeof value.image.mimeType === 'string'
    && value.image.mimeType !== ''
    && typeof value.image.bytes === 'number'
    && Number.isInteger(value.image.bytes)
    && value.image.bytes >= 0
}

/** 计时终态必须有结束时刻；未知历史用 null 表达，不冒充仍在生成。 */
function isMessageGeneration(value: unknown): value is MessageGeneration | null {
  if (value === null) return true
  if (!isRecord(value) || value.startedAt === null || !isTimestamp(value.startedAt)) return false
  if (value.phase === 'running') return value.endedAt === null
  return (value.phase === 'completed' || value.phase === 'interrupted')
    && typeof value.startedAt === 'number'
    && typeof value.endedAt === 'number'
    && isTimestamp(value.endedAt)
    && value.endedAt >= value.startedAt
}

/** 压缩记录只接受契约内的触发原因与有界文本；取消与失败分别用 `aborted` 与 `errorMessage` 表达。 */
function isProjectionCompaction(value: unknown): value is ProjectionCompaction {
  if (!isRecord(value)) return false
  const reason = value.reason
  return (reason === null || reason === 'manual' || reason === 'threshold' || reason === 'overflow')
    && typeof value.summary === 'string'
    && (value.tokensBefore === null || typeof value.tokensBefore === 'number')
    && (value.tokensAfter === null || typeof value.tokensAfter === 'number')
    && typeof value.aborted === 'boolean'
    && (value.errorMessage === null || typeof value.errorMessage === 'string')
}

/** 单次模型调用用量形状校验：四个字段都必须是有限数，缺失或异常整条拒绝。 */
function isMessageUsage(value: unknown): value is MessageUsage {
  if (!isRecord(value)) return false
  return isFiniteNumber(value.input)
    && isFiniteNumber(value.output)
    && isFiniteNumber(value.cacheRead)
    && isFiniteNumber(value.cacheWrite)
}

function isProjectionMessage(value: unknown): value is ProjectionMessage {
  if (!isRecord(value)) return false
  const roleOk = value.role === 'user' || value.role === 'assistant' || value.role === 'compaction'
  if (!roleOk) return false
  const compaction = value.role === 'compaction' ? isProjectionCompaction(value.compaction) : value.compaction === null
  return typeof value.id === 'string'
    && (value.entryId === undefined || value.entryId === null || isHistoryId(value.entryId))
    && (value.recoverable === undefined || typeof value.recoverable === 'boolean')
    && (value.turnEntryId === undefined || isHistoryId(value.turnEntryId))
    && (value.imageAnnotations === undefined || (value.role === 'user'
      && parseImageAnnotationAttachments(value.imageAnnotations) !== null))
    && compaction
    && Array.isArray(value.blocks)
    && value.blocks.every(isProjectionBlock)
    && (value.role !== 'compaction' || value.blocks.length === 0)
    && (value.timestamp === null || typeof value.timestamp === 'number')
    && isMessageGeneration(value.generation)
    && (value.role === 'assistant' || value.generation === null)
    && isTurnTiming(value.turn)
    && (value.role === 'user' || value.turn === null)
    && (value.usage === null || isMessageUsage(value.usage))
    && (value.role === 'assistant' || value.usage === null)
    && (value.stopReason === null || typeof value.stopReason === 'string')
    && (value.errorMessage === null || typeof value.errorMessage === 'string')
    && (value.role !== 'compaction' || (value.stopReason === null && value.errorMessage === null))
}

function isToolExecutionPhase(value: unknown): value is ToolExecutionPhase {
  return value === 'running' || value === 'succeeded' || value === 'failed' || value === 'unknown'
}

function isToolExecutionTextKind(value: unknown): value is ToolExecutionTextKind {
  return value === 'none' || value === 'partial' || value === 'result'
}

/** 时间字段只接受纪元毫秒整数或 null；其他取值按契约不符处理。 */
function isTimestamp(value: unknown): boolean {
  return value === null
    || (typeof value === 'number' && Number.isInteger(value) && value >= 0)
}

/** 进行中的本轮允许 `endedAt` 为 null；开始时刻必须是数字，结束时刻不得早于开始时刻。 */
function isTurnTiming(value: unknown): boolean {
  if (value === null) return true
  if (!isRecord(value) || typeof value.startedAt !== 'number' || !isTimestamp(value.startedAt)) return false
  if (value.endedAt === null) return true
  return typeof value.endedAt === 'number' && isTimestamp(value.endedAt) && value.endedAt >= value.startedAt
}

function isToolNonTextPart(value: unknown): value is ToolNonTextPart {
  if (!isRecord(value)) return false
  return typeof value.type === 'string'
    && value.type !== ''
    && (value.mimeType === null || typeof value.mimeType === 'string')
    && (value.bytes === null
      || (typeof value.bytes === 'number' && Number.isInteger(value.bytes) && value.bytes >= 0))
}

/** 只放行固定的有界展示字段，不把任意工具 details 对象送进页面。 */
function isPresentationText(value: unknown, limit: number, nullable = true): boolean {
  return (nullable && value === null) || (typeof value === 'string' && value.length <= limit)
}
function isPresentationFact(value: unknown): value is ToolPresentationFact {
  return isRecord(value) && isPresentationText(value.label, PRESENTATION_LIMITS.label, false)
    && isPresentationText(value.value, PRESENTATION_LIMITS.value, false)
}
function isPresentationFacts(value: unknown): value is readonly ToolPresentationFact[] {
  return Array.isArray(value) && value.length <= PRESENTATION_LIMITS.facts && value.every(isPresentationFact)
}
function isRequestPresentation(value: unknown): value is ToolRequestPresentation {
  return isRecord(value) && isPresentationText(value.subject, PRESENTATION_LIMITS.subject)
    && isPresentationFacts(value.facts) && typeof value.truncated === 'boolean'
}
function isPresentationItem(value: unknown): value is ToolPresentationItem {
  return isRecord(value) && isPresentationText(value.title, PRESENTATION_LIMITS.title, false)
    && isPresentationText(value.location, PRESENTATION_LIMITS.location)
    && isPresentationText(value.excerpt, PRESENTATION_LIMITS.excerpt)
    && isPresentationText(value.evidence, PRESENTATION_LIMITS.evidence)
    && isPresentationText(value.meta, PRESENTATION_LIMITS.meta)
}
function isPresentationCount(value: unknown): boolean {
  return value === null || (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0)
}
function isResultPresentation(value: unknown): value is ToolResultPresentation {
  return isRecord(value) && typeof value.outcome === 'string'
    && ['result', 'empty', 'error', 'cancelled', 'partial', 'unknown'].includes(value.outcome)
    && isPresentationText(value.summary, PRESENTATION_LIMITS.note)
    && isPresentationCount(value.returnedCount) && isPresentationCount(value.totalCount)
    && (value.hasMore === null || typeof value.hasMore === 'boolean')
    && typeof value.truncated === 'boolean' && typeof value.previewTruncated === 'boolean'
    && isPresentationFacts(value.facts) && Array.isArray(value.items)
    && value.items.length <= PRESENTATION_LIMITS.items && value.items.every(isPresentationItem)
    && isPresentationText(value.note, PRESENTATION_LIMITS.note)
}
function isToolPresentation(value: unknown): value is ToolPresentation {
  return isRecord(value) && (value.request === null || isRequestPresentation(value.request))
    && (value.result === null || isResultPresentation(value.result))
}

function isToolExecution(value: unknown): value is ToolExecution {
  if (!isRecord(value)) return false
  return typeof value.toolCallId === 'string'
    && value.toolCallId !== ''
    && typeof value.toolName === 'string'
    && isToolExecutionPhase(value.phase)
    && isTimestamp(value.startedAt)
    && isTimestamp(value.endedAt)
    && (value.argsText === null || typeof value.argsText === 'string')
    && typeof value.argsTruncated === 'boolean'
    && (value.argsSummary === null
      || (Array.isArray(value.argsSummary) && value.argsSummary.every(isToolArgSummaryEntry)))
    && (value.outputPath === null || typeof value.outputPath === 'string')
    && typeof value.text === 'string'
    && isToolExecutionTextKind(value.textKind)
    && typeof value.textTruncated === 'boolean'
    && typeof value.nonTextBlocks === 'number'
    && Number.isInteger(value.nonTextBlocks)
    && value.nonTextBlocks >= 0
    && Array.isArray(value.nonTextParts)
    && value.nonTextParts.every(isToolNonTextPart)
    && (value.presentation === undefined || value.presentation === null || isToolPresentation(value.presentation))
    && (value.subAgents === undefined
      || (Array.isArray(value.subAgents) && value.subAgents.every(isSubAgentView)))
    // 旧记录的投影没有该字段，缺省按「没有卡片」通过；写给旧客户端的载荷不受影响。
    && (value.card === undefined || value.card === null || isPresentCardView(value.card))
    && isToolDiff(value.diff)
}

function isToolArgSummaryEntry(value: unknown): value is ToolArgSummaryEntry {
  if (!isRecord(value) || typeof value.key !== 'string') return false
  const summaryValue = value.value
  if (!isRecord(summaryValue)) return false
  if (summaryValue.kind === 'inline') return typeof summaryValue.text === 'string'
  if (summaryValue.kind === 'text') return isCount(summaryValue.lines) && isCount(summaryValue.bytes)
  if (summaryValue.kind === 'items') return isCount(summaryValue.count)
  if (summaryValue.kind === 'object') return isCount(summaryValue.fields)
  return false
}

/** 摘要里的计数都是非负整数。 */
/** 非负整数计数；带类型谓词，让后续比较不用再收窄一次。 */
function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isToolDiffLineKind(value: unknown): value is ToolDiffLineKind {
  return value === 'add' || value === 'remove' || value === 'context' || value === 'fold'
}

function isDiffLineNumber(value: unknown): boolean {
  return value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 0)
}

function isToolDiffLine(value: unknown): value is ToolDiffLine {
  if (!isRecord(value)) return false
  return isToolDiffLineKind(value.kind)
    && isDiffLineNumber(value.oldLine)
    && isDiffLineNumber(value.newLine)
    && typeof value.text === 'string'
}

function isToolDiff(value: unknown): value is ToolDiff | null {
  if (value === null) return true
  if (!isRecord(value)) return false
  return (value.source === 'result' || value.source === 'args')
    && Array.isArray(value.lines)
    && value.lines.every(isToolDiffLine)
    && typeof value.truncated === 'boolean'
}

function isProjectionUpdate(value: unknown): value is ProjectionUpdate {
  if (!isRecord(value)) return false
  if (value.kind === 'activity') return isSessionActivity(value.activity)
  if (value.kind === 'tool') return isToolExecution(value.tool)
  if (value.kind === 'message') return isProjectionMessage(value.message)
  if (typeof value.messageId !== 'string') return false
  if (value.kind === 'block') return isProjectionBlock(value.block)
  return value.kind === 'append'
    && typeof value.contentIndex === 'number'
    && Number.isInteger(value.contentIndex)
    && typeof value.text === 'string'
    && typeof value.length === 'number'
    && Number.isInteger(value.length)
    && value.length >= 0
}

function isProjectionSnapshot(value: unknown): value is ProjectionSnapshot {
  if (!isRecord(value)) return false
  if (value.runtimeId !== null && typeof value.runtimeId !== 'number') return false
  // runId 是桥接层补充字段：载体缺失（宿主协议载荷）或为数字都放行，由页面按来源实例路由。
  if (value.runId !== undefined
    && value.runId !== null
    && (typeof value.runId !== 'number' || !Number.isSafeInteger(value.runId))) return false
  if (typeof value.seq !== 'number' || !Number.isInteger(value.seq) || value.seq < 0) return false
  if (!Array.isArray(value.messages) || !value.messages.every(isProjectionMessage)) return false
  if (!Array.isArray(value.tools) || !value.tools.every(isToolExecution)) return false
  return (value.activity === undefined || isSessionActivity(value.activity))
    && (value.history === undefined || (isRecord(value.history)
      && (value.history.before === null || isHistoryId(value.history.before)) && isCount(value.history.revision)))
    && typeof value.truncated === 'boolean'
    && typeof value.droppedMessages === 'number'
    && Number.isInteger(value.droppedMessages)
    && value.droppedMessages >= 0
    && typeof value.droppedTools === 'number'
    && Number.isInteger(value.droppedTools)
    && value.droppedTools >= 0
}

/** 批次校验失败时渲染端直接丢弃；序号缺口由快照重同步收敛。 */
export function isProjectionBatch(value: unknown): value is ProjectionBatch {
  if (!isRecord(value)) return false
  if (typeof value.runtimeId !== 'number') return false
  // runId 是桥接层补充字段：缺失（宿主协议载荷）或为数字都放行，由页面按来源实例路由。
  if (value.runId !== undefined && value.runId !== null
    && (typeof value.runId !== 'number' || !Number.isSafeInteger(value.runId))) return false
  if (typeof value.seq !== 'number' || !Number.isInteger(value.seq) || value.seq <= 0) return false
  if (!Array.isArray(value.updates) || !value.updates.every(isProjectionUpdate)) return false
  return typeof value.resyncRequired === 'boolean'
}

// prompt 的成功数据只认三个合法 disposition；其他取值按响应契约不符处理。
export function isPromptResult(value: unknown): value is PromptResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    return isRecord(value.data) && isPromptDisposition(value.data.disposition)
  }
  if (value.ok !== false || !isRecord(value.error)) return false

  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && RUNTIME_ERROR_CODES.includes(code)
}

// 排队视图的成功数据是两个文本数组；只承载文本，不接受其他字段。
export function isQueueViewResult(value: unknown): value is QueueViewResult {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    if (!isRecord(value.data)) return false
    return isTextList(value.data.steering) && isTextList(value.data.followUp)
  }
  if (value.ok !== false || !isRecord(value.error)) return false
  const { code, message } = value.error
  return typeof message === 'string' && typeof code === 'string' && RUNTIME_ERROR_CODES.includes(code)
}

function isTextList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

// 投影快照是重同步的唯一基准，跨进程返回同样只放行本契约。
export function isProjectionResult(value: unknown): value is ProjectionResult {
  if (!isRecord(value)) return false

  if (value.ok === true) return isProjectionSnapshot(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false

  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && RUNTIME_ERROR_CODES.includes(code)
}

/** 条目身份有界；不允许把任意路径混入历史请求。 */
function isHistoryId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value)
}

function isHistoryChunk(value: unknown): value is HistoryChunk {
  return isRecord(value) && isHistoryId(value.entryId)
    && typeof value.field === 'string' && ['text', 'thinking', 'arguments', 'output', 'summary'].includes(value.field)
    && typeof value.contentIndex === 'number' && Number.isSafeInteger(value.contentIndex) && value.contentIndex >= 0
    && typeof value.offset === 'number' && Number.isSafeInteger(value.offset) && value.offset >= 0
    && (value.toolCallId === undefined || (typeof value.toolCallId === 'string' && value.toolCallId.length > 0
      && value.toolCallId.length <= 512 && !value.toolCallId.includes('\0')))
    && (value.targetOffset === undefined || (typeof value.targetOffset === 'number'
      && Number.isSafeInteger(value.targetOffset) && value.targetOffset >= 0))
    && Object.keys(value).every(key => ['entryId', 'field', 'contentIndex', 'offset', 'kind', 'toolCallId', 'targetOffset'].includes(key))
}

export function isHistoryQuery(value: unknown): value is HistoryQuery {
  if (!isRecord(value)) return false
  if (value.kind === 'page') return (value.before === null || isHistoryId(value.before))
    && Object.keys(value).every(key => key === 'kind' || key === 'before')
  if (value.kind === 'turn') return isHistoryId(value.turnId) && (value.after === null || isHistoryId(value.after))
    && Object.keys(value).every(key => ['kind', 'turnId', 'after'].includes(key))
  return value.kind === 'text' && isHistoryChunk(value)
}

/** 活动只携带轻量事实，验证每类明细而非信任静态类型。 */
export function isSessionActivity(value: unknown): value is SessionActivity {
  if (!isRecord(value)) return false
  const counted = (row: unknown): row is Record<string, unknown> => isRecord(row) && isCount(row.count)
  const todoItems = (items: unknown): boolean => Array.isArray(items) && items.length <= 50
    && items.every(item => isRecord(item) && typeof item.text === 'string' && item.text !== ''
      && ['pending', 'in_progress', 'completed'].includes(String(item.status)))
  const optionalTurn = (turn: unknown): boolean => turn === null || (typeof turn === 'string' && turn !== '')
  return Array.isArray(value.files) && value.files.every(row => isRecord(row)
      && typeof row.key === 'string' && typeof row.label === 'string' && isCount(row.reads) && isCount(row.writes)
      && optionalTurn(row.lastWriteTurn))
    && Array.isArray(value.skills) && value.skills.every(row => counted(row) && typeof row.name === 'string'
      && ['command'].includes(String(row.source)) && (row.location === null || typeof row.location === 'string'))
    && Array.isArray(value.mcp) && value.mcp.every(row => counted(row) && typeof row.server === 'string'
      && Array.isArray(row.tools) && row.tools.every(tool => counted(tool) && typeof tool.name === 'string'))
    && Array.isArray(value.plugins) && value.plugins.every(row => counted(row) && typeof row.toolName === 'string')
    && Array.isArray(value.turns) && value.turns.length <= 50 && value.turns.every(row => isRecord(row)
      && typeof row.turnEntryId === 'string' && row.turnEntryId !== '' && typeof row.truncated === 'boolean'
      && Array.isArray(row.files) && row.files.length <= 20 && row.files.every(file => isRecord(file)
        && typeof file.key === 'string' && typeof file.label === 'string' && isCount(file.writes)))
    && (value.plan === null || (isRecord(value.plan) && todoItems(value.plan.items)
      && optionalTurn(value.plan.turnEntryId)))
    && Array.isArray(value.sources) && value.sources.length <= 50 && value.sources.every(row => isRecord(row)
      && typeof row.key === 'string' && row.key !== '' && typeof row.label === 'string'
      && (row.url === null || typeof row.url === 'string') && optionalTurn(row.turnEntryId))
    && ['fileCount', 'skillCount', 'mcpCount', 'pluginCount'].every(key => isCount(value[key]))
    && typeof value.empty === 'boolean'
    && (value.incomplete === undefined || typeof value.incomplete === 'boolean')
}

export function isHistoryData(value: unknown): value is HistoryData {
  if (!isRecord(value)) return false
  if (value.kind === 'text') return isHistoryChunk(value.chunk) && typeof value.text === 'string'
    && value.text.length <= 262_144 && (value.next === null || isCount(value.next))
  return (value.kind === 'page' || value.kind === 'turn')
    && Array.isArray(value.messages) && value.messages.length <= 64 && value.messages.every(isProjectionMessage)
    && Array.isArray(value.tools) && value.tools.length <= 100 && value.tools.every(isToolExecution)
    && Array.isArray(value.chunks) && value.chunks.every(isHistoryChunk)
    && (value.before === null || isHistoryId(value.before)) && (value.next === null || isHistoryId(value.next))
    && (value.turnId === null || isHistoryId(value.turnId))
}

function isModelSummary(value: unknown): value is ModelSummary {
  if (!isRecord(value)) return false
  return typeof value.provider === 'string'
    && value.provider !== ''
    && typeof value.id === 'string'
    && value.id !== ''
    && (value.name === null || (typeof value.name === 'string' && value.name !== ''))
    && (value.contextWindow === null
      || (typeof value.contextWindow === 'number'
        && Number.isFinite(value.contextWindow)
        && value.contextWindow > 0))
    && (value.imageInput === null || typeof value.imageInput === 'boolean')
    && (value.availableThinkingLevels === undefined
      || (Array.isArray(value.availableThinkingLevels) && value.availableThinkingLevels.every(isThinkingLevel)))
}

function isAgentCapabilities(value: unknown): value is AgentCapabilities {
  if (!isRecord(value)) return false
  return typeof value.runtimeId === 'number'
    && Number.isInteger(value.runtimeId)
    && value.runtimeId > 0
    && Array.isArray(value.models)
    && value.models.every(isModelSummary)
    && (value.modelsError === null || typeof value.modelsError === 'string')
    && (value.thinkingLevel === null || isThinkingLevel(value.thinkingLevel))
    && Array.isArray(value.availableThinkingLevels)
    && value.availableThinkingLevels.every(isThinkingLevel)
}

/** 模型能力读取只校验可用模型列表与固定错误码。 */
export function isCapabilitiesResult(value: unknown): value is CapabilitiesResult {
  if (!isRecord(value)) return false

  if (value.ok === true) return isAgentCapabilities(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false

  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && RUNTIME_ERROR_CODES.includes(code)
}

function isNullableString(value: unknown): boolean {
  return value === null || typeof value === 'string'
}

function isPiResourceKind(value: unknown): value is PiResourceKind {
  return value === 'skill' || value === 'prompt' || value === 'extension'
}

function isPiResourceEntry(value: unknown): value is PiResourceEntry {
  if (!isRecord(value)) return false
  return isPiResourceKind(value.kind)
    && typeof value.name === 'string'
    && value.name !== ''
    && isNullableString(value.description)
    && isNullableString(value.path)
    && isNullableString(value.scope)
    && isNullableString(value.origin)
    && isNullableString(value.baseDir)
}

/** 失败结果只校验形状与固定错误码，与其余 Runtime 结果一致。 */
function isRuntimeErrorResult(value: unknown): value is { ok: false; error: RuntimeError } {
  if (!isRecord(value) || value.ok !== false || !isRecord(value.error)) return false
  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && RUNTIME_ERROR_CODES.includes(code)
}

/** 资源清单跨进程校验；`error` 非空时条目必须为空，避免渲染端把失败当成“没有资源”。 */
export function isResourcesResult(value: unknown): value is ResourcesResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    if (!isRecord(data)) return false
    if (typeof data.runtimeId !== 'number' || !Number.isInteger(data.runtimeId) || data.runtimeId <= 0) {
      return false
    }
    if (!Array.isArray(data.entries) || !data.entries.every(isPiResourceEntry)) return false
    if (typeof data.truncated !== 'boolean') return false
    if (!isNullableString(data.error)) return false
    return data.error === null || data.entries.length === 0
  }
  return isRuntimeErrorResult(value)
}

/** 预读结果跨进程校验：项目路径非空或为 null（全局范围），条目复用资源条目校验，失败形状与其余 Runtime 结果一致。 */
export function isResourcePreviewResult(value: unknown): value is ResourcePreviewResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    return isRecord(data)
      && (data.projectPath === null || (typeof data.projectPath === 'string' && data.projectPath !== ''))
      && Array.isArray(data.entries)
      // 全局范围不返回项目资源，避免把中立目录下的清单当成某个项目的资源。
      && (data.projectPath !== null || (data.entries.length === 0 && data.entriesError === null))
      && data.entries.every(isPiResourceEntry)
      && isNullableString(data.entriesError)
      && (data.entriesError === null || data.entries.length === 0)
      && Array.isArray(data.models)
      && data.models.every(isModelSummary)
      && isNullableString(data.modelsError)
      && (data.modelsError === null || data.models.length === 0)
      && (data.defaultModel === null || isModelIdentity(data.defaultModel))
      && (data.defaultThinkingLevel === null || isThinkingLevel(data.defaultThinkingLevel))
      && isNullableString(data.defaultModelError)
      && (data.defaultModelError === null || data.defaultModel === null)
  }
  return isRuntimeErrorResult(value)
}

function isExtensionErrorEntry(value: unknown): value is ExtensionErrorEntry {
  if (!isRecord(value)) return false
  return isNullableString(value.path)
    && isNullableString(value.event)
    && typeof value.error === 'string'
    && value.error !== ''
}

/** 诊断结果跨进程校验；无活动 Runtime 时 `runtimeId` 为 null，两项均为空数组。 */
export function isRuntimeDiagnosticsResult(value: unknown): value is RuntimeDiagnosticsResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    if (!isRecord(data)) return false
    if (data.runtimeId !== null
      && (typeof data.runtimeId !== 'number' || !Number.isInteger(data.runtimeId) || data.runtimeId <= 0)) {
      return false
    }
    if (!Array.isArray(data.stderrLines) || !data.stderrLines.every((line) => typeof line === 'string')) {
      return false
    }
    return Array.isArray(data.extensionErrors) && data.extensionErrors.every(isExtensionErrorEntry)
  }
  return isRuntimeErrorResult(value)
}

/** MCP 状态结果跨进程校验；状态文本只能是已捕获的 notify 文本数组。 */
export function isMcpStatusResult(value: unknown): value is McpStatusResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    return isRecord(data)
      && isPromptDisposition(data.disposition)
      && Array.isArray(data.messages)
      && data.messages.every((message) => typeof message === 'string')
  }
  return isRuntimeErrorResult(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isToolExposure(value: unknown): value is Record<string, string> {
  if (!isRecord(value)) return false
  return Object.values(value).every((item) => typeof item === 'string')
}

function isMcpServerReport(value: unknown): value is McpServerReport {
  if (!isRecord(value)) return false
  if (typeof value.name !== 'string' || value.name === '') return false
  if (typeof value.scope !== 'string' || typeof value.source !== 'string') return false
  if (value.override !== null && typeof value.override !== 'string') return false
  if (typeof value.enabled !== 'boolean') return false
  if (typeof value.exposure !== 'string' || typeof value.transport !== 'string') return false
  if (typeof value.state !== 'string' || value.state === '') return false
  if (!isStringArray(value.tools)) return false
  if (value.toolExposure !== null && !isToolExposure(value.toolExposure)) return false
  if (typeof value.hasResources !== 'boolean') return false
  return value.error === null || typeof value.error === 'string'
}

/** MCP 探测结果跨进程校验；服务器报告、配置错误、说明文本与探测时刻都只放行已声明的形状。 */
export function isMcpInspectionResult(value: unknown): value is McpInspectionResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    return isRecord(data)
      && Array.isArray(data.servers)
      && data.servers.every(isMcpServerReport)
      && isStringArray(data.configErrors)
      && (data.note === null || typeof data.note === 'string')
      && typeof data.inspectedAt === 'number'
      && Number.isInteger(data.inspectedAt)
      && data.inspectedAt >= 0
  }
  return isRuntimeErrorResult(value)
}

/** 预读请求只接受显式的 `force` 布尔值；其他字段与缺字段都按契约不符处理。 */
export function isResourcePreviewRequest(value: unknown): value is ResourcePreviewRequest {
  if (!isRecord(value)) return false
  return typeof value.force === 'boolean'
    && Object.keys(value).every(key => key === 'force')
}

function isMcpConfigServer(value: unknown): value is McpConfigServer {
  if (!isRecord(value)) return false
  return typeof value.name === 'string'
    && value.name !== ''
    && typeof value.scope === 'string'
    && typeof value.source === 'string'
    && typeof value.enabled === 'boolean'
    && (value.transport === null || typeof value.transport === 'string')
    && (value.command === null || typeof value.command === 'string')
    && isStringArray(value.args)
    && (value.cwd === null || typeof value.cwd === 'string')
    && isStringRecord(value.env)
    && (value.url === null || typeof value.url === 'string')
    && isStringRecord(value.headers)
    && typeof value.authReadOnly === 'boolean'
    && (value.oauth === null || isMcpOAuth(value.oauth))
    && (value.bearerTokenEnvVar === null || typeof value.bearerTokenEnvVar === 'string')
    && (value.override === null || typeof value.override === 'string')
    && (value.description === null || typeof value.description === 'string')
    && (value.exposure === null || typeof value.exposure === 'string')
}

/** MCP 配置列举结果跨进程校验：只放行已声明的浅层字段。 */
export function isMcpConfigResult(value: unknown): value is McpConfigResult {
  if (!isRecord(value)) return false

  if (value.ok === true) {
    const data = value.data
    return isRecord(data)
      && Array.isArray(data.servers)
      && data.servers.every(isMcpConfigServer)
      && isStringArray(data.errors)
      && typeof data.globalConfigPath === 'string'
      && (data.projectConfigPath === null || typeof data.projectConfigPath === 'string')
      && typeof data.projectConfigTrusted === 'boolean'
  }
  return isRuntimeErrorResult(value)
}

/** 中止探测结果校验：只允许布尔 `aborted`。 */
export function isMcpInspectAbortResult(value: unknown): value is McpInspectAbortResult {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    return isRecord(value.data) && typeof value.data.aborted === 'boolean'
  }
  return isRuntimeErrorResult(value)
}

/** MCP 命令结果与状态结果的形状一致，因此复用同一套校验。 */
export function isMcpCommandResult(value: unknown): value is McpCommandResult {
  return isMcpStatusResult(value)
}

/** 增删改结果校验：成功只回传服务器名与是否覆盖，失败沿用通用错误形状。 */
export function isMcpMutateResult(value: unknown): value is McpMutateResult {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    const data = value.data
    return isRecord(data) && typeof data.name === 'string' && typeof data.replaced === 'boolean'
  }
  return isRuntimeErrorResult(value)
}

const MCP_SERVER_NAME = /^[A-Za-z0-9_-]+$/
const MCP_EXPOSURES: readonly string[] = ['codemode', 'deferred', 'direct', 'hidden']

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === 'string')
}

/**
 * 校验名称、连接字段及仅新增标识；传输与暴露方式遵循 Pi 的配置约束。
 * 是否允许覆盖及原配置能否安全合并由主进程依据磁盘内容判定。
 */
export function isMcpAddRequest(value: unknown): value is McpAddRequest {
  if (!isRecord(value)) return false
  if (value.createOnly !== undefined && typeof value.createOnly !== 'boolean') return false
  if (typeof value.name !== 'string' || !MCP_SERVER_NAME.test(value.name)) return false
  if (value.exposure !== null && (typeof value.exposure !== 'string' || !MCP_EXPOSURES.includes(value.exposure))) return false
  if (value.description !== null && typeof value.description !== 'string') return false
  if (value.timeout !== undefined && value.timeout !== null
    && (typeof value.timeout !== 'number' || !Number.isSafeInteger(value.timeout) || value.timeout < 1 || value.timeout > 3600)) {
    return false
  }
  const transport = value.transport
  if (!isRecord(transport)) return false
  if (transport.kind === 'stdio') {
    return typeof transport.command === 'string' && transport.command.trim() !== ''
      && isStringArray(transport.args)
      && (transport.cwd === null || typeof transport.cwd === 'string')
      && isStringRecord(transport.env)
  }
  if (transport.kind === 'http') {
    if (!isMcpHttpUrl(transport.url)) return false
    return !('auth' in transport) && isMcpHttpAuth(transport.headers, transport.bearerTokenEnvVar, transport.oauth)
  }
  return false
}
