<!-- 图片与编号说明由坞内附件区独立管理；点击发送即固定提示词、图片及标注快照，说明由 SDK 独立资料消息承接。
     结果未确认时可补读同步，确认结束原运行后恢复输入，不自动重发。
     原位新建以独立草稿承接输入：旧实例结束期间可编辑但不发送，首次发送才建立新会话（新会话草稿选定 Antigravity 时，提交后转为独立 ACP 会话面板，不经 Pi 宿主）。
     Prompt 输入坞：处理输入法组合态、Enter 发送与 Shift+Enter 换行、焦点回归与重复提交、响应侧栏「新建」的聚焦请求并给出一次性提示，并在 Agent 运行期间原位提供停止入口；在 Agent 运行与流式响应期间草稿文本、图片附件与标注编辑保持可用；此时的发送不被拦，而是交给宿主处理（缺省 followUp 等当前 run 结束，Ctrl/⌘+Enter 为 steer 中止当前轮次并立即作为新一轮发送；但存在未收起的停靠确认卡时，非新草稿态下会拦截发送、保留草稿并触发卡片轻抖提示），坞上方按条目展示已排队消息，可逐条插队、编辑、删除或整队撤回（文本真源在宿主），停止时把队列文本交回输入框；同时承接 Extension 的 set_editor_text 填充文本、图片附件的选择/文本框与活动视窗全局快捷粘贴（兼容系统截图提取）/拖拽入口、输入行按内容自动增高、＋ 菜单内的常用消息（短语取自界面偏好，可在设置里增删改与排序，点击即发送）、Pi 命令的斜杠模糊补全（Runtime 就绪后用运行中的命令清单，未就绪时用主进程预读的技能清单，按类型分组并按匹配优先级排序；另含 Desktop 层自己拦截的界面命令）与 `@` 项目文件与目录引用（编辑器内以胶囊包裹，提交的仍是相对路径文本，目录写成 `./<路径>/`，不传文件内容）；右侧文件树的行拖入坞内也走同一条相对路径引用规则；系统外部拖入的非图片文件以磁盘绝对路径引用进入草稿，图片仍走附件区；输入行是富文本，纯文本与引用胶囊混排，草稿字符串仍是唯一文本真源。输入坞是单行结构：左侧 ＋ 菜单是两列双级结构——左列分类行（添加图片、技能、常用消息；常用消息一行受对应插件启停控制，本次启动被停用时整行不出现），右列是当前分类的二级面板（添加图片直接触发选择，其余项常驻在面板里、仅列表区内部滚动，其中技能点击在光标处插入 `/skill:<名称>` 命令胶囊、不发送（同一消息可插多条，宿主只展开开头那条））；中间是输入行，模型与思考程度胶囊在输入框与发送/停止键之间；坞上方是待办清单面板（提交清单后出现）；坞下方一行是水平居中的信息行：异常与进行中的状态文本、被收起的 Extension 对话入口与会话用量指标（累计缓存命中率、上下文占用与平均速率，点击开明细；累计 token 与费用只在明细浮层展示）。Extension 的 setStatus 项不在输入区展示。 -->
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { beginResponse, sample } from '../services/performance'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { cloneImageAnnotations, hasImageAnnotations, imageAnnotationError } from '../../../../shared/image-annotation'
import type { ImageAnnotationDocument } from '../../../../shared/image-annotation'
import { PROMPT_IMAGE_MAX_COUNT } from '../../../../shared/runtime-api'
import type { OutputRate, PiResourceEntry, PiResourceKind, PromptBehavior, PromptDisposition, PromptImageInput, QueueAction, QueueView } from '../../../../shared/runtime-api'
import { useExtensionUiStore } from '../stores/extension-ui'
import { usePreferencesStore } from '../../preferences/stores/preferences'
import { usePluginsStore } from '../../shell/stores/plugins'
import { useProjectFileStore } from '../../editor/stores/project-file'
import { useResourceStore } from '../../resources/stores/resource'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from '../stores/runtime'
import { useAntigravityStore } from '../../providers/stores/antigravity'
import { runtimeStageText } from '../runtime-stage-text'
import { useSessionStore } from '../stores/session'
import { isSavedInputKey, useSessionViewStore } from '../stores/session-view'
import type { PendingImage, SessionInput } from '../stores/session-view'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { parseDialogTitle } from '../extension-dialog-presentation'
import { cacheHitRate, formatTokens } from '../usage-format'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'
import type { SelectGroup, SelectOption } from '../../ui/AppSelectList.vue'
import AlertDialog from '../../ui/AlertDialog.vue'
import RuntimeModelSelect from '../../providers/components/RuntimeModelSelect.vue'
import RuntimeThinkingSelect from './RuntimeThinkingSelect.vue'
import UsageDetailDialog from './UsageDetailDialog.vue'
import PromptImageMaterials from './PromptImageMaterials.vue'
import PromptRichEditor from './PromptRichEditor.vue'
import { hasProjectEntryDragData, projectEntryReferenceText, readProjectEntryDragData } from '../../ui/project-entry-drag'

const runtimeStore = useRuntimeStore()
const antigravityStore = useAntigravityStore()
const extensionStore = useExtensionUiStore()
const projectStore = useProjectStore()
const resourceStore = useResourceStore()
const sessionStore = useSessionStore()
const preferencesStore = usePreferencesStore()
const pluginsStore = usePluginsStore()
const sessionViewStore = useSessionViewStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const { view: runtimeView, promptView, abortView, compactView, projectionSync, capabilitiesView, modelSwitchView,
  preparingPrompt, rewindView } = storeToRefs(runtimeStore)
const { editorText, editorTextVersion } = storeToRefs(extensionStore)

/** 侧栏新建入口的聚焦请求；父组件只传自增计数，不代表 SDK 已启动。 */
const props = defineProps<{ readonly focusToken: number; readonly active: boolean }>()

const draft = ref('')
/** 首次提交固定一份待发送输入；就绪后只补发该快照，后续编辑属于新草稿。 */
const startupRequested = ref(false)
let startupPromptId: number | null = null
let mounted = true
let startupProjectPath: string | null = null
let startupTabKey: string | null = null
/** 续聊固定到点击发送时的历史身份，不接受其他实例的就绪通知。 */
let startupSessionId: string | null = null
/**
 * 本次派发的提交方式：按待发送输入的唯一编号临时记录，只在派发时读取一次。
 * 不进入草稿持久化，也不改会话状态——排队与插队语义完全由宿主按此值决定。
 */
const submittedAt = new Map<number, number>()
const promptBehaviors = new Map<number, PromptBehavior>()
const submitting = ref(false)
const pendingRecoveryId = ref<number | null>(null)
const pendingSyncPrompt = computed(() => {
  const pending = sessionViewStore.pendingPrompt
  return props.active && pending !== null && (pending.phase === 'accepted' || pending.phase === 'unconfirmed')
    ? pending : null
})
// 确认只属于弹出时的项目、标签与消息；切走后不能用旧确认结束别的会话。
watch(() => [workspaceTabsStore.activeTab, projectStore.currentProject?.path, props.active,
  sessionViewStore.pendingPrompt?.id] as const, () => { pendingRecoveryId.value = null })
/** 输入法组合态：此期间的 Enter 只确认候选词，不能当发送（已下沉到 PromptRichEditor）。 */
const editor = ref<InstanceType<typeof PromptRichEditor> | null>(null)
/** 新建入口聚焦后的一次性提示：尚未绑定时，发送才准备执行会话。 */
const newSessionHint = ref(false)
let newSessionHintTimer: ReturnType<typeof setTimeout> | null = null
/** 界面命令无法执行时的一次性说明；文案由命令与原因决定，用户据此知道该等还是该重试。 */
const commandHint = ref<string | null>(null)
let commandHintTimer: ReturnType<typeof setTimeout> | null = null

function showCommandHint(text: string): void {
  commandHint.value = text
  if (commandHintTimer !== null) clearTimeout(commandHintTimer)
  commandHintTimer = setTimeout(() => {
    commandHint.value = null
    commandHintTimer = null
  }, 4_000)
}

/** 未就绪：压缩需要已有会话上下文，不是「发送后自动补发」的输入。 */
const COMPACT_HINT_UNBOUND = '压缩需要已有会话上下文；先发送一条消息启动 Pi，再使用 /compact。'
/** 请求没发出：命令仍在输入框里，会话空闲且消息同步后可以原样重试。 */
const COMPACT_HINT_BLOCKED = '当前会话不空闲或消息尚未同步，压缩未发起；等本轮结束后重试。'
/** `/new` 落在本来就是空的对话上：没有可结束的实例，也没有可重建的会话。 */
const NEW_CHAT_HINT_ALREADY = '当前已经是新对话。'
/** 生命周期动作尚未收敛时不执行新的原位替换，避免改变仍在处理的目标。 */
const NEW_CHAT_HINT_BUSY = '正在处理会话操作，稍后再新建。'

/** 聚焦请求只作用于当前活动对话，不改变会话启动策略。 */
watch(() => props.focusToken, () => {
  if (!props.active) return
  editor.value?.focus()
  newSessionHint.value = true
  if (newSessionHintTimer !== null) clearTimeout(newSessionHintTimer)
  newSessionHintTimer = setTimeout(() => {
    newSessionHint.value = false
    newSessionHintTimer = null
  }, 4_000)
})

/** 待发送的图片附件；预览地址的创建与释放都经会话状态，见 sessions/stores/session-view.ts。 */
const pendingImages = ref<PendingImage[]>([])
const imageMaterials = ref<InstanceType<typeof PromptImageMaterials> | null>(null)
const incompleteImageAnnotations = computed(() => pendingImages.value.some(image => imageAnnotationError(image.annotations) !== null))

/**
 * 草稿与附件按会话或原位新建的输入身份保存，旧实例收尾不改变新草稿归属。
 * 启动期间保留后续编辑的草稿；本次提交由按标签固定的待发送快照承接，不从草稿重新取值。
 * 未提交的普通空闲与未绑定草稿仍不单独留底。
 */
function applySessionInput(nextKey: string, previousKey: string | null): void {
  if (startupRequested.value) return
  if (previousKey !== null && isSavedInputKey(previousKey)) {
    sessionViewStore.saveInput(previousKey, { draft: draft.value, images: pendingImages.value })
  }
  const restored = sessionViewStore.takeInput(nextKey)
  if (restored !== null) {
    // 没有归属的空闲附件不会进入留底，替换时由当前输入框释放。
    if (previousKey === null || !isSavedInputKey(previousKey)) sessionViewStore.releaseImages(pendingImages.value)
    draft.value = restored.draft
    pendingImages.value = restored.images
    return
  }
  // 会话与独立新草稿之间必须隔离；普通空闲与未绑定状态之间仍原样带走输入。
  if (previousKey !== null && isSavedInputKey(previousKey)) {
    draft.value = ''
    pendingImages.value = []
  }
}

/** 输入身份变化时切换草稿与附件归属，原位新草稿独立于旧执行会话。 */
watch(() => sessionViewStore.key, (next, previous) => applySessionInput(next, previous ?? null), { flush: 'pre' })

/** 回退交回的输入无法填入时的一次性说明；不常驻信息行。 */
const refillHint = ref<string | null>(null)
let refillHintTimer: ReturnType<typeof setTimeout> | null = null

function showRefillHint(text: string): void {
  refillHint.value = text
  if (refillHintTimer !== null) clearTimeout(refillHintTimer)
  refillHintTimer = setTimeout(() => {
    refillHint.value = null
    refillHintTimer = null
  }, 6_000)
}

/**
 * 回退与修改重试交回的输入：草稿与附件都为空时填入并聚焦，用户已输入内容时保留其输入并说明原因。
 * 交回内容来自原消息（文本与可还原的附件），用户可直接修改后发送。
 */
function applyRequestedInput(): void {
  const restored = sessionViewStore.consumeRequestedInput()
  if (restored === null) return
  if (workspaceTabsStore.isChatNewDraft) {
    // 原位新建已放弃旧会话的回填，不能把迟到的回退结果填进新草稿。
    sessionViewStore.releaseImages(restored.images)
    return
  }
  if (draft.value.trim() !== '' || pendingImages.value.length > 0) {
    // 不覆盖用户正在写的内容；交回内容里没人接管的附件预览在这里释放。
    sessionViewStore.releaseImages(restored.images)
    showRefillHint('回退已完成；输入框已有内容，原消息文本未填入。')
    return
  }
  draft.value = restored.draft
  pendingImages.value = restored.images
  editor.value?.focus()
}

watch(() => sessionViewStore.requestedInput, applyRequestedInput)

/** 常用消息候选：与草稿内容无关，选中即用该短语发起一次提交；短语来自界面偏好，可在设置里编辑。 */
const quickSendMessages = computed(() => preferencesStore.quickSendMessages)
/** 菜单开关；菜单把图片附件、技能与常用消息收在一处，模型与思考程度在输入行胶囊里。 */
const plusMenuOpen = ref(false)
/** 菜单外层引用：判断一次点击是否落在触发键或菜单之内。 */
const plusRoot = ref<HTMLElement | null>(null)
const plusMenu = ref<HTMLElement | null>(null)
/** 二级面板的分类：除图片是直接执行的动作外，其余项各占一块面板；模型与思考程度已抽到输入行胶囊。 */
type PlusPanel = 'skill' | 'quick'
/** 一级行的一条：标识与显示名。 */
interface PlusPanelRow {
  readonly value: PlusPanel
  readonly label: string
}
/**
 * 一级列的分类与面板映射；图片是直接动作，不在其中。
 * 常用消息受对应插件启停控制：本次启动被停用时整行不出现，也不留空面板。
 */
const plusPanelRows = computed<readonly PlusPanelRow[]>(() => {
  const rows: PlusPanelRow[] = [{ value: 'skill', label: '技能' }]
  if (!pluginsStore.isDisabled('quick-send')) rows.push({ value: 'quick', label: '常用消息' })
  return rows
})
/** 打开菜单时的默认落点：常用消息优先，它被停用时落到始终存在的技能分类。 */
function defaultPlusPanel(): PlusPanel {
  return pluginsStore.isDisabled('quick-send') ? 'skill' : 'quick'
}
/** 当前展开的二级面板；面板始终展开，点一级行只换面板，不收菜单。 */
const plusPanel = ref<PlusPanel>(defaultPlusPanel())
/** 清单读到较晚时兜一次：当前面板对应的行已被隐藏就回到默认落点，不留空面板。 */
watch(plusPanelRows, (rows) => {
  if (!rows.some(row => row.value === plusPanel.value)) plusPanel.value = defaultPlusPanel()
})
/** 二级面板容器引用：键盘从一级行进面板、Esc 退回一级行都按它判断焦点位置。 */
const plusPanelRoot = ref<HTMLElement | null>(null)
/** 常用消息的提交门禁：不满足时整组置灰，避免点了没有反应。 */
const quickSendDisabled = computed(() => (
  !canSubmit.value || sessionViewStore.pendingPrompt !== null || incompleteImageAnnotations.value
    || (pendingImages.value.length > 0 && imageSupported.value === false)
))
/** 拖拽计数：dragenter/dragleave 会在子元素间反复触发，用计数而不是布尔避免高亮抖动。 */
const dragDepth = ref(0)
const dragging = computed(() => dragDepth.value > 0)

/** 当前模型的图片输入能力；未知（null）时不限制，明确不支持时提示。 */
const imageSupported = computed(() => {
  if (workspaceTabsStore.isChatNewDraft) return null
  if (capabilitiesView.value.phase !== 'ready') return null
  const current = capabilitiesView.value.data.models.find((model) => {
    const info = runtimeInfo.value
    return info?.modelProvider === model.provider && info?.modelId === model.id
  })
  return current?.imageInput ?? null
})

const runtimeReady = computed(() => workspaceTabsStore.isChatReady && runtimeView.value.phase === 'ready')
const targetOpening = computed(() => (
  sessionStore.isTargetOpening(projectStore.currentProject?.path ?? null, workspaceTabsStore.activeSessionId)
))
const historyOnly = computed(() => workspaceTabsStore.isChatHistoryOnly)
const canStartRuntime = computed(() => (
  (workspaceTabsStore.isChatNewDraft && !workspaceTabsStore.isChatResetting && !workspaceTabsStore.isChatBinding)
  || runtimeView.value.phase === 'idle'
  || runtimeView.value.phase === 'closed'
  || runtimeView.value.phase === 'failed'
))
const runtimeInfo = computed(() => (
  runtimeReady.value && runtimeView.value.phase === 'ready' ? runtimeView.value.snapshot.info : null
))
const streaming = computed(() => runtimeInfo.value?.isStreaming === true)
const sending = computed(() => !workspaceTabsStore.isChatNewDraft && promptView.value.phase === 'sending')
const stopVisible = computed(() => (
  runtimeReady.value && (streaming.value || abortView.value.phase === 'requesting')
))
/** 已排队条数直接取宿主快照，页面不自行计数，也不按发送结果累加。 */
const queuedCount = computed(() => (runtimeReady.value ? runtimeInfo.value?.pendingMessages ?? 0 : 0))
/** 排队条目视图：只由宿主回传，页面不缓存文本，也不按顺序自行推断。 */
const queueView = ref<QueueView | null>(null)
const queueBusy = ref(false)
/** 停止流程在途标记：与 abortView.requesting 共同禁用停止键，避免等待期间连点重复发起。 */
const stopping = ref(false)
/** 在途队列操作的完成信号：停止键先等它落定，避免宿主忙碌时收集队列文本失败。 */
let queueOperation: Promise<void> | null = null
/** 队列里有过图片：重排以「清空后重入」实现，会丢图片，因此此时禁用单条操作。 */
const queueHasImages = ref(false)

interface QueueItem {
  readonly key: string
  readonly index: number
  readonly text: string
}

/**
 * 条目只列 followUp：插队不再入队，宿主也不会产生 steering 队列条目，旧 steer 展示分支已随新语义删除；
 * `index` 仍按宿主「steering 在前、followUp 在后」的合并顺序计算，保证 promote/remove 定位一致。
 */
const queueItems = computed<readonly QueueItem[]>(() => {
  const view = queueView.value
  if (view === null) return []
  return view.followUp.map((text, offset) => (
    { key: `f${offset}`, index: view.steering.length + offset, text }
  ))
})

/**
 * 计数或前台归属变化时重读明细：宿主是队列真源，页面只在条数变化时拉取一次。
 * 非活动标签不读：Runtime 目标属于前台实例，后台标签读到的会是别人的队列。
 */
let queueReadToken = 0
watch([queuedCount, () => props.active] as const, ([count]) => {
  if (!props.active) return
  if (count === 0) {
    queueReadToken += 1
    queueView.value = null
    queueHasImages.value = false
    return
  }
  void refreshQueue()
}, { immediate: true })

async function refreshQueue(): Promise<void> {
  // 队列操作在途时不读：插队/删除期间宿主拒绝 snapshot，读到的也只是过期视图。
  if (!props.active || queueBusy.value) return
  const token = ++queueReadToken
  const result = await runtimeStore.queueCommand('snapshot')
  if (token !== queueReadToken) return
  // 读不到明细就清空条目：按过期下标操作会作用到别的消息上，宁可只留条数与撤回入口。
  queueView.value = result !== null && result.ok ? result.data : null
}

/** 执行一次队列操作并同步视图；成功与失败的提示都由调用方给出，这里只回报结果。 */
async function runQueueCommand(action: QueueAction, index?: number): Promise<QueueView | null> {
  if (queueBusy.value) return null
  queueBusy.value = true
  let settleTask: () => void = () => {}
  const task = new Promise<void>(resolvePromise => { settleTask = resolvePromise })
  queueOperation = task
  try {
    const result = await runtimeStore.queueCommand(action, index)
    if (result === null) {
      showCommandHint('排队操作的结果未能确认，请稍后重试。')
      return null
    }
    if (!result.ok) {
      showCommandHint(`排队操作失败：${result.error.message}`)
      return null
    }
    queueView.value = result.data
    // 作废在途 snapshot：队列视图只有本函数与操作结果两个写入时机，防止旧快照覆盖新结果。
    queueReadToken += 1
    // 队列已空：图片标记随队列一起失效，后续提交重新判定。
    if (result.data.steering.length + result.data.followUp.length === 0) queueHasImages.value = false
    return result.data
  } finally {
    queueBusy.value = false
    if (queueOperation === task) queueOperation = null
    settleTask()
  }
}

/** 撤回全部并返回可回填的文本；`null` 表示操作未确认或失败，与「队列里只有图片」区分开。 */
async function takeQueuedTexts(): Promise<string[] | null> {
  const view = await runQueueCommand('clear')
  if (view === null) return null
  return [...view.steering, ...view.followUp].filter(text => text.trim() !== '')
}

async function clearQueuedPrompts(): Promise<void> {
  if (queueBusy.value) return
  const texts = await takeQueuedTexts()
  if (texts === null) return
  if (texts.length === 0) {
    showCommandHint('已撤回排队输入；队列里只有图片，图片已随撤回丢弃。')
    return
  }
  draft.value = [texts.join('\n'), draft.value].filter(Boolean).join('\n')
  showCommandHint(texts.length === 1
    ? '已撤回排队输入；图片附件不会随队列恢复。'
    : `已撤回 ${texts.length} 条排队输入；图片附件不会随队列恢复。`)
}

/** 插队：中止当前轮次，并立即把该条作为新一轮发送。 */
async function promoteQueueItem(item: QueueItem): Promise<void> {
  const view = await runQueueCommand('promote', item.index)
  if (view !== null) showCommandHint('已插队，已停止当前回复并开始该条。')
}

/** 删除单条：官方只支持清空全部，宿主按剩余条目重入，图片不参与重入。 */
async function removeQueueItem(item: QueueItem): Promise<void> {
  const view = await runQueueCommand('remove', item.index)
  if (view !== null) showCommandHint('已删除该条排队消息。')
}

/** 编辑单条：先删除再从队列视图里取回原文放入输入框，避免页面另存一份文本。 */
async function editQueueItem(item: QueueItem): Promise<void> {
  const text = item.text
  const view = await runQueueCommand('remove', item.index)
  if (view === null) return
  draft.value = [text, draft.value].filter(Boolean).join('\n')
  showCommandHint('该条排队消息已交回输入框。')
}

/**
 * 就绪后允许发送的条件：投影同步、未在提交、未压缩、未切模型或回退。
 * 运行中不再拦：输入交给宿主处理（缺省 followUp 排队，Ctrl/⌘+Enter 为中止当前轮次并立即发送）；
 * 压缩进行中是唯一仍禁用的运行态，因为官方在该阶段不接受排队。
 * 未就绪时仅允许有项目且没有并发启动的首次启动请求。
 */
const canSubmit = computed(() => {
  // 交互条件比“可见”严：内容可以先展示，向尚未确认的目标提交则不行。
  if (historyOnly.value || !props.active || !workspaceTabsStore.isChatInteractive) return false
  if (submitting.value || sessionViewStore.pendingPrompt?.phase === 'recovering'
    || targetOpening.value || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt) return false
  if (workspaceTabsStore.isChatNewDraft) return canStartRuntime.value && projectStore.currentProject !== null
  if (sending.value || preparingPrompt.value || modelSwitchView.value.phase === 'switching'
    || (sessionViewStore.currentFirstSelection !== null && runtimeStore.thinkingLevelView.phase === 'switching')
    || rewindView.value.phase === 'requesting' || compactView.value.phase === 'requesting'
    || (rewindView.value.phase === 'error' && rewindView.value.blocked)) return false
  if (runtimeReady.value) {
    // 运行中允许提交：由宿主按提交方式处理（followUp 排队，steer 中止当前轮次并立即发送），不在此拦。
    // 压缩进行中官方不接受排队，仍然禁用。
    return projectionSync.value === 'synced' && runtimeInfo.value?.isCompacting !== true
  }
  return canStartRuntime.value && projectStore.currentProject !== null
})
/** 提交要求文本与附件至少有一项：只发图片不带文字也是合法输入；快捷发送直接用偏好里的短语，因此不看这一条。 */
const canSend = computed(() => (
  (draft.value.trim() !== '' || pendingImages.value.length > 0) && canSubmit.value
    && !incompleteImageAnnotations.value && (pendingImages.value.length === 0 || imageSupported.value !== false)
    && sessionViewStore.pendingPrompt === null
))
/**
 * 附件草稿与标注编辑的禁用条件：与发送动作（canSubmit）解耦。
 * 在 Agent 流式输出或执行工具期间仍允许用户上传、粘贴和标注图片草稿；
 * 仅在破坏性生命周期操作（回退、压缩、切换模型、正在准备提交等）或项目未就绪时禁用。
 */
const imageMaterialDisabled = computed(() => {
  if (!props.active || projectStore.currentProject === null) return true
  if (sessionViewStore.pendingPrompt?.phase === 'recovering' || preparingPrompt.value) return true
  if (modelSwitchView.value.phase === 'switching' || rewindView.value.phase === 'requesting'
    || compactView.value.phase === 'requesting' || (rewindView.value.phase === 'error' && rewindView.value.blocked)) {
    return true
  }
  return false
})

/** 图片入口（选择、粘贴、拖拽）共用同一套禁用条件：在 material 禁用的基础上加上模型支持和张数限制。 */
const attachDisabled = computed(() => (
  imageMaterialDisabled.value || imageSupported.value === false || pendingImages.value.length >= MAX_IMAGE_COUNT
))

/** 官方拒绝（上下文太小、刚压缩过、被取消）的真实原因由聊天里的压缩记录表达，只有传输级失败才占用信息行。 */
const compactErrorText = computed(() => {
  const current = compactView.value
  if (current.phase !== 'error') return null
  return current.error.code === 'RUNTIME_COMMAND_REJECTED' ? null : `压缩未完成：${current.error.message}`
})

const status = computed<{ readonly kind: 'info' | 'error'; readonly text: string } | null>(() => {
  if (pendingImages.value.length > 0 && imageSupported.value === false) {
    return { kind: 'error', text: '当前模型不支持图片，请切换支持图片的模型或移除图片资料。' }
  }
  if (workspaceTabsStore.newChatError !== null) {
    return { kind: 'error', text: `${workspaceTabsStore.newChatError} 原会话已保留，新草稿会在重试 /new 时恢复。` }
  }
  if (workspaceTabsStore.isChatResetting) {
    return { kind: 'info', text: '正在结束上一段对话；可以先编辑草稿，结束后再发送。' }
  }
  if (workspaceTabsStore.isChatNewDraft) {
    if (sessionStore.awaitingTrust) return { kind: 'info', text: '请先完成项目信任确认；新草稿会保留。' }
    if (sessionStore.awaitingInterrupt) return { kind: 'info', text: '请先处理操作确认；新草稿会保留。' }
    if (targetOpening.value || workspaceTabsStore.isChatBinding || startupRequested.value) {
      return { kind: 'info', text: '正在准备新会话；待发送消息已固定，可以继续编辑下一条。' }
    }
    return { kind: 'info', text: commandHint.value ?? '发送后开始新会话。' }
  }
  if (rewindView.value.phase === 'requesting') return { kind: 'info', text: '正在回退对话；完成后原消息文本会回到输入框。' }
  if (rewindView.value.phase === 'error' && rewindView.value.blocked) return { kind: 'error', text: rewindView.value.error.message }
  if (preparingPrompt.value) return { kind: 'info', text: '正在读取附件并提交输入。' }
  if (abortView.value.phase === 'error') {
    return { kind: 'error', text: abortView.value.error.message }
  }
  if (compactErrorText.value !== null) {
    return { kind: 'error', text: compactErrorText.value }
  }
  if (abortView.value.phase === 'requesting') {
    return { kind: 'info', text: '正在停止当前操作，等待本轮结束。' }
  }
  if (promptView.value.phase === 'error') {
    return { kind: 'error', text: promptView.value.error.message }
  }
  if (modelSwitchView.value.phase === 'switching') {
    return { kind: 'info', text: '正在切换模型；草稿和附件会保留，完成后可发送。' }
  }
  if (sending.value) return { kind: 'info', text: '正在提交 Prompt，等待 Pi 回应。' }
  if (sessionStore.awaitingTrust) {
    return { kind: 'info', text: '请先完成项目 Trust 决定；输入会保留，Runtime 就绪后自动发送。' }
  }
  if (promptView.value.phase === 'accepted') {
    // 「已开始执行」由消息列表与运行中的停止键表达，不在这里重复播报；
    // 排队与已处理只表达受理分类；任务启动口令也返回 handled，不能据此断言没有执行。
    return promptView.value.disposition === 'started'
      ? null
      : { kind: 'info', text: acceptedText(promptView.value.disposition) }
  }
  if (sessionStore.awaitingInterrupt) {
    return { kind: 'info', text: '请先处理当前操作；输入会保留。' }
  }
  if (!runtimeReady.value) {
    if (commandHint.value !== null) {
      return { kind: 'info', text: commandHint.value }
    }
    if (runtimeView.value.phase === 'failed') {
      return { kind: 'error', text: `${runtimeView.value.error.message}；可再次点击发送重试启动。启动日志：应用数据目录下 logs/sdk-host.log（便携版为程序目录下的 data/logs/sdk-host.log）。` }
    }
    if (runtimeView.value.phase === 'starting') {
      // 阶段文案与标题栏、空态共用一份映射。
      const text = runtimeStageText(runtimeView.value.startupStage)
      return { kind: 'info', text: `${text.title}；待发送消息已固定，可以继续编辑下一条。` }
    }
    // 侧栏「新建」只聚焦输入框：用一次性提示说明要发送才会开始会话。
    if (newSessionHint.value && canStartRuntime.value) return { kind: 'info', text: '发送后开始新会话。' }
    // 宿主已被空闲回收（挂起）：发送会先恢复原会话，不是新建，也不是关闭中。
    if (runtimeStore.suspendedSessionId !== null) {
      return { kind: 'info', text: '会话已回收以释放资源；发送会先恢复它，历史与草稿都保留。' }
    }
    // 未选项目与首次启动属于纯引导，按钮的禁用态已经表达，不再占信息行。
    if (canStartRuntime.value || projectStore.currentProject === null) return null
    return { kind: 'info', text: 'Runtime 正在关闭；输入会保留。' }
  }
  // 压缩进行中：isStreaming 为 true（会话不空闲），但文案要说明当前在做压缩而不是普通回答。
  if (compactView.value.phase === 'requesting' || runtimeInfo.value?.isCompacting === true) {
    return { kind: 'info', text: '正在压缩上下文；需要中断时在下方停止。' }
  }
  // 命令被拦下的一次性说明：运行中不占常驻信息行，只有用户刚按过 Enter 时才解释原因。
  if (commandHint.value !== null) return { kind: 'info', text: commandHint.value }
  // 回退交回的输入没能填入时的一次性说明。
  if (refillHint.value !== null) return { kind: 'info', text: refillHint.value }
  // 跨项目拖动被拒绝时的一次性说明。
  if (dropHint.value !== null) return { kind: 'info', text: dropHint.value }
  // 运行中不再占信息行：Agent 是否在跑由右下角的停止按钮表达。
  if (projectionSync.value !== 'synced') {
    return { kind: 'info', text: '消息仍在同步，稍后才能提交输入。' }
  }
  return null
})

/** 仅说明受理结果；是否实际执行由会话运行指示和任务投影表达。 */
function acceptedText(disposition: PromptDisposition): string {
  return disposition === 'queued'
    ? 'Pi 已将本次输入排队。'
    : '本次输入已处理。'
}

/** 本会话累计用量；主进程未取到统计时为 null。 */
const usage = computed(() => runtimeInfo.value?.usage ?? null)
/** 输出速率；未结算到有效值时 average 为 null。 */
const rate = computed<OutputRate>(() => runtimeInfo.value?.rate ?? { average: null })
const usageOpen = ref(false)

/** 原位新建继续使用同一个输入框，但旧会话的浮层与文件补全请求不能跨输入身份保留。 */
watch(() => workspaceTabsStore.newChatInputKey, (key, previous) => {
  if (key === null || key === previous) return
  usageOpen.value = false
  plusMenuOpen.value = false
  cancelFileSearch()
  void nextTick(() => { if (props.active) editor.value?.focus() })
}, { flush: 'post' })

/** 用量行的分项；`key` 稳定，供渲染复用，文案本身会随数值变化。 */
interface UsagePart {
  readonly key: string
  readonly text: string
  readonly tone: string
  readonly title: string
}

/** 用量行分项：缓存命中率、上下文占用与平均速率；未取到统计时为空。 */
const usageParts = computed<readonly UsagePart[]>(() => {
  const current = usage.value
  if (current === null) return []
  const context = current.context
  const percent = context?.percent ?? null
  const contextTone = percent === null
    ? ''
    : percent >= 90 ? 'text-desk-danger' : percent >= 70 ? 'text-desk-warning' : ''
  const hit = cacheHitRate(current)
  const parts: UsagePart[] = [
    {
      key: 'cache-hit',
      text: `累计缓存 ${hit === null ? '—' : `${(hit * 100).toFixed(1)}%`}`,
      // 低于 70% 说明上一段上下文被大量重算，用警示色提示；其余档位不强调。
      tone: hit !== null && hit < 0.7 ? 'text-desk-warning' : '',
      title: '缓存命中率：缓存读 /（输入 + 缓存读 + 缓存写），本会话所有调用累计；与响应块上的单次命中率口径不同'
    },
    {
      key: 'context',
      text: `上下文 ${percent === null ? '?' : `${percent.toFixed(1)}%`}/${formatTokens(context?.contextWindow ?? null)}`,
      tone: contextTone,
      title: '当前上下文占用与窗口大小'
    }
  ]
  // 速率常驻：没有结算结果时显示占位，避免指标随运行状态忽隐忽现。
  parts.push({
    key: 'rate-average',
    text: `平均 ${rate.value.average === null ? '—' : `${rate.value.average.toFixed(1)} t/s`}`,
    tone: rate.value.average === null ? '' : 'text-desk-accent',
    title: '上一轮模型调用的平均速率：按模型上报的输出 token 与生成时长计算'
  })
  return parts
})

/** 被收起的队首 Extension 对话：只在收起时占据信息行，点击恢复到弹窗。 */
const pendingDialog = computed(() => {
  if (workspaceTabsStore.isChatNewDraft) return null
  const first = extensionStore.dialogs[0] ?? null
  if (first === null || extensionStore.minimizedDialogId !== first.id) return null
  return first
})

/** 状态行的展示字段；`statusText` 为空表示当前没有需要占位的状态。 */
const statusText = computed(() => status.value?.text ?? null)
const statusRole = computed(() => (status.value?.kind === 'error' ? 'alert' : 'status'))
const statusTone = computed(() => (status.value?.kind === 'error' ? 'text-desk-danger' : 'text-desk-muted'))
/** 被收起对话的标题：只取问题正文首行，避免预览块与作答说明挤进信息行。 */
const pendingTitle = computed(() => {
  const current = pendingDialog.value
  if (current === null) return null
  if (current.approval !== null) {
    const label = current.title.split('\n')[0]?.trim() ?? ''
    return `[${current.approval.category}] ${label || '待确认'}`
  }
  const { header, question } = parseDialogTitle(current.title)
  const label = question.split('\n')[0]?.trim() ?? ''
  if (label === '') return header ?? current.title
  return header === null ? label : `[${header}] ${label}`
})

/** 与主进程一致的图片 MIME 白名单；选择器另加 accept，双保险。 */
const IMAGE_MIME_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
const MAX_IMAGE_COUNT = PROMPT_IMAGE_MAX_COUNT
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

/** 标注只更新所属图片资料；提示词草稿保持原样，迟到的弹层更新不能创建附件。 */
function updateImageAnnotations(objectUrl: string, annotations: ImageAnnotationDocument): void {
  if (imageMaterialDisabled.value) return
  pendingImages.value = pendingImages.value.map(image => image.objectUrl === objectUrl
    ? { ...image, annotations: cloneImageAnnotations(annotations) } : image)
}

/** 粘贴图片：编辑器只负责拦下默认插入，白名单过滤与大小校验仍由这里处理。 */
function onEditorPasteFiles(files: readonly File[]): void {
  if (attachDisabled.value) return
  addImageFiles(pickImageFiles(files))
}

/** 粘贴与拖拽图片：只提取白名单内的图片文件。 */
function pickImageFiles(files: readonly File[]): readonly File[] {
  return files.filter((file) => IMAGE_MIME_TYPES.includes(file.type))
}

/**
 * 从剪贴板提取图片文件，兼容 items 与 files 两种途径。
 * 截图软件或内存位图常存在于 DataTransferItem，且可能无明确文件名。
 */
function extractClipboardImages(clipboardData: DataTransfer | null): File[] {
  if (!clipboardData) return []
  const files: File[] = []
  const items = clipboardData.items
  if (items && items.length > 0) {
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      // 下标受长度约束，但严格模式下仍视为可能缺失；跳过而非中途报错。
      if (item === undefined) continue
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file && IMAGE_MIME_TYPES.includes(file.type)) {
          const ext = file.type.split('/')[1] || 'png'
          const name = file.name && file.name.trim() !== '' && file.name !== 'image.png'
            ? file.name
            : `screenshot-${new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14)}.${ext}`
          const normalizedFile = file.name === name ? file : new File([file], name, { type: file.type })
          files.push(normalizedFile)
        }
      }
    }
  }
  if (files.length === 0 && clipboardData.files && clipboardData.files.length > 0) {
    const fromFiles = pickImageFiles([...clipboardData.files])
    files.push(...fromFiles)
  }
  return files
}

/** 文件选择、粘贴与拖拽的共用图片校验；浏览器批注由合并入口单独核对目标及附件限制。 */
function addImageFiles(files: readonly File[]): void {
  if (attachDisabled.value) return
  for (const file of files) {
    if (!IMAGE_MIME_TYPES.includes(file.type)) {
      promptView.value = { phase: 'error', error: { code: 'INVALID_REQUEST', message: `不支持的图片类型：${file.name}` } }
      continue
    }
    if (file.size > MAX_IMAGE_BYTES) {
      promptView.value = { phase: 'error', error: { code: 'INVALID_REQUEST', message: `图片「${file.name}」超过大小上限。` } }
      continue
    }
    if (pendingImages.value.length >= MAX_IMAGE_COUNT) {
      promptView.value = { phase: 'error', error: { code: 'INVALID_REQUEST', message: `最多携带 ${MAX_IMAGE_COUNT} 张图片。` } }
      break
    }
    pendingImages.value = [...pendingImages.value, sessionViewStore.createImage(file)]
  }
}

/**
 * 视窗全局快捷粘贴：当前对话激活且焦点不在其他输入控件时，捕获粘贴的图片并自动聚焦输入坞。
 */
function onGlobalPaste(event: ClipboardEvent): void {
  if (!props.active || attachDisabled.value) return
  const target = event.target
  // 坞内输入区自己处理粘贴（图片附件与纯文本插入），这里只接管页面其他位置的截图粘贴。
  if (editor.value?.element === target) return
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
    || (target instanceof HTMLElement && target.isContentEditable)) {
    return
  }
  const files = extractClipboardImages(event.clipboardData)
  if (files.length === 0) return
  event.preventDefault()
  addImageFiles(files)
  editor.value?.focus()
}

/** 数据里带文件才认作附件拖拽，普通文本拖拽仍交给浏览器处理。 */
function carriesFiles(event: DragEvent): boolean {
  const types = event.dataTransfer?.types
  return types !== undefined && types.includes('Files')
}

/**
 * 文件树条目的拖入态；外部文件拖入只共用高亮，不写这个状态。
 * 两条路径都只写路径文本、不读文件内容，因此不受图片的类型、条数与大小限制。
 */
const entryDragging = ref(false)
/** 跨项目拖动被拒绝时的一次性说明；与状态行共用位置，不常驻。 */
const dropHint = ref<string | null>(null)
let dropHintTimer: ReturnType<typeof setTimeout> | null = null

function showDropHint(text: string): void {
  dropHint.value = text
  if (dropHintTimer !== null) clearTimeout(dropHintTimer)
  dropHintTimer = setTimeout(() => {
    dropHint.value = null
    dropHintTimer = null
  }, 4_000)
}

function onDragEnter(event: DragEvent): void {
  // 右侧文件树的行拖入：与外部文件共用同一块高亮，但落点只插入相对路径文本。
  if (hasProjectEntryDragData(event)) {
    event.preventDefault()
    entryDragging.value = true
    return
  }
  if (!carriesFiles(event)) return
  // 外部文件必须拦下默认行为：Electron 中未处理的 drop 可能变成用系统程序打开该文件。
  event.preventDefault()
  if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'copy'
  dragDepth.value += 1
}

function onDragOver(event: DragEvent): void {
  if (hasProjectEntryDragData(event)) {
    event.preventDefault()
    if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'copy'
    return
  }
  if (!carriesFiles(event)) return
  event.preventDefault()
  if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'copy'
}

function onDragLeave(event: DragEvent): void {
  dragDepth.value = Math.max(0, dragDepth.value - 1)
  if (!entryDragging.value) return
  // 在坞内的子元素之间移动也会触发 dragleave，因此只在真正离开坞时收起高亮。
  const next = event.relatedTarget
  if (next instanceof Node && event.currentTarget instanceof Node && event.currentTarget.contains(next)) return
  entryDragging.value = false
}

/**
 * 外部拖入分流：白名单图片进附件区，其它文件取真实磁盘路径写成引用胶囊。
 * 没有磁盘后端的位图或脚本构造文件只提示跳过，不伪造路径；图片入口仍保留位图兼容链路。
 */
function onDrop(event: DragEvent): void {
  if (hasProjectEntryDragData(event)) {
    event.preventDefault()
    entryDragging.value = false
    const payload = readProjectEntryDragData(event)
    if (payload === null) return
    // 相对引用必须属于目标对话的工作区；同一项目的不同任务也不能互相解释路径。
    if (payload.projectPath !== (projectStore.currentProject?.path ?? null) || payload.workspaceId !== workspaceTabsStore.activeWorkspace?.id) {
      showDropHint('只能插入当前对话所属工作区的文件或目录。')
      return
    }
    insertEntryReference(payload.path, payload.kind === 'directory')
    return
  }
  const files = [...(event.dataTransfer?.files ?? [])]
  // 即使落点没有文件，也要先收起高亮；否则 types 含 Files 但 files 为空时计数会残留。
  dragDepth.value = 0
  if (files.length === 0) return
  event.preventDefault()

  const notices: string[] = []
  const images = pickImageFiles(files)
  if (images.length > 0) {
    if (attachDisabled.value) {
      notices.push(imageSupported.value === false
        ? '当前模型不支持图片，图片已忽略'
        : pendingImages.value.length >= MAX_IMAGE_COUNT
          ? `最多携带 ${MAX_IMAGE_COUNT} 张图片，图片已忽略`
          : '当前不可添加图片附件，图片已忽略')
    } else {
      addImageFiles(images)
    }
  }

  const otherFiles = files.filter((file) => !IMAGE_MIME_TYPES.includes(file.type))
  if (otherFiles.length > 0) {
    const paths = window.desktop?.getDroppedFilePaths(otherFiles) ?? []
    const references: string[] = []
    const withoutPath: string[] = []
    otherFiles.forEach((file, index) => {
      const path = paths[index] ?? ''
      if (path === '') withoutPath.push(file.name)
      else references.push(projectEntryReferenceText(path, 'file'))
    })
    if (references.length > 0) editor.value?.insertText(references.join(''))
    if (references.length > 0) notices.push(`已插入 ${references.length} 个文件路径引用，发送后模型按路径读取`)
    if (withoutPath.length > 0) notices.push(`${withoutPath.length} 个文件无本地路径，已跳过`)
  }
  if (notices.length > 0) showDropHint(`${notices.join('；')}。`)
}

/** 在光标处写入相对路径并补一个空格；目录按工作区根写 `./<路径>/`，光标停在插入的胶囊之后。 */
function insertEntryReference(path: string, directory: boolean): void {
  editor.value?.insertText(projectEntryReferenceText(path, directory ? 'directory' : 'file'))
}

function removeImage(objectUrl: string): void {
  const target = pendingImages.value.find((entry) => entry.objectUrl === objectUrl)
  if (target === undefined) return
  sessionViewStore.releaseImages([target])
  pendingImages.value = pendingImages.value.filter((entry) => entry.objectUrl !== objectUrl)
}

/** 读取文件为 base64（不含 data: 前缀）；发送前调用。 */
function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result)
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.readAsDataURL(file)
  })
}

/** ＋ 菜单：本身不改焦点位置，鼠标点开后可直接点项；键盘用户的下方向键由触发键处理。 */
function togglePlusMenu(): void {
  if (plusMenuOpen.value) closePlusMenu()
  else {
    plusMenuOpen.value = true
    // 每次打开都回到默认分类，保留上一次停在哪一分类只会在重开时让人意外。
    plusPanel.value = defaultPlusPanel()
  }
}

/** 切换二级面板：只换内容，不收菜单，菜单宽度因此不跳。 */
function openPlusPanel(panel: PlusPanel): void {
  plusPanel.value = panel
}

function closePlusMenu(restoreFocus = false): void {
  if (!plusMenuOpen.value) return
  plusMenuOpen.value = false
  if (restoreFocus) void nextTick(() => { plusRoot.value?.querySelector('button')?.focus() })
}

/** 一级行的可操作项：跳过禁用项，打开时的落点与行间移动都按同一份顺序取；二级面板里的控件不参与这一步。 */
function plusNavRows(): HTMLButtonElement[] {
  return [...(plusMenu.value?.querySelectorAll<HTMLButtonElement>('.prompt-composer-plus-nav-row:not(:disabled)') ?? [])]
}

/** 聚焦一级列第 index 行；越界时收到最近的一端。 */
function focusPlusNavRow(index: number): void {
  const rows = plusNavRows()
  if (rows.length === 0) return
  rows[Math.min(Math.max(index, 0), rows.length - 1)]?.focus()
}

/** 上下键在一级行之间移动焦点；焦点不在菜单内时落到首行或末行。 */
function movePlusNavFocus(event: KeyboardEvent): void {
  const rows = plusNavRows()
  if (rows.length === 0) return
  event.preventDefault()
  const current = rows.findIndex((row) => row === document.activeElement)
  const step = event.key === 'ArrowDown' ? 1 : -1
  const next = current < 0
    ? (step === 1 ? 0 : rows.length - 1)
    : (current + step + rows.length) % rows.length
  rows[next]?.focus()
}

/** 当前焦点落在哪一列：一级列、二级面板，还是都不在（例如触发键本身）。 */
function plusFocusZone(): 'nav' | 'panel' | 'outside' {
  const active = document.activeElement
  if (!(active instanceof Node)) return 'outside'
  if (plusPanelRoot.value?.contains(active) === true) return 'panel'
  if (plusMenu.value?.querySelector('.prompt-composer-plus-nav')?.contains(active) === true) return 'nav'
  return 'outside'
}

/** 从一级行进入二级面板：搜索框优先，其次首个可操作按钮，最后落到列表本身。 */
function focusPlusPanel(): void {
  plusPanelRoot.value
    ?.querySelector<HTMLElement>('input, button:not(:disabled), [role="listbox"][tabindex]')
    ?.focus()
}

/** 从二级面板退回当前分类的一级行。 */
function focusPlusPanelOwner(): void {
  plusMenu.value
    ?.querySelector<HTMLButtonElement>(`.prompt-composer-plus-nav-row[data-plus-panel="${plusPanel.value}"]`)
    ?.focus()
}

/** 文本输入里的左右键是移动光标，不能兼作两级之间的切换。 */
function isTextEntry(element: Element | null): boolean {
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement
}

/** 触发键上的方向键是键盘用户的展开入口；回车与空格仍由按钮原生点击处理。 */
function onPlusTriggerKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && plusMenuOpen.value) {
    event.preventDefault()
    closePlusMenu(true)
    return
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  plusMenuOpen.value = true
  plusPanel.value = defaultPlusPanel()
  // 向下键从首行进入，向上键从末行进入；-1 按 focusPlusNavRow 的收边规则落到最后一行。
  void nextTick(() => { focusPlusNavRow(event.key === 'ArrowDown' ? 0 : -1) })
}

/**
 * 菜单内的键盘：上下键在一级行间移动，右键进面板、左键回一级行；
 * Esc 先把面板的焦点退回一级行，再按一次才收起整个菜单。文本输入里的左右键留给光标。
 */
function onPlusMenuKeydown(event: KeyboardEvent): void {
  // 候选列表自己吃掉的方向键不再兼作两级之间的移动。
  if (event.defaultPrevented) return
  const zone = plusFocusZone()
  if (event.key === 'ArrowRight' && zone === 'nav') {
    event.preventDefault()
    focusPlusPanel()
    return
  }
  if (event.key === 'ArrowLeft' && zone === 'panel' && !isTextEntry(document.activeElement)) {
    event.preventDefault()
    focusPlusPanelOwner()
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    if (zone === 'panel') {
      focusPlusPanelOwner()
      return
    }
    closePlusMenu(true)
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') movePlusNavFocus(event)
}

/**
 * 把列表里高亮的那一条带进可视范围。
 * 键盘导航只改高亮、不接管焦点，列表本身不会自己滚；条数超出容器高度后高亮项会跑出视野。
 * 行已可见时 scrollIntoView 不产生位移，因此可以每次高亮变化都调。
 */
function scrollActiveOptionIntoView(container: HTMLElement | null): void {
  void nextTick(() => {
    container?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  })
}

/** 斜杠开头的常用消息按命令排版，与命令补全列表用等宽字体的约定一致。 */
function isCommandMessage(message: string): boolean {
  return message.trimStart().startsWith('/')
}

/** 常用消息：把短语写进草稿后走与手动发送同一条提交路径，不改发送契约；不可提交时该项在菜单里已置灰。 */
function sendQuickMessage(message: string): void {
  closePlusMenu()
  draft.value = message
  editor.value?.focus()
  void submit()
}

/**
 * 技能面板的候选：与斜杠补全同一份来源——就绪后用运行中的资源清单，未就绪用主进程预读的技能清单，
 * 不另建一份技能数据；候选多时靠面板内的搜索行过滤。
 */
const skillGroups = computed<readonly SelectGroup[]>(() => {
  const source = runtimeReady.value ? resourceStore.entries : resourceStore.previewSkills
  const options: SelectOption[] = []
  for (const entry of source) {
    if (entry.kind !== 'skill') continue
    options.push({
      value: entry.name,
      label: entry.name.startsWith('skill:') ? entry.name.slice('skill:'.length) : entry.name,
      description: entry.description ?? undefined
    })
  }
  return options.length > 0 ? [{ options }] : []
})

/**
 * 技能面板：在光标处插入 `/命令`，与直接输入 `/` 走同一条路径；
 * 草稿里已有内容时原样保留，反复点选就叠多条（宿主只展开开头那条）。
 */
function insertSkillCommand(name: string): void {
  closePlusMenu()
  editor.value?.insertCommand(`/${name}`)
}

/** 菜单里的图片入口与原先的 ＋ 键同一个行为：先收起菜单再打开选择器，说明仍由附件区独立标注。 */
function pickImageFromMenu(): void {
  closePlusMenu()
  imageMaterials.value?.openPicker()
}

/** 点击触发键与菜单之外的位置即收起；在文档层监听，避免遮罩挡在输入区前面。 */
function onDocumentPointerDown(event: PointerEvent): void {
  const target = event.target
  if (!(target instanceof Node)) return
  if (!plusMenuOpen.value) return
  if (plusRoot.value?.contains(target) === true) return
  // 菜单里的候选都内嵌在面板中，不再有 Teleport 到 body 的浮层需要例外处理。
  plusMenuOpen.value = false
}

onUnmounted(() => {
  cancelStartup(true)
  mounted = false
  cancelFileSearch()
  if (newSessionHintTimer !== null) clearTimeout(newSessionHintTimer)
  if (commandHintTimer !== null) clearTimeout(commandHintTimer)
  if (refillHintTimer !== null) clearTimeout(refillHintTimer)
  if (dropHintTimer !== null) clearTimeout(dropHintTimer)
  // 会话与原位新建的输入分别留底；其他空闲输入没有归属，卸载时释放附件。
  if (isSavedInputKey(sessionViewStore.key)) {
    sessionViewStore.saveInput(sessionViewStore.key, { draft: draft.value, images: pendingImages.value })
  } else {
    sessionViewStore.releaseImages(pendingImages.value)
  }
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('paste', onGlobalPaste)
})

/** 草稿的每一次写入都收起菜单；视图与草稿的同步由 PromptRichEditor 自己完成（文本一致时不重建 DOM）。 */
watch(draft, () => {
  plusMenuOpen.value = false
})

/**
 * 补全弹层的键盘导航：由编辑器在弹层展开时把方向键、Tab 与 Esc 派上来。
 * 文件候选优先于命令候选（两者互斥出现），与原先直接从句柄文本判定时的顺序一致。
 */
function onEditorNav(direction: 'up' | 'down' | 'accept' | 'dismiss'): void {
  if (direction === 'dismiss') {
    if (visibleFileEntries.value.length > 0 || fileToken.value !== null) {
      filesDismissed.value = true
      return
    }
    if (visibleSuggestions.value.length > 0) suggestionsDismissed.value = true
    return
  }

  if (direction === 'accept') {
    if (fileToken.value !== null) {
      acceptFileSuggestion(visibleFileEntries.value[fileActiveIndex.value])
      return
    }
    if (visibleSuggestions.value.length > 0) acceptSuggestion(visibleSuggestions.value[suggestionIndex.value])
    return
  }

  if (visibleFileEntries.value.length > 0) {
    moveFileSuggestion(direction === 'down' ? 1 : -1)
    return
  }
  moveSuggestion(direction === 'down' ? 1 : -1)
}

/**
 * 在途提交先拦住界面命令并保留草稿；无在途提交时，`/compact`、`/new` 在启动分支与普通发送门禁之前处理。
 * 命令被拦下时说明原因；未就绪的压缩只保留草稿、不启动 Runtime。
 * 其余输入点击即移交待发送展示，Runtime 未就绪时先启动，就绪后提交固定快照；失败交回输入。
 * `steer` 由 Ctrl/⌘+Enter 带来：运行中中止当前轮次并立即发送，其余情况由宿主按空闲处理，等价普通发送。
 */
async function submit(steer = false): Promise<void> {
  if (historyOnly.value) return
  // 停靠确认卡未收起时拦截新消息发送：保留草稿并轻抖卡片，避免绕过待批准请求；与卡片渲染条件对齐排除新草稿。
  const activeApproval = extensionStore.dockApprovalDialog
  if (!workspaceTabsStore.isChatNewDraft
    && activeApproval !== null
    && extensionStore.minimizedDialogId !== activeApproval.id) {
    extensionStore.triggerApprovalGuard()
    return
  }
  if (submitting.value || sessionViewStore.pendingPrompt !== null) {
    if (draft.value.trim() === '/new' || draft.value === '/compact' || draft.value.startsWith('/compact ')) {
      showCommandHint('消息正在提交，稍后再执行界面命令；当前草稿已保留。')
    }
    return
  }
  // 新建对话由 Desktop 发起：在当前标签内就地替换，结束原实例并清空它的会话身份。
  // 判定用 trim：斜杠补全写入的候选带一个尾随空格，命令文本不能因此被当成普通输入发给模型。
  if (draft.value.trim() === '/new') {
    const projectPath = projectStore.currentProject?.path ?? null
    const tabKey = workspaceTabsStore.activeTab
    draft.value = ''
    // 新建不继承任何旧的自动发送意图。
    cancelStartup()
    // 新建只收敛原标签；不在旧实例结束后补开会话，首次发送时才创建执行目标。
    const { outcome } = await workspaceTabsStore.startNewChatInTab()
    if (projectPath !== (projectStore.currentProject?.path ?? null) || tabKey !== workspaceTabsStore.activeTab) return
    // 本来就空、以及打开其他会话期间都只是没替换，用一次性说明交代原因；
    // 结束原实例未确认时不在这里重复文案，顶部已有结束失败的提示条。
    if (outcome === 'already-new') showCommandHint(NEW_CHAT_HINT_ALREADY)
    if (outcome === 'busy') showCommandHint(NEW_CHAT_HINT_BUSY)
    return
  }

  // 手动压缩由 Desktop 发起：Pi 的 prompt 不解释内置斜杠命令，直接发送只会把命令文本当成用户输入。
  if (draft.value === '/compact' || draft.value.startsWith('/compact ')) {
    // 未就绪时保留草稿：压缩需要已有会话上下文，不是“发送后自动补发”的输入。
    if (!runtimeReady.value) {
      showCommandHint(COMPACT_HINT_UNBOUND)
      return
    }
    // 会话不空闲或投影未同步时请求根本不会发出：保留命令并说明原因，而不是按了 Enter 毫无反应。
    if (!canSubmit.value) {
      showCommandHint(COMPACT_HINT_BLOCKED)
      return
    }
    const instructions = draft.value.slice('/compact'.length).trim()
    const message = draft.value
    // 命令在发出时即从输入框移除：压缩含一次摘要调用，可达数十秒，期间把命令留在框里会与后续输入混在一起。
    draft.value = ''
    const outcome = await runtimeStore.compact(instructions === '' ? null : instructions)
    // 请求根本没发出（会话忙、目标已变）时把命令还回输入框，便于稍后重试；用户已输入新内容时不覆盖。
    if (outcome === 'refused' && draft.value === '') {
      draft.value = message
      showCommandHint(COMPACT_HINT_BLOCKED)
    }
    return
  }

  if (!canSend.value) return

  // 图片本体随该轮入队，但标注资料只在启动用户轮次时作为独立消息附带：
  // followUp 排队会让它错过所属轮次，因此只在普通排队时拦下；插队会启动新一轮，标注可随该轮附带。
  if (!steer && runtimeInfo.value?.isStreaming === true
    && pendingImages.value.some(image => hasImageAnnotations(image.annotations))) {
    showCommandHint('带标注的图片不能排队，请等本轮结束再发送。')
    return
  }

  const projectPath = projectStore.currentProject?.path ?? null
  const tabKey = workspaceTabsStore.activeTab
  if (projectPath === null || tabKey === null) return

  // 草稿选定 Antigravity 运行时时直接接管当前标签进入独立 ACP 会话，不走 Pi 队列或默认回退。
  const firstSelection = sessionViewStore.currentFirstSelection
  if (workspaceTabsStore.isNewConversationDraft && firstSelection?.runtime === 'antigravity') {
    if (pendingImages.value.length > 0) {
      showCommandHint('Antigravity 会话暂不支持图片附件，提示词和图片已保留。')
      return
    }
    if (!antigravityStore.ready || firstSelection.model === null) {
      showCommandHint(antigravityStore.availability?.message ?? 'Antigravity 当前未就绪，已保留草稿。')
      return
    }
    const text = draft.value
    const modelId = firstSelection.model.modelId
    const thinkingLevel = firstSelection.agyThinkingLevel ?? antigravityStore.defaultThinkingLevel ?? null
    const selectionKey = workspaceTabsStore.firstPromptSelectionKey
    draft.value = ''
    if (selectionKey !== null) sessionViewStore.clearFirstSelection(selectionKey)
    workspaceTabsStore.startAntigravityChat(projectPath, tabKey, text, modelId, thinkingLevel)
    return
  }

  const pending = sessionViewStore.beginPendingPrompt(projectPath, tabKey, sessionViewStore.key,
    { draft: draft.value, images: [...pendingImages.value] })
  if (pending === null) return
  submittedAt.set(pending.id, Date.now())
  sample('submit', 0, 0, 0, 0, pending.id)
  if (steer) promptBehaviors.set(pending.id, 'steer')
  // 运行中 followUp 带图提交会把图片放进官方队列；重排无法重入图片，先标记以禁用单条操作。
  // 插队会直接启动新一轮，图片不进入队列，不置位。
  if (!steer && runtimeInfo.value?.isStreaming === true && pendingImages.value.length > 0) {
    queueHasImages.value = true
  }
  draft.value = ''
  pendingImages.value = []

  if (!runtimeReady.value) {
    // 普通空标签与 `/new` 草稿都不恢复旧挂起会话；启动后只处理点击发送时固定的快照。
    startupProjectPath = projectPath
    startupTabKey = tabKey
    startupSessionId = workspaceTabsStore.isNewConversationDraft ? null
      : workspaceTabsStore.sessionIdForTab(projectPath, tabKey) ?? runtimeStore.suspendedSessionId
    startupPromptId = pending.id
    startupRequested.value = true
    try {
      await sessionStore.open(startupSessionId, false, projectPath, tabKey, 'execute')
      if (startupPromptId === pending.id && sessionStore.actionError !== null) cancelStartup()
    } catch (error) {
      if (startupPromptId === pending.id) {
        cancelStartup()
        showCommandHint(error instanceof Error ? error.message : '启动失败，输入已恢复。')
      }
    }
    return
  }
  await dispatchPendingPrompt(pending.id)
}

/** 恢复时合并后续草稿；离开原标签后的迟到失败只能写回原输入身份。 */
function restorePendingPrompt(id: number): void {
  if (submittedAt.delete(id)) sample('cancel', 0, 0, 0, 0, id)
  const pending = sessionViewStore.takePendingPrompt(id)
  // 排队意图随本次提交失效：恢复后的输入一律按缺省 followUp 重新提交。
  promptBehaviors.delete(id)
  if (pending === null) return
  if (!workspaceTabsStore.hasChatTabKey(pending.projectPath, pending.tabKey)) {
    sessionViewStore.releaseImages(pending.input.images)
    return
  }
  if (mounted && workspaceTabsStore.activeTab === pending.tabKey
    && projectStore.currentProject?.path === pending.projectPath
    && (pending.phase === 'starting' || pending.phase === 'cancelled' || sessionViewStore.key === pending.inputKey)) {
    draft.value = [pending.input.draft, draft.value].filter(Boolean).join('\n')
    pendingImages.value = [...pending.input.images, ...pendingImages.value]
  } else {
    const sessionId = workspaceTabsStore.sessionIdForTab(pending.projectPath, pending.tabKey)
    sessionViewStore.restoreInput(sessionId === null ? pending.inputKey : `session:${sessionId}`, pending.input)
  }
}

function cancelStartup(beforeInputSwitch = false): void {
  const id = startupPromptId
  startupPromptId = null
  startupRequested.value = false
  if (id === null) return
  const pending = sessionViewStore.getPendingPrompt(id)
  if (pending === null) return
  if (beforeInputSwitch) {
    // 首次绑定之前可能只有 idle/run 身份，不能把恢复内容留在公共输入框里带进另一标签。
    // 连同启动期间的新草稿一起留在原标签，回来后再交回输入；不再自动发送。
    // 本次提交没有发出，插队意图随之作废，避免恢复后再提交时沿用。
    promptBehaviors.delete(id)
    if (submittedAt.delete(id)) sample('cancel', 0, 0, 0, 0, id)
    sessionViewStore.updatePendingPrompt(id, { phase: 'cancelled', input: {
      draft: [pending.input.draft, draft.value].filter(Boolean).join('\n'),
      images: [...pending.input.images, ...pendingImages.value]
    } })
    draft.value = ''
    pendingImages.value = []
  } else restorePendingPrompt(id)
}

/** 提交固定输入，不重新读取草稿；受理结果与展示身份分开，切走后也能收敛原消息。 */
async function dispatchPendingPrompt(id: number): Promise<void> {
  const pending = sessionViewStore.pendingPrompt
  if (pending?.id !== id || runtimeView.value.phase !== 'ready') {
    restorePendingPrompt(id)
    return
  }
  const target = runtimeView.value.snapshot
  const originKey = sessionViewStore.key
  const firstSelection = pending.firstSelection
  if (firstSelection !== null) {
    // 每次异步切换后核对原绑定，防止把首发设置或消息应用到切换后的标签。
    const stillBound = (): boolean => {
      const view = runtimeView.value
      return mounted && props.active && workspaceTabsStore.isChatInteractive
        && projectStore.currentProject?.path === pending.projectPath && workspaceTabsStore.activeTab === pending.tabKey
        && workspaceTabsStore.firstPromptSelectionKey === firstSelection.key && sessionViewStore.key === originKey
        && sessionViewStore.pendingPrompt?.id === id && view.phase === 'ready'
        && view.snapshot.runId === target.runId && view.snapshot.runtimeId === target.runtimeId
        && view.snapshot.info?.sessionId === target.info?.sessionId
    }
    const keepInput = (hint?: string): void => {
      if (hint !== undefined && stillBound()) showCommandHint(hint)
      restorePendingPrompt(id)
    }
    if (!stillBound()) return keepInput()
    try {
      const model = firstSelection.model
      if (model !== null) {
        const matchesModel = (): boolean => {
          const view = runtimeView.value
          const info = view.phase === 'ready' ? view.snapshot.info : null
          return info?.modelProvider === model.provider && info.modelId === model.modelId
        }
        if (!matchesModel()) await runtimeStore.switchModel(model.provider, model.modelId)
        if (!stillBound()) return keepInput()
        if (!matchesModel()) return keepInput('所选模型未能应用，输入和选择已保留。')
      }
      const level = firstSelection.thinkingLevel
      if (level !== null) {
        await runtimeStore.refreshCapabilities()
        if (!stillBound()) return keepInput()
        if (runtimeStore.thinkingLevel !== level) await runtimeStore.switchThinkingLevel(level)
        if (!stillBound()) return keepInput()
        if (runtimeStore.thinkingLevel !== level) return keepInput('思考程度未能应用，输入和选择已保留。')
      }
    } catch {
      return keepInput('首发设置未能应用，输入和选择已保留。')
    }
  }
  if (pending.input.images.length > 0 && imageSupported.value === false) {
    restorePendingPrompt(id)
    showCommandHint('当前模型不支持图片，提示词和图片资料已保留。')
    return
  }
  const previousUserIds = runtimeStore.messages.filter(message => message.role === 'user').map(message => message.id)
  let cancelTiming: (() => void) | undefined
  sessionViewStore.updatePendingPrompt(id, { phase: 'sending', inputKey: originKey,
    target: target.runId === null ? null : { runId: target.runId, runtimeId: target.runtimeId },
    sessionId: target.info?.sessionId ?? null,
    previousUserIds })
  submitting.value = true
  preparingPrompt.value = true
  // 在切走前记住权威消息已经到达，迟到的失败不能把已发送输入恢复成可重复发送的草稿。
  let projected = false
  const stopProjectionWatch = watch(() => {
    const current = sessionViewStore.getPendingPrompt(id)
    return current !== null && sessionViewStore.hasPendingMessage(current)
  }, present => { projected ||= present }, { immediate: true, flush: 'sync' })
  try {
    const images: PromptImageInput[] = []
    for (const entry of pending.input.images) {
      images.push({ name: entry.file.name, mimeType: entry.file.type, data: await readAsBase64(entry.file),
        ...(entry.annotations === undefined ? {} : { annotations: cloneImageAnnotations(entry.annotations) }) })
    }
    // 附件读取期间切走、关闭标签或卸载，不再发出请求，输入回到原归属。
    if (!mounted || runtimeView.value.phase !== 'ready' || runtimeView.value.snapshot.runId !== target.runId
      || runtimeView.value.snapshot.runtimeId !== target.runtimeId
      || runtimeView.value.snapshot.info?.sessionId !== target.info?.sessionId
      || sessionViewStore.key !== originKey || workspaceTabsStore.activeTab !== pending.tabKey
      || !props.active || targetOpening.value) {
      restorePendingPrompt(id)
      return
    }
    // 提交方式只按本次提交读取一次；缺省 followUp 等当前 run 结束，steer 中止当前轮次并立即发送。
    const behavior = promptBehaviors.get(id) ?? 'followUp'
    promptBehaviors.delete(id)
    const at = submittedAt.get(id) ?? Date.now()
    submittedAt.delete(id)
    const run = target.runId ?? 0
    const binding = target.runtimeId ?? 0
    sample('prepared', Date.now() - at, run, binding, 0, id)
    if (!target.info?.isStreaming && run && binding) cancelTiming = beginResponse(run, binding, id, at, previousUserIds)
    const result = await runtimeStore.send(pending.input.draft, images, behavior)
    if (result?.ok) sample('accepted', Date.now() - at, run, binding, 0, id)
    if (!result?.ok || result.data.disposition !== 'started') cancelTiming?.()
    if (firstSelection !== null && (result?.ok || projected)) sessionViewStore.clearFirstSelection(firstSelection.key)
    if (result?.ok) {
      if (result.data.disposition === 'handled' && pending.input.images.length > 0) {
        // 命令已消费提示词，但没有启动本轮；图片资料不因此被清空或成为命令参数。
        const retained = sessionViewStore.takePendingPrompt(id)
        if (retained !== null) await restoreFollowingInput(retained.projectPath, retained.tabKey,
          retained.inputKey, { draft: '', images: retained.input.images })
      } else if (result.data.disposition === 'started' && !projected) sessionViewStore.updatePendingPrompt(id, { phase: 'accepted' })
      else sessionViewStore.finishPendingPrompt(id)
    } else {
      if (projected) sessionViewStore.finishPendingPrompt(id)
      else restorePendingPrompt(id)
    }
    if (mounted && props.active && workspaceTabsStore.activeTab === pending.tabKey) editor.value?.focus()
  } catch (error) {
    cancelTiming?.()
    if (projected) {
      if (firstSelection !== null) sessionViewStore.clearFirstSelection(firstSelection.key)
      sessionViewStore.finishPendingPrompt(id)
    } else restorePendingPrompt(id)
    if (mounted && runtimeView.value.phase === 'ready' && runtimeView.value.snapshot.runId === target.runId
      && runtimeView.value.snapshot.runtimeId === target.runtimeId
      && runtimeView.value.snapshot.info?.sessionId === target.info?.sessionId) {
      promptView.value = { phase: 'error', error: { code: 'INVALID_REQUEST', message: error instanceof Error ? error.message : '读取图片失败；输入已恢复。' } }
    }
  } finally {
    stopProjectionWatch()
    submitting.value = false
    if (runtimeView.value.phase === 'ready' && runtimeView.value.snapshot.runId === target.runId
      && runtimeView.value.snapshot.runtimeId === target.runtimeId) preparingPrompt.value = false
  }
}

/** 恢复失败时只交回期间留底的后续草稿，不把结果未知的原输入当成未发送。 */
async function restoreFollowingInput(projectPath: string, tabKey: string, inputKey: string, input: SessionInput): Promise<void> {
  // 原位新建会改变输入身份，先让现有的输入留底 watch 完成，避免回填又被清空。
  await nextTick()
  if (!workspaceTabsStore.hasChatTabKey(projectPath, tabKey)) {
    sessionViewStore.releaseImages(input.images)
  } else if (mounted && workspaceTabsStore.activeTab === tabKey && projectStore.currentProject?.path === projectPath) {
    draft.value = [input.draft, draft.value].filter(Boolean).join('\n')
    pendingImages.value = [...input.images, ...pendingImages.value]
  } else {
    const sessionId = workspaceTabsStore.sessionIdForTab(projectPath, tabKey)
    sessionViewStore.restoreInput(sessionId === null ? inputKey : `session:${sessionId}`, input)
  }
}

/** 用户确认后先核对同步，再结束原运行；关闭未确认时不恢复原输入，更不自动重发。 */
async function confirmPendingRecovery(): Promise<void> {
  const id = pendingRecoveryId.value
  pendingRecoveryId.value = null
  if (id === null || !mounted || !props.active || submitting.value || targetOpening.value) return
  const selected = sessionViewStore.pendingPrompt
  if (selected?.id !== id || selected.phase !== 'unconfirmed' || selected.checking) return
  await sessionViewStore.checkPendingPrompt(id)
  const pending = sessionViewStore.getPendingPrompt(id)
  if (pending === null || pending.phase !== 'unconfirmed' || pending.checking || pending.target === null
    || !mounted || !props.active || targetOpening.value || workspaceTabsStore.activeTab !== pending.tabKey
    || projectStore.currentProject?.path !== pending.projectPath) return

  const following: SessionInput = { draft: draft.value, images: [...pendingImages.value] }
  const originKey = sessionViewStore.key
  draft.value = ''
  pendingImages.value = []
  sessionViewStore.updatePendingPrompt(id, { phase: 'recovering', notice: null })
  let followingOwned = true
  const returnFollowing = async (): Promise<void> => {
    if (!followingOwned) return
    followingOwned = false
    await restoreFollowingInput(pending.projectPath, pending.tabKey, originKey, following)
  }
  // 结束动作会清空旧投影；同步记住关闭期间到达的正式消息，不能据清空后的视图恢复同一输入。
  const stopProjectionWatch = watch(() => {
    const current = sessionViewStore.getPendingPrompt(id)
    return current !== null && sessionViewStore.hasPendingMessage(current)
  }, present => {
    const current = sessionViewStore.getPendingPrompt(id)
    if (present && current !== null && !current.projected) sessionViewStore.updatePendingPrompt(id, { projected: true })
  }, { immediate: true, flush: 'sync' })
  try {
    if (sessionViewStore.hasPendingMessage(sessionViewStore.getPendingPrompt(id) ?? pending)) {
      sessionViewStore.finishPendingPrompt(id)
      await returnFollowing()
      return
    }
    const { outcome } = await workspaceTabsStore.startNewChatInTab({
      projectPath: pending.projectPath, tabKey: pending.tabKey, runId: pending.target.runId,
      runtimeId: pending.target.runtimeId, sessionId: pending.sessionId
    })
    const current = sessionViewStore.getPendingPrompt(id)
    if (current === null) {
      sessionViewStore.releaseImages(following.images)
      followingOwned = false
      return
    }
    if (outcome === 'started' || outcome === 'already-new') {
      const projected = sessionViewStore.hasPendingMessage(current)
      if (projected) sessionViewStore.releaseImages(current.input.images)
      followingOwned = false
      sessionViewStore.updatePendingPrompt(id, { phase: 'cancelled', checking: false, projected: false,
        input: projected ? following : {
          draft: [current.input.draft, following.draft].filter(Boolean).join('\n'),
          images: [...current.input.images, ...following.images]
        } })
      // 复用按原标签恢复的通道；切走或卸载时保留到下次进入，不跨标签回填。
      return
    }
    await returnFollowing()
    const remaining = sessionViewStore.getPendingPrompt(id)
    if (remaining !== null) {
      if (sessionViewStore.hasPendingMessage(remaining)) sessionViewStore.finishPendingPrompt(id)
      else sessionViewStore.updatePendingPrompt(id, { phase: 'unconfirmed', notice: outcome === 'refused'
        ? '结束原运行未确认；原输入已保留，未自动重发。'
        : '原目标已变化或正在处理会话操作；原输入已保留，请重新核对。' })
    }
  } catch (error) {
    await returnFollowing()
    const remaining = sessionViewStore.getPendingPrompt(id)
    if (remaining !== null) {
      if (sessionViewStore.hasPendingMessage(remaining)) sessionViewStore.finishPendingPrompt(id)
      else sessionViewStore.updatePendingPrompt(id, { phase: 'unconfirmed',
        notice: `恢复输入未完成：${error instanceof Error ? error.message : String(error)}；原输入已保留。` })
    }
  } finally {
    stopProjectionWatch()
  }
}

/** 停止：先等在途队列操作落定，再收集排队文本交回草稿并中止；清队未确认时暂缓，避免文本被静默清掉。 */
function stop(): void {
  if (stopping.value) return
  stopping.value = true
  void (async () => {
    try {
      while (queueOperation !== null) await queueOperation
      if (queuedCount.value > 0) {
        const restored = await takeQueuedTexts()
        if (restored === null) {
          showCommandHint('排队撤回未确认，已暂缓停止；请再次点击停止。')
          return
        }
        if (restored.length > 0) {
          draft.value = [restored.join('\n'), draft.value].filter(Boolean).join('\n')
          showCommandHint('已停止，排队消息已交回输入框；其中的图片不会恢复。')
        }
      }
      await runtimeStore.stopOperation()
    } finally {
      stopping.value = false
    }
  })()
}

/** 启动只等待原标签绑定就绪；首发和已绑定后的重试共用同一派发入口。 */
watch(
  () => startupRequested.value && runtimeReady.value && projectionSync.value === 'synced'
    && !targetOpening.value && !sessionStore.awaitingTrust && !sessionStore.awaitingInterrupt
    && props.active && workspaceTabsStore.activeTab === startupTabKey
    && projectStore.currentProject?.path === startupProjectPath
    && (startupSessionId === null || runtimeInfo.value?.sessionId === startupSessionId)
    && canSubmit.value,
  (pending) => {
    if (!pending || startupPromptId === null) return
    const id = startupPromptId
    startupPromptId = null
    startupRequested.value = false
    void dispatchPendingPrompt(id)
  }
)

/** 换项目、启动失败或取消信任确认时作废自动发送意图，不让它泄漏到其他会话。 */
watch(() => [projectStore.currentProject?.path ?? null, workspaceTabsStore.activeTab] as const, ([path, key]) => {
  if (path !== startupProjectPath || key !== startupTabKey) cancelStartup(true)
}, { flush: 'sync' })
watch(() => runtimeView.value.phase, (phase) => {
  // 新草稿不接受旧实例的关闭状态；新会话启动失败由打开请求的实际结果收敛。
  if (workspaceTabsStore.isChatNewDraft) return
  if (phase === 'failed' || phase === 'closed' || phase === 'stopping') cancelStartup()
})
watch(() => sessionStore.awaitingTrust || sessionStore.awaitingInterrupt, (awaiting, previous) => {
  if (previous && !awaiting && !targetOpening.value && !runtimeReady.value) cancelStartup()
})

/** 启动取消或显式恢复后的快照只交回原标签，合并后续草稿，不自动发送。 */
watch(() => sessionViewStore.pendingPrompt, pending => {
  if (pending?.phase === 'cancelled') restorePendingPrompt(pending.id)
}, { flush: 'post' })

/** Extension 填充文本到达时写入：只在用户未输入时覆盖，否则保留用户内容并提示。 */
watch(editorTextVersion, () => {
  const text = editorText.value
  if (text === null) return
  extensionStore.markEditorTextConsumed()
  if (workspaceTabsStore.isChatNewDraft) return
  if (draft.value.trim() === '') {
    draft.value = text
    editor.value?.focus()
  }
})

/**
 * 补全候选：Pi 资源，或 Desktop 层自己拦截的界面命令。
 * 界面命令不在宿主资源清单里（那三类只对应扩展命令、模板与技能），因此由页面本地提供。
 */
type ComposerSuggestionKind = PiResourceKind | 'desktop'

interface DesktopCommandEntry {
  readonly kind: 'desktop'
  readonly name: string
  readonly description: string
}

type ComposerSuggestion = PiResourceEntry | DesktopCommandEntry

/** Desktop 层拦截的命令：`/compact` 走手动压缩，`/new` 在当前标签内就地新建对话；恢复已回收的会话由侧栏打开会话，或在发送时自动恢复。 */
const DESKTOP_COMMANDS: readonly DesktopCommandEntry[] = [
  { kind: 'desktop', name: 'compact', description: '压缩当前会话上下文（可跟摘要说明）' },
  { kind: 'desktop', name: 'new', description: '新建对话（结束当前对话）' }
]

/** 分组顺序与标题：界面命令置前，其次是技能，保证输入 `/` 时本应用支持的入口一定在候选里。 */
const SUGGESTION_GROUPS: readonly { readonly kind: ComposerSuggestionKind; readonly label: string }[] = [
  { kind: 'desktop', label: '界面命令' },
  { kind: 'skill', label: '技能' },
  { kind: 'prompt', label: '模板' },
  { kind: 'extension', label: '扩展命令' }
]
/** 每组各自的条数上限；不用全局上限截断，否则排在后面的技能永远进不了候选。 */
const MAX_SUGGESTIONS_PER_KIND = 8
/** 斜杠补全：查询串来自编辑器对光标的判定（`/` 在行首或空白之后且尚未输入空白），不再限整条草稿前缀。 */
const commandQuery = ref<string | null>(null)

function onCommandQuery(query: string | null): void {
  commandQuery.value = query === null ? null : query.toLowerCase()
}
const suggestionsDismissed = ref(false)
const suggestionIndex = ref(0)
const commandList = ref<HTMLElement | null>(null)

/** 候选分组：`index` 是该条在扁平列表中的位置，键盘导航与选中态都按它对应。 */
interface SuggestionGroup {
  readonly kind: ComposerSuggestionKind
  readonly label: string
  readonly items: readonly { readonly entry: ComposerSuggestion; readonly index: number }[]
}

/** 名称完全匹配 > 前缀 > 包含 > 按顺序的非连续字符 > 描述包含；显式 `skill:` 只搜索技能。 */
function commandMatchRank(entry: ComposerSuggestion, query: string): number | null {
  const skillOnly = query.startsWith('skill:')
  if (skillOnly && entry.kind !== 'skill') return null
  const needle = skillOnly ? query.slice('skill:'.length) : query
  // 空查询保留资源清单的原始顺序；`/skill:` 则列举技能。
  if (needle === '') return 0

  const name = entry.name.toLowerCase()
  const skillName = entry.kind === 'skill' && name.startsWith('skill:')
    ? name.slice('skill:'.length)
    : name
  const names = skillOnly ? [skillName] : [skillName, name]
  if (names.some((candidate) => candidate === needle)) return 0
  if (names.some((candidate) => candidate.startsWith(needle))) return 1
  if (names.some((candidate) => candidate.includes(needle))) return 2

  for (const candidate of names) {
    let position = 0
    let matched = true
    for (const character of needle) {
      const found = candidate.indexOf(character, position)
      if (found < 0) {
        matched = false
        break
      }
      position = found + character.length
    }
    if (matched) return 3
  }
  return entry.description?.toLowerCase().includes(needle) ? 4 : null
}

/**
 * 候选来源：界面命令始终在列；其余在 Runtime 就绪时用当前会话已加载的资源，未就绪时用主进程一次性预读的技能清单。
 * 两份数据不合并、不去重：就绪后预读结果立即作废，运行中的清单是唯一权威。
 */
const candidateEntries = computed<readonly ComposerSuggestion[]>(() => [
  ...DESKTOP_COMMANDS,
  ...(runtimeReady.value ? resourceStore.entries : resourceStore.previewSkills)
])

/** 按类型分组后，各组先按匹配优先级排序再限量，同级保持资源清单的原始顺序。 */
const matchedGroups = computed<readonly SuggestionGroup[]>(() => {
  const query = commandQuery.value
  if (query === null) return []

  const groups: SuggestionGroup[] = []
  let index = 0
  for (const group of SUGGESTION_GROUPS) {
    const ranked: { entry: ComposerSuggestion; rank: number }[] = []
    for (const entry of candidateEntries.value) {
      if (entry.kind !== group.kind) continue
      const rank = commandMatchRank(entry, query)
      if (rank !== null) ranked.push({ entry, rank })
    }
    ranked.sort((left, right) => left.rank - right.rank)
    const items = ranked.slice(0, MAX_SUGGESTIONS_PER_KIND).map(({ entry }) => ({ entry, index: index++ }))
    if (items.length > 0) groups.push({ kind: group.kind, label: group.label, items })
  }
  return groups
})

/** 扁平候选：键盘导航与 `activeListId` 判断仍按它工作，顺序与分组渲染一致。 */
const matchedSuggestions = computed<readonly ComposerSuggestion[]>(() => (
  matchedGroups.value.flatMap((group) => group.items.map((item) => item.entry))
))
const visibleSuggestions = computed(() => (suggestionsDismissed.value ? [] : matchedSuggestions.value))
const visibleSuggestionGroups = computed<readonly SuggestionGroup[]>(() => (
  suggestionsDismissed.value ? [] : matchedGroups.value
))

watch(matchedSuggestions, () => {
  suggestionIndex.value = 0
})

watch(commandQuery, () => {
  suggestionsDismissed.value = false
})

function moveSuggestion(step: number): void {
  const count = visibleSuggestions.value.length
  if (count === 0) return
  suggestionIndex.value = (suggestionIndex.value + step + count) % count
}

/**
 * 接受候选：在光标处插入完整命令并补一个尾随空格供追加参数，不自动发送。
 * 一条消息里可以插入多条命令（每处 `/` 都会弹候选）；只有开头那一条会被宿主展开成技能。
 */
function acceptSuggestion(entry: ComposerSuggestion | undefined): void {
  if (entry === undefined) return
  editor.value?.insertCommand(`/${entry.name}`)
  // 一条消息里出现第二条命令时才提醒：宿主只展开开头那条，其余只会作为文字发出。
  const commandTokens = draft.value.match(/(^|\s)\/[A-Za-z][\w:.-]*/gu)?.length ?? 0
  if (commandTokens > 1) {
    showCommandHint('宿主只展开开头的一条技能命令，后面的会作为普通文字发出。')
  }
}

/** `@` 文件引用：候选来自主进程按当前项目建的文件索引；插入的是相对路径文本，不传文件内容。 */
const MAX_FILE_SUGGESTIONS = 8
const FILE_QUERY_DEBOUNCE_MS = 120
const projectFileStore = useProjectFileStore()

/** 光标处的 `@` 查询串；光标不在引用里时为 null。定位由编辑器做，这里只用它决定候选与 Enter 归属。 */
const fileToken = ref<string | null>(null)
const fileActiveIndex = ref(0)
const fileList = ref<HTMLElement | null>(null)

// 两个列表各自在键盘移动时跟随滚动；条数超限时高亮项不会被留在视野之外。
watch(suggestionIndex, () => scrollActiveOptionIntoView(commandList.value))
watch(fileActiveIndex, () => scrollActiveOptionIntoView(fileList.value))
const filesDismissed = ref(false)
/** 防抖待发标志：这段时间里候选还是上一轮的，Enter 必须等结果而不是发送半截路径。 */
const fileSearchScheduled = ref(false)
let fileSearchTimer = 0

/** 编辑器上报光标前的查询串：查询没变时不动计时器，避免连续按键把检索无限推迟。 */
function onFileQuery(query: string | null): void {
  if (query === null) {
    cancelFileSearch()
    fileToken.value = null
    return
  }

  if (fileToken.value === query) return

  fileToken.value = query
  cancelFileSearch()
  fileSearchScheduled.value = true
  fileSearchTimer = window.setTimeout(() => {
    fileSearchTimer = 0
    fileSearchScheduled.value = false
    void projectFileStore.search(query)
  }, FILE_QUERY_DEBOUNCE_MS)
}

function cancelFileSearch(): void {
  if (fileSearchTimer === 0) return
  window.clearTimeout(fileSearchTimer)
  fileSearchTimer = 0
  fileSearchScheduled.value = false
}

/** 查询串一变就回到第一条候选，并撤销上一次的 Esc 收起。 */
watch(fileToken, () => {
  fileActiveIndex.value = 0
  filesDismissed.value = false
})

/** 可见候选：引用消失、被 Esc 收起或候选为空时都不显示。 */
const visibleFileEntries = computed<readonly string[]>(() => {
  if (fileToken.value === null || filesDismissed.value) return []
  return projectFileStore.entries.slice(0, MAX_FILE_SUGGESTIONS)
})

/** 补全是否占着 Enter：防抖待发与请求进行中同样算占用，否则快速回车会把半截路径发出去。 */
const fileCompletionActive = computed(() => (
  fileToken.value !== null
  && !filesDismissed.value
  && (fileSearchScheduled.value || projectFileStore.pending || visibleFileEntries.value.length > 0)
))

/** 补全弹层是否展开：展开期间方向键、Tab 与 Esc 归本组件处理，编辑器只负责上报。 */
const completionOpen = computed(() => fileCompletionActive.value || visibleSuggestions.value.length > 0)

/** 弹层归属：两个列表互斥出现，`aria-controls` 指向当前真正显示的那个；都没有打开时没有可指向的元素。 */
const activeListId = computed(() => {
  if (visibleFileEntries.value.length > 0) return 'prompt-file-list'
  return visibleSuggestions.value.length > 0 ? 'prompt-command-list' : undefined
})
const activeListOpen = computed(() => (
  visibleFileEntries.value.length > 0 || visibleSuggestions.value.length > 0
))

function moveFileSuggestion(step: number): void {
  const count = visibleFileEntries.value.length
  if (count === 0) return
  fileActiveIndex.value = (fileActiveIndex.value + step + count) % count
}

/** 候选行的两列：条目名与所在目录；目录尾 `/` 只是标记，显示时按去掉标记后的路径切分。 */
function fileName(path: string): string {
  const trimmed = path.endsWith('/') ? path.slice(0, -1) : path
  const slash = trimmed.lastIndexOf('/')
  return slash >= 0 ? trimmed.slice(slash + 1) : trimmed
}

function fileDirectory(path: string): string {
  const trimmed = path.endsWith('/') ? path.slice(0, -1) : path
  const slash = trimmed.lastIndexOf('/')
  return slash >= 0 ? trimmed.slice(0, slash) : ''
}

/** 接受候选：把 `@查询串` 换成项目相对路径并补一个空格，光标停在插入内容之后。 */
function acceptFileSuggestion(path: string | undefined): void {
  if (path === undefined || fileToken.value === null) return

  // 与文件树拖入共用同一条路径引用规则：目录尾 `/` 标记其类型，含空白的路径加双引号，末尾补一个空格。
  editor.value?.acceptFileQuery(projectEntryReferenceText(path, path.endsWith('/') ? 'directory' : 'file'))
  fileToken.value = null
  filesDismissed.value = false
  cancelFileSearch()
  editor.value?.focus()
}

onMounted(() => {
  // 视图重建时取回当前输入身份的留底，也能通过实际绑定身份取回原位新草稿。
  const restored = sessionViewStore.takeInput(sessionViewStore.key)
  if (restored !== null) {
    draft.value = restored.draft
    pendingImages.value = restored.images
  }
  const pending = sessionViewStore.pendingPrompt
  if (pending?.phase === 'cancelled') restorePendingPrompt(pending.id)
  if (props.active) editor.value?.focus()
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('paste', onGlobalPaste)
})
</script>

<template>
  <!-- 与画布同色（沉陷面由 .session-canvas 提供），输入坞靠描边与阴影浮起；不再用顶部分隔线切开两块。上下内距与消息列底部留白同节奏。 -->
  <p v-if="historyOnly" class="chat-column px-4 py-3 text-desk-muted" role="status">
    此 Antigravity 会话仅可查看历史记录。
  </p>
  <section v-else class="px-4 pt-3 pb-4 sm:px-6">
    <div class="chat-column mx-auto">
      <div v-if="pendingSyncPrompt !== null" class="mb-2 flex flex-wrap items-center gap-2">
        <p v-if="pendingSyncPrompt.phase === 'unconfirmed'" class="text-xs text-desk-muted" role="status">提交结果未确认，文字和附件已保留。</p>
        <AppButton variant="compact" :disabled="pendingSyncPrompt.checking || submitting || targetOpening"
          @click="sessionViewStore.checkPendingPrompt(pendingSyncPrompt.id)">
          {{ pendingSyncPrompt.checking ? '正在核对…' : '重新同步' }}
        </AppButton>
        <AppButton v-if="pendingSyncPrompt.phase === 'unconfirmed'" variant="compact"
          :disabled="pendingSyncPrompt.checking || submitting || targetOpening"
          @click="pendingRecoveryId = pendingSyncPrompt.id">
          结束原运行并恢复输入
        </AppButton>
      </div>
      <!-- 排队条目：运行中提交的输入挂在坞上方，逐条可插队、编辑、删除；文本真源在宿主，页面只渲染回传结果。 -->
      <div v-if="queuedCount > 0" class="mb-2 flex flex-col gap-1.5" role="group" aria-label="已排队的消息">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-xs text-desk-muted" role="status">已排队 {{ queuedCount }} 条</p>
          <AppButton variant="compact" :disabled="queueBusy" @click="clearQueuedPrompts">撤回全部</AppButton>
          <p v-if="queueHasImages" class="text-xs text-desk-muted">队列含图片，单条操作会丢图片</p>
        </div>
        <div
          v-for="item in queueItems"
          :key="item.key"
          class="flex items-center gap-2 rounded-desk-sm border border-desk-line bg-desk-surface-subtle px-2 py-1"
        >
          <span class="shrink-0 text-2xs text-desk-muted">排队</span>
          <span class="min-w-0 flex-1 truncate text-xs text-desk-ink">{{ item.text }}</span>
          <AppButton variant="compact" :disabled="queueBusy || queueHasImages"
            @click="promoteQueueItem(item)">
            插队
          </AppButton>
          <AppButton variant="compact" :disabled="queueBusy || queueHasImages" @click="editQueueItem(item)">
            编辑
          </AppButton>
          <AppButton variant="compact" :disabled="queueBusy || queueHasImages" @click="removeQueueItem(item)">
            删除
          </AppButton>
        </div>
        <p v-if="queueItems.length === 0 && queuedCount > 0" class="text-xs text-desk-muted">正在读取排队内容…</p>
      </div>
      <!-- 可编辑区是 div[role=textbox]，label 的 for 不再生效；无障碍名称直接写在输入组件上。 -->
      <div
        class="prompt-composer-shell"
        :class="dragging || entryDragging ? 'is-dragging' : ''"
        @dragenter="onDragEnter"
        @dragover="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
      >
        <!-- 命令补全：候选在 Runtime 就绪时来自运行中的命令清单、未就绪时来自主进程预读的技能清单，按类型分组展示；Enter 仍然是发送，Tab 或点击接受候选。 -->
        <ul
          v-if="visibleSuggestionGroups.length > 0"
          id="prompt-command-list"
          ref="commandList"
          role="listbox"
          aria-label="可用命令"
          class="dialog-popover scroll-area bottom-full mb-1.5 max-h-64 w-full overflow-y-auto p-1"
        >
          <template v-for="group in visibleSuggestionGroups" :key="group.kind">
            <li role="presentation" class="prompt-composer-group-label">{{ group.label }}</li>
            <li v-for="item in group.items" :key="`${item.entry.kind}-${item.entry.name}`" role="presentation">
              <AppButton
                variant="unstyled"
                role="option"
                :aria-selected="item.index === suggestionIndex"
                class="list-item prompt-composer-option"
                :class="item.index === suggestionIndex ? 'list-item-active' : ''"
                @mousedown.prevent="acceptSuggestion(item.entry)"
              >
                <span class="block min-w-0 truncate font-mono text-xs">/{{ item.entry.name }}</span>
                <span v-if="item.entry.description !== null" class="prompt-composer-option-detail">{{ item.entry.description }}</span>
              </AppButton>
            </li>
          </template>
        </ul>

        <!-- 文件与目录引用补全：候选是当前项目的相对路径（目录以 `/` 结尾），Enter 与 Tab 都接受候选，插入的只是路径文本，不读取文件内容。 -->
        <ul
          v-if="visibleFileEntries.length > 0"
          id="prompt-file-list"
          ref="fileList"
          role="listbox"
          aria-label="项目文件与目录"
          class="dialog-popover scroll-area bottom-full mb-1.5 max-h-64 w-full overflow-y-auto p-1"
        >
          <li v-for="(path, index) in visibleFileEntries" :key="path" role="presentation">
            <AppButton
              variant="unstyled"
              role="option"
              :aria-selected="index === fileActiveIndex"
              class="list-item prompt-composer-option prompt-composer-option-file"
              :class="index === fileActiveIndex ? 'list-item-active' : ''"
              @mousedown.prevent="acceptFileSuggestion(path)"
            >
              <span class="block truncate font-mono text-xs">{{ fileName(path) }}</span>
              <span v-if="fileDirectory(path) !== ''" class="prompt-composer-option-detail">{{ fileDirectory(path) }}</span>
            </AppButton>
          </li>
        </ul>

        <!-- 图片附件行：位于坞内输入框上方，支持点击图片弹出独立标注，无附件时不占位。 -->
        <PromptImageMaterials
          ref="imageMaterials"
          :images="pendingImages"
          :input-key="sessionViewStore.key"
          :active="props.active"
          :disabled="imageMaterialDisabled"
          :attach-disabled="attachDisabled"
          @add="addImageFiles"
          @remove="removeImage"
          @change="updateImageAnnotations"
        />

        <!-- 输入行：左侧 ＋ 菜单、中间输入框、右侧发送/停止，三者在底边对齐，多行时按钮跟随下沿。 -->
        <div class="prompt-composer-row">
          <div ref="plusRoot" class="prompt-composer-plus">
            <AppButton
              variant="icon"
              class="prompt-composer-char"
              :class="{ 'is-open': plusMenuOpen }"
              :aria-expanded="plusMenuOpen"
              aria-controls="prompt-plus-menu"
              aria-label="输入选项"
              :tooltip-hidden="plusMenuOpen"
              @click="togglePlusMenu"
              @keydown="onPlusTriggerKeydown"
            >
              <!-- 旋转只给符号：旋转整块按钮会把边框与提示气泡一起带歪。 -->
              <span class="prompt-composer-char-glyph" aria-hidden="true">＋</span>
              <!-- 展开后菜单本身就是这条提示的展开形态，气泡不再重复列举分类。 -->
              <template #tooltip>输入选项</template>
            </AppButton>
            <!-- 进场从触发键所在的左下角生长，一级列逐行错峰落位；退场交给同名 leave 过渡，比进场更快。
                 菜单是两列：左列是分类行（图片是唯一直接执行的动作），右列是当前分类的二级面板。
                 面板始终展开，点一级行只切换分类，菜单宽度因此不抖动。 -->
            <Transition name="plus-menu-motion">
              <div
                v-if="plusMenuOpen"
                id="prompt-plus-menu"
                ref="plusMenu"
                class="dialog-popover prompt-composer-plus-menu"
                role="group"
                aria-label="输入选项"
                @keydown="onPlusMenuKeydown"
              >
                <div class="prompt-composer-plus-nav">
                  <!-- 触发图片附件选择；图片说明由附件区独立标注，不进入提示词。 -->
                  <AppButton
                    variant="unstyled"
                    class="prompt-composer-plus-nav-row"
                    :disabled="attachDisabled"
                    @click="pickImageFromMenu"
                  >
                    <span>添加图片</span>
                  </AppButton>
                  <AppButton
                    v-for="panel in plusPanelRows"
                    :key="panel.value"
                    variant="unstyled"
                    class="prompt-composer-plus-nav-row"
                    :class="plusPanel === panel.value ? 'is-open' : ''"
                    :aria-expanded="plusPanel === panel.value"
                    :data-plus-panel="panel.value"
                    @click="openPlusPanel(panel.value)"
                  >
                    <span>{{ panel.label }}</span>
                    <span class="prompt-composer-plus-nav-arrow" aria-hidden="true">›</span>
                  </AppButton>
                </div>
                <div :id="`prompt-plus-panel-${plusPanel}`" ref="plusPanelRoot" class="prompt-composer-plus-panel">
                  <template v-if="plusPanel === 'skill'">
                    <!-- 技能：候选与斜杠补全同源，点击只把命令写进草稿，补完任务说明再发送；不设选中值，可反复点选。 -->
                    <AppSelect
                      id="prompt-skill"
                      inline
                      label="技能"
                      searchable
                      search-placeholder="搜索技能…"
                      empty-results-label="没有可用的技能"
                      :groups="skillGroups"
                      model-value=""
                      @update:model-value="insertSkillCommand"
                    />
                  </template>
                  <template v-else>
                    <!-- 常用消息：面板高度固定，内容超出可见高度时只在本区内滚动。 -->
                    <div class="prompt-composer-plus-list scroll-area">
                      <AppButton
                        v-for="(message, index) in quickSendMessages"
                        :key="`${message}-${index}`"
                        variant="unstyled"
                        class="prompt-composer-plus-row prompt-composer-quick-send-row"
                        :class="isCommandMessage(message) ? 'is-command' : ''"
                        :disabled="quickSendDisabled"
                        :title="message"
                        @click="sendQuickMessage(message)"
                      >
                        <span class="min-w-0 whitespace-pre-wrap break-words py-1 leading-snug">{{ message }}</span>
                      </AppButton>
                      <p v-if="quickSendMessages.length === 0" class="prompt-composer-plus-row-note px-2 py-1">尚未配置常用消息，可在设置里添加。</p>
                    </div>
                  </template>
                </div>
              </div>
            </Transition>
          </div>

          <!-- 输入行：纯文本与引用胶囊混排的富文本输入；草稿字符串仍由本组件持有，编辑器只负责视图与光标。 -->
          <PromptRichEditor
            id="prompt-input"
            ref="editor"
            aria-label="输入要发送给 Pi 的提示词"
            :model-value="draft"
            placeholder="输入要发送给 Pi 的内容（可粘贴或拖入图片；@ 引用文件、/ 调用命令）"
            :popup-open="completionOpen"
            :enter-consumes="fileCompletionActive"
            :controls="activeListId"
            :expanded="activeListOpen"
            :described-by="statusText !== null ? 'prompt-status' : undefined"
            @update:model-value="draft = $event"
            @submit="submit"
            @nav="onEditorNav"
            @file-query="onFileQuery"
            @command-query="onCommandQuery"
            @paste-files="onEditorPasteFiles"
          />

          <!-- 模型与思考程度：常驻输入行右侧、发送键之前；新会话可在首条消息前选档位。 -->
          <div class="prompt-composer-runtime-capsules">
            <RuntimeModelSelect
              :new-conversation="workspaceTabsStore.isNewConversationDraft"
              :resetting="workspaceTabsStore.isChatResetting || workspaceTabsStore.isChatBinding"
            />
            <RuntimeThinkingSelect
              :new-conversation="workspaceTabsStore.isNewConversationDraft"
              :resetting="workspaceTabsStore.isChatResetting || workspaceTabsStore.isChatBinding"
            />
          </div>

          <!-- 运行中同时保留发送与停止：发送按队列排入，停止保持主强调色，避免运行中发不出消息。 -->
          <AppButton
            :variant="stopVisible ? 'icon' : 'icon-primary'"
            class="prompt-composer-send"
            :disabled="!canSend"
            :aria-label="stopVisible ? '排队发送' : '发送'"
            @click="submit(false)"
          >
            <template #tooltip>
              {{ stopVisible ? '排队发送（Enter 排队，Ctrl+Enter 中止当前回复并立即发送）' : '发送（Enter 发送，Shift+Enter 换行）' }}
            </template>
            ↑
          </AppButton>
          <AppButton
            v-if="stopVisible"
            variant="icon-primary"
            class="prompt-composer-send"
            :disabled="abortView.phase === 'requesting' || stopping"
            aria-label="停止当前操作"
            @click="stop"
          >
            <template #tooltip>停止当前操作（排队消息会交回输入框）</template>
            ■
          </AppButton>
        </div>
      </div>

      <!-- 信息行在输入坞之外、同一列宽内：状态、被收起的插件请求与会话用量，不挤占输入行。 -->
      <div class="prompt-composer-meta">
        <!-- 状态文本只在异常与进行中出现；正常态让位给用量指标。 -->
        <p
          v-if="statusText !== null"
          id="prompt-status"
          :role="statusRole"
          class="prompt-composer-status"
          :class="statusTone"
        >
          {{ statusText }}
        </p>
        <!-- 被收起的插件请求：点击恢复到对话弹窗，不代替用户取消。 -->
        <button
          v-if="pendingTitle !== null"
          type="button"
          class="prompt-pending"
          title="展开被收起的插件请求"
          @click="extensionStore.restoreDialog()"
        >
          <span aria-hidden="true">❓</span>
          <span class="prompt-pending-text">{{ pendingTitle }}</span>
        </button>
        <!-- 会话用量指标：点击开明细浮层；统计未取到时显示占位。Extension 的 setStatus 项不在输入区展示。 -->
        <button
          type="button"
          class="prompt-usage"
          aria-haspopup="dialog"
          :aria-expanded="usageOpen"
          title="点击查看本会话用量明细"
          @click="usageOpen = true"
        >
          <template v-if="usageParts.length > 0">
            <span
              v-for="part in usageParts"
              :key="part.key"
              class="prompt-metric"
              :class="part.tone"
              :title="part.title"
            >{{ part.text }}</span>
          </template>
          <span v-else class="prompt-metric">用量 —</span>
        </button>
      </div>
    </div>

    <!-- 用量明细与其它弹层一致：Teleport 到 body，不受输入坞的层叠上下文限制。 -->
    <Teleport to="body">
      <AlertDialog
        :open="props.active && pendingRecoveryId !== null"
        title="结束原运行并恢复输入？"
        description="只结束这条消息所属的运行，保留会话历史；结束成功后恢复文字和附件，并保留后续草稿。"
        detail="当前提交结果未确认。会先重新核对消息同步；已观察到正式消息时不重复恢复原输入，恢复后也不会自动发送。"
        confirm-label="结束并恢复输入"
        @confirm="confirmPendingRecovery"
        @cancel="pendingRecoveryId = null"
      />
      <UsageDetailDialog
        :open="usageOpen"
        :usage="usage"
        :rate="rate"
        @close="usageOpen = false"
      />
    </Teleport>
  </section>
</template>
