/** 封装界面偏好、模型展示与子代理模型策略、快捷发送短语、扩展自动更新开关与执行模式的读写。 */
import type {
  AutoUpdatePreference,
  AutoUpdateResult,
  ExecutionModePreference,
  ExecutionModeResult,
  ModelDisplayPreference,
  ModelDisplayResult,
  SubAgentModelPreference,
  SubAgentModelResult,
  PreferencesError,
  PreferencesResult,
  QuickSendPreference,
  QuickSendResult,
  UiPreferences
} from '../../../../shared/preferences-api'

function unavailable(): { ok: false; error: PreferencesError } {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

/** 桥接调用异常：保留原始错误文本，避免真实原因被固定文案盖掉。 */
function callFailed(error: unknown): { ok: false; error: PreferencesError } {
  const detail = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: { code: 'BRIDGE_CALL_FAILED', message: `桌面桥接调用失败，可以重试：${detail}` }
  }
}

/** 读取界面偏好；失败时界面按默认值展示。 */
export async function getPreferences(): Promise<PreferencesResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getPreferences !== 'function') return unavailable()
  try {
    return await bridge.getPreferences()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存界面偏好；返回值是主进程确认后的状态。 */
export async function setUiPreferences(ui: UiPreferences): Promise<PreferencesResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setUiPreferences !== 'function') return unavailable()
  try {
    // 服务层重建普通对象，避免响应式代理跨 contextBridge，也只传递协议声明的字段。
    return await bridge.setUiPreferences({
      sidebarCollapsed: ui.sidebarCollapsed,
      theme: ui.theme,
      fontSize: ui.fontSize,
      expandedProjects: [...ui.expandedProjects],
      rightPanelOpen: ui.rightPanelOpen,
      rightPanelWidth: ui.rightPanelWidth,
      rightPanelTab: ui.rightPanelTab,
      markdownDefaultView: ui.markdownDefaultView,
      terminalLinkOpenMode: ui.terminalLinkOpenMode,
      showHiddenFiles: ui.showHiddenFiles,
      fileExcludePatterns: [...ui.fileExcludePatterns],
      artifactsPanelOpenBySession: ui.artifactsPanelOpenBySession.map(entry => ({
        sessionKey: entry.sessionKey,
        open: entry.open
      })),
      gitAutoCleanWorktreeOnMerge: ui.gitAutoCleanWorktreeOnMerge,
      gitAutoCleanWorktreeOnSessionDelete: ui.gitAutoCleanWorktreeOnSessionDelete
    })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取对话页模型展示偏好；失败时不应用任何过滤。 */
export async function getModelDisplay(): Promise<ModelDisplayResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getModelDisplay !== 'function') return unavailable()
  try {
    return await bridge.getModelDisplay()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存对话页模型展示偏好；只搬运已声明的字段。 */
export async function setModelDisplay(preference: ModelDisplayPreference): Promise<ModelDisplayResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setModelDisplay !== 'function') return unavailable()
  try {
    return await bridge.setModelDisplay({
      hiddenModels: preference.hiddenModels.map((model) => ({ provider: model.provider, modelId: model.modelId }))
    })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取子代理模型策略；读取失败时由页面保留上一份选择并提示重试。 */
export async function getSubAgentModel(): Promise<SubAgentModelResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getSubAgentModel !== 'function') return unavailable()
  try {
    return await bridge.getSubAgentModel()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存子代理的模型及思考档位策略。 */
export async function setSubAgentModel(preference: SubAgentModelPreference): Promise<SubAgentModelResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setSubAgentModel !== 'function') return unavailable()
  try {
    return await bridge.setSubAgentModel({
      defaultModel: preference.defaultModel === null ? null : {
        provider: preference.defaultModel.provider,
        modelId: preference.defaultModel.modelId
      },
      defaultThinkingLevel: preference.defaultThinkingLevel,
      taskThinkingOverrides: { ...preference.taskThinkingOverrides },
      taskOverrides: {
        query: preference.taskOverrides.query === null ? null : { ...preference.taskOverrides.query },
        research: preference.taskOverrides.research === null ? null : { ...preference.taskOverrides.research },
        review: preference.taskOverrides.review === null ? null : { ...preference.taskOverrides.review },
        document: preference.taskOverrides.document === null ? null : { ...preference.taskOverrides.document }
      }
    })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取快捷发送短语；失败时页面回落到默认列表。 */
export async function getQuickSend(): Promise<QuickSendResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getQuickSend !== 'function') return unavailable()
  try {
    return await bridge.getQuickSend()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存快捷发送短语；返回值是主进程规范化后的列表。 */
export async function setQuickSend(preference: QuickSendPreference): Promise<QuickSendResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setQuickSend !== 'function') return unavailable()
  try {
    // 服务层重建普通数组，避免响应式代理跨 contextBridge。
    return await bridge.setQuickSend({ messages: [...preference.messages] })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取扩展自动更新开关；失败时页面按关闭展示。 */
export async function getAutoUpdate(): Promise<AutoUpdateResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getAutoUpdate !== 'function') return unavailable()
  try {
    return await bridge.getAutoUpdate()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存扩展自动更新开关；只影响本应用启动时的行为。 */
export async function setAutoUpdate(preference: AutoUpdatePreference): Promise<AutoUpdateResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setAutoUpdate !== 'function') return unavailable()
  try {
    return await bridge.setAutoUpdate({ enabled: preference.enabled === true })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取执行模式；失败时页面按标准模式展示。 */
export async function getExecutionMode(): Promise<ExecutionModeResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getExecutionMode !== 'function') return unavailable()
  try {
    return await bridge.getExecutionMode()
  } catch (error) {
    return callFailed(error)
  }
}

/** 保存执行模式；只影响新建会话加载的 Skill 集合，已打开的会话不变。 */
export async function setExecutionMode(preference: ExecutionModePreference): Promise<ExecutionModeResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setExecutionMode !== 'function') return unavailable()
  try {
    return await bridge.setExecutionMode({ mode: preference.mode })
  } catch (error) {
    return callFailed(error)
  }
}
