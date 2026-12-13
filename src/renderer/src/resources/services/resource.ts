/** 封装 Pi 资源清单、启动前资源与模型共享预读、启动诊断、MCP 配置列举、全量与单台检查、服务器增删、编辑与启停及连接动作；把桥接缺失与通信异常转换为展示结果。 */
import type {
  McpAddRequest,
  McpCommandAction,
  McpCommandResult,
  McpConfigResult,
  McpDraftRequest,
  McpDraftResult,
  McpInspectionResult,
  McpInspectAbortResult,
  McpMutateResult,
  McpStatusResult,
  ResourcesResult,
  ResourcePreviewResult,
  RuntimeDiagnosticsResult,
  RuntimeError,
  RuntimeTarget
} from '../../../../shared/runtime-api'

function unavailable(): { ok: false; error: RuntimeError } {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

/** 桥接调用异常：保留原始错误文本，避免真实原因被固定文案盖掉。 */
function callFailed(error: unknown): { ok: false; error: RuntimeError } {
  const detail = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: { code: 'BRIDGE_CALL_FAILED', message: `桌面桥接调用失败，可以重试：${detail}` }
  }
}

/** 读取目标实例绑定代际已加载的 Pi 资源清单；来源是它的会话已注册的扩展命令、提示词与技能。 */
export async function getResources(target: RuntimeTarget): Promise<ResourcesResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getRuntimeResources !== 'function') return unavailable()
  try {
    return await bridge.getRuntimeResources({ runId: target.runId, runtimeId: target.runtimeId })
  } catch (error) {
    return callFailed(error)
  }
}

/** 预读资源、可用模型与默认模型及分项错误；项目与信任由主进程决定，`force` 用于手动刷新或认证更新后绕过缓存。 */
export async function getResourcePreview(force = false): Promise<ResourcePreviewResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getResourcePreview !== 'function') return unavailable()
  try {
    return await bridge.getResourcePreview(force)
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取目标实例绑定代际的 SDK 会话创建期诊断与 Extension 运行时错误；未绑定时两项为空。 */
export async function getDiagnostics(target: RuntimeTarget): Promise<RuntimeDiagnosticsResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getRuntimeDiagnostics !== 'function') return unavailable()
  try {
    return await bridge.getRuntimeDiagnostics({ runId: target.runId, runtimeId: target.runtimeId })
  } catch (error) {
    return callFailed(error)
  }
}

/** 请求目标实例内固定的 `/mcp` 状态；命令文本由主进程决定，页面不传入任何命令。 */
export async function readMcpStatus(target: RuntimeTarget): Promise<McpStatusResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.readRuntimeMcpStatus !== 'function') return unavailable()
  try {
    return await bridge.readRuntimeMcpStatus({ runId: target.runId, runtimeId: target.runtimeId })
  } catch (error) {
    return callFailed(error)
  }
}

/**
 * MCP 服务器 OAuth 登录、退出或重连：服务器名由页面给出但由主进程校验，
 * 命令文本由主进程拼出；页面不能传入任意命令，动作只作用于目标实例。
 */
export async function runMcpCommand(
  target: RuntimeTarget,
  action: McpCommandAction,
  serverName: string
): Promise<McpCommandResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.runRuntimeMcpCommand !== 'function') return unavailable()
  try {
    return await bridge.runRuntimeMcpCommand(
      { runId: target.runId, runtimeId: target.runtimeId },
      action,
      serverName
    )
  } catch (error) {
    return callFailed(error)
  }
}

/** MCP 配置列举：零参数，agent 目录与当前项目由主进程决定；只读，不连接服务器。 */
export async function getMcpConfig(): Promise<McpConfigResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getRuntimeMcpConfig !== 'function') return unavailable()
  try {
    return await bridge.getRuntimeMcpConfig()
  } catch (error) {
    return callFailed(error)
  }
}

/** 全量检查无参数，主进程指定项目目录，官方 CLI 依据正式 agent 目录中的信任记录加载配置。 */
export async function inspectMcpServers(): Promise<McpInspectionResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.inspectRuntimeMcpServers !== 'function') return unavailable()
  try {
    return await bridge.inspectRuntimeMcpServers()
  } catch (error) {
    return callFailed(error)
  }
}

/** 不将包含草稿内容的桥接异常回显给页面。 */
export async function inspectMcpDraft(request: McpDraftRequest): Promise<McpDraftResult> {
  const bridge = window.desktop
  if (!bridge?.inspectRuntimeMcpDraft) return unavailable()
  try {
    return await bridge.inspectRuntimeMcpDraft(request)
  } catch {
    return { ok: false, error: { code: 'BRIDGE_CALL_FAILED', message: '无法取得连接检查结果。' } }
  }
}

/** 草稿按标识取消；不带标识只取消列表探测。 */
export async function abortMcpInspection(draftId?: string): Promise<McpInspectAbortResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.abortRuntimeMcpInspection !== 'function') return unavailable()
  try {
    return await bridge.abortRuntimeMcpInspection(draftId)
  } catch (error) {
    return callFailed(error)
  }
}

/** 新增或替换一条 MCP 服务器；命令与写入位置由主进程决定，页面只给受限字段。 */
export async function addMcpServer(request: McpAddRequest): Promise<McpMutateResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.addRuntimeMcpServer !== 'function') return unavailable()
  try {
    return await bridge.addRuntimeMcpServer(request)
  } catch (error) {
    return callFailed(error)
  }
}

/** 删除一条 MCP 服务器；只传服务器名。 */
export async function removeMcpServer(name: string): Promise<McpMutateResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.removeRuntimeMcpServer !== 'function') return unavailable()
  try {
    return await bridge.removeRuntimeMcpServer(name)
  } catch (error) {
    return callFailed(error)
  }
}

/** 启用或停用一条 MCP 服务器：Pi 无对应命令，由主进程改 mcp.json 的 `enabled`。 */
export async function setMcpServerEnabled(name: string, enabled: boolean): Promise<McpMutateResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setRuntimeMcpServerEnabled !== 'function') return unavailable()
  try {
    return await bridge.setRuntimeMcpServerEnabled(name, enabled)
  } catch (error) {
    return callFailed(error)
  }
}
