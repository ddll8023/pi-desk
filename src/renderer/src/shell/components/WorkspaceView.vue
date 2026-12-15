<!--
  工作区视图：标签条、操作失败提示条与面板层；原位新建直接展示空白对话，提交后立即展示待发送消息，旧实例收尾不切到整页占位。

  面板层只显示活动标签，隐藏用 visibility 而不是 display：面板始终保持真实尺寸，
  输入框量高与终端尺寸测量在隐藏状态下也成立。运行中终端跨项目保留视图，
  退出终端仅在查看时恢复画面；文件与浏览器面板各自保持挂载，切回来仍是同一份编辑内容或页面渲染状态。
  对话面板内分两栏：左列是通知条、消息列表与输入坞，右列是会话快照面板；
  会话快照与右侧文件树面板互斥：右侧面板占列时快照整块让位，不并存抢画布宽度；
  右侧面板收起后再按画布宽度判定是否展开快照。
  标签与命令的意图在这里转交对应 Store；打开会话仍经标签意图交给会话 Store。
  浏览器批注交付在这里核对来源、目标项目与标签身份，切到目标后由输入坞复核并合并草稿，不自动发送。
-->
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import ChatMessageList from '../../sessions/components/ChatMessageList.vue'
import BackgroundTasksBar from '../../sessions/components/BackgroundTasksBar.vue'
import AntigravitySessionPane from '../../sessions/components/AntigravitySessionPane.vue'
import SessionArtifactsRail from '../../sessions/components/SessionArtifactsRail.vue'
import ExtensionNotificationBar from '../../sessions/components/ExtensionNotificationBar.vue'
import FileEditorView from '../../editor/components/FileEditorView.vue'
import BrowserView from '../../browser/components/BrowserView.vue'
import { useBrowserAnnotationsStore } from '../../browser/stores/browser-annotations'
import PromptComposer from '../../sessions/components/PromptComposer.vue'
import TerminalView from '../../workspace/components/TerminalView.vue'
import WorkspaceTabBar from '../../workspace/components/WorkspaceTabBar.vue'
import { useExtensionUiStore } from '../../sessions/stores/extension-ui'
import { useProjectStore } from '../../projects/stores/project'
import { usePreferencesStore } from '../../preferences/stores/preferences'
import { useQuickCommandsStore } from '../../preferences/stores/quick-commands'
import { useSessionRunsStore } from '../../sessions/stores/session-runs'
import { useSessionStore } from '../../sessions/stores/session'
import { useSessionViewStore } from '../../sessions/stores/session-view'
import { useSettingsStore } from '../stores/settings'
import { useTerminalStore } from '../../workspace/stores/terminal'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { useTaskWorkspacesStore } from '../../workspace/stores/task-workspaces'
import type { ChatOpenIntent, WorkspaceTabKind } from '../../workspace/stores/workspace-tabs'
import AppButton from '../../ui/AppButton.vue'
import type { QuickCommand, QuickCommandScope } from '../../../../shared/quick-commands-api'
import type { TerminalSessionInfo } from '../../../../shared/terminal-api'

const props = defineProps<{
  /** 侧栏「新建」发出的聚焦请求计数；自增即请求一次，输入坞只看这个值。 */
  readonly composerFocusToken: number
  /** 右侧面板是否真的占了一列（由 AppShell 按与 RightPanel 同一口径算好）；占列时会话快照让位。 */
  readonly rightPanelVisible: boolean
}>()

const extensionStore = useExtensionUiStore()
const projectStore = useProjectStore()
const quickCommandsStore = useQuickCommandsStore()
const sessionStore = useSessionStore()
const sessionViewStore = useSessionViewStore()
const sessionRunsStore = useSessionRunsStore()
const settingsStore = useSettingsStore()
const preferencesStore = usePreferencesStore()
/** 画布至少这么宽才展开会话快照：对话列下限 992px + 面板 260px + 间距 24px，再窄就会挤压正文。 */
const ARTIFACTS_MIN_CANVAS_WIDTH = 1280
/** 会话画布节点：只有它的实际宽度能反映右侧文件树面板占了多少。 */
const sessionCanvasRef = ref<HTMLElement | null>(null)
const artifactsFits = ref(true)
let canvasObserver: ResizeObserver | null = null

/** 两块右侧面板互斥：右侧面板占列时快照整块让位，再叠一层画布宽度下限兜住窗口本身就很窄的情况。 */
function updateArtifactsFits(): void {
  artifactsFits.value = !props.rightPanelVisible
    && (sessionCanvasRef.value?.clientWidth ?? 0) >= ARTIFACTS_MIN_CANVAS_WIDTH
}

// 右侧面板展开或收起会改变画布宽度，但不保证每次都跨过观察器阈值；状态本身变化时也要重算一次。
watch(() => props.rightPanelVisible, updateArtifactsFits)

onMounted(() => {
  updateArtifactsFits()
  const canvas = sessionCanvasRef.value
  if (canvas === null) return
  canvasObserver = new ResizeObserver(updateArtifactsFits)
  canvasObserver.observe(canvas)
})

onUnmounted(() => {
  canvasObserver?.disconnect()
  canvasObserver = null
})
const terminalStore = useTerminalStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const taskWorkspacesStore = useTaskWorkspacesStore()
const browserAnnotations = useBrowserAnnotationsStore()
const composerRef = ref<InstanceType<typeof PromptComposer> | null>(null)
const annotationDeliveryError = ref<string | null>(null)
let annotationDeliveryPending = false
const { currentProject } = storeToRefs(projectStore)
const { open: settingsOpen } = storeToRefs(settingsStore)

/** 项目路径只用于分组与设置；执行目录由各资源持有的工作区身份决定。 */
const projectPath = computed(() => currentProject.value?.path ?? null)
/** 当前项目可用的快捷命令：项目命令在前，全局命令在后。 */
const quickCommandsForProject = computed(() => quickCommandsStore.commandsForProject(projectPath.value))
/** 快捷命令保存失败的原因；由工作区提示条展示，关闭后不再重复。 */
const quickCommandError = computed(() => (
  quickCommandsStore.view.phase === 'error' ? quickCommandsStore.view.error : null
))

/** 待发送输入也保持面板可见，不在首次启动的身份交接期间退回整页占位。 */
const chatVisible = computed(() => (
  !workspaceTabsStore.isChatAntigravity
    && (workspaceTabsStore.isChatNewDraft || workspaceTabsStore.isChatReady || workspaceTabsStore.isChatLogPreview
      || sessionViewStore.pendingPrompt !== null)
))
/** 本地待发送内容可以先显示；原会话内容仍按身份或日志来源门禁。 */
const chatContentHidden = computed(() => workspaceTabsStore.isChatNewDraft
  || (!workspaceTabsStore.isChatReady && !workspaceTabsStore.isChatLogPreview))

/** 后台运行终端仍保持挂载，但不能接收焦点与菜单交互。 */
function isTerminalActive(session: TerminalSessionInfo): boolean {
  return !settingsOpen.value && session.projectPath === projectPath.value
    && workspaceTabsStore.activeTab === workspaceTabsStore.terminalTabId(session.id)
}
/** 冷会话连空面板也不创建，避免历史记录数量继续扩大 DOM。 */
const mountedTerminalSessions = computed(() => terminalStore.sessions.filter((session) => (
  session.status === 'running' || isTerminalActive(session)
)))

/** Extension widget 按放置位置拆分；空 lines 的条目不会出现在主进程快照中。 */
const widgetsAbove = computed(() => workspaceTabsStore.isChatNewDraft ? []
  : extensionStore.widgets.filter((w) => w.placement === 'aboveEditor'))
const widgetsBelow = computed(() => workspaceTabsStore.isChatNewDraft ? []
  : extensionStore.widgets.filter((w) => w.placement === 'belowEditor'))

/** 打开意图统一在这里提交：标签侧只算「打开哪个会话、落到哪个标签」，会话能力负责实际打开。 */
function submitOpen(intent: ChatOpenIntent | null): void {
  if (intent !== null) void sessionStore.openIntent(intent)
}

async function onSelectTab(key: string): Promise<void> {
  submitOpen(await workspaceTabsStore.activateTab(key))
}

const annotationTargets = computed(() => workspaceTabsStore.tabs
  .filter(tab => tab.kind === 'chat').map(tab => ({ id: tab.id, title: tab.title })))

/** 切换目标后由实际输入区核对身份并合并，不向后台草稿直接写入。 */
async function onDeliverAnnotation(source: string, target: string, text: string, file: File): Promise<void> {
  if (annotationDeliveryPending) return
  annotationDeliveryError.value = null
  const project = projectPath.value
  const document = browserAnnotations.documents[source]
  const fingerprint = browserAnnotations.fingerprint(source)
  if (!project || workspaceTabsStore.activeTab !== source || !document || !fingerprint) {
    annotationDeliveryError.value = '来源浏览器已变化，批注未交付。'
    return
  }
  const identity = workspaceTabsStore.annotationTargetIdentity(project, target)
  if (identity === null) {
    annotationDeliveryError.value = '目标对话已关闭，批注未交付。'
    return
  }
  annotationDeliveryPending = true
  try {
    const intent = await workspaceTabsStore.activateTab(target)
    if (intent !== null) await sessionStore.openIntent(intent)
    await nextTick()
    if (projectPath.value !== project || workspaceTabsStore.activeTab !== target
      || workspaceTabsStore.annotationTargetIdentity(project, target) !== identity
      || browserAnnotations.documents[source] !== document || browserAnnotations.fingerprint(source) !== fingerprint) {
      throw new Error('对话或批注已变化，批注未交付。')
    }
    const composer = composerRef.value
    if (!composer) throw new Error('目标输入区不可用，批注未交付。')
    const error = composer.mergeBrowserAnnotation(project, target, identity, sessionViewStore.key, text, file)
    if (error) throw new Error(error)
    browserAnnotations.markSubmitted(source, fingerprint)
  } catch (error) {
    annotationDeliveryError.value = error instanceof Error ? error.message : String(error)
  } finally {
    annotationDeliveryPending = false
  }
}

async function onCloseTab(key: string): Promise<void> {
  submitOpen(await workspaceTabsStore.requestClose(key))
}

/** 新建入口：对话标签走空对话入口并提交打开，终端标签仍由标签 store 建终端。 */
async function onCreateTab(kind: WorkspaceTabKind): Promise<void> {
  if (kind === 'chat') {
    submitOpen(await workspaceTabsStore.openNewChatTab())
    return
  }
  if (kind === 'browser') {
    await workspaceTabsStore.openBrowserTab()
    return
  }
  await workspaceTabsStore.createTerminalTab()
}

async function onParallelTask(sourceKey: string): Promise<void> {
  submitOpen(await workspaceTabsStore.openParallelTask(sourceKey))
}

/** 重新打开当前对话标签：标签未接上实例时重新提交打开意图。 */
async function onReopenChat(): Promise<void> {
  const key = workspaceTabsStore.activeTab
  if (key !== null) submitOpen(await workspaceTabsStore.activateTab(key))
}

async function onNewChatTab(): Promise<void> {
  submitOpen(await workspaceTabsStore.openNewChatTab())
}

/** 菜单里运行一条命令：每次新开一个终端标签再写入，失败留在终端提示条里。 */
function runQuickCommand(command: QuickCommand): void {
  void workspaceTabsStore.runQuickCommand(command)
}

/** 编辑一条命令：范围与项目取命令自身的值，弹窗里仍可改。 */
function editQuickCommand(command: QuickCommand): void {
  quickCommandsStore.openEditor(command, command.scope, command.projectPath)
}

/** 新增一条命令：范围来自菜单入口，项目默认取当前项目。 */
function addQuickCommand(scope: QuickCommandScope): void {
  quickCommandsStore.openEditor(null, scope, projectPath.value)
}

function requestCommandRemoval(command: QuickCommand): void {
  quickCommandsStore.requestRemoval(command)
}

/** 菜单里的「管理快捷命令…」直接落到设置页对应分节。 */
function openCommandSettings(): void {
  settingsStore.openSettings('quick-commands')
}
</script>

<template>
  <WorkspaceTabBar
    :tabs="workspaceTabsStore.tabs"
    :active-tab="workspaceTabsStore.activeTab"
    :creating="terminalStore.creating"
    :quick-commands="quickCommandsForProject"
    :project-path="projectPath"
    :project-name="currentProject?.name ?? null"
    @select="onSelectTab"
    @close="onCloseTab"
    @create="onCreateTab"
    @parallel-task="onParallelTask"
    @rename="workspaceTabsStore.renameTab"
    @move="workspaceTabsStore.moveTab"
    @run-command="runQuickCommand"
    @edit-command="editQuickCommand"
    @remove-command="requestCommandRemoval"
    @add-command="addQuickCommand"
    @manage-commands="openCommandSettings"
  />

  <p v-if="sessionStore.actionError !== null" class="workspace-notice" role="alert">
    <span class="min-w-0 flex-1">{{ sessionStore.actionError.message }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" aria-label="关闭提示" @click="sessionStore.actionError = null">关闭</AppButton>
  </p>

  <!-- 任务错误属于工作区壳层，无对话或切到其他面板时也必须可见。 -->
  <p v-if="taskWorkspacesStore.actionError !== null" class="workspace-notice" role="alert">
    <span class="min-w-0 flex-1">{{ taskWorkspacesStore.actionError }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" aria-label="关闭工作区提示" @click="taskWorkspacesStore.clearError()">关闭</AppButton>
  </p>

  <p v-if="annotationDeliveryError" class="workspace-notice" role="alert">
    <span class="min-w-0 flex-1">{{ annotationDeliveryError }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" @click="annotationDeliveryError = null">关闭</AppButton>
  </p>

  <!-- 终端操作失败只提示，不改变已建立的标签；关闭后不再重复展示。 -->
  <p v-if="terminalStore.error !== null" class="workspace-notice" role="status">
    <span class="min-w-0 flex-1">{{ terminalStore.error }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" aria-label="关闭提示" @click="terminalStore.clearError()">关闭</AppButton>
  </p>

  <!-- 快捷命令保存失败只提示，不清空已保存的清单；关闭后不再重复展示。 -->
  <p v-if="quickCommandError !== null" class="workspace-notice" role="alert">
    <span class="min-w-0 flex-1">{{ quickCommandError.message }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" aria-label="关闭提示" @click="quickCommandsStore.clearError()">关闭</AppButton>
  </p>

  <!-- 关闭标签时结束实例失败（关闭未确认）只提示：标签保留，占用仍由侧栏如实展示。 -->
  <p v-if="sessionRunsStore.closeError !== null" class="workspace-notice" role="alert">
    <span class="min-w-0 flex-1">{{ sessionRunsStore.closeError }}</span>
    <AppButton variant="unstyled" class="workspace-notice-close" aria-label="关闭提示" @click="sessionRunsStore.clearCloseError()">关闭</AppButton>
  </p>

  <!-- 面板层：对话、终端、文件与浏览器面板叠放在同一区域，只显示活动标签。
       隐藏用 visibility 而不是 display：面板始终保持真实尺寸，输入框量高与终端尺寸测量在隐藏时也成立。 -->
  <div class="workspace-panes">
    <div
      class="workspace-pane"
      :class="{ 'is-hidden': !chatVisible }"
      :inert="settingsOpen || !chatVisible"
      :aria-hidden="settingsOpen || !chatVisible"
      :aria-busy="chatVisible && sessionStore.opening"
    >
      <div ref="sessionCanvasRef" class="session-canvas">
        <div class="session-canvas-main">
      <ExtensionNotificationBar v-if="!chatContentHidden" />
      <!-- 原位新建不展示旧会话浮层；消息区保持挂载以保留失败时的阅读状态。 -->
      <ChatMessageList :hidden="chatContentHidden" />
      <div v-if="workspaceTabsStore.isChatNewDraft && sessionViewStore.pendingPrompt === null" class="empty-state flex-1 justify-center" role="status">
        <p class="empty-state-title">新对话</p>
        <p class="empty-state-text">在下方编辑草稿，发送后开始新的对话。</p>
      </div>
      <!-- Widget 放置语义与官方子协议一致：aboveEditor 在输入区上方，belowEditor 在下方。 -->
      <div v-for="widget in widgetsAbove" :key="widget.placement" class="px-4 py-2 sm:px-6">
        <pre class="chat-column mx-auto widget-block">{{ widget.lines.join('\n') }}</pre>
      </div>
      <!-- 后台运行条：有命令或子任务仍在跑时才渲染，与输入坞同列同宽。 -->
      <section v-if="!chatContentHidden && !settingsOpen" class="px-4 pt-2 sm:px-6">
        <div class="chat-column mx-auto">
          <BackgroundTasksBar />
        </div>
      </section>
      <PromptComposer
        ref="composerRef"
        :focus-token="props.composerFocusToken"
        :active="!settingsOpen && !workspaceTabsStore.isChatAntigravity && (workspaceTabsStore.isChatNewDraft || workspaceTabsStore.isChatReady)"
      />
      <div v-for="widget in widgetsBelow" :key="widget.placement" class="px-4 py-2 sm:px-6">
        <pre class="chat-column mx-auto widget-block">{{ widget.lines.join('\n') }}</pre>
      </div>
        </div>
        <!-- 会话快照：与右侧文件树面板互斥，右侧面板占列时不渲染；开合按会话键持久化，画布不足或会话内容不可读时也不渲染。 -->
        <SessionArtifactsRail
          v-if="!chatContentHidden && artifactsFits"
          :open="preferencesStore.isArtifactsPanelOpen(sessionViewStore.key)"
          @toggle="preferencesStore.toggleArtifactsPanel(sessionViewStore.key)"
        />
      </div>
    </div>

    <!-- Antigravity 独立会话面板：按标签保活挂载，切换标签仅隐藏，不中断 ACP 连接。 -->
    <div
      v-for="agyTab in workspaceTabsStore.mountedAntigravityTabs"
      :key="agyTab.key"
      class="workspace-pane"
      :class="{ 'is-hidden': workspaceTabsStore.activeTab !== agyTab.key }"
      :inert="settingsOpen || workspaceTabsStore.activeTab !== agyTab.key"
      :aria-hidden="settingsOpen || workspaceTabsStore.activeTab !== agyTab.key"
    >
      <AntigravitySessionPane
        :project-path="agyTab.projectPath"
        :initial-prompt="agyTab.initialPrompt"
        :initial-model-id="agyTab.initialModelId"
        :initial-thinking-level="agyTab.initialThinkingLevel"
      />
    </div>

    <!-- 运行中终端跨项目保留视图；退出终端仅在查看时恢复画面，切走释放 xterm。 -->
    <div
      v-for="session in mountedTerminalSessions"
      :key="session.id"
      class="workspace-pane"
      :class="{ 'is-hidden': !isTerminalActive(session) }"
      :inert="!isTerminalActive(session)"
      :aria-hidden="!isTerminalActive(session)"
    >
      <TerminalView
        :session="session"
        :active="isTerminalActive(session)"
        :quick-commands="quickCommandsStore.commandsForProject(session.projectPath)"
        :project-path="session.projectPath"
        @run-command="runQuickCommand"
        @edit-command="editQuickCommand"
        @remove-command="requestCommandRemoval"
        @add-command="addQuickCommand"
        @manage-commands="openCommandSettings"
      />
    </div>

    <!-- 文件面板：当前项目已打开的文件各自保持挂载，非活动标签只隐藏，切回来仍是同一份编辑内容与撤销历史。 -->
    <div
      v-for="file in workspaceTabsStore.openFiles"
      :key="file.key"
      class="workspace-pane"
      :class="{ 'is-hidden': workspaceTabsStore.activeTab !== file.key }"
      :inert="workspaceTabsStore.activeTab !== file.key"
      :aria-hidden="workspaceTabsStore.activeTab !== file.key"
    >
      <FileEditorView :tab-key="file.key" :active="!settingsOpen && workspaceTabsStore.activeTab === file.key" />
    </div>

    <!-- 浏览器面板：当前项目已打开的内置浏览器各自保持挂载，非活动标签只隐藏，切回来仍保留页面与运行状态。 -->
    <div
      v-for="browser in workspaceTabsStore.openBrowsers"
      :key="browser.key"
      class="workspace-pane"
      :class="{ 'is-hidden': workspaceTabsStore.activeTab !== browser.key }"
      :inert="workspaceTabsStore.activeTab !== browser.key"
      :aria-hidden="workspaceTabsStore.activeTab !== browser.key"
    >
      <BrowserView :tab-key="browser.key" :active="!settingsOpen && workspaceTabsStore.activeTab === browser.key" :targets="annotationTargets" :delivery-error="annotationDeliveryError" @deliver="onDeliverAnnotation" />
    </div>

    <!-- 非新草稿、非 Antigravity 独立会话、身份不匹配且无日志历史与本地待发送消息时才占位；待发送内容可独立保持面板可见。 -->
    <div v-if="workspaceTabsStore.isChatActive && !workspaceTabsStore.isChatAntigravity && !chatVisible" class="workspace-pane" :aria-busy="sessionStore.opening">
      <div class="empty-state flex-1 justify-center" role="status">
        <p class="empty-state-title">{{ sessionStore.opening || projectStore.switching ? '正在切换会话…' : '当前标签尚未连接到会话' }}</p>
        <p v-if="sessionStore.actionError" class="empty-state-text">{{ sessionStore.actionError.message }}</p>
        <AppButton
          v-if="!sessionStore.opening && !sessionStore.awaitingTrust && !sessionStore.awaitingInterrupt"
          variant="primary" :disabled="projectStore.switching"
          @click="onReopenChat"
        >重新打开</AppButton>
      </div>
    </div>

    <!-- 没有活动标签（例如关掉了全部对话标签）时的空状态：新建入口是唯一动作。 -->
    <div v-if="workspaceTabsStore.activeTab === null" class="workspace-pane">
      <div class="empty-state flex-1 justify-center">
        <p class="empty-state-title">当前项目没有打开的标签</p>
        <p class="empty-state-text">新建一个对话标签开始工作，或从左侧打开一条历史会话。</p>
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
          <AppButton variant="primary" @click="onNewChatTab">新建对话</AppButton>
        </div>
      </div>
    </div>
  </div>
</template>
