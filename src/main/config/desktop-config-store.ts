/**
 * 本地 Desktop 配置的唯一读写者：最近项目的添加/移除、当前项目、界面偏好（含通知设置与保存后分发）、窗口状态、各项目信任决定（Project Trust）
 * 与安装级 UUID、对话页模型展示偏好、子代理模型策略、快捷发送短语、扩展自动更新开关、
 * 记忆开关、快捷命令、手机设备授权、能力插件启停与网络代理偏好的加载、保存与降级处理。
 *
 * 配置位于 Electron userData 目录下的 desktop-config.json。写入采用同目录临时文件加改名替换，
 * 所有读写串行执行；加载时记录文件的标识（mtime 与大小），每次写入前比对，磁盘在加载后被其他
 * 写入者改动过就放弃本次保存，不用过期内容覆盖它。结构损坏先备份再重新开始，暂时读不到时进入
 * 只读降级，避免用空配置覆盖仍然存在的记录。上面列到的偏好、绑定与启停记录都是同一文件里的可选字段，
 * 缺失或非法一律按默认值处理，不参与结构判定，也不改变版本语义；路径归一化在 project-path.ts，切换编排在
 * project-manager.ts，偏好读取在 preferences-manager.ts，窗口状态校正与保存时机在 window-state.ts，
 * 信任决定的探测与启动参数映射在 trust-manager.ts，项目 id 由项目名派生见 project-identity.ts，
 * 旧随机 id 的启动对齐见 project-identity-migration.ts。
 *
 * 项目列表顺序由用户自己维护：加载时保持文件顺序，切换或添加只更新 `lastOpenedAt` 与条目内容，
 * 不把项目重新排序，也不把最近打开的项目顶到最前；只有超出上限时才按 `lastOpenedAt` 淘汰最旧的记录。
 * 快捷命令按作用范围区分全局与项目：移除项目时一并清除该项目范围内的命令，与信任决定同一处置。
 */
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { app } from 'electron'
import { readMemoryToken, writeMemoryToken } from '../../shared-process/memory-token'
import { projectIdForName } from './project-identity'
import { DEFAULT_NOTIFICATIONS, normalizeNotifications, DEFAULT_SUB_AGENT_CONCURRENCY, DEFAULT_SUB_AGENT_MODEL_PREFERENCE, isMarkdownDefaultView, isRightPanelTab, isSubAgentModelPreference, isTerminalLinkOpenMode, isUiFontSize } from '../../shared/preferences-api'
import type { AutoUpdatePreference, ModelDisplayPreference, QuickSendPreference, SubAgentModelPreference, UiPreferences, UiTheme } from '../../shared/preferences-api'
import {
  DEFAULT_FILE_EXCLUDE_PATTERNS,
  DEFAULT_QUICK_SEND_MESSAGES,
  DEFAULT_RIGHT_PANEL_WIDTH,
  MAX_ARTIFACTS_PANEL_SESSIONS,
  MAX_EXPANDED_PROJECTS,
  MAX_FILE_EXCLUDE_PATTERNS,
  MAX_FILE_EXCLUDE_PATTERN_LENGTH,
  isRightPanelWidth,
  normalizeQuickSendMessages
} from '../../shared/preferences-api'
import type { QuickCommand, QuickCommandsPreference } from '../../shared/quick-commands-api'
import {
  MAX_QUICK_COMMAND_ID_LENGTH,
  MAX_QUICK_COMMAND_LABEL_LENGTH,
  MAX_QUICK_COMMAND_PATH_LENGTH,
  MAX_QUICK_COMMAND_TEXT_LENGTH,
  MAX_QUICK_COMMANDS,
  isQuickCommandScope
} from '../../shared/quick-commands-api'
import type { ModelIdentity } from '../../shared/runtime-api'
import type { MemoryPreference } from '../../shared/memory-api'
import { isModelIdentity } from '../../shared/runtime-api'
import type { TrustDecision } from '../../shared/trust-api'
import { isTrustDecision } from '../../shared/trust-api'
import { isProject } from '../../shared/project-api'
import type { Project, ProjectList } from '../../shared/project-api'
import { projectNameFromPath } from '../shared/project-path'
import { isLanStoredDevice, LAN_REMOTE_MAX_DEVICES } from '../../shared/lan-remote-api'
import type { LanStoredDevice } from '../../shared/lan-remote-api'
import { isPluginId, MAX_DISABLED_PLUGINS } from '../../shared/plugin-api'
import { sanitizeNetworkProxyPreference } from '../../shared/network-api'
import type { NetworkProxyPreference } from '../../shared/network-api'

const CONFIG_BASE_NAME = 'desktop-config'
const CONFIG_FILE_NAME = `${CONFIG_BASE_NAME}.json`
/** 配置结构版本；字段含义变化必须显式升级，不静默改写既有文件。 */
const CONFIG_VERSION = 1
/** 最近项目上限；超出按 `lastOpenedAt` 最旧淘汰，避免配置文件无界增长。 */
const MAX_PROJECTS = 50
/** 窗口尺寸的存储边界；只拒绝明显异常的值，实际尺寸下限与显示器上限由 window-state.ts 处理。 */
const MIN_STORED_WINDOW = 320
const MAX_STORED_WINDOW = 20_000

/** 界面偏好默认值；只在字段缺失或非法时使用。 */
export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  sidebarCollapsed: false,
  theme: 'system',
  // 界面字号默认 14px：与既有 text-sm 阶梯一致。
  fontSize: 14,
  expandedProjects: [],
  // 右侧面板默认展开：它是本应用的文件入口，收起后只剩顶部栏一个开关，默认藏起来等于没有；折叠状态会被记住。
  rightPanelOpen: true,
  rightPanelWidth: DEFAULT_RIGHT_PANEL_WIDTH,
  rightPanelTab: 'files',
  // Markdown 默认进预览：打开文件的主要目的是阅读，需要改结构时再切到源码。
  markdownDefaultView: 'preview',
  // 终端点击链接默认每次弹窗询问选择。
  terminalLinkOpenMode: 'ask',
  // 右侧文件树默认过滤隐藏项。
  showHiddenFiles: false,
  fileExcludePatterns: DEFAULT_FILE_EXCLUDE_PATTERNS,
  // 合入后默认清理工作树：与既有合入弹窗的默认勾选一致，不改变已有行为；弹窗里仍可改。
  gitAutoCleanWorktreeOnMerge: true,
  // 删除会话时只清理无未提交改动的关联工作树，默认开启以免残留堆积。
  gitAutoCleanWorktreeOnSessionDelete: true,
  // 工作过程默认收起以突出最终回答，可在设置中改为默认展开。
  notifications: DEFAULT_NOTIFICATIONS,
  defaultExpandProcess: false,
  // 会话快照面板的开合记录：空数组即所有会话都按默认收起。
  artifactsPanelOpenBySession: []
}

/** 窗口状态默认值；位置为 null 表示交给窗口自行居中。 */
export const DEFAULT_WINDOW_STATE: WindowState = {
  width: 1120,
  height: 820,
  x: null,
  y: null,
  maximized: false
}

/** 窗口尺寸、位置与最大化状态；`x` 与 `y` 必须同时有效才作为可恢复位置。 */
export interface WindowState {
  readonly width: number
  readonly height: number
  readonly x: number | null
  readonly y: number | null
  readonly maximized: boolean
}

interface StoredConfig {
  readonly version: number
  readonly projects: readonly Project[]
  readonly currentProjectId: string | null
  readonly ui: UiPreferences
  readonly window: WindowState
  /** 可选字段：键是项目规范路径，值是 Desktop 侧保存的信任决定；缺失或非法按无决定处理。 */
  readonly projectTrust: Record<string, TrustDecision>
  /**
   * 可选字段：安装级 UUID。只用于需要 device id 的供应商登录（如 ChatGPT 账户登录），
   * 不是凭据；与 Pi 自己保存在 settings.json 里的值互不影响。缺失或非法按无值处理。
   */
  readonly authDeviceId: string | null
  /** 对话页模型切换器里要隐藏的模型；缺失或非法时不做过滤。 */
  readonly hiddenModels: readonly ModelIdentity[]
  /** 子代理模型和思考程度的默认值；缺省时跟随当前会话模型，档位由 Pi 决定。 */
  readonly subAgentModelPreference: SubAgentModelPreference
  /** 快捷发送下拉里的短语；缺失、非法或规范化后为空时回落默认列表。 */
  readonly quickSendMessages: readonly string[]
  /** 快捷命令清单；缺失或非法条目逐条丢弃，缺失字段按空清单处理。 */
  readonly quickCommands: readonly QuickCommand[]
  /** 可选字段：扩展自动更新开关；缺失或非法按关闭处理。 */
  readonly extensionAutoUpdate: boolean
  /** 可选字段：用户级全局记忆开关；缺失或非法按开启处理，显式关闭保留。 */
  readonly memoryEnabled: boolean
  /** 可选字段：记忆服务器连接；缺失或非法按未配置处理。令牌不落盘，只存用户级令牌文件。 */
  readonly memoryApi: { readonly url: string } | null
  /** 手机设备保存身份记录与高熵凭证摘要，不保存 Cookie 原文。 */
  readonly lanDevices: readonly LanStoredDevice[]
  /** 可选字段：被停用的能力插件标识；缺失或非法条目逐条丢弃，缺失字段按全部启用处理。 */
  readonly disabledPlugins: readonly string[]
  /** 可选字段：网络代理偏好；缺失或非法字段按默认与逐项过滤处理，手动模式无有效地址时回落自动。 */
  readonly networkProxy: NetworkProxyPreference
}

/** 落盘载荷；未显式更新的可选字段保留当前值，避免其他配置写入将它们清除。 */
interface PersistPayload {
  readonly projects: readonly Project[]
  readonly currentProjectId: string | null
  readonly ui: UiPreferences
  readonly windowState: WindowState
  readonly projectTrust: Record<string, TrustDecision>
  readonly authDeviceId: string | null
  /** 未显式更新时保留当前值，避免其他配置写入将展示偏好清除。 */
  readonly hiddenModels?: readonly ModelIdentity[]
  /** 未显式更新时保留当前值，避免其他配置写入将子代理模型策略清除。 */
  readonly subAgentModelPreference?: SubAgentModelPreference
  /** 未显式更新时保留当前值，避免其他配置写入将快捷发送短语清除。 */
  readonly quickSendMessages?: readonly string[]
  /** 未显式更新时保留当前值，避免其他配置写入将快捷命令清除。 */
  readonly quickCommands?: readonly QuickCommand[]
  /** 未显式更新时保留当前值，避免其他配置写入将自动更新开关复位。 */
  readonly extensionAutoUpdate?: boolean
  /** 未显式更新时保留当前值，避免其他配置写入将记忆开关复位。 */
  readonly memoryEnabled?: boolean
  /** 未显式更新时保留当前值，避免其他配置写入把记忆服务器连接清除。 */
  readonly memoryApi?: { readonly url: string } | null
  readonly lanDevices?: readonly LanStoredDevice[]
  /** 未显式更新时保留当前值，避免其他配置写入把插件启停状态复位。 */
  readonly disabledPlugins?: readonly string[]
  /** 未显式更新时保留当前值，避免其他配置写入把网络代理设置复位。 */
  readonly networkProxy?: NetworkProxyPreference
}

/** 配置写入失败；由调用方映射为 `PROJECT_STORAGE_FAILED` 或通用内部错误。 */
export class DesktopConfigStorageError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 配置内存读取与返回都给出独立副本，调用方不能改动内部状态。 */
function cloneNetworkProxyPreference(value: NetworkProxyPreference): NetworkProxyPreference {
  return { mode: value.mode, proxyUrl: value.proxyUrl, noProxy: [...value.noProxy] }
}

/**
 * 只挑当前契约里的字段再校验：旧配置里的按任务类型覆盖会被丢弃，
 * 已保存的默认模型、档位与并发数保留，不因多出未知字段整份回落默认。
 */
function sanitizeSubAgentModelPreference(value: unknown): SubAgentModelPreference {
  const candidate = isRecord(value) ? {
    defaultModel: value.defaultModel ?? null,
    defaultThinkingLevel: value.defaultThinkingLevel ?? null,
    maxConcurrentSubAgents: value.maxConcurrentSubAgents ?? DEFAULT_SUB_AGENT_CONCURRENCY
  } : null
  const preference = isSubAgentModelPreference(candidate) ? candidate : DEFAULT_SUB_AGENT_MODEL_PREFERENCE
  return {
    defaultModel: preference.defaultModel === null ? null : { ...preference.defaultModel },
    defaultThinkingLevel: preference.defaultThinkingLevel,
    maxConcurrentSubAgents: preference.maxConcurrentSubAgents
  }
}

/** 设备记录独立降级为空授权；重复身份或摘要不保留，避免损坏配置扩大授权。 */function sanitizeLanDevices(value: unknown): LanStoredDevice[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const devices: LanStoredDevice[] = []
  for (const entry of value) {
    if (!isLanStoredDevice(entry) || seen.has(entry.id) || seen.has(entry.tokenHash)) continue
    seen.add(entry.id); seen.add(entry.tokenHash)
    devices.push({ id: entry.id, name: entry.name, tokenHash: entry.tokenHash,
      createdAt: entry.createdAt, expiresAt: entry.expiresAt })
    if (devices.length >= LAN_REMOTE_MAX_DEVICES) break
  }
  return devices
}

/**
 * 插件停用记录逐条过滤：只接受合格式标识并去重，未知标识保留——它可能是暂时不可用的内置插件，
 * 装配期本就会忽略，删掉反而会在插件恢复后悄悄变回启用。
 */
function sanitizeDisabledPlugins(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const ids: string[] = []
  for (const entry of value) {
    if (!isPluginId(entry) || seen.has(entry)) continue
    seen.add(entry)
    ids.push(entry)
    if (ids.length >= MAX_DISABLED_PLUGINS) break
  }
  return ids
}

function isMissingFile(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  return (error as NodeJS.ErrnoException).code === 'ENOENT'
}

/** 主题字段缺失或非法时单独回退，不影响其他已保存的界面偏好。 */
function sanitizeTheme(value: unknown): UiTheme {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
}

function sanitizeUiPreferences(value: unknown): UiPreferences {
  if (!isRecord(value)) return DEFAULT_UI_PREFERENCES
  return {
    sidebarCollapsed: typeof value.sidebarCollapsed === 'boolean'
      ? value.sidebarCollapsed
      : DEFAULT_UI_PREFERENCES.sidebarCollapsed,
    theme: sanitizeTheme(value.theme),
    fontSize: isUiFontSize(value.fontSize)
      ? value.fontSize
      : DEFAULT_UI_PREFERENCES.fontSize,
    expandedProjects: sanitizeExpandedProjects(value.expandedProjects),
    rightPanelOpen: typeof value.rightPanelOpen === 'boolean'
      ? value.rightPanelOpen
      : DEFAULT_UI_PREFERENCES.rightPanelOpen,
    rightPanelWidth: isRightPanelWidth(value.rightPanelWidth)
      ? value.rightPanelWidth
      : DEFAULT_UI_PREFERENCES.rightPanelWidth,
    rightPanelTab: isRightPanelTab(value.rightPanelTab)
      ? value.rightPanelTab
      : DEFAULT_UI_PREFERENCES.rightPanelTab,
    markdownDefaultView: isMarkdownDefaultView(value.markdownDefaultView)
      ? value.markdownDefaultView
      : DEFAULT_UI_PREFERENCES.markdownDefaultView,
    terminalLinkOpenMode: isTerminalLinkOpenMode(value.terminalLinkOpenMode)
      ? value.terminalLinkOpenMode
      : DEFAULT_UI_PREFERENCES.terminalLinkOpenMode,
    showHiddenFiles: typeof value.showHiddenFiles === 'boolean'
      ? value.showHiddenFiles
      : DEFAULT_UI_PREFERENCES.showHiddenFiles,
    fileExcludePatterns: sanitizeFileExcludePatterns(value.fileExcludePatterns),
    gitAutoCleanWorktreeOnMerge: typeof value.gitAutoCleanWorktreeOnMerge === 'boolean'
      ? value.gitAutoCleanWorktreeOnMerge
      : DEFAULT_UI_PREFERENCES.gitAutoCleanWorktreeOnMerge,
    gitAutoCleanWorktreeOnSessionDelete: typeof value.gitAutoCleanWorktreeOnSessionDelete === 'boolean'
      ? value.gitAutoCleanWorktreeOnSessionDelete
      : DEFAULT_UI_PREFERENCES.gitAutoCleanWorktreeOnSessionDelete,
    notifications: normalizeNotifications(value.notifications),
    defaultExpandProcess: typeof value.defaultExpandProcess === 'boolean'
      ? value.defaultExpandProcess
      : DEFAULT_UI_PREFERENCES.defaultExpandProcess,
    artifactsPanelOpenBySession: sanitizeArtifactsPanelOpen(value.artifactsPanelOpenBySession)
  }
}

/**
 * 会话快照面板开合清洗：只保留非空键与布尔值，同一会话只留最后一条，并截到上限；
 * 缺失或非数组时回退到空记录（全部会话按收起处理）。
 */
function sanitizeArtifactsPanelOpen(value: unknown): readonly { readonly sessionKey: string; readonly open: boolean }[] {
  if (!Array.isArray(value)) return DEFAULT_UI_PREFERENCES.artifactsPanelOpenBySession
  const accepted = new Map<string, boolean>()
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) continue
    const record = entry as Record<string, unknown>
    const sessionKey = record.sessionKey
    const open = record.open
    if (typeof sessionKey !== 'string' || sessionKey === '' || typeof open !== 'boolean') continue
    accepted.delete(sessionKey)
    accepted.set(sessionKey, open)
  }
  return [...accepted.entries()]
    .slice(-MAX_ARTIFACTS_PANEL_SESSIONS)
    .map(([sessionKey, open]) => ({ sessionKey, open }))
}

/**
 * 文件排除/隐藏规则列表清洗：只保留非空合法字符串，去重并截断到上限；
 * 缺失或非数组时回退到默认排除规则。
 */
function sanitizeFileExcludePatterns(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return DEFAULT_UI_PREFERENCES.fileExcludePatterns
  const accepted: string[] = []
  const seen = new Set<string>()
  for (const entry of value) {
    if (typeof entry !== 'string') continue
    const trimmed = entry.trim()
    if (trimmed === '' || trimmed.length > MAX_FILE_EXCLUDE_PATTERN_LENGTH || seen.has(trimmed)) continue
    seen.add(trimmed)
    accepted.push(trimmed)
    if (accepted.length >= MAX_FILE_EXCLUDE_PATTERNS) break
  }
  return accepted
}

/**
 * 侧栏展开的项目路径：只接受绝对路径字符串，去重并截断到上限；
 * 单个非法条目丢弃，不影响其他记录，也不影响其他界面偏好字段。
 */
function sanitizeExpandedProjects(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const accepted: string[] = []
  const seen = new Set<string>()
  for (const entry of value) {
    if (typeof entry !== 'string' || !isAbsolute(entry) || seen.has(entry)) continue
    seen.add(entry)
    accepted.push(entry)
    if (accepted.length >= MAX_EXPANDED_PROJECTS) break
  }
  return accepted
}

/** 只接受绝对路径键与合法决定值；单个非法条目丢弃，不影响其他记录。 */
function sanitizeProjectTrust(value: unknown): Record<string, TrustDecision> {
  if (!isRecord(value)) return {}
  const decisions: Record<string, TrustDecision> = {}
  for (const [key, entry] of Object.entries(value)) {
    if (!isAbsolute(key) || !isTrustDecision(entry)) continue
    decisions[key] = entry
  }
  return decisions
}

/** 安装级 UUID 的接受形状；只接受标准 UUID，其他取值一律按无值处理。 */
const AUTH_DEVICE_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu

function sanitizeAuthDeviceId(value: unknown): string | null {
  return typeof value === 'string' && AUTH_DEVICE_ID_PATTERN.test(value) ? value.toLowerCase() : null
}

/** 隐藏的模型：逐项复用模型身份校验，按 provider + modelId 去重后截断到上限。 */
const MAX_HIDDEN_MODELS = 4096

function sanitizeHiddenModels(value: unknown): ModelIdentity[] {
  if (!Array.isArray(value)) return []
  const accepted: ModelIdentity[] = []
  const seen = new Set<string>()
  for (const entry of value) {
    if (!isModelIdentity(entry)) continue
    const key = `${entry.provider}\u0000${entry.modelId}`
    if (seen.has(key)) continue
    seen.add(key)
    accepted.push({ provider: entry.provider, modelId: entry.modelId })
    if (accepted.length >= MAX_HIDDEN_MODELS) break
  }
  return accepted
}

/**
 * 快捷发送短语：复用共享规范化（换行保留、行内空白折叠、去重与单条截断），
 * 数量不设上限；规范化后为空时回落默认列表，因此下拉永远不会没有候选。
 */
function sanitizeQuickSendMessages(value: unknown): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_QUICK_SEND_MESSAGES]
  const messages = normalizeQuickSendMessages(value)
  return messages.length === 0 ? [...DEFAULT_QUICK_SEND_MESSAGES] : messages
}

/**
 * 快捷命令：逐条校验并规范化，非法条目单独丢弃，不影响其余命令。
 * 标签折叠空白后截断，命令文本只 trim 与截断（保留内部换行，多行命令按原样写入终端）；
 * 标签或命令文本为空、项目范围缺少绝对路径的条目一律丢弃；标识缺失或重复时重新生成，
 * 保证清单里的 id 唯一有效，页面不必依赖主进程回填。
 */
function sanitizeQuickCommands(value: unknown): QuickCommand[] {
  if (!Array.isArray(value)) return []

  const accepted: QuickCommand[] = []
  const seen = new Set<string>()
  for (const entry of value) {
    if (!isRecord(entry)) continue
    const label = typeof entry.label === 'string'
      ? entry.label.replace(/\s+/gu, ' ').trim().slice(0, MAX_QUICK_COMMAND_LABEL_LENGTH)
      : ''
    const command = typeof entry.command === 'string'
      ? entry.command.trim().slice(0, MAX_QUICK_COMMAND_TEXT_LENGTH)
      : ''
    if (label === '' || command === '') continue
    const scope = isQuickCommandScope(entry.scope) ? entry.scope : 'global'
    const projectPath = scope === 'project' && typeof entry.projectPath === 'string'
      && entry.projectPath.length <= MAX_QUICK_COMMAND_PATH_LENGTH && isAbsolute(entry.projectPath)
      ? entry.projectPath
      : null
    if (scope === 'project' && projectPath === null) continue
    const stored = typeof entry.id === 'string' ? entry.id : ''
    const id = stored !== '' && stored.length <= MAX_QUICK_COMMAND_ID_LENGTH && !seen.has(stored)
      ? stored
      : randomUUID()
    seen.add(id)
    accepted.push({ id, label, command, appendEnter: entry.appendEnter !== false, scope, projectPath })
    if (accepted.length >= MAX_QUICK_COMMANDS) break
  }
  return accepted
}

/** 尺寸非法回落到默认值；位置缺失或非法一律丢弃，不猜测部分坐标。 */
function sanitizeWindowState(value: unknown): WindowState {
  if (!isRecord(value)) return DEFAULT_WINDOW_STATE

  const width = readDimension(value.width, DEFAULT_WINDOW_STATE.width)
  const height = readDimension(value.height, DEFAULT_WINDOW_STATE.height)
  const x = readCoordinate(value.x)
  const y = readCoordinate(value.y)
  const hasPosition = x !== null && y !== null
  return {
    width,
    height,
    x: hasPosition ? x : null,
    y: hasPosition ? y : null,
    maximized: value.maximized === true
  }
}

function readDimension(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) return fallback
  if (value < MIN_STORED_WINDOW || value > MAX_STORED_WINDOW) return fallback
  return value
}

function readCoordinate(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null
  if (value < -MAX_STORED_WINDOW || value > MAX_STORED_WINDOW) return null
  return value
}

/** 按 key 去重，保留文件中先出现的那条；顺序即用户维护的展示顺序，不按时间重排。 */
function dedupeKeepingFirst(projects: readonly Project[], keyOf: (project: Project) => string): Project[] {
  const seen = new Set<string>()
  const kept: Project[] = []
  for (const project of projects) {
    const key = keyOf(project)
    if (seen.has(key)) continue
    seen.add(key)
    kept.push(project)
  }
  return kept
}

/**
 * 超出上限时按 `lastOpenedAt` 淘汰最旧的记录，但保留剩余条目的原有顺序：
 * 上限是存储保护，不是排序依据。
 */
function trimProjects(projects: readonly Project[]): Project[] {
  if (projects.length <= MAX_PROJECTS) return [...projects]
  const kept = new Set(
    [...projects]
      .sort((left, right) => right.lastOpenedAt - left.lastOpenedAt)
      .slice(0, MAX_PROJECTS)
      .map((project) => project.id)
  )
  return projects.filter((project) => kept.has(project.id))
}

export class DesktopConfigStore {
  /** 读写串行队列：并发的选择动作不会互相覆盖内存状态或文件内容。 */
  private queue: Promise<unknown> = Promise.resolve()
  private loaded = false
  private readOnly = false
  private notice: string | null = null
  private projects: Project[] = []
  private currentProjectId: string | null = null
  private ui: UiPreferences = DEFAULT_UI_PREFERENCES
  private hiddenModels: ModelIdentity[] = []
  private subAgentModelPreference: SubAgentModelPreference = sanitizeSubAgentModelPreference(DEFAULT_SUB_AGENT_MODEL_PREFERENCE)
  private quickSendMessages: string[] = [...DEFAULT_QUICK_SEND_MESSAGES]
  private quickCommands: QuickCommand[] = []
  private extensionAutoUpdate = false
  /** 记忆开关默认开启：它是内置特性，用户可在设置页显式关闭。 */
  private memoryEnabled = true
  /** 记忆服务器连接：默认未配置，远程模式是桌面唯一权威路径，缺失时记忆明确不可用。令牌只存用户级令牌文件。 */
  private memoryApi: { url: string } | null = null
  private lanDevices: LanStoredDevice[] = []
  /** 被停用的能力插件：默认全部启用，停用是用户显式动作，不由程序替用户关闭。 */
  private disabledPlugins: string[] = []
  /** 网络代理偏好：默认自动检测；手动地址与不走代理列表即便切到其他模式也保留，便于切回。 */
  private networkProxy: NetworkProxyPreference = { mode: 'auto', proxyUrl: '', noProxy: [] }
  private windowState: WindowState = DEFAULT_WINDOW_STATE
  private projectTrust: Record<string, TrustDecision> = {}
  /** 磁盘上的安装级 UUID；只在配置里保存过一次后才有值。 */
  private storedAuthDeviceId: string | null = null
  /** 本次运行使用的安装级 UUID；尚未落盘时也保持同一个值。 */
  private authDeviceId: string | null = null
  /**
   * 加载时磁盘上这份配置的标识（mtime 与大小）；null 表示加载时文件不存在。
   * 写入前用它发现「另一个写入者在我们加载后改过这份配置」，避免用过期内容覆盖磁盘。
   */
  private loadedStamp: string | null = null

  /** 读取列表与当前项目；首次调用从磁盘加载，之后返回内存状态。 */
  list(): Promise<ProjectList> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.snapshot()
    })
  }

  /**
   * 待对齐的项目身份：已有项目的 id 与按名称派生的值不一致时列出映射。
   * 只读、不写盘；调用方先迁移记忆归属，成功后再用 `applyIdentityChanges` 回写。
   */
  identityChanges(): Promise<readonly { id: string; name: string; next: string }[]> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.projects
        .map(project => ({ id: project.id, name: project.name, next: projectIdForName(project.name) }))
        .filter(change => change.id !== change.next)
    })
  }

  /** 按启动对齐的映射改写项目 id；只动 id 与当前项目指针，其余字段与顺序保持不变。 */
  applyIdentityChanges(changes: readonly { id: string; next: string }[]): Promise<ProjectList> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (changes.length === 0) return this.snapshot()
      const mapping = new Map(changes.map(change => [change.id, change.next]))
      const projects = this.projects.map(project => {
        const next = mapping.get(project.id)
        return next === undefined ? project : { ...project, id: next }
      })
      const currentProjectId = this.currentProjectId === null
        ? null
        : (mapping.get(this.currentProjectId) ?? this.currentProjectId)
      if (!this.readOnly) {
        await this.persist({
          projects,
          currentProjectId,
          ui: this.ui,
          windowState: this.windowState,
          projectTrust: this.projectTrust,
          authDeviceId: this.deviceIdForPersist()
        })
      }
      this.projects = projects
      this.currentProjectId = currentProjectId
      return this.snapshot()
    })
  }

  /**
   * 把归一化后的目录设为当前项目并保存；已有记录原位更新，新项目追加到列表末尾。
   * 切换不重排列表：项目顺序由用户在侧栏里自行维护，最近打开的项目不会被顶到最前。
   * 只读降级时只更新本次运行的内存状态；保存失败保持内存状态不变。
   */
  selectProject(
    projectPath: string,
    name: string,
    trustDecision?: TrustDecision
  ): Promise<ProjectList> {
    return this.enqueue(async () => {
      await this.loadFromDisk()

      const existing = this.projects.find((project) => project.path === projectPath)
      const record: Project = {
        // 已有项目沿用磁盘上的 ID；新项目按名称派生，使同一项目跨机器、跨 userData 共用一份身份。
        id: existing?.id ?? projectIdForName(name),
        name,
        path: projectPath,
        lastOpenedAt: Date.now()
      }
      const projects = trimProjects(existing === undefined
        ? [...this.projects, record]
        : this.projects.map((project) => (project.path === projectPath ? record : project)))
      const projectTrust = trustDecision === undefined
        ? this.projectTrust
        : { ...this.projectTrust, [projectPath]: trustDecision }
      if (!this.readOnly) {
        await this.persist({
          projects,
          currentProjectId: record.id,
          ui: this.ui,
          windowState: this.windowState,
          projectTrust,
          authDeviceId: this.deviceIdForPersist()
        })
      }

      this.projects = projects
      this.currentProjectId = record.id
      this.projectTrust = projectTrust
      return this.snapshot()
    })
  }

  /** 从 Desktop 列表移除项目记录，不访问或删除项目目录；同时清除当前选择与该路径的信任决定。 */
  removeProject(projectId: string): Promise<ProjectList> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      const removed = this.projects.find((project) => project.id === projectId)
      if (removed === undefined) return this.snapshot()

      const projects = this.projects.filter((project) => project.id !== projectId)
      const currentProjectId = this.currentProjectId === projectId ? null : this.currentProjectId
      const projectTrust = { ...this.projectTrust }
      delete projectTrust[removed.path]
      // 项目级命令随项目一起清除：范围键就是项目路径，留着的记录不会再被任何项目命中。
      const quickCommands = this.quickCommands.filter(
        (command) => command.scope !== 'project' || command.projectPath !== removed.path
      )
      if (!this.readOnly) {
        await this.persist({
          projects,
          currentProjectId,
          ui: this.ui,
          windowState: this.windowState,
          projectTrust,
          authDeviceId: this.deviceIdForPersist(),
          quickCommands
        })
      }

      this.projects = projects
      this.currentProjectId = currentProjectId
      this.projectTrust = projectTrust
      this.quickCommands = quickCommands
      return this.snapshot()
    })
  }

  /** 读取界面偏好；首次调用从磁盘加载。 */
  readUiPreferences(): Promise<UiPreferences> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.ui
    })
  }

  private readonly notificationListeners = new Set<(prefs: UiPreferences['notifications']) => void>()

  /** 在偏好落地后通知系统展示层，失败的写入不触发。 */
  onNotificationPreferences(listener: (prefs: UiPreferences['notifications']) => void): () => void {
    this.notificationListeners.add(listener)
    return () => this.notificationListeners.delete(listener)
  }

  /** 保存界面偏好；只读降级时只更新内存状态，不写文件。 */
  saveUiPreferences(ui: UiPreferences): Promise<UiPreferences> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (!this.readOnly) {
        await this.persist({
          projects: this.projects,
          currentProjectId: this.currentProjectId,
          ui,
          windowState: this.windowState,
          projectTrust: this.projectTrust,
          authDeviceId: this.deviceIdForPersist()
        })
      }
      const changed = JSON.stringify(this.ui.notifications) !== JSON.stringify(ui.notifications)
      this.ui = ui
      if (changed) {
        for (const listener of this.notificationListeners) {
          try { listener(ui.notifications) } catch { console.warn('无法刷新通知偏好') }
        }
      }
      return this.ui
    })
  }

  /** 读取对话页模型展示偏好；返回副本，空列表表示全部显示。 */
  readModelDisplay(): Promise<ModelDisplayPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return { hiddenModels: [...this.hiddenModels] }
    })
  }

  /** 展示偏好保存成功后才提交；只读降级不能假称已保存。 */
  saveModelDisplay(preference: ModelDisplayPreference): Promise<ModelDisplayPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，对话页模型展示偏好未保存。')
      }
      const next = sanitizeHiddenModels(preference.hiddenModels)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        hiddenModels: next
      })
      this.hiddenModels = next
      return { hiddenModels: [...next] }
    })
  }

  /** 读取子代理策略副本；缺失或非法时跟随当前会话模型，档位由 Pi 决定。 */
  readSubAgentModelPreference(): Promise<SubAgentModelPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return sanitizeSubAgentModelPreference(this.subAgentModelPreference)
    })
  }

  /** 保存子代理模型策略；只影响新建或重新加载后的 SDK 会话。 */
  saveSubAgentModelPreference(preference: SubAgentModelPreference): Promise<SubAgentModelPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) throw new DesktopConfigStorageError('本地配置处于只读状态，子代理模型策略未保存。')
      const next = sanitizeSubAgentModelPreference(preference)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        subAgentModelPreference: next
      })
      this.subAgentModelPreference = next
      return sanitizeSubAgentModelPreference(next)
    })
  }

  /** 读取快捷发送短语；返回副本，缺失或非法时为默认列表。 */
  readQuickSend(): Promise<QuickSendPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return { messages: [...this.quickSendMessages] }
    })
  }

  /** 快捷发送短语保存成功后才提交；只读降级不能假称已保存。 */
  saveQuickSend(preference: QuickSendPreference): Promise<QuickSendPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，快捷发送短语未保存。')
      }
      const next = sanitizeQuickSendMessages(preference.messages)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        quickSendMessages: next
      })
      this.quickSendMessages = next
      return { messages: [...next] }
    })
  }

  /** 读取快捷命令清单；返回副本，缺失或非法条目已被过滤。 */
  readQuickCommands(): Promise<QuickCommandsPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return { commands: this.quickCommands.map((command) => ({ ...command })) }
    })
  }

  /** 快捷命令保存成功后才提交；只读降级不能假称已保存。 */
  saveQuickCommands(preference: QuickCommandsPreference): Promise<QuickCommandsPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，快捷命令未保存。')
      }
      const next = sanitizeQuickCommands(preference.commands)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        quickCommands: next
      })
      this.quickCommands = next
      return { commands: next.map((command) => ({ ...command })) }
    })
  }

  /** 读取扩展自动更新开关；缺失或非法时为关闭。 */
  readExtensionAutoUpdate(): Promise<AutoUpdatePreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return { enabled: this.extensionAutoUpdate }
    })
  }

  /** 自动更新开关保存成功后才提交；只读降级不能假称已保存。 */
  saveExtensionAutoUpdate(preference: AutoUpdatePreference): Promise<AutoUpdatePreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，扩展自动更新开关未保存。')
      }
      const next = preference.enabled === true
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        extensionAutoUpdate: next
      })
      this.extensionAutoUpdate = next
      return { enabled: next }
    })
  }

  /** 读取记忆开关；缺失或非法时为开启。 */
  readMemoryEnabled(): Promise<MemoryPreference> {    return this.enqueue(async () => {
      await this.loadFromDisk()
      return { enabled: this.memoryEnabled }
    })
  }

  /** 记忆开关保存成功后才提交；只读降级不能假称已保存。 */
  saveMemoryEnabled(preference: MemoryPreference): Promise<MemoryPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，记忆开关未保存。')
      }
      const next = preference.enabled === true
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        memoryEnabled: next
      })
      this.memoryEnabled = next
      return { enabled: next }
    })
  }

  /** 读取记忆服务器连接：地址来自本配置，令牌来自用户级令牌文件；任一缺失按未配置处理。 */
  readMemoryApi(): Promise<{ url: string; token: string } | null> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.memoryApi === null) return null
      const token = readMemoryToken()
      return token === '' ? null : { url: this.memoryApi.url, token }
    })
  }

  /** 服务器连接保存成功后才提交；`null` 表示清除配置。只读降级不能假称已保存。 */
  saveMemoryApi(connection: { url: string; token: string } | null): Promise<{ url: string; token: string } | null> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，服务器连接未保存。')
      }
      const next = connection === null ? null : { url: connection.url.trim() }
      // 令牌只落用户级令牌文件：配置里保存地址，避免凭据随配置备份与同步外泄。
      // 空令牌不覆盖共用文件，否则会连带清掉其他宿主正在使用的凭据。
      if (connection !== null && connection.token.trim() !== '') writeMemoryToken(connection.token)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        memoryApi: next
      })
      this.memoryApi = next
      return next === null ? null : { url: next.url, token: connection?.token ?? '' }
    })
  }

  /** 读取网络代理偏好；返回副本，缺失或非法字段按默认与逐项过滤处理。 */
  readNetworkProxy(): Promise<NetworkProxyPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return cloneNetworkProxyPreference(this.networkProxy)
    })
  }

  /** 网络代理偏好保存成功后才提交；只读降级不能假称已保存。 */
  saveNetworkProxy(preference: NetworkProxyPreference): Promise<NetworkProxyPreference> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，网络代理设置未保存。')
      }
      const next = sanitizeNetworkProxyPreference(preference)
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        networkProxy: next
      })
      this.networkProxy = cloneNetworkProxyPreference(next)
      return cloneNetworkProxyPreference(next)
    })
  }

  /** 读取被停用的能力插件标识；缺失或非法条目逐条丢弃，缺失字段按全部启用处理。 */
  readDisabledPlugins(): Promise<readonly string[]> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return [...this.disabledPlugins]
    })
  }

  /** 插件停用记录保存成功后才提交；只读降级不能假称已保存。 */
  saveDisabledPlugins(ids: readonly string[]): Promise<readonly string[]> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) {
        throw new DesktopConfigStorageError('本地配置处于只读状态，插件启停状态未保存。')
      }
      const next = sanitizeDisabledPlugins([...ids])
      await this.persist({
        projects: this.projects,
        currentProjectId: this.currentProjectId,
        ui: this.ui,
        windowState: this.windowState,
        projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(),
        disabledPlugins: next
      })
      this.disabledPlugins = next
      return [...next]
    })
  }

  /** 设备身份通过同一配置队列读取；不把可变记录交给调用方。 */
  readLanDevices(): Promise<readonly LanStoredDevice[]> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.lanDevices.map(device => ({ ...device }))
    })
  }

  /** 授权必须持久化成功才生效；只读降级不能签发只在内存里存在的设备身份。 */
  saveLanDevices(devices: readonly LanStoredDevice[]): Promise<void> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.readOnly) throw new DesktopConfigStorageError('本地配置处于只读状态，设备授权未保存。')
      if (devices.length > LAN_REMOTE_MAX_DEVICES || !devices.every(isLanStoredDevice)
        || new Set(devices.map(device => device.id)).size !== devices.length
        || new Set(devices.map(device => device.tokenHash)).size !== devices.length) {
        throw new DesktopConfigStorageError('局域网设备记录无效。')
      }
      const next = devices.map(device => ({ ...device }))
      await this.persist({ projects: this.projects, currentProjectId: this.currentProjectId,
        ui: this.ui, windowState: this.windowState, projectTrust: this.projectTrust,
        authDeviceId: this.deviceIdForPersist(), lanDevices: next })
      this.lanDevices = next
    })
  }

  /** 读取窗口状态；首次调用从磁盘加载，尺寸与位置的可用性校正由 window-state.ts 完成。 */
  readWindowState(): Promise<WindowState> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.windowState
    })
  }

  /** 保存窗口状态；只读降级时只更新内存状态，不写文件。 */
  saveWindowState(windowState: WindowState): Promise<void> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (!this.readOnly) {
        await this.persist({
          projects: this.projects,
          currentProjectId: this.currentProjectId,
          ui: this.ui,
          windowState,
          projectTrust: this.projectTrust,
          authDeviceId: this.deviceIdForPersist()
        })
      }
      this.windowState = windowState
    })
  }

  /** 读取项目的信任决定；首次调用从磁盘加载。项目路径规范化由调用方负责。 */
  readTrustDecision(projectPath: string): Promise<TrustDecision | null> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      return this.projectTrust[projectPath] ?? null
    })
  }

  /**
   * 保存、更新或清除（decision 为 null）项目的信任决定；只读降级时只更新内存状态，不写文件。
   * 键使用调用方传入的规范化路径，与其他字段共用同一份文件与写入队列。
   */
  saveTrustDecision(projectPath: string, decision: TrustDecision | null): Promise<void> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      const next: Record<string, TrustDecision> = { ...this.projectTrust }
      if (decision === null) delete next[projectPath]
      else next[projectPath] = decision
      if (!this.readOnly) {
        await this.persist({
          projects: this.projects,
          currentProjectId: this.currentProjectId,
          ui: this.ui,
          windowState: this.windowState,
          projectTrust: next,
          authDeviceId: this.deviceIdForPersist()
        })
      }
      this.projectTrust = next
    })
  }

  /**
   * 读取安装级 UUID；首次调用生成一个并尽力落盘。
   * 配置只读降级时只保存在本次运行内存中（本次运行内保持不变），下次启动会重新生成；
   * 它不是凭据，也不与 Pi 自己保存在 settings.json 里的 device id 共享。
   */
  getOrCreateAuthDeviceId(): Promise<string | null> {
    return this.enqueue(async () => {
      await this.loadFromDisk()
      if (this.authDeviceId !== null) return this.authDeviceId
      if (this.storedAuthDeviceId !== null) {
        this.authDeviceId = this.storedAuthDeviceId
        return this.authDeviceId
      }

      const generated = randomUUID()
      this.authDeviceId = generated
      if (!this.readOnly) {
        try {
          await this.persist({
            projects: this.projects,
            currentProjectId: this.currentProjectId,
            ui: this.ui,
            windowState: this.windowState,
            projectTrust: this.projectTrust,
            authDeviceId: generated
          })
          this.storedAuthDeviceId = generated
        } catch {
          // 落盘失败不影响本次运行使用同一个已生成的值。
        }
      }
      return this.authDeviceId
    })
  }

  /** 落盘时使用的安装级 UUID：优先用本次运行的值，其次用磁盘上已有的值。 */
  private deviceIdForPersist(): string | null {
    return this.authDeviceId ?? this.storedAuthDeviceId
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task)
    // 前一次失败不能阻断后续操作；错误由各自调用方处理。
    this.queue = run.then(() => undefined, () => undefined)
    return run
  }

  /** 内存快照；不触发磁盘读取，供同一进程内的其他主进程模块读取当前项目。 */
  getState(): ProjectList {
    return this.snapshot()
  }

  private snapshot(): ProjectList {
    return {
      projects: [...this.projects],
      currentProjectId: this.currentProjectId,
      storageNotice: this.notice
    }
  }

  /** 首次加载后缓存；不存在的文件按空配置处理，且不创建文件。 */
  private async loadFromDisk(): Promise<void> {
    if (this.loaded) return
    this.loaded = true

    const file = this.filePath()
    let text: string
    try {
      text = await readFile(file, 'utf8')
    } catch (error) {
      if (isMissingFile(error)) {
        this.loadedStamp = null
        return
      }
      // 权限、占用或 IO 故障：保留原文件，本次运行不写任何配置。
      this.readOnly = true
      this.notice = '本地项目配置暂时无法读取，本次运行不会保存项目选择。'
      return
    }

    const parsed = this.parseConfig(text)
    if (parsed === null) {
      const backup = await this.quarantine(file)
      if (backup === null) {
        this.readOnly = true
        this.notice = '本地项目配置无法解析且备份失败，本次运行不会保存项目选择。'
        return
      }
      this.notice = `本地项目配置无法解析，已备份为 ${backup} 并重新开始。`
      // 原文件已被改名，接下来的第一次保存是从空配置重建，不按覆盖处理。
      this.loadedStamp = null
      return
    }
    this.loadedStamp = await this.stampOf(file)
    if (parsed.version !== CONFIG_VERSION) {
      // 未来版本的文件不改写、不覆盖，只读使用其中可识别的记录。
      this.readOnly = true
      this.projects = [...parsed.projects]
      this.currentProjectId = parsed.currentProjectId
      this.ui = parsed.ui
      this.hiddenModels = [...parsed.hiddenModels]
      this.subAgentModelPreference = sanitizeSubAgentModelPreference(parsed.subAgentModelPreference)
      this.quickSendMessages = [...parsed.quickSendMessages]
      this.quickCommands = parsed.quickCommands.map((command) => ({ ...command }))
      this.extensionAutoUpdate = parsed.extensionAutoUpdate
      this.memoryEnabled = parsed.memoryEnabled
      this.memoryApi = parsed.memoryApi === null ? null : { ...parsed.memoryApi }
      this.lanDevices = [...parsed.lanDevices]
      this.disabledPlugins = [...parsed.disabledPlugins]
      this.networkProxy = cloneNetworkProxyPreference(parsed.networkProxy)
      this.windowState = parsed.window
      this.projectTrust = parsed.projectTrust
      this.storedAuthDeviceId = parsed.authDeviceId
      this.notice = `本地项目配置版本 ${parsed.version} 不受支持，本次运行不会保存项目选择。`
      return
    }
    this.projects = [...parsed.projects]
    this.currentProjectId = parsed.currentProjectId
    this.ui = parsed.ui
    this.hiddenModels = [...parsed.hiddenModels]
    this.subAgentModelPreference = sanitizeSubAgentModelPreference(parsed.subAgentModelPreference)
    this.quickSendMessages = [...parsed.quickSendMessages]
    this.quickCommands = parsed.quickCommands.map((command) => ({ ...command }))
    this.extensionAutoUpdate = parsed.extensionAutoUpdate
    this.memoryEnabled = parsed.memoryEnabled
    this.memoryApi = parsed.memoryApi === null ? null : { ...parsed.memoryApi }
    this.disabledPlugins = [...parsed.disabledPlugins]
    this.networkProxy = cloneNetworkProxyPreference(parsed.networkProxy)
    this.windowState = parsed.window
    this.projectTrust = parsed.projectTrust
    this.storedAuthDeviceId = parsed.authDeviceId
  }

  /** 解析并逐条过滤；只有顶层结构无法识别时返回 null（按损坏处理）。 */
  private parseConfig(text: string): StoredConfig | null {
    let value: unknown
    try {
      value = JSON.parse(text)
    } catch {
      return null
    }
    if (!isRecord(value)) return null
    if (typeof value.version !== 'number' || !Number.isInteger(value.version)) return null

    const projects = this.sanitizeProjects(value.projects)
    const storedId = typeof value.currentProjectId === 'string' ? value.currentProjectId : null
    const currentProjectId = projects.some((project) => project.id === storedId) ? storedId : null
    return {
      version: value.version,
      projects,
      currentProjectId,
      ui: sanitizeUiPreferences(value.ui),
      hiddenModels: sanitizeHiddenModels(value.hiddenModels),
      subAgentModelPreference: sanitizeSubAgentModelPreference(value.subAgentModelPreference),
      quickSendMessages: sanitizeQuickSendMessages(value.quickSendMessages),
      quickCommands: sanitizeQuickCommands(value.quickCommands),
      extensionAutoUpdate: value.extensionAutoUpdate === true,
      // 缺失按开启：旧配置文件里没有这个字段，而记忆默认可用；显式关闭保留。
      memoryEnabled: value.memoryEnabled !== false,
      memoryApi: this.sanitizeMemoryApi(value.memoryApi),
      lanDevices: sanitizeLanDevices(value.lanDevices),
      disabledPlugins: sanitizeDisabledPlugins(value.disabledPlugins),
      networkProxy: sanitizeNetworkProxyPreference(value.networkProxy),
      window: sanitizeWindowState(value.window),
      projectTrust: sanitizeProjectTrust(value.projectTrust),
      authDeviceId: sanitizeAuthDeviceId(value.authDeviceId)
    }
  }

  /** 服务器连接只保存地址：令牌在用户级令牌文件里，旧配置中的 token 字段读取时丢弃。 */
  private sanitizeMemoryApi(value: unknown): { url: string } | null {
    if (!isRecord(value)) return null
    const url = typeof value.url === 'string' ? value.url.trim() : ''
    if (!/^https?:\/\//.test(url) || url.length > 2048) return null
    return { url }
  }

  /** 只接受同时满足共享契约与"绝对路径"的记录；保持文件顺序，重复路径或重复 id 只保留先出现的一条。 */
  private sanitizeProjects(value: unknown): Project[] {
    if (!Array.isArray(value)) return []

    const accepted: Project[] = []
    for (const entry of value) {
      if (!isProject(entry) || !isAbsolute(entry.path)) continue
      accepted.push({
        id: entry.id,
        name: entry.name === '' ? projectNameFromPath(entry.path) : entry.name,
        path: entry.path,
        lastOpenedAt: entry.lastOpenedAt
      })
    }
    return trimProjects(
      dedupeKeepingFirst(dedupeKeepingFirst(accepted, (project) => project.path), (project) => project.id)
    )
  }

  /** 备份无法解析的配置；返回备份文件名，失败返回 null。 */
  private async quarantine(file: string): Promise<string | null> {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const target = join(dirname(file), `${CONFIG_BASE_NAME}.corrupt-${stamp}.json`)
    try {
      await rename(file, target)
    } catch {
      return null
    }
    return basename(target)
  }

  /** 文件标识；文件不存在返回 null。只用于发现外部写入，不参与内容校验。 */
  private async stampOf(file: string): Promise<string | null> {
    try {
      const info = await stat(file)
      return `${info.mtimeMs}:${info.size}`
    } catch {
      return null
    }
  }

  /** 同目录临时文件加改名替换，中断时不会留下半份配置。 */
  private async persist(next: PersistPayload): Promise<void> {
    const file = this.filePath()
    const temporary = `${file}.${process.pid}-${Date.now()}.tmp`
    const payload: StoredConfig = {
      version: CONFIG_VERSION,
      projects: next.projects,
      currentProjectId: next.currentProjectId,
      ui: next.ui,
      window: next.windowState,
      projectTrust: next.projectTrust,
      authDeviceId: next.authDeviceId,
      hiddenModels: next.hiddenModels === undefined ? this.hiddenModels : [...next.hiddenModels],
      subAgentModelPreference: sanitizeSubAgentModelPreference(next.subAgentModelPreference ?? this.subAgentModelPreference),
      quickSendMessages: next.quickSendMessages === undefined ? this.quickSendMessages : [...next.quickSendMessages],
      quickCommands: next.quickCommands === undefined
        ? this.quickCommands.map((command) => ({ ...command }))
        : next.quickCommands.map((command) => ({ ...command })),
      extensionAutoUpdate: next.extensionAutoUpdate === undefined ? this.extensionAutoUpdate : next.extensionAutoUpdate,
      memoryEnabled: next.memoryEnabled === undefined ? this.memoryEnabled : next.memoryEnabled,
      memoryApi: next.memoryApi === undefined ? this.memoryApi : next.memoryApi,
      lanDevices: (next.lanDevices ?? this.lanDevices).map(device => ({ ...device })),
      disabledPlugins: next.disabledPlugins === undefined ? [...this.disabledPlugins] : [...next.disabledPlugins],
      networkProxy: cloneNetworkProxyPreference(next.networkProxy ?? this.networkProxy)
    }
    // 这份配置是整文件写入：磁盘在加载后被别的写入者改过时，宁可放弃本次保存，也不用过期内容覆盖。
    if (await this.stampOf(file) !== this.loadedStamp) {
      throw new DesktopConfigStorageError(
        '本地项目配置已被其他进程修改，本次保存已放弃；请关闭多余的实例后重启应用再试。'
      )
    }
    try {
      await mkdir(dirname(file), { recursive: true })
      await writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
      await rename(temporary, file)
    } catch (error) {
      await rm(temporary, { force: true }).catch(() => undefined)
      throw new DesktopConfigStorageError(
        error instanceof Error
          ? `无法保存本地项目配置：${error.message}`
          : '无法保存本地项目配置。'
      )
    }
    this.loadedStamp = await this.stampOf(file)
  }

  private filePath(): string {
    return join(app.getPath('userData'), CONFIG_FILE_NAME)
  }
}
