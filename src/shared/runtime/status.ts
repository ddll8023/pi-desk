/** Runtime 的状态、目标、错误与命令契约：运行状态快照、Prompt、排队查询与重排、回退、压缩、切换模型，以及这些命令的请求与结果校验。 */

import type { ExtensionErrorEntry, OutputRate, ProjectionBatch, SessionUsage } from './projection'
import type { ThinkingLevel } from './models'
import type { DesktopErrorCode } from '../desktop-api'
import type { ImageAnnotationDocument } from '../image-annotation'

export const RUNTIME_STATUS_CHANNEL = 'desktop:runtime-status'
export const RUNTIME_PROMPT_CHANNEL = 'desktop:runtime-prompt'
/** 排队输入的查询与重排：snapshot 只读，clear 撤回，promote 改成插队，remove 删除。 */
export const RUNTIME_QUEUE_CHANNEL = 'desktop:runtime-queue'
/** 仅回退对话；目标由主进程核对，页面不能指定任意会话文件或 Pi 条目。 */
export const RUNTIME_REWIND_CHANNEL = 'desktop:runtime-rewind'
export const RUNTIME_ABORT_CHANNEL = 'desktop:runtime-abort'
/** 只取消指定子任务；其他子任务与当前轮继续运行。 */
export const RUNTIME_SUB_AGENT_CANCEL_CHANNEL = 'desktop:runtime-sub-agent-cancel'
/** 只读：当前绑定登记的后台任务快照；宿主只在启动、停止或退出时推送，页面重连后用它取基准。 */
export const RUNTIME_BACKGROUND_CHANNEL = 'desktop:runtime-background'
/** 终止一个已登记的后台任务：只接受任务标识，进程树由宿主按登记表查出。 */
export const RUNTIME_BACKGROUND_STOP_CHANNEL = 'desktop:runtime-background-stop'
/** 只读：按行数读取后台任务输出尾部；不返回完整日志。 */
export const RUNTIME_BACKGROUND_OUTPUT_CHANNEL = 'desktop:runtime-background-output'
/** 主进程到渲染进程的单向后台任务快照通知，payload 是 BackgroundTasksSnapshot。 */
export const RUNTIME_BACKGROUND_EVENT = 'desktop:runtime-background-changed'
export const RUNTIME_PROJECTION_CHANNEL = 'desktop:runtime-projection'
export const SESSION_TRACE_CHANNEL = 'desktop:session-performance'
export const RUNTIME_PROJECTION_ACK_CHANNEL = 'desktop:runtime-projection-ack'
export const RUNTIME_CAPABILITIES_CHANNEL = 'desktop:runtime-capabilities'
export const RUNTIME_SET_MODEL_CHANNEL = 'desktop:runtime-set-model'
/** 只改当前会话的思考程度；不写全局默认档位。 */
export const RUNTIME_SET_THINKING_LEVEL_CHANNEL = 'desktop:runtime-set-thinking-level'
/** 手动压缩当前会话上下文；说明文本可选，压缩过程与结果由投影事件表达。 */
export const RUNTIME_COMPACT_CHANNEL = 'desktop:runtime-compact'
/** 只读：读取当前代际已加载的 Pi 资源清单（扩展命令、提示词与技能）。 */
export const RUNTIME_RESOURCES_CHANNEL = 'desktop:runtime-resources'
/**
 * 只读：Runtime 未启动时用一次性 Pi 进程预读资源、可用模型与默认模型。
 * 结果用于输入框补全、设置页与启动前模型选择；
 * Runtime 就绪后一律以运行中的清单为权威，两份数据不合并。
 * 带 `force` 的请求绕过主进程的进程内缓存，用于手动刷新或认证更新后重读。
 */
export const RUNTIME_RESOURCE_PREVIEW_CHANNEL = 'desktop:runtime-resource-preview'
/** 只读：读取当前代际的启动诊断尾部与 Extension 运行时错误。 */
export const RUNTIME_DIAGNOSTICS_CHANNEL = 'desktop:runtime-diagnostics'
/** 固定请求 `/mcp` 状态；不接受页面传入命令文本。 */
export const RUNTIME_MCP_STATUS_CHANNEL = 'desktop:runtime-mcp-status'
/** 只读：当前绑定会话最近一条记忆注入审计；不执行命令、不读库。 */
export const RUNTIME_MEMORY_INJECTION_CHANNEL = 'desktop:runtime-memory-injection'
/** MCP 服务器 OAuth 登录、退出与重连；只接受受校验的服务器名，命令文本由主进程拼出。 */
export const RUNTIME_MCP_COMMAND_CHANNEL = 'desktop:runtime-mcp-command'
/** 单台检查：请求携带标识与服务器配置，使用独立临时目录。 */
export const RUNTIME_MCP_DRAFT_CHANNEL = 'desktop:runtime-mcp-draft'
/** 全量检查：无参数，官方 CLI 按正式 agent 目录及项目信任记录独立连接已启用服务器。 */
export const RUNTIME_MCP_INSPECT_CHANNEL = 'desktop:runtime-mcp-inspect'
/** 中止请求：不带标识匹配全量检查，携带标识匹配对应的单台检查。 */
export const RUNTIME_MCP_INSPECT_ABORT_CHANNEL = 'desktop:runtime-mcp-inspect-abort'
/**
 * 只读：列举 Pi 的 mcp.json 里配置的服务器（全局与项目两处），不连接服务器、不写配置文件。
 * `pi mcp list` 没有「只列举不连接」的模式，因此列表来源是配置文件本身，连接状态仍由探测补充。
 */
export const RUNTIME_MCP_CONFIG_CHANNEL = 'desktop:runtime-mcp-config'
/** 全局服务器写入：仅新增拒绝重名；编辑隔离生成后持锁合并。 */
export const RUNTIME_MCP_ADD_CHANNEL = 'desktop:runtime-mcp-add'
/** 删除一条服务器：主进程执行 `pi mcp remove`，只接受服务器名。 */
export const RUNTIME_MCP_REMOVE_CHANNEL = 'desktop:runtime-mcp-remove'
/**
 * 启用或停用一条服务器：Pi 没有对应子命令，主进程直接改 mcp.json 的 `enabled` 字段，
 * 保留文件其它内容与缩进；这是唯一由桌面写配置的字段。
 */
export const RUNTIME_MCP_SET_ENABLED_CHANNEL = 'desktop:runtime-mcp-set-enabled'
/** 主进程到渲染进程的单向状态通知，payload 是 RuntimeStatus。 */
export const RUNTIME_STATUS_EVENT = 'desktop:runtime-status-changed'
/** 主进程到渲染进程的单向投影批次通知，payload 是 ProjectionBatch。 */
export const RUNTIME_PROJECTION_EVENT = 'desktop:runtime-projection-changed'

/**
 * 页面动作的二维目标：`runId` 定位运行实例，`runtimeId` 固定发起时所见绑定代际。
 * 主进程按注册表复核两者，不符时按未就绪拒绝，不向旧目标转发动作。
 */
export interface RuntimeTarget {
  readonly runId: number
  readonly runtimeId: number | null
}

/** 模型切换只针对发起时所见运行实例与绑定代际，不接受任意 RPC 或全局持久化参数。 */
export interface RuntimeSetModelRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly provider: string
  readonly modelId: string
}

/**
 * 思考程度切换同样固定运行实例与绑定代际；档位取值由契约白名单限定，
 * 是否被模型接受由 SDK 按模型能力 clamp，实际结果以刷新后的能力清单为准。
 */
export interface RuntimeSetThinkingLevelRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly level: ThinkingLevel
}

/**
 * `idle` 且 `runtimeId` 非空表示上一次 Runtime 已正常关闭；
 * `runtimeId` 仍为 null 表示从未启动。`failed` 表示异常退出或启动失败。
 */
export type RuntimeState = 'idle' | 'starting' | 'ready' | 'stopping' | 'failed'

/**
 * 宿主启动阶段：只在 `starting` 时有值，用于把「正在启动」细分到具体步骤。
 * `spawn` 已建立进程；`initialize` 正在加载官方 Agent 运行时（首次启动最慢的一步）；
 * `binding` 运行时已就绪，正在装配会话。
 */
export type HostStartupStage = 'spawn' | 'initialize' | 'binding'

/** 只投影页面需要的会话信息，不搬运 Pi 的完整状态或消息。 */
export interface RuntimeInfo {
  /** 当前模型的 provider 与 id；图片附件能力按模型目录精确匹配。 */
  readonly modelProvider: string | null
  readonly modelId: string | null
  readonly sessionId: string | null
  readonly messageCount: number
  readonly isStreaming: boolean
  /** 压缩或分支摘要正在进行；界面据此把运行中提示写成压缩文案。 */
  readonly isCompacting: boolean
  /** 已排队但尚未派发的输入条数（steer 与 followUp 合计）。 */
  readonly pendingMessages: number
  /** 会话累计用量与上下文占用；统计未取到或形状不符时为 null。 */
  readonly usage: SessionUsage | null
  /** 输出速率；未结算到有效值时为 null。 */
  readonly rate: OutputRate
}

/**
 * 资源装配阶段的结构化诊断：只列产品自身的组件标识、冲突工具名与双方路径。
 * 不携带第三方扩展的错误正文与配置内容，避免把不可信文本投影到页面。
 */
export type ResourceIssueKind =
  /** 非产品扩展注册了产品的必需工具名；这一项会阻止建立会话。 */
  | 'tool-conflict'
  /** 两个外来扩展争用同一工具名；首个注册者生效，只作提示。 */
  | 'tool-duplicate'
  /** 外来扩展加载失败；不影响会话建立，但需要用户处理。 */
  | 'extension-load-failed'

export interface ResourceIssue {
  readonly kind: ResourceIssueKind
  /** 产品组件标识；仅外来扩展之间的问题为 null。 */
  readonly componentId: string | null
  /** 冲突涉及的工具名；非工具类问题为 null。 */
  readonly tool: string | null
  /** 产品侧路径；与产品无关的问题为 null。 */
  readonly productPath: string | null
  /** 副本或外来扩展路径；没有对端时为 null。 */
  readonly otherPath: string | null
}

export interface RuntimeStatus {
  readonly state: RuntimeState
  /** 来源运行实例；没有前台运行实例时为 null。 */
  readonly runId: number | null
  readonly runtimeId: number | null
  /**
   * 当前绑定或最近绑定的会话身份；未绑定时为 null。
   * 宿主已回收（空闲释放）时它是页面唯一的恢复目标：`state` 为 `idle` 但会话身份仍在，
   * 页面按「上次 Runtime 已关闭」展示并保留历史，下一次发送先恢复该会话。
   */
  readonly sessionId: string | null
  readonly info: RuntimeInfo | null
  /**
   * 前台宿主实际加载的 SDK 版本；宿主尚未启动或还没就绪时为 null。
   * 口径与版本检查快照里的版本不同：这里是「正在跑的那个」，快照里的版本是「下次启动会加载的」。
   */
  readonly sdkVersion: string | null
  /**
   * 当前启动阶段；非启动中为 null。旧主进程不带该字段，页面一律按 null 处理。
   * 只用于把等待文案细化，不构成新的可提交条件。
   */
  readonly startupStage: HostStartupStage | null
  readonly lastError: string | null
  /**
   * 本代际的资源装配诊断；非空时页面在失败提示旁列出具体原因。
   * 与 `RuntimeDiagnostics` 不同：它在会话未绑定、建立失败时也可用。
   */
  readonly resourceIssues: readonly ResourceIssue[]
  /**
   * 插件模型目录的刷新代际：宿主每次把插件提供的目录刷新成功后自增。
   * 页面只拿来判断「目录变了要重读能力清单」；旧主进程不带该字段时按 0 处理。
   */
  readonly modelCatalogVersion?: number
  /** 绑定内已发送的投影序号；无宿主的状态没有进度。 */
  readonly projectionSeq?: number
}

export type RuntimeErrorCode =
  | DesktopErrorCode
  | 'INVALID_PROJECT_PATH'
  | 'RUNTIME_NOT_READY'
  | 'RUNTIME_SPAWN_FAILED'
  | 'RUNTIME_EXITED'
  | 'RUNTIME_TIMEOUT'
  | 'RUNTIME_PROTOCOL_ERROR'
  /** Pi 以 `success: false` 拒绝了受支持的运行命令；消息带 Pi 的原因文本。 */
  | 'RUNTIME_COMMAND_REJECTED'
  /** 项目存在受保护资源且尚无信任决定；先完成信任决定再重试。 */
  | 'TRUST_REQUIRED'

export interface RuntimeError {
  readonly code: RuntimeErrorCode
  readonly message: string
}

export type RuntimeResult =
  | { readonly ok: true; readonly data: RuntimeStatus }
  | { readonly ok: false; readonly error: RuntimeError }

/** 消息 ID 仅在 Runtime 投影内有效；运行实例与会话身份防止确认弹窗的旧目标作用于新会话。 */
export interface RuntimeRewindRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly sessionId: string
  readonly messageId: string
  /** 是否联动将代码重置回该轮消息发起前的状态（仅在工作树隔离会话下生效）。 */
  readonly revertCode?: boolean
}

/** 取消子任务请求：目标单独校验，任务标识只按当前绑定的在途委派匹配。 */
export interface RuntimeSubAgentCancelRequest {
  readonly target: RuntimeTarget
  readonly taskIds: readonly string[]
}

/** text 是 Pi 返回的完整原文；渲染端当前不消费该字段，回退与重新发送均使用页面编辑框内的文本。 */
export type RuntimeRewindResult =
  | { readonly ok: true; readonly data: { readonly status: RuntimeStatus; readonly cancelled: boolean; readonly text: string | null } }
  | { readonly ok: false; readonly error: RuntimeError; readonly blocked?: boolean }

/**
 * 手动压缩请求：目标身份之外只带可选的摘要说明（聚焦要保留的内容）。
 * 压缩过程与结果不在这里返回，而是由投影中的压缩记录表达。
 */
export interface RuntimeCompactRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly sessionId: string
  readonly instructions: string | null
}

/** `handled` 表示被扩展或输入处理器消费，不表示本次一定启动了 Agent run。 */
export type PromptDisposition = 'started' | 'queued' | 'handled'

/**
 * 随 Prompt 提交的图片附件：`data` 是 base64 编码的图片本体。
 * 图片与标注由主进程校验后按声明重建；未声明的图片字段由 IPC 拒绝。
 * MIME 白名单、大小与条数边界以主进程校验及对应常量为准。
 */
export interface PromptImageInput {
  readonly name: string
  readonly mimeType: string
  readonly data: string
  /** 与图片一起保存和提交，不并入提示词。 */
  readonly annotations?: ImageAnnotationDocument
}

/**
 * 单条 Prompt 的图片条数上限；主进程校验与渲染端还原历史附件共用同一份，避免两处上限漂移。
 */
export const PROMPT_IMAGE_MAX_COUNT = 5

/** 单张图片 base64 编码后的字符数上限（7 MiB 字符，满足 5 MiB 原图编码扩增）；主进程校验与渲染端还原历史附件共用同一份。 */
export const PROMPT_IMAGE_MAX_CHARS = 7_340_032

/** prompt 结果只表达请求被接受、排队或被处理，不等待 Agent 执行结束。 */
export type PromptResult =
  | { readonly ok: true; readonly data: { readonly disposition: PromptDisposition } }
  | { readonly ok: false; readonly error: RuntimeError }

/**
 * 运行中提交的排队方式，取值与 SDK 一致：`followUp` 等当前 run 全部结束再作为下一轮，
 * `steer` 在当前助手回合与其工具调用结束后插队。
 */
export type PromptBehavior = 'followUp' | 'steer'

/**
 * 排队输入的动作集合：`promote`/`remove` 以「清空后按原顺序重入」实现，
 * 因此队列里的图片会随重排丢弃；`snapshot` 只读，`clear` 撤回全部文本。
 */
export type QueueAction = 'snapshot' | 'clear' | 'promote' | 'remove'

/** 排队视图：文本按 steer 在前、followUp 在后排列，供页面逐条渲染。 */
export interface QueueView {
  readonly steering: readonly string[]
  readonly followUp: readonly string[]
}

export type QueueViewResult =
  | { readonly ok: true; readonly data: QueueView }
  | { readonly ok: false; readonly error: RuntimeError }

/**
 * 当前 Runtime 代际的启动诊断与 Extension 运行时错误。
 * `stderrLines` 是宿主内 SDK 会话的创建期诊断文本（settings 与资源加载告警，按行有界），
 * 按不可信纯文本展示；宿主进程自身的输出不进入本通道。
 */
export interface RuntimeDiagnostics {
  readonly runtimeId: number | null
  readonly stderrLines: readonly string[]
  readonly extensionErrors: readonly ExtensionErrorEntry[]
}

export type RuntimeDiagnosticsResult =
  | { readonly ok: true; readonly data: RuntimeDiagnostics }
  | { readonly ok: false; readonly error: RuntimeError }

/** 压缩说明长度上限；超限文本按参数拒绝，不静默截断后当成另一条指令。 */
export const COMPACT_INSTRUCTIONS_MAX_CHARS = 2_000
