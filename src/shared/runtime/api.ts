/**
 * Runtime 桥接对象的完整接口：聚合会话状态与命令、消息投影、模型能力、资源、MCP 与记忆注入审计方法。
 * 具体载荷和校验由对应契约文件维护，此处只定义页面可见的方法签名。
 */

import type { CapabilitiesResult } from './models'
import type { MemoryInjectionResult } from './memory'
import type { BackgroundOutputRequest, BackgroundOutputResult, BackgroundStopRequest, BackgroundTasksResult, BackgroundTasksSnapshot } from './background'
import type { McpDraftRequest, McpDraftResult, McpAddRequest, McpCommandAction, McpCommandResult, McpConfigResult, McpInspectAbortResult, McpInspectionResult, McpMutateResult, McpStatusResult, ResourcePreviewResult, ResourcesResult } from './resources'
import type { ProjectionBatch, ProjectionResult } from './projection'
import type { PromptBehavior, PromptImageInput, PromptResult, QueueAction, QueueViewResult, RuntimeCompactRequest, RuntimeDiagnosticsResult, RuntimeResult, RuntimeRewindRequest, RuntimeRewindResult, RuntimeSetModelRequest, RuntimeSetThinkingLevelRequest, RuntimeStatus, RuntimeSubAgentCancelRequest, RuntimeTarget } from './status'


export interface RuntimeApi {
  readonly getRuntimeStatus: () => Promise<RuntimeResult>
  /**
   * 提交 Prompt 到目标运行实例的当前绑定；成功只表达接受、排队或已处理。
   * 运行中缺省按 `followUp` 排队，传 `steer` 才在工具调用结束后插队。
   */
  readonly sendPrompt: (target: RuntimeTarget, message: string, images?: readonly PromptImageInput[],
    behavior?: PromptBehavior) => Promise<PromptResult>
  /**
   * 排队输入的查询与重排：snapshot 只读，clear 撤回全部，promote 把条目改成插队，remove 删除条目。
   * 重排以「清空后重入」实现，队列里的图片会随之丢弃，返回文本按 steer 在前排列。
   */
  readonly queueRuntime: (target: RuntimeTarget, action: QueueAction, index?: number) => Promise<QueueViewResult>
  /** 请求中止目标运行实例的当前操作；成功只表示 Pi 已确认取消，运行状态仍以事件流为准。 */
  readonly abortRuntime: (target: RuntimeTarget) => Promise<RuntimeResult>
  /** 只取消指定子任务；目标与任务标识都由主进程核对，成功只表示已发出停止。 */
  readonly cancelRuntimeSubAgents: (request: RuntimeSubAgentCancelRequest) => Promise<RuntimeResult>
  /** 读取目标运行实例当前绑定登记的后台任务快照；不建立宿主、不触发任何进程操作。 */
  readonly getRuntimeBackgroundTasks: (target: RuntimeTarget) => Promise<BackgroundTasksResult>
  /** 终止一个已登记的后台任务；进程树与确认结果都以宿主回报为准。 */
  readonly stopRuntimeBackgroundTask: (request: BackgroundStopRequest) => Promise<BackgroundTasksResult>
  /** 读取后台任务输出尾部；展开条目时才调用，避免常驻日志抬高频次推送。 */
  readonly readRuntimeBackgroundOutput: (request: BackgroundOutputRequest) => Promise<BackgroundOutputResult>
  /** 回退到指定用户消息之前：Pi 的 fork 会新建会话并保留来源文件；不撤销项目文件改动。 */
  readonly rewindRuntime: (request: RuntimeRewindRequest) => Promise<RuntimeRewindResult>
  /** 读取目标运行实例当前绑定的投影快照；未绑定时返回空基准。 */
  readonly getRuntimeProjection: (target: RuntimeTarget) => Promise<ProjectionResult>
  /** 读取目标运行实例当前绑定的可用模型；失败原因由结果表达。 */
  readonly getRuntimeCapabilities: (target: RuntimeTarget) => Promise<CapabilitiesResult>
  /**
   * 只切换当前会话模型；成功返回 Pi 刷新后的实际状态，不改变全局默认。
   * 失败或超时不保证模型未改变，不自动重发；实际模型以 Runtime 状态为准。
   */
  readonly setRuntimeModel: (request: RuntimeSetModelRequest) => Promise<RuntimeResult>
  /**
   * 只改当前会话的思考程度；成功返回刷新后的能力清单（含实际生效档位与可用档位），不写全局默认档位。
   * 档位不在模型能力内时由 SDK clamp，实际结果以返回的清单为准。
   */
  readonly setRuntimeThinkingLevel: (request: RuntimeSetThinkingLevelRequest) => Promise<CapabilitiesResult>
  /**
   * 手动压缩当前会话上下文；说明可选，成功返回 Pi 刷新后的实际状态。
   * 压缩是整段操作（含一次摘要 LLM 调用），完成后才返回；过程与结果由投影中的压缩记录表达。
   */
  readonly compactRuntime: (request: RuntimeCompactRequest) => Promise<RuntimeResult>
  /** 读取目标运行实例当前绑定已加载的 Pi 资源清单；来源是会话内已加载的扩展、提示词与技能。 */
  readonly getRuntimeResources: (target: RuntimeTarget) => Promise<ResourcesResult>
  /** 预读资源、可用模型与默认模型及分项错误；项目与信任由主进程决定，`force` 绕过进程内缓存。 */
  readonly getResourcePreview: (force: boolean) => Promise<ResourcePreviewResult>
  /** 读取目标运行实例当前绑定的 SDK 会话创建期诊断与 Extension 运行时错误。 */
  readonly getRuntimeDiagnostics: (target: RuntimeTarget) => Promise<RuntimeDiagnosticsResult>
  /** 固定请求目标运行实例的 `/mcp` 状态；状态文本由 notify 捕获后返回，不在页面拼造。 */
  readonly readRuntimeMcpStatus: (target: RuntimeTarget) => Promise<McpStatusResult>
  /** 只读目标运行实例当前绑定会话最近一条记忆注入审计；不执行命令、不读记忆库。 */
  readonly readRuntimeMemoryInjection: (target: RuntimeTarget) => Promise<MemoryInjectionResult>
  /** MCP 服务器 OAuth 登录、退出或重连；服务器名由页面给出但由主进程校验，命令文本由主进程拼出。 */
  readonly runRuntimeMcpCommand: (target: RuntimeTarget, action: McpCommandAction, serverName: string) => Promise<McpCommandResult>
  /**
   * 只读列举 Pi 的 mcp.json 配置：零参数，agent 目录与当前项目由主进程决定；
   * 不连接服务器、不写配置文件，项目级配置是否生效由主进程按信任决定回传。
   */
  readonly getRuntimeMcpConfig: () => Promise<McpConfigResult>
  /** 新增通过官方 CLI 写入全局配置；编辑先隔离生成条目，再由主进程持锁合并。 */
  readonly addRuntimeMcpServer: (request: McpAddRequest) => Promise<McpMutateResult>
  /** 删除一条 MCP 服务器：主进程执行 `pi mcp remove`，只接受服务器名。 */
  readonly removeRuntimeMcpServer: (name: string) => Promise<McpMutateResult>
  /** 启用或停用一条 MCP 服务器：Pi 无对应命令，主进程改 mcp.json 的 `enabled` 字段。 */
  readonly setRuntimeMcpServerEnabled: (name: string, enabled: boolean) => Promise<McpMutateResult>
  /** 在受信项目中检查单台服务器（表单草稿或已保存条目），不复用正式目录的登录凭据。 */
  readonly inspectRuntimeMcpDraft: (request: McpDraftRequest) => Promise<McpDraftResult>
  /** 全量探测沿用正式目录，不接受自定义命令。 */
  readonly inspectRuntimeMcpServers: () => Promise<McpInspectionResult>
  /** 省略标识只中止全量检查；提供标识只中止匹配的单台检查，未匹配时返回 aborted: false。 */
  readonly abortRuntimeMcpInspection: (draftId?: string) => Promise<McpInspectAbortResult>
  /** 异常时仅上报有限的数值时间线。 */
  readonly reportSessionTrace: (rows: readonly import('./performance').SessionSample[]) => void
  /** 确认目标运行实例已应用到的最高序号；即发即忘，结果不影响页面。 */
  readonly ackRuntimeProjection: (target: RuntimeTarget, seq: number) => void
  /** 订阅状态变化；返回释放函数，页面卸载时必须调用。 */
  readonly onRuntimeStatusChanged: (listener: (status: RuntimeStatus) => void) => () => void
  /** 订阅投影批次；返回释放函数，页面卸载时必须调用。 */
  readonly onRuntimeProjectionChanged: (listener: (batch: ProjectionBatch) => void) => () => void
  /** 订阅后台任务快照；返回释放函数，页面卸载时必须调用。 */
  readonly onRuntimeBackgroundChanged: (listener: (snapshot: BackgroundTasksSnapshot) => void) => () => void
}
