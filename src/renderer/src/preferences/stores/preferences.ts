/**
 * 保存侧栏与右侧面板的界面偏好（含界面字号、侧栏展开的项目路径与文件树排除规则）、Markdown 默认视图、终端链接打开模式、
 * 快捷发送短语与扩展自动更新开关；窗口状态由主进程独占，不保存 Runtime 数据或单个消息块的临时开合状态。
 *
 * 界面偏好是一份整体载荷：折叠状态、主题、界面字号、展开的项目路径、右侧面板开合/宽度/页签、Markdown 默认视图、
 * 终端链接打开模式、文件树排除规则与两个 Git 清理策略一起写入，任一变化都保存当前完整值，避免分字段保存互相覆盖；
 * 通知偏好随完整载荷保存；保存期间的新变化排队补写，末次保存失败时通知项回滚到已确认值。
 * 两个 Git 清理策略只是合入弹窗与删除会话时的默认勾选，不代替这两处的确认。
 * 展开的项目路径只记录哪些项目展开过，顺序不参与展示；右侧面板宽度对同一窗口只有一个值，不按项目区分。
 * 自动更新开关默认关，只有用户显式打开后主进程才会在启动检查后自动更新扩展。
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  DEFAULT_FILE_EXCLUDE_PATTERNS,
  DEFAULT_QUICK_SEND_MESSAGES,
  DEFAULT_RIGHT_PANEL_WIDTH,
  DEFAULT_UI_FONT_SIZE,
  MAX_ARTIFACTS_PANEL_SESSIONS,
  MAX_FILE_EXCLUDE_PATTERNS,
  MAX_FILE_EXCLUDE_PATTERN_LENGTH,
  MAX_RIGHT_PANEL_WIDTH,
  MIN_RIGHT_PANEL_WIDTH
} from '../../../../shared/preferences-api'
import { DEFAULT_NOTIFICATIONS, type NotificationPreferences } from '../../../../shared/preferences-api'
import type { PreferencesError, MarkdownDefaultView, RightPanelTab, TerminalLinkOpenMode, UiPreferences, UiTheme } from '../../../../shared/preferences-api'
import { applyUiFontSize } from '../ui-font'
import { getAutoUpdate, getPreferences, getQuickSend, setAutoUpdate, setQuickSend, setUiPreferences } from '../services/preferences'

/** 快捷发送短语的保存状态；失败保留原列表并把原因交给设置页展示。 */
type QuickSendView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'saving' }
  | { readonly phase: 'error'; readonly error: PreferencesError }

/** 自动更新开关的保存状态；与短语分开，失败原因只影响这一个控件。 */
type AutoUpdateView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'saving' }
  | { readonly phase: 'error'; readonly error: PreferencesError }

export const usePreferencesStore = defineStore('preferences', () => {
  const sidebarCollapsed = ref(false)
  const theme = ref<UiTheme>('system')
  /** 界面正文字号；页面把它写入 `--ui-font-size`，布局尺寸不变。 */
  const fontSize = ref(DEFAULT_UI_FONT_SIZE)
  /** 侧栏中保持展开的项目路径；顺序不参与展示，只用于判断某个项目是否展开。 */
  const expandedProjects = ref<readonly string[]>([])
  /** 右侧面板是否展开；默认展开，与主进程默认值一致，折叠状态会被记住。 */
  const rightPanelOpen = ref(true)
  /** 右侧面板宽度（像素）；拖拽期间由组件本地接管，松手后才走这里持久化。 */
  const rightPanelWidth = ref(DEFAULT_RIGHT_PANEL_WIDTH)
  /** 会话快照面板开合记录：按会话键各记一份，最新在后；未记录的会话按收起处理。 */
  const artifactsPanelOpenBySession = ref<readonly { readonly sessionKey: string; readonly open: boolean }[]>([])
  /** 右侧面板当前页签：文件树或源代码管理；切换只换内容，不改宽度与开合。 */
  const rightPanelTab = ref<RightPanelTab>('files')
  /** Markdown 文件新标签的默认视图；只影响新打开的标签，已打开的保持各自当前视图。 */
  const markdownDefaultView = ref<MarkdownDefaultView>('preview')
  /** 终端点击链接时的打开方式；默认每次弹窗选择。 */
  const terminalLinkOpenMode = ref<TerminalLinkOpenMode>('ask')
  /** 是否在右侧文件树中显示已被排除/隐藏的文件；默认隐藏。 */
  const showHiddenFiles = ref(false)
  /** 文件排除/隐藏规则列表。 */
  const fileExcludePatterns = ref<readonly string[]>([...DEFAULT_FILE_EXCLUDE_PATTERNS])
  /** 任务合入后是否默认一并清理工作树；默认开，与合入弹窗的既有默认一致。 */
  const gitAutoCleanWorktreeOnMerge = ref(true)
  /** 删除会话时是否清理关联且无未提交改动的工作树；默认开，避免残留堆积。 */
  const gitAutoCleanWorktreeOnSessionDelete = ref(true)
  /** 会话中的工作过程抽屉是否默认展开；默认收起以突出最终回答。 */
  const defaultExpandProcess = ref(false)
  /** ＋ 菜单「常用消息」段的候选短语；顺序即展示顺序，读取失败或非法时为默认列表。 */
  const quickSendMessages = ref<string[]>([...DEFAULT_QUICK_SEND_MESSAGES])
  const quickSendView = ref<QuickSendView>({ phase: 'idle' })
  /** 扩展自动更新开关；读取失败或非法时按关闭处理，不把未知当成已开启。 */
  const extensionAutoUpdate = ref(false)
  const autoUpdateView = ref<AutoUpdateView>({ phase: 'idle' })
  /** 首次读取是否已结束；用于侧栏挂载与设置控件启用，读取失败也结束等待。 */
  const ready = ref(false)
  const notifications = ref<NotificationPreferences>(DEFAULT_NOTIFICATIONS)
  let savedNotifications = DEFAULT_NOTIFICATIONS

  /** 使用完整快照，保存期间的后续编辑由原有队列补写。 */
  async function updateNotifications(change: Partial<NotificationPreferences>): Promise<void> {
    if (!ready.value) return
    notifications.value = { ...notifications.value, ...change }
    await persistUi()
  }
  const actionError = ref<PreferencesError | null>(null)
  /** 界面偏好保存单飞；同一时刻只有一个写请求，期间的新变化在收敛后补写一次。 */
  let saving: Promise<void> | null = null
  let saveQueued = false

  async function initialize(): Promise<void> {
    if (ready.value) return

    // 三份偏好互相独立：快捷发送与自动更新读取失败不影响侧栏与主题，也不把启动变成阻塞。
    const [result, quickSend, autoUpdate] = await Promise.all([
      getPreferences(),
      getQuickSend(),
      getAutoUpdate()
    ])
    if (result.ok) {
      sidebarCollapsed.value = result.data.sidebarCollapsed
      theme.value = result.data.theme
      fontSize.value = result.data.fontSize
      applyUiFontSize(result.data.fontSize)
      expandedProjects.value = [...result.data.expandedProjects]
      rightPanelOpen.value = result.data.rightPanelOpen
      rightPanelWidth.value = result.data.rightPanelWidth
      rightPanelTab.value = result.data.rightPanelTab
      markdownDefaultView.value = result.data.markdownDefaultView
      terminalLinkOpenMode.value = result.data.terminalLinkOpenMode
      showHiddenFiles.value = result.data.showHiddenFiles
      fileExcludePatterns.value = [...result.data.fileExcludePatterns]
      gitAutoCleanWorktreeOnMerge.value = result.data.gitAutoCleanWorktreeOnMerge
      savedNotifications = result.data.notifications
      notifications.value = savedNotifications
      gitAutoCleanWorktreeOnSessionDelete.value = result.data.gitAutoCleanWorktreeOnSessionDelete
      defaultExpandProcess.value = result.data.defaultExpandProcess
      artifactsPanelOpenBySession.value = [...result.data.artifactsPanelOpenBySession]
    } else actionError.value = result.error
    if (quickSend.ok) quickSendMessages.value = [...quickSend.data.messages]
    if (autoUpdate.ok) extensionAutoUpdate.value = autoUpdate.data.enabled
    // 读取失败也结束等待：界面继续使用默认布局，不把偏好读取变成启动阻塞。
    ready.value = true
  }

  /** 该项目的会话列表当前是否展开；未记录过的项目按折叠处理。 */
  function isProjectExpanded(projectPath: string): boolean {
    return expandedProjects.value.includes(projectPath)
  }

  /**
   * 记录或取消某个项目的展开状态：本地立即生效，保存失败只提示，不回滚用户操作。
   * 当前项目被自动展开也走这里，因此重启后仍保持展开。
   */
  function setProjectExpanded(projectPath: string, expanded: boolean): void {
    const current = expandedProjects.value
    if (current.includes(projectPath) === expanded) return
    expandedProjects.value = expanded
      ? [...current, projectPath]
      : current.filter((path) => path !== projectPath)
    void persistUi()
  }

  /** 该会话的会话快照面板是否展开；未登记会话或没有记录时按收起处理。 */
  function isArtifactsPanelOpen(sessionKey: string | null): boolean {
    if (sessionKey === null) return false
    return artifactsPanelOpenBySession.value.find(entry => entry.sessionKey === sessionKey)?.open ?? false
  }

  /**
   * 记录会话快照面板开合：本地立即生效，最新的放末尾并裁到上限；
   * 保存失败只提示，不回滚用户操作。非会话键（新对话草稿、空闲态与未绑定实例）不落记录，统一按收起处理；
   * 空闲与未绑定实例的键由调用方先拦成 null，避免多个实例共用一条记录。
   */
  function setArtifactsPanelOpen(sessionKey: string | null, next: boolean): void {
    if (sessionKey === null || isArtifactsPanelOpen(sessionKey) === next) return
    const kept = artifactsPanelOpenBySession.value.filter(entry => entry.sessionKey !== sessionKey)
    artifactsPanelOpenBySession.value = [...kept, { sessionKey, open: next }].slice(-MAX_ARTIFACTS_PANEL_SESSIONS)
    void persistUi()
  }

  /** 切换会话快照面板开合。 */
  function toggleArtifactsPanel(sessionKey: string | null): void {
    setArtifactsPanelOpen(sessionKey, !isArtifactsPanelOpen(sessionKey))
  }

  /**
   * 保存当前完整界面偏好；保存期间再次变化只排队一次补写。
   * 主进程返回的是规范化后的值，保存成功才用它覆盖本地状态。
   */
  async function persistUi(): Promise<void> {
    if (saving !== null) {
      saveQueued = true
      return
    }
    actionError.value = null
    const payload: UiPreferences = {
      notifications: { ...notifications.value },
      sidebarCollapsed: sidebarCollapsed.value,
      theme: theme.value,
      fontSize: fontSize.value,
      expandedProjects: [...expandedProjects.value],
      rightPanelOpen: rightPanelOpen.value,
      rightPanelWidth: rightPanelWidth.value,
      rightPanelTab: rightPanelTab.value,
      markdownDefaultView: markdownDefaultView.value,
      terminalLinkOpenMode: terminalLinkOpenMode.value,
      showHiddenFiles: showHiddenFiles.value,
      fileExcludePatterns: [...fileExcludePatterns.value],
      artifactsPanelOpenBySession: artifactsPanelOpenBySession.value.map(entry => ({
        sessionKey: entry.sessionKey,
        open: entry.open
      })),
      gitAutoCleanWorktreeOnMerge: gitAutoCleanWorktreeOnMerge.value,
      gitAutoCleanWorktreeOnSessionDelete: gitAutoCleanWorktreeOnSessionDelete.value,
      defaultExpandProcess: defaultExpandProcess.value
    }
    const pending = (async () => {
      const result = await setUiPreferences(payload)
      if (!result.ok) {
        if (!saveQueued) notifications.value = savedNotifications
        actionError.value = result.error
        return
      }
      sidebarCollapsed.value = result.data.sidebarCollapsed
      theme.value = result.data.theme
      fontSize.value = result.data.fontSize
      applyUiFontSize(result.data.fontSize)
      expandedProjects.value = [...result.data.expandedProjects]
      rightPanelOpen.value = result.data.rightPanelOpen
      rightPanelWidth.value = result.data.rightPanelWidth
      rightPanelTab.value = result.data.rightPanelTab
      markdownDefaultView.value = result.data.markdownDefaultView
      terminalLinkOpenMode.value = result.data.terminalLinkOpenMode
      showHiddenFiles.value = result.data.showHiddenFiles
      fileExcludePatterns.value = [...result.data.fileExcludePatterns]
      gitAutoCleanWorktreeOnMerge.value = result.data.gitAutoCleanWorktreeOnMerge
      savedNotifications = result.data.notifications
      if (!saveQueued) notifications.value = savedNotifications
      gitAutoCleanWorktreeOnSessionDelete.value = result.data.gitAutoCleanWorktreeOnSessionDelete
      defaultExpandProcess.value = result.data.defaultExpandProcess
      artifactsPanelOpenBySession.value = [...result.data.artifactsPanelOpenBySession]
    })()
    saving = pending
    await pending
    saving = null
    if (saveQueued) {
      saveQueued = false
      await persistUi()
    }
  }

  /** 切换 Sidebar 折叠状态；本地先生效，保存失败只提示，不回滚用户操作。 */
  async function setSidebarCollapsed(next: boolean): Promise<void> {
    if (sidebarCollapsed.value === next) return

    sidebarCollapsed.value = next
    await persistUi()
  }

  /** 折叠与展开共用的切换入口。 */
  function toggleSidebar(): void {
    void setSidebarCollapsed(!sidebarCollapsed.value)
  }

  /** 切换右侧面板开合；本地先生效，保存失败只提示，不回滚用户操作。 */
  async function setRightPanelOpen(next: boolean): Promise<void> {
    if (rightPanelOpen.value === next) return

    rightPanelOpen.value = next
    await persistUi()
  }

  /** 切换右侧面板开合（供标题栏按钮直接调用，不等待保存结果）。 */
  function toggleRightPanel(): void {
    void setRightPanelOpen(!rightPanelOpen.value)
  }

  /**
   * 保存右侧面板宽度：越界值先收敛到存储边界内，再本地生效并持久化。
   * 拖拽过程中不调用这里，松手才提交一次，避免每帧写配置。
   */
  async function setRightPanelWidth(next: number): Promise<void> {
    const clamped = Math.min(MAX_RIGHT_PANEL_WIDTH, Math.max(MIN_RIGHT_PANEL_WIDTH, Math.round(next)))
    if (rightPanelWidth.value === clamped) return

    rightPanelWidth.value = clamped
    await persistUi()
  }

  /** 切换右侧面板页签；本地立即生效并持久化，保存失败只提示，不回滚用户操作。 */
  async function setRightPanelTab(next: RightPanelTab): Promise<void> {
    if (rightPanelTab.value === next) return

    rightPanelTab.value = next
    await persistUi()
  }

  /** 切换主题；本地先切换，主进程应用 `themeSource`，保存失败只提示，不回滚用户操作。 */
  async function setTheme(next: UiTheme): Promise<void> {
    if (theme.value === next) return

    theme.value = next
    await persistUi()
  }

  /** 切换界面字号；本地立即应用并持久化，保存失败只提示。 */
  async function setFontSize(next: number): Promise<void> {
    if (fontSize.value === next) return

    fontSize.value = next
    applyUiFontSize(next)
    await persistUi()
  }

  /** 切换 Markdown 默认视图；本地先生效，保存失败只提示，不回滚用户操作。 */
  async function setMarkdownDefaultView(next: MarkdownDefaultView): Promise<void> {
    if (markdownDefaultView.value === next) return

    markdownDefaultView.value = next
    await persistUi()
  }

  /** 切换终端链接打开模式；本地立即生效并持久化，保存失败只提示，不回滚用户操作。 */
  async function setTerminalLinkOpenMode(next: TerminalLinkOpenMode): Promise<void> {
    if (terminalLinkOpenMode.value === next) return

    terminalLinkOpenMode.value = next
    await persistUi()
  }

  /** 切换是否在文件树中展示已被排除/隐藏的文件。 */
  async function setShowHiddenFiles(next: boolean): Promise<void> {
    if (showHiddenFiles.value === next) return

    showHiddenFiles.value = next
    await persistUi()
  }

  /** 切换会话工作过程抽屉是否默认展开。 */
  async function setDefaultExpandProcess(next: boolean): Promise<void> {
    if (defaultExpandProcess.value === next) return

    defaultExpandProcess.value = next
    await persistUi()
  }

  /** 切换合入后是否默认一并清理工作树。 */
  async function setGitAutoCleanWorktreeOnMerge(next: boolean): Promise<void> {
    if (gitAutoCleanWorktreeOnMerge.value === next) return

    gitAutoCleanWorktreeOnMerge.value = next
    await persistUi()
  }

  /** 切换删除会话时是否清理关联且无未提交改动的工作树。 */
  async function setGitAutoCleanWorktreeOnSessionDelete(next: boolean): Promise<void> {
    if (gitAutoCleanWorktreeOnSessionDelete.value === next) return

    gitAutoCleanWorktreeOnSessionDelete.value = next
    await persistUi()
  }

  /** 整体更新文件排除规则清单。 */
  async function setFileExcludePatterns(patterns: readonly string[]): Promise<void> {
    const accepted: string[] = []
    const seen = new Set<string>()
    for (const entry of patterns) {
      const trimmed = entry.trim()
      if (trimmed === '' || trimmed.length > MAX_FILE_EXCLUDE_PATTERN_LENGTH || seen.has(trimmed)) continue
      seen.add(trimmed)
      accepted.push(trimmed)
      if (accepted.length >= MAX_FILE_EXCLUDE_PATTERNS) break
    }
    fileExcludePatterns.value = accepted
    await persistUi()
  }

  /** 向排除规则清单中添加一条规则；若已存在则直接返回成功。 */
  async function addFileExcludePattern(pattern: string): Promise<boolean> {
    const trimmed = pattern.trim()
    if (trimmed === '' || trimmed.length > MAX_FILE_EXCLUDE_PATTERN_LENGTH) return false
    if (fileExcludePatterns.value.includes(trimmed)) return true
    if (fileExcludePatterns.value.length >= MAX_FILE_EXCLUDE_PATTERNS) return false
    await setFileExcludePatterns([...fileExcludePatterns.value, trimmed])
    return true
  }

  /** 从排除规则清单中移除一条规则。 */
  async function removeFileExcludePattern(pattern: string): Promise<void> {
    const next = fileExcludePatterns.value.filter((item) => item !== pattern)
    if (next.length !== fileExcludePatterns.value.length) {
      await setFileExcludePatterns(next)
    }
  }

  /** 启闭某项排除规则。 */
  async function toggleFileExcludePattern(pattern: string): Promise<void> {
    if (fileExcludePatterns.value.includes(pattern)) {
      await removeFileExcludePattern(pattern)
    } else {
      await addFileExcludePattern(pattern)
    }
  }

  /**
   * 保存快捷发送短语：保存成功才用主进程规范化后的列表覆盖当前值，失败保留原值并暴露错误；
   * 返回是否成功，供设置页决定要不要丢弃本地草稿。
   */
  async function saveQuickSendMessages(messages: readonly string[]): Promise<boolean> {
    if (quickSendView.value.phase === 'saving') return false

    quickSendView.value = { phase: 'saving' }
    const result = await setQuickSend({ messages })
    if (!result.ok) {
      quickSendView.value = { phase: 'error', error: result.error }
      return false
    }
    quickSendMessages.value = [...result.data.messages]
    quickSendView.value = { phase: 'idle' }
    return true
  }

  /**
   * 保存扩展自动更新开关：保存成功才用主进程确认后的值覆盖当前值，失败保留原值并暴露错误；
   * 返回是否成功，供设置页决定要不要把开关退回原位。
   */
  async function saveExtensionAutoUpdate(enabled: boolean): Promise<boolean> {
    if (autoUpdateView.value.phase === 'saving') return false

    autoUpdateView.value = { phase: 'saving' }
    const result = await setAutoUpdate({ enabled })
    if (!result.ok) {
      autoUpdateView.value = { phase: 'error', error: result.error }
      return false
    }
    extensionAutoUpdate.value = result.data.enabled
    autoUpdateView.value = { phase: 'idle' }
    return true
  }

  return {
    sidebarCollapsed,
    theme,
    fontSize,
    expandedProjects,
    rightPanelOpen,
    rightPanelWidth,
    rightPanelTab,
    markdownDefaultView,
    terminalLinkOpenMode,
    showHiddenFiles,
    fileExcludePatterns,
    gitAutoCleanWorktreeOnMerge,
    notifications,
    updateNotifications,
    gitAutoCleanWorktreeOnSessionDelete,
    defaultExpandProcess,
    artifactsPanelOpenBySession,
    quickSendMessages,
    quickSendView,
    extensionAutoUpdate,
    autoUpdateView,
    ready,
    actionError,
    initialize,
    isProjectExpanded,
    setProjectExpanded,
    isArtifactsPanelOpen,
    setArtifactsPanelOpen,
    toggleArtifactsPanel,
    setSidebarCollapsed,
    toggleSidebar,
    setRightPanelOpen,
    toggleRightPanel,
    setRightPanelWidth,
    setRightPanelTab,
    setTheme,
    setFontSize,
    setMarkdownDefaultView,
    setTerminalLinkOpenMode,
    setShowHiddenFiles,
    setGitAutoCleanWorktreeOnMerge,
    setGitAutoCleanWorktreeOnSessionDelete,
    setDefaultExpandProcess,
    setFileExcludePatterns,
    addFileExcludePattern,
    removeFileExcludePattern,
    toggleFileExcludePattern,
    saveQuickSendMessages,
    saveExtensionAutoUpdate,
  }
})
