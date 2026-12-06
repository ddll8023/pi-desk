/** 定义界面偏好（含文件排除规则、显隐模式与 Git 清理策略）、模型展示与子代理模型策略、快捷发送短语、扩展自动更新开关与执行模式的受限 IPC；窗口状态由主进程独占，不经过 IPC。 */
import type { DesktopErrorCode } from './desktop-api'
import type { ModelIdentity, ThinkingLevel } from './runtime-api'
import type { SubAgentType } from './sub-agent-types'
import { isModelIdentity, isThinkingLevel } from './runtime-api'

export const PREFERENCES_GET_CHANNEL = 'desktop:preferences-get'
export const PREFERENCES_SET_UI_CHANNEL = 'desktop:preferences-set-ui'
export const PREFERENCES_GET_MODEL_DISPLAY_CHANNEL = 'desktop:preferences-get-model-display'
export const PREFERENCES_SET_MODEL_DISPLAY_CHANNEL = 'desktop:preferences-set-model-display'
export const PREFERENCES_GET_SUB_AGENT_MODEL_CHANNEL = 'desktop:preferences-get-sub-agent-model'
export const PREFERENCES_SET_SUB_AGENT_MODEL_CHANNEL = 'desktop:preferences-set-sub-agent-model'
export const PREFERENCES_GET_QUICK_SEND_CHANNEL = 'desktop:preferences-get-quick-send'
export const PREFERENCES_SET_QUICK_SEND_CHANNEL = 'desktop:preferences-set-quick-send'
export const PREFERENCES_GET_AUTO_UPDATE_CHANNEL = 'desktop:preferences-get-auto-update'
export const PREFERENCES_SET_AUTO_UPDATE_CHANNEL = 'desktop:preferences-set-auto-update'
export const PREFERENCES_GET_EXECUTION_MODE_CHANNEL = 'desktop:preferences-get-execution-mode'
export const PREFERENCES_SET_EXECUTION_MODE_CHANNEL = 'desktop:preferences-set-execution-mode'

/** 主题三档取值，与 Electron `nativeTheme.themeSource` 状态机一一对应；默认跟随系统。 */
export type UiTheme = 'system' | 'light' | 'dark'

const UI_THEMES: readonly UiTheme[] = ['system', 'light', 'dark']

export function isUiTheme(value: unknown): value is UiTheme {
  return typeof value === 'string' && UI_THEMES.includes(value as UiTheme)
}

/**
 * 界面字号档位：数值即界面正文字号。主进程只做持久化与范围校验；
 * 页面据此换算 `--ui-font-size`，控件与布局尺寸不随字号变化。
 */
export const UI_FONT_SIZES: readonly number[] = Array.from({ length: 9 }, (_, index) => 12 + index)

export const DEFAULT_UI_FONT_SIZE = 14

export function isUiFontSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && UI_FONT_SIZES.includes(value)
}

/**
 * Markdown 文件的默认视图：只决定新打开标签的初始模式，不改变已打开标签的当前视图。
 * 默认预览：阅读是打开 Markdown 的主要用途，源码编辑再切换。
 */
export type MarkdownDefaultView = 'preview' | 'code'

const MARKDOWN_DEFAULT_VIEWS: readonly MarkdownDefaultView[] = ['preview', 'code']

export function isMarkdownDefaultView(value: unknown): value is MarkdownDefaultView {
  return typeof value === 'string' && MARKDOWN_DEFAULT_VIEWS.includes(value as MarkdownDefaultView)
}

/**
 * 终端链接打开模式：
 * - `ask`：点击普通链接时弹出操作气泡供用户选择（默认）
 * - `browser`：直接在工作区内置浏览器标签中打开
 * - `system`：直接在系统默认外部浏览器中打开
 */
export type TerminalLinkOpenMode = 'ask' | 'browser' | 'system'

const TERMINAL_LINK_OPEN_MODES: readonly TerminalLinkOpenMode[] = ['ask', 'browser', 'system']

export function isTerminalLinkOpenMode(value: unknown): value is TerminalLinkOpenMode {
  return typeof value === 'string' && TERMINAL_LINK_OPEN_MODES.includes(value as TerminalLinkOpenMode)
}

/** 侧栏展开状态的上限；超出按最早记录丢弃，避免配置文件无界增长。 */
export const MAX_EXPANDED_PROJECTS = 50

/** 会话快照面板开合记录的会话数上限：只记最近用过的，避免偏好文件无界增长。 */
export const MAX_ARTIFACTS_PANEL_SESSIONS = 50
/** 会话键长度上限；只做完整性与容积防护，不解释键的构成。 */
const MAX_SESSION_KEY_LENGTH = 200

/**
 * 右侧面板宽度默认值与存储边界。
 * 默认宽度按“能容下两层目录名加图标”取值；边界只拒绝明显异常的宽度，实际拖拽范围由界面再收紧。
 */
export const DEFAULT_RIGHT_PANEL_WIDTH = 350
export const MIN_RIGHT_PANEL_WIDTH = 240
export const MAX_RIGHT_PANEL_WIDTH = 720

/** 右侧面板页签：文件与源代码管理共用一列，选中值沿用同一偏好保存链路。 */
export type RightPanelTab = 'files' | 'source-control'

const RIGHT_PANEL_TABS: readonly RightPanelTab[] = ['files', 'source-control']

export function isRightPanelTab(value: unknown): value is RightPanelTab {
  return typeof value === 'string' && RIGHT_PANEL_TABS.includes(value as RightPanelTab)
}

/** 路径长度上限；只用于拒绝明显异常的值，不做真实路径校验。 */
const MAX_STORED_PATH_LENGTH = 4096

/** 文件排除/隐藏规则默认列表；涵盖常见构建产物与开发临时文件。 */
export const DEFAULT_FILE_EXCLUDE_PATTERNS: readonly string[] = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.DS_Store',
  '*.log',
  '.cache'
]

/** 文件排除规则条数上限与单条字符数上限。 */
export const MAX_FILE_EXCLUDE_PATTERNS = 100
export const MAX_FILE_EXCLUDE_PATTERN_LENGTH = 128

/**
 * 界面偏好的路径字段只接受绝对路径：Windows 盘符或 POSIX 根开头。
 * 共享模块同时被主进程与沙箱页面加载，因此不引入 `node:path`。
 */
function isAbsolutePathLike(value: string): boolean {
  return value.startsWith('/') || /^[A-Za-z]:[\\/]/u.test(value)
}

/** Desktop 自己的界面偏好；不复制 Pi settings，也不保存单个消息块的临时开合状态。 */
export interface UiPreferences {
  readonly sidebarCollapsed: boolean
  readonly theme: UiTheme
  /** 界面正文字号（12–20px）；编辑器、终端与 Markdown 预览各有独立字号。 */
  readonly fontSize: number
  /**
   * 侧栏中保持展开的项目路径。顺序不参与展示：项目顺序始终取项目列表本身，
   * 这里只记录哪些项目展开过，切换项目或重启应用后仍能保持。
   */
  readonly expandedProjects: readonly string[]
  /** 右侧面板是否展开；默认关，聊天区是主界面，不默认占用宽度。 */
  readonly rightPanelOpen: boolean
  /** 右侧面板宽度（像素）；不按项目区分，面板宽度对同一窗口只有一个值。 */
  readonly rightPanelWidth: number
  /** 右侧面板当前页签；切换页签只换内容，不改宽度与开合状态。 */
  readonly rightPanelTab: RightPanelTab
  /** Markdown 文件新标签的默认视图；已打开的标签保持它自己的当前视图。 */
  readonly markdownDefaultView: MarkdownDefaultView
  /** 终端点击链接时的打开方式；默认弹窗询问。 */
  readonly terminalLinkOpenMode: TerminalLinkOpenMode
  /** 是否在右侧文件树中显示已被排除/隐藏的文件；默认 false（隐藏）。 */
  readonly showHiddenFiles: boolean
  /** 文件排除/隐藏规则列表（名称、相对路径或通配符）。 */
  readonly fileExcludePatterns: readonly string[]
  /** 会话快照面板的开合记录：按会话各记一份，最新的在后；未记录的会话按展开处理。 */
  readonly artifactsPanelOpenBySession: readonly { readonly sessionKey: string; readonly open: boolean }[]
  /** 任务合入后是否默认一并清理工作树；默认开。 */
  readonly gitAutoCleanWorktreeOnMerge: boolean
  /** 删除会话时是否清理该会话关联且无未提交改动的工作树；默认开。 */
  readonly gitAutoCleanWorktreeOnSessionDelete: boolean
}

/** 右侧面板宽度是否在存储边界内；非整数与越界值一律拒绝。 */
export function isRightPanelWidth(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
    && value >= MIN_RIGHT_PANEL_WIDTH && value <= MAX_RIGHT_PANEL_WIDTH
}

/** 界面偏好的形状校验；主进程与页面共用同一份判定，多余字段、越界或不完整的载荷一律拒绝。 */
export function isUiPreferences(value: unknown): value is UiPreferences {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => (
    key === 'sidebarCollapsed' || key === 'theme' || key === 'expandedProjects'
      || key === 'fontSize'
      || key === 'rightPanelOpen' || key === 'rightPanelWidth' || key === 'rightPanelTab'
      || key === 'markdownDefaultView' || key === 'terminalLinkOpenMode'
      || key === 'showHiddenFiles' || key === 'fileExcludePatterns'
      || key === 'gitAutoCleanWorktreeOnMerge' || key === 'gitAutoCleanWorktreeOnSessionDelete'
      || key === 'artifactsPanelOpenBySession'
  ))) return false
  if (typeof value.sidebarCollapsed !== 'boolean' || !isUiTheme(value.theme)) return false
  if (!isUiFontSize(value.fontSize)) return false
  if (typeof value.showHiddenFiles !== 'boolean') return false
  if (typeof value.gitAutoCleanWorktreeOnMerge !== 'boolean') return false
  if (typeof value.gitAutoCleanWorktreeOnSessionDelete !== 'boolean') return false
  if (typeof value.rightPanelOpen !== 'boolean' || !isRightPanelWidth(value.rightPanelWidth)) return false
  if (!isRightPanelTab(value.rightPanelTab)) return false
  if (!isMarkdownDefaultView(value.markdownDefaultView)) return false
  if (!isTerminalLinkOpenMode(value.terminalLinkOpenMode)) return false
  if (!Array.isArray(value.expandedProjects) || value.expandedProjects.length > MAX_EXPANDED_PROJECTS) {
    return false
  }
  if (!value.expandedProjects.every((path) => (
    typeof path === 'string' && path !== '' && path.length <= MAX_STORED_PATH_LENGTH && isAbsolutePathLike(path)
  ))) {
    return false
  }
  if (!Array.isArray(value.fileExcludePatterns) || value.fileExcludePatterns.length > MAX_FILE_EXCLUDE_PATTERNS) {
    return false
  }
  if (!Array.isArray(value.artifactsPanelOpenBySession)
    || value.artifactsPanelOpenBySession.length > MAX_ARTIFACTS_PANEL_SESSIONS) {
    return false
  }
  if (!value.artifactsPanelOpenBySession.every((entry) => (
    isRecord(entry) && Object.keys(entry).every((key) => key === 'sessionKey' || key === 'open')
      && typeof entry.sessionKey === 'string' && entry.sessionKey !== ''
      && entry.sessionKey.length <= MAX_SESSION_KEY_LENGTH && typeof entry.open === 'boolean'
  ))) {
    return false
  }
  return value.fileExcludePatterns.every((pattern) => (
    typeof pattern === 'string' && pattern.trim() !== '' && pattern.length <= MAX_FILE_EXCLUDE_PATTERN_LENGTH
  ))
}

/** 复用桌面错误码；界面偏好本地先生效，模型展示偏好保存成功后才提交。 */
export type PreferencesErrorCode = DesktopErrorCode

export interface PreferencesError {
  readonly code: PreferencesErrorCode
  readonly message: string
}

export type PreferencesResult =
  | { readonly ok: true; readonly data: UiPreferences }
  | { readonly ok: false; readonly error: PreferencesError }

/** 对话页模型切换器的展示偏好：要隐藏的模型；为空表示全部显示。 */
export interface ModelDisplayPreference {
  readonly hiddenModels: readonly ModelIdentity[]
}

export type ModelDisplayResult =
  | { readonly ok: true; readonly data: ModelDisplayPreference }
  | { readonly ok: false; readonly error: PreferencesError }

/** 子代理的模型和思考档位分别继承；默认档位为空时由 Pi 决定。 */
export interface SubAgentModelPreference {
  readonly defaultModel: ModelIdentity | null
  readonly taskOverrides: Readonly<Record<SubAgentType, ModelIdentity | null>>
  readonly defaultThinkingLevel: ThinkingLevel | null
  readonly taskThinkingOverrides: Readonly<Record<SubAgentType, ThinkingLevel | null>>
}

/** 旧桌面配置缺少该项时沿用当前会话模型，所有任务类型默认继承。 */
export const DEFAULT_SUB_AGENT_MODEL_PREFERENCE: SubAgentModelPreference = {
  defaultModel: null,
  taskOverrides: { query: null, research: null, review: null, document: null },
  defaultThinkingLevel: null,
  taskThinkingOverrides: { query: null, research: null, review: null, document: null }
}

export type SubAgentModelResult =
  | { readonly ok: true; readonly data: SubAgentModelPreference }
  | { readonly ok: false; readonly error: PreferencesError }

/** 快捷发送下拉里的短语；数组顺序即下拉展示顺序。 */
export interface QuickSendPreference {
  readonly messages: readonly string[]
}

export type QuickSendResult =
  | { readonly ok: true; readonly data: QuickSendPreference }
  | { readonly ok: false; readonly error: PreferencesError }

/**
 * 扩展自动更新开关：开启后，启动时第一次检查发现可更新的扩展就直接更新，不再等用户点击。
 * 默认关：更新会改动的包在 Runtime 重启后才生效，默认让用户自己决定何时执行。
 */
export interface AutoUpdatePreference {
  readonly enabled: boolean
}

export type AutoUpdateResult =
  | { readonly ok: true; readonly data: AutoUpdatePreference }
  | { readonly ok: false; readonly error: PreferencesError }

/**
 * 执行模式：决定新建会话里加载哪些规范 Skill，以及是否要求先给出方案再动手。
 * 它只收缩能力集与讨论环节，不改变文件改动清单的审批与运行、测试授权——两种模式受同一套授权规则约束。
 * 默认标准：模式改变的是 Agent 的行为范围，默认不替用户收紧。
 */
export type ExecutionMode = 'fast' | 'standard'

const EXECUTION_MODES: readonly ExecutionMode[] = ['fast', 'standard']

export function isExecutionMode(value: unknown): value is ExecutionMode {
  return typeof value === 'string' && EXECUTION_MODES.includes(value as ExecutionMode)
}

export interface ExecutionModePreference {
  readonly mode: ExecutionMode
}

export type ExecutionModeResult =
  | { readonly ok: true; readonly data: ExecutionModePreference }
  | { readonly ok: false; readonly error: PreferencesError }

/** 快捷发送短语的默认值；配置缺失或规范化后为空时使用，主进程与页面共用同一份。 */
export const DEFAULT_QUICK_SEND_MESSAGES: readonly string[] = ['继续', '确认', '提交', '推送']

/** 快捷发送短语的数量与单条长度上限；页面编辑器与主进程校验共用。 */
export const MAX_QUICK_SEND_MESSAGES = 20
export const MAX_QUICK_SEND_MESSAGE_LENGTH = 50

export interface PreferencesApi {
  /** 读取对话页模型展示偏好；隐藏列表为空表示全部显示，不读取或修改 Pi 配置。 */
  readonly getModelDisplay: () => Promise<ModelDisplayResult>
  /** 保存对话页模型展示偏好；返回主进程确认后的结果，不修改 Pi 配置。 */
  readonly setModelDisplay: (preference: ModelDisplayPreference) => Promise<ModelDisplayResult>
  /** 读取 Desktop 保存的子代理模型与思考程度策略。 */
  readonly getSubAgentModel: () => Promise<SubAgentModelResult>
  /** 保存子代理模型与思考程度策略；对新建或重新加载后的会话生效。 */
  readonly setSubAgentModel: (preference: SubAgentModelPreference) => Promise<SubAgentModelResult>
  readonly getPreferences: () => Promise<PreferencesResult>
  /** 读取快捷发送短语；配置缺失或非法时主进程返回默认列表。 */
  readonly getQuickSend: () => Promise<QuickSendResult>
  /** 保存快捷发送短语；返回主进程规范化后的列表，不修改 Pi 配置。 */
  readonly setQuickSend: (preference: QuickSendPreference) => Promise<QuickSendResult>
  /** 读取扩展自动更新开关；配置缺失或非法时主进程返回关闭。 */
  readonly getAutoUpdate: () => Promise<AutoUpdateResult>
  /** 保存扩展自动更新开关；只改本应用的行为，不修改 Pi 配置。 */
  readonly setAutoUpdate: (preference: AutoUpdatePreference) => Promise<AutoUpdateResult>
  /** 读取执行模式；配置缺失或非法时主进程返回标准模式。 */
  readonly getExecutionMode: () => Promise<ExecutionModeResult>
  /** 保存执行模式；只影响新建会话加载的 Skill 集合，不修改 Pi 配置。 */
  readonly setExecutionMode: (preference: ExecutionModePreference) => Promise<ExecutionModeResult>
  /** 保存界面偏好；非法的请求由主进程重新校验并拒绝。 */
  readonly setUiPreferences: (ui: UiPreferences) => Promise<PreferencesResult>
}

// 与 desktop-api.ts 的共享错误码保持一致；界面偏好不再追加专有错误码。
const PREFERENCES_ERROR_CODES: readonly string[] = [
  'FORBIDDEN',
  'INVALID_REQUEST',
  'INTERNAL_ERROR',
  'INVALID_RESPONSE',
  'BRIDGE_UNAVAILABLE',
  'BRIDGE_CALL_FAILED'
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 隐藏模型的数量上限；只用于展示过滤，与模型身份的边界保持一致。 */
const MAX_HIDDEN_MODELS = 4096

/** 逐项复用模型身份校验，并拒绝多余字段；去重与截断由主进程存储层完成。 */
export function isModelDisplayPreference(value: unknown): value is ModelDisplayPreference {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => key === 'hiddenModels')) return false
  return Array.isArray(value.hiddenModels)
    && value.hiddenModels.length <= MAX_HIDDEN_MODELS
    && value.hiddenModels.every((model) => isModelIdentity(model))
}

/**
 * 快捷发送短语的请求形状校验：只允许 `messages` 字段，数量与单条长度不超过上限。
 * trim、空白折叠、去重与空列表兜底由主进程存储层完成；页面提交前已做同样规范化，
 * 因此这里的长度按原文判断，不在这里改写用户输入。
 */
export function isQuickSendPreference(value: unknown): value is QuickSendPreference {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => key === 'messages')) return false
  return Array.isArray(value.messages)
    && value.messages.length <= MAX_QUICK_SEND_MESSAGES
    && value.messages.every((message) => typeof message === 'string'
      && message.length <= MAX_QUICK_SEND_MESSAGE_LENGTH)
}

/** 与模型偏好同一形状：成功返回已确认的短语列表，失败保留主进程错误。 */
export function isQuickSendResult(value: unknown): value is QuickSendResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isQuickSendPreference(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return typeof value.error.message === 'string'
    && typeof value.error.code === 'string'
    && PREFERENCES_ERROR_CODES.includes(value.error.code)
}

/** 与模型偏好同一形状：成功返回已确认的展示偏好，失败保留主进程错误。 */
export function isModelDisplayResult(value: unknown): value is ModelDisplayResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isModelDisplayPreference(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return typeof value.error.message === 'string'
    && typeof value.error.code === 'string'
    && PREFERENCES_ERROR_CODES.includes(value.error.code)
}

/** 子代理策略只接受完整的任务映射和已声明的模型身份、思考档位。 */
export function isSubAgentModelPreference(value: unknown): value is SubAgentModelPreference {
  if (!isRecord(value) || !Object.keys(value).every(key =>
    key === 'defaultModel' || key === 'taskOverrides'
      || key === 'defaultThinkingLevel' || key === 'taskThinkingOverrides')) return false
  const overrides = value.taskOverrides
  const thinkingOverrides = value.taskThinkingOverrides
  if (!(value.defaultModel === null || isModelIdentity(value.defaultModel)) || !isRecord(overrides)) return false
  if (!(value.defaultThinkingLevel === null || isThinkingLevel(value.defaultThinkingLevel))
    || !isRecord(thinkingOverrides)) return false
  const taskTypes: readonly SubAgentType[] = ['query', 'research', 'review', 'document']
  return Object.keys(overrides).every((key) => taskTypes.includes(key as SubAgentType))
    && Object.keys(thinkingOverrides).every((key) => taskTypes.includes(key as SubAgentType))
    && taskTypes.every((type) => Object.hasOwn(overrides, type)
      && (overrides[type] === null || isModelIdentity(overrides[type]))
      && Object.hasOwn(thinkingOverrides, type)
      && (thinkingOverrides[type] === null || isThinkingLevel(thinkingOverrides[type])))
}

export function isSubAgentModelResult(value: unknown): value is SubAgentModelResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isSubAgentModelPreference(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return typeof value.error.message === 'string'
    && typeof value.error.code === 'string'
    && PREFERENCES_ERROR_CODES.includes(value.error.code)
}

/** 自动更新开关的请求形状校验：只允许 `enabled` 一个布尔字段。 */
export function isAutoUpdatePreference(value: unknown): value is AutoUpdatePreference {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => key === 'enabled')) return false
  return typeof value.enabled === 'boolean'
}

/** 与其它偏好同一形状：成功返回主进程确认后的开关状态，失败保留主进程错误。 */
export function isAutoUpdateResult(value: unknown): value is AutoUpdateResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isAutoUpdatePreference(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return typeof value.error.message === 'string'
    && typeof value.error.code === 'string'
    && PREFERENCES_ERROR_CODES.includes(value.error.code)
}

/** 执行模式的请求形状校验：只允许 `mode` 一个字段，且取值必须是已声明的两档之一。 */
export function isExecutionModePreference(value: unknown): value is ExecutionModePreference {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => key === 'mode')) return false
  return isExecutionMode(value.mode)
}

/** 与其它偏好同一形状：成功返回主进程确认后的模式，失败保留主进程错误。 */
export function isExecutionModeResult(value: unknown): value is ExecutionModeResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isExecutionModePreference(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return typeof value.error.message === 'string'
    && typeof value.error.code === 'string'
    && PREFERENCES_ERROR_CODES.includes(value.error.code)
}

// TypeScript 声明不能保证 invoke 的实际返回值；沙箱桥接只放行本契约。
export function isPreferencesResult(value: unknown): value is PreferencesResult {
  if (!isRecord(value)) return false

  if (value.ok === true) return isUiPreferences(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false

  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && PREFERENCES_ERROR_CODES.includes(code)
}
