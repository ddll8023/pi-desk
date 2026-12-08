/**
 * 保存会话面板的展示状态：按项目保存会话列表窗口、打开、重新加载与删除动作，以及本会话的专家选择与回显；列表摘要与打开、切换、删除编排在主进程，完整日志解析与执行在 SDK 宿主。
 *
 * 侧栏按项目树展示会话，因此列表按项目分片保存（键是项目路径）：展开其他项目时懒读取，
 * 已读过的分片在应用内保留，切换项目不需要重新读取。分片只登记主进程回报的项目路径对应的结果，
 * 迟到响应既不能写进其他项目，也不能覆盖本项目更晚的刷新或删除结果。
 * 每个分片保存的是“最近 limit 条”的窗口而不是全量：首屏只取一页，界面触底或点“加载更多”时按页扩大窗口，
 * 上限由 MAX_SESSION_WINDOW 约束；窗口是前缀，所以每次响应都能整体替换分片，不需要偏移量或追加合并，
 * 两次请求之间列表重排、新增或删除也不会产生重复行或空洞。
 * 单次动作失败放在 `actionError`，不影响已加载的列表。
 * 打开前先按会话读取一页历史交给运行切片展示，未绑定时也能看内容；日志读取不排队，失败或过期一律不写入。
 */
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { MAX_SESSION_WINDOW, SESSION_PAGE_SIZE } from '../../../../shared/session-api'
import type { SessionError, SessionExpertCatalog, SessionList, SessionSummary } from '../../../../shared/session-api'
import type { ProjectError } from '../../../../shared/project-api'
import { useTrustStore } from '../../projects/stores/trust'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from './runtime'
import { listSessions, openSession, reloadSession, deleteSession, readSessionFirstPage, listSessionExperts } from '../services/session'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { useTaskWorkspacesStore } from '../../workspace/stores/task-workspaces'
import type { ChatOpenIntent } from '../../workspace/stores/workspace-tabs'

/** `idle` 表示尚未读取该项目的列表；读取中、成功与失败各占一档。 */
type SessionSlicePhase = 'idle' | 'loading' | 'ready' | 'error'

/** 单个项目的会话列表分片；内容与读取状态一起保存，界面按项目取用。 */
interface SessionListSlice {
  readonly phase: SessionSlicePhase
  readonly sessions: readonly SessionSummary[]
  /** 当前窗口大小（最近 limit 条）：加载更多时按页扩大，刷新与变更回传都沿用，列表不会塌回首屏。 */
  readonly limit: number
  readonly skipped: number
  /** 窗口之外仍未读取的会话文件数；大于 0 时界面提供“加载更多”。 */
  readonly remaining: number
  /** 正在扩大窗口；与首屏读取的 `phase === 'loading'` 分开，已有列表时不退回加载态。 */
  readonly loadingMore: boolean
  readonly error: SessionError | null
}

/** 普通读取串行收敛；强制刷新合并后置补读。删除可替换任务，已发出的旧 IPC 只能丢弃结果。 */
interface SessionListReadTask {
  limit: number
  refreshQueued: boolean
  closed: boolean
  readonly promise: Promise<void>
}

/** `idle` 表示尚无当前项目或该项目列表未读取；单次动作失败放在 `actionError`。 */
export type SessionViewState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready' }
  | { phase: 'error'; error: SessionError }

const EMPTY_SLICE: SessionListSlice = {
  phase: 'idle',
  sessions: [],
  limit: SESSION_PAGE_SIZE,
  skipped: 0,
  remaining: 0,
  loadingMore: false,
  error: null
}

export const useSessionStore = defineStore('session', () => {
  /** 按项目路径保存的列表分片；键即主进程回报的项目路径。 */
  const lists = ref<Readonly<Record<string, SessionListSlice>>>({})
  /**
   * 已加载的会话身份集合（跨项目分片）：工作区标签据此判断某个会话是否已经落盘，
   * 未落盘的新会话不会被当成标签身份，标题也就能继续显示「新对话」。
   */
  const loadedSessionIds = computed(() => new Set(
    Object.values(lists.value).flatMap(slice => slice.sessions.map(session => session.sessionId))
  ))
  /**
   * 单次动作失败：打开会话会先切项目，因此失败原因也可能来自 Project 模块；错误码原样保留，
   * 界面只消费 message。
   */
  const actionError = ref<SessionError | ProjectError | null>(null)
  /** 专家清单与诊断；只在需要选择时读取，读取失败不影响会话本身。 */
  const expertCatalog = ref<SessionExpertCatalog>({ experts: [], issues: [] })
  const expertError = ref<SessionError | ProjectError | null>(null)
  /** 清单是否成功读到过：只有读到过才能判「选中的专家已不存在」，否则一次加载失败会被误报成失效。 */
  const expertCatalogLoaded = ref(false)
  /** 当前会话的专家：新建时是用户的选择，打开已有会话时以主进程回报为准。 */
  const selectedExpertId = ref<string | null>(null)
  /**
   * 当前会话的团队：同样只管新建时的选择，打开已有会话以主进程回报为准。
   * 团队非空时专家固定为它的团长，因此这里是“组队”这一件事的唯一状态。
   */
  const selectedTeamId = ref<string | null>(null)
  /**
   * 选中的专家不在清单里：定义被删除或改名后，会话仍持有旧的绑定标识。
   * 绑定不去自动清理——重建同名专家即可恢复，界面只如实反映当前状态。
   */
  const expertBindingInvalid = computed(() => expertCatalogLoaded.value
    && selectedExpertId.value !== null
    && !expertCatalog.value.experts.some(item => item.id === selectedExpertId.value))
  /** 当前会话专家的显示名：清单里找不到该定义时回落标识，界面据此标「已失效」。 */
  const selectedExpertName = computed<string | null>(() => {
    const expertId = selectedExpertId.value
    if (expertId === null) return null
    return expertCatalog.value.experts.find(item => item.id === expertId)?.displayName ?? expertId
  })
  const opening = ref(false)
  /** 最新打开意图固定项目与标签；已发出的请求收敛后才执行下一次，不并发改前台。 */
  const openingProjectPath = ref<string | null>(null)
  let openSequence = 0
  /** 日志读取序号：只让最后一次选择发起的日志首页落地，过期的历史不覆盖当前展示。 */
  let logSequence = 0
  let queuedActions = 0
  let actionTail: Promise<void> = Promise.resolve()
  let pendingTabKey: string | null = null
  /** 删除动作进行中；与打开互斥，避免同一会话同时被打开与删除。 */
  const deleting = ref(false)
  /** 待确认的切换目标（null 表示新建会话）、目标项目与是否需要用户确认中断。 */
  const pendingSessionId = ref<string | null>(null)
  const pendingProjectPath = ref<string | null>(null)
  const awaitingInterrupt = ref(false)
  /** 是否存在等待信任决定后重试的打开请求；与 `pendingSessionId`（可能为 null）配合使用。 */
  const awaitingTrust = ref(false)
  /** 待确认的重载请求：与打开共用中断确认弹窗，但目标是重启当前 Runtime。 */
  const pendingReload = ref(false)
  /** 普通读取共用在途任务；强制刷新等待后置的新读取，不能只等一个更早的快照。 */
  const inflight = new Map<string, SessionListReadTask>()
  const listGenerations = new Map<string, number>()
  let listSequence = 0

  /** 待确认删除的会话：项目路径加摘要；确认后以 allowInterrupt 提交，取消不改动任何文件。 */
  const pendingRemoval = shallowRef<{
    readonly projectPath: string
    readonly session: SessionSummary
  } | null>(null)

  function currentProjectPath(): string | null {
    return useProjectStore().currentProject?.path ?? null
  }

  function sliceOf(projectPath: string): SessionListSlice {
    return lists.value[projectPath] ?? EMPTY_SLICE
  }

  /** 某个项目的列表分片；未读取过时是空闲分片。 */
  function sessionsOf(projectPath: string): readonly SessionSummary[] {
    return sliceOf(projectPath).sessions
  }

  /** 某个项目的读取状态；供侧栏按项目展示空态、错误与重试入口。 */
  function viewOf(projectPath: string): SessionViewState {
    const slice = sliceOf(projectPath)
    if (slice.phase === 'error') {
      return {
        phase: 'error',
        error: slice.error ?? { code: 'INTERNAL_ERROR', message: '读取会话列表失败，可以重试。' }
      }
    }
    if (slice.phase === 'loading') return { phase: 'loading' }
    if (slice.phase === 'ready') return { phase: 'ready' }
    return { phase: 'idle' }
  }

  /** 某个项目下被跳过的文件数、窗口外剩余的会话文件数与当前窗口大小；供侧栏展示分页状态。 */
  function countsOf(projectPath: string): {
    readonly skipped: number
    readonly remaining: number
    readonly limit: number
  } {
    const slice = sliceOf(projectPath)
    return { skipped: slice.skipped, remaining: slice.remaining, limit: slice.limit }
  }

  /** 某个项目是否正在扩大窗口；界面据此把“加载更多”显示为进行中。 */
  function loadingMoreOf(projectPath: string): boolean {
    return sliceOf(projectPath).loadingMore
  }

  /** 某个项目的窗口是否已达上限；到上限后不再提供加载更多，避免无界读取与无界渲染。 */
  function windowFullOf(projectPath: string): boolean {
    return sliceOf(projectPath).limit >= MAX_SESSION_WINDOW
  }

  function applySlice(projectPath: string, slice: SessionListSlice): void {
    lists.value = { ...lists.value, [projectPath]: slice }
  }

  /** 主进程返回的窗口是唯一真相；只写入它回报的项目分片，跳过的文件数与窗口大小如实保留。 */
  function applyList(list: SessionList): void {
    const projectPath = list.projectPath ?? currentProjectPath()
    if (projectPath === null) return
    applySlice(projectPath, {
      phase: 'ready',
      sessions: list.sessions,
      limit: list.limit,
      skipped: list.skipped,
      remaining: list.remaining,
      loadingMore: false,
      error: null
    })
  }

  /** 当前项目的会话列表分片；侧栏项目树读这一份。 */
  const sessions = computed<readonly SessionSummary[]>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? [] : sliceOf(projectPath).sessions
  })

  /** 当前项目的列表读取状态。 */
  const view = computed<SessionViewState>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? { phase: 'idle' } : viewOf(projectPath)
  })

  const skipped = computed<number>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? 0 : sliceOf(projectPath).skipped
  })

  /** 当前项目窗口外仍未读取的会话文件数；大于 0 时侧栏提供“加载更多”。 */
  const remaining = computed<number>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? 0 : sliceOf(projectPath).remaining
  })

  /** 当前项目是否正在扩大窗口。 */
  const loadingMore = computed<boolean>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? false : sliceOf(projectPath).loadingMore
  })

  /** 当前项目的窗口是否已达上限；界面据此停止提供“加载更多”。 */
  const windowFull = computed<boolean>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? false : windowFullOf(projectPath)
  })

  /** 当前项目的窗口大小；界面用它判断一次“加载更多”是否真的推进了窗口。 */
  const windowLimit = computed<number>(() => {
    const projectPath = currentProjectPath()
    return projectPath === null ? SESSION_PAGE_SIZE : sliceOf(projectPath).limit
  })

  /** 首次挂载读取当前项目的列表；没有当前项目时不做任何读取。 */
  async function initialize(): Promise<void> {
    const projectPath = currentProjectPath()
    if (projectPath !== null) await ensureLoaded(projectPath)
  }

  /** 新读取、强制刷新与成功删除各自推进代际，旧结果不再修改本项目的任何展示状态。 */
  function nextListGeneration(projectPath: string): number {
    const generation = ++listSequence
    listGenerations.set(projectPath, generation)
    return generation
  }

  /** 先登记任务再发请求；补读串行执行，旧任务收尾只能删除自己的登记。 */
  function requestList(projectPath: string, limit: number, force = false): Promise<void> {
    const desiredLimit = Math.min(MAX_SESSION_WINDOW, Math.max(limit, sliceOf(projectPath).limit))
    const pending = inflight.get(projectPath)
    if (pending !== undefined && !pending.closed) {
      if (force || desiredLimit > pending.limit) {
        pending.limit = Math.max(pending.limit, desiredLimit)
        pending.refreshQueued = true
        nextListGeneration(projectPath)
      }
      return pending.promise
    }
    const task: SessionListReadTask = {
      limit: desiredLimit, refreshQueued: false, closed: false,
      promise: Promise.resolve().then(async () => {
        while (inflight.get(projectPath) === task) {
          task.refreshQueued = false
          const generation = nextListGeneration(projectPath)
          await load(projectPath, task.limit, generation)
          if (!task.refreshQueued) break
        }
        // 在 Promise 收尾前关闭入口，避免最后一个补读请求落进已经退出的循环。
        task.closed = true
        // 删除可能移交到更大窗口的补读，原来的等待者也跟随新任务，而不是只等旧 IPC 返回。
        const replacement = inflight.get(projectPath)
        if (replacement !== undefined && replacement !== task) await replacement.promise
      }).finally(() => {
        task.closed = true
        if (inflight.get(projectPath) === task) inflight.delete(projectPath)
      })
    }
    inflight.set(projectPath, task)
    return task.promise
  }

  /** 保持当前窗口深度；普通请求复用在途读取，强制刷新合并安排其后的新读取。 */
  async function ensureLoaded(projectPath: string, force = false): Promise<void> {
    const pending = inflight.get(projectPath)
    const slice = sliceOf(projectPath)
    if (pending !== undefined && !pending.closed) return requestList(projectPath, slice.limit, force)
    if (!force && slice.phase !== 'idle') return
    await requestList(projectPath, slice.limit)
  }

  /** 扩大“最近 limit 条”的前缀窗口；已有读取时等待它收敛，不重复扩大或并行读取。 */
  async function loadMore(projectPath?: string): Promise<void> {
    const target = projectPath ?? currentProjectPath()
    if (target === null) return
    const pending = inflight.get(target)
    if (pending !== undefined && !pending.closed) return pending.promise
    const slice = sliceOf(target)
    if (slice.remaining <= 0 || slice.limit >= MAX_SESSION_WINDOW) return
    await requestList(target, Math.min(slice.limit + SESSION_PAGE_SIZE, MAX_SESSION_WINDOW))
  }

  /**
   * 读取一次窗口并写入该项目分片；没有当前项目不是列表读取失败，界面按项目状态提示。
   * 已有内容的刷新或扩大窗口既不退回加载态、失败也不清空列表：切换项目与补读不该让正在看的列表先折叠再恢复。
   */
  async function load(projectPath: string, limit: number, generation: number): Promise<void> {
    if (listGenerations.get(projectPath) !== generation) return
    const current = sliceOf(projectPath)
    if (current.sessions.length === 0) {
      applySlice(projectPath, { ...current, phase: 'loading', limit })
    } else {
      // 已有内容时只标记“正在扩大窗口”，列表本身保持不变。
      applySlice(projectPath, { ...current, loadingMore: true })
    }
    const result = await listSessions(projectPath, limit)
    if (listGenerations.get(projectPath) !== generation) return
    if (!result.ok) {
      if (result.error.code === 'INVALID_PROJECT_PATH') {
        applySlice(projectPath, EMPTY_SLICE)
        return
      }
      // 保留本次读取期间已写入的列表，只记录失败；界面按「有内容」同时展示列表与提示。
      applySlice(projectPath, {
        ...sliceOf(projectPath), phase: 'error', loadingMore: false, error: result.error
      })
      return
    }
    // 主进程回报实际读取的项目路径；与请求不符时丢弃，不把别的项目的结果写进本分片。
    if (result.data.projectPath !== projectPath) return
    applyList(result.data)
  }

  /** 重新读取当前项目的会话列表窗口；手动刷新、回退与新建会话落盘后的补读都走这里。 */
  async function refresh(): Promise<void> {
    const projectPath = currentProjectPath()
    if (projectPath !== null) await ensureLoaded(projectPath, true)
  }

  /** 已经核过列表的会话 id；同一会话不再补读。 */
  let reconciledSessionId: string | null = null

  /** 读取专家清单；失败只记错误，选择器退回「不使用专家」，不影响会话本身。 */
  async function loadExperts(): Promise<void> {
    const result = await listSessionExperts()
    if (result.ok) {
      expertCatalog.value = result.data
      expertCatalogLoaded.value = true
      expertError.value = null
      return
    }
    expertError.value = result.error
  }

  /** 选择本会话使用的专家；`null` 表示不使用。已开始对话的会话由界面禁用切换。 */
  function selectExpert(expertId: string | null): void {
    selectedExpertId.value = expertId
  }

  /**
   * 选择本会话使用的团队；`null` 表示不组队。
   * 组长（团长）是团队模式下唯一的专家来源：选中团队时同时改专家，避免两个选择器各指一个。
   */
  function selectTeam(teamId: string | null, leadExpertId: string | null = null): void {
    selectedTeamId.value = teamId
    if (teamId !== null && leadExpertId !== null) selectedExpertId.value = leadExpertId
  }

  /**
   * 当前会话不在列表里时补读一次该项目的列表：Pi 新建会话只分配身份，会话文件到首次写入才创建，
   * 因此列表里可能根本没有它（打开也不再回传列表）；调用方应在确有消息落盘后触发。
   * 专家绑定不在这里写：主进程在打开成功时已落盘，页面只读打开回包。
   */
  async function reconcileCurrentSession(sessionId: string | null): Promise<void> {
    if (sessionId === null || reconciledSessionId === sessionId) return
    const projectPath = currentProjectPath()
    if (projectPath === null) return
    if (sliceOf(projectPath).sessions.some((session) => session.sessionId === sessionId)) {
      reconciledSessionId = sessionId
      return
    }

    reconciledSessionId = sessionId
    await ensureLoaded(projectPath, true)
    // 补读后仍未列出（读取失败等）时清空记账，下一轮结束再试一次。
    if (!sliceOf(projectPath).sessions.some((session) => session.sessionId === sessionId)) reconciledSessionId = null
  }

  /**
   * 打开或新建会话；`projectPath` 给出时表示目标会话所属项目，与当前项目不同则先切换当前项目。
   * 打开其他会话不中断任何正在运行的会话，`allowInterrupt` 仅在用户已确认必须改变现有绑定时为真。
   * `preferredTabKey` 是调用方指名要复用的对话标签（`/new` 与新建入口已经建好或重置过它），
   * 只在新建会话时生效，用来避免按会话身份反查标签时落空并多出一个标签。
   * 新会话的默认模型由 Pi 自己的 settings.json 决定；信任或中断确认期间只保留目标，重试不重新选择。
   */
  async function open(
    sessionId: string | null,
    allowInterrupt: boolean,
    projectPath?: string,
    preferredTabKey: string | null = null
  ): Promise<void> {
    const targetPath = projectPath ?? currentProjectPath()
    if (targetPath === null) return
    const tabs = useWorkspaceTabsStore()
    const key = tabs.prepareOpenTab(targetPath, sessionId, preferredTabKey)
    if (key === null) return
    const workspaceId = tabs.workspaceIdForTab(targetPath, key)
    const sequence = ++openSequence
    // 日志读取不排队：先把已有历史显示出来，打开动作照旧串行提交；失败或过期都静默降级。
    // 同一会话已经在展示日志历史时不重复请求：补提交的打开会因为重复清空再重发而闪一下。
    const runtime = useRuntimeStore()
    const knownReadOnly = sessionId !== null && (tabs.isHistoryOnlyTab(targetPath, key)
      || (targetPath === currentProjectPath() && sessions.value.some(item =>
        item.sessionId === sessionId && item.backend === 'antigravity')))
    const logToken = ++logSequence
    let preview: Promise<SessionError | null> | null = null
    if (sessionId === null || knownReadOnly || runtime.logSessionId !== sessionId) {
      runtime.clearPreview()
      if (sessionId !== null && !knownReadOnly) {
        preview = loadLogPage(runtime, targetPath, sessionId, logToken, key)
      }
    }
    async function openHistoryOnly(id: string): Promise<void> {
      const error = await (preview ?? loadLogPage(runtime, targetPath, id, logToken, key, true))
      if (sequence !== openSequence || currentProjectPath() !== targetPath || !tabs.hasChatTabKey(targetPath, key)) return
      actionError.value = error ?? (tabs.isHistoryOnlyTab(targetPath, key) ? null : {
        code: 'INVALID_RESPONSE', message: '会话历史未返回只读身份。'
      })
    }
    openingProjectPath.value = targetPath
    clearPendingTarget()
    pendingReload.value = false
    actionError.value = null
    await enqueueAction(async () => {
      if (sequence !== openSequence || !tabs.hasChatTabKey(targetPath, key)) return
      const projectStore = useProjectStore()
      if (targetPath !== currentProjectPath()) await projectStore.select(targetPath, false, 'session')
      if (sequence !== openSequence) return
      if (currentProjectPath() !== targetPath) {
        actionError.value = projectStore.actionError
          ?? { code: 'INVALID_PROJECT_PATH', message: '切换项目失败，未打开该会话。' }
        return
      }
      // 同一空标签的前一次打开可能刚收敛；此时复用实际身份，不能再次按 null 新建并遗留旧实例。
      const requestedSessionId = sessionId ?? tabs.sessionIdForTab(targetPath, key)
      if (requestedSessionId !== null && (knownReadOnly || tabs.isHistoryOnlyTab(targetPath, key))) {
        await openHistoryOnly(requestedSessionId)
        return
      }
      // 新建会话带上当前选择；已有会话由主进程按持久绑定解析，页面不拿本地状态覆盖它。
      const requestExpertId = requestedSessionId === null ? selectedExpertId.value : null
      const requestTeamId = requestedSessionId === null ? selectedTeamId.value : null
      const result = await openSession(
        targetPath, requestedSessionId, allowInterrupt, workspaceId, requestExpertId, requestTeamId
      )
      if (result.ok) {
        if (result.data.projectPath !== targetPath) {
          if (sequence === openSequence) actionError.value = {
            code: 'INVALID_RESPONSE', message: '打开结果的项目归属不一致，未采纳该结果。'
          }
          return
        }
        // 打开不再回传列表：侧栏由项目切换、删除、回退与新增会话落盘后的补读维护，
        // 切换链不等目录扫描，列表读取失败也不会把已完成的切换报成失败。
        useTaskWorkspacesStore().accept(result.data.workspace)
        // 回显以主进程回报为准：绑定失效时这里退回 null，界面不再假装专家仍在生效。
        selectedExpertId.value = result.data.expertId
        // 团队同理：不可开团的团队在主进程就被退回 null，这里不能保留旧选择。
        selectedTeamId.value = result.data.teamId
        // 徽标要显示专家名而不是标识：清单没读到过就补读一次，失败不影响会话本身。
        if (result.data.expertId !== null && !expertCatalogLoaded.value) void loadExperts()
        const projectAlive = projectStore.projects.some(project => project.path === targetPath)
        tabs.bindWorkspace(targetPath, key, result.data.workspace.id)
        // 实例身份即使迟到也只能绑定原标签，不能按新的前台或空标签重新猜测。
        const bound = projectAlive && tabs.syncOpenTab(result.data.openedSessionId, targetPath, key,
          result.data.runId, sequence === openSequence && currentProjectPath() === targetPath)
        if (!bound && !tabs.hasRunTab(result.data.runId)) {
          // 用户在打开期间已关闭目标标签：收敛该打开动作，不留下无标签的运行实例。
          await tabs.closeChatRun(result.data.runId)
        }
        if (sequence === openSequence) clearPendingTarget()
        return
      }
      if (sequence !== openSequence || currentProjectPath() !== targetPath) return
      if (result.error.code === 'SESSION_HISTORY_ONLY' && requestedSessionId !== null) {
        await openHistoryOnly(requestedSessionId)
        return
      }
      if (result.error.code === 'SESSION_SWITCH_BLOCKED' && !allowInterrupt) {
        pendingSessionId.value = requestedSessionId
        pendingProjectPath.value = targetPath
        pendingTabKey = key
        awaitingInterrupt.value = true
        return
      }
      if (result.error.code === 'TRUST_REQUIRED') {
        pendingSessionId.value = requestedSessionId
        pendingProjectPath.value = targetPath
        pendingTabKey = key
        awaitingTrust.value = true
        const shown = await useTrustStore().openPrompt()
        if (!shown && sequence === openSequence) {
          awaitingTrust.value = false
          actionError.value = { code: 'TRUST_REQUIRED', message: useTrustStore().actionError ?? result.error.message }
        }
        return
      }
      actionError.value = result.error
    })
  }

  /**
   * 日志首页：普通 Pi 会话用它预读，失败不阻断运行绑定；绑定后由权威投影接管。
   * 旧会话以它正式打开只读历史，失败由调用方展示，不创建运行实例。
   * 仅采纳仍属于原项目、会话和标签的响应，并将工作区归属绑定到原标签；后续翻页和展开沿用该历史身份。
   */
  async function loadLogPage(
    runtime: ReturnType<typeof useRuntimeStore>,
    projectPath: string,
    sessionId: string,
    token: number,
    tabKey: string,
    requireReadOnly = false
  ): Promise<SessionError | null> {
    const result = await readSessionFirstPage(projectPath, sessionId)
    const tabs = useWorkspaceTabsStore()
    if (token !== logSequence || !tabs.hasChatTabKey(projectPath, tabKey)) return null
    if (!result.ok) return result.error
    if (result.data.projectPath !== projectPath || result.data.sessionId !== sessionId
      || result.data.data.kind !== 'page' || (requireReadOnly && result.data.readOnly !== true)) {
      return { code: 'INVALID_RESPONSE', message: '会话历史响应与打开目标不一致。' }
    }
    if (result.data.readOnly && !tabs.markHistoryOnlyTab(projectPath, tabKey, sessionId)) return null
    useTaskWorkspacesStore().accept(result.data.workspace)
    tabs.bindWorkspace(projectPath, tabKey, result.data.workspace.id)
    runtime.applyLogPage(result.data.data, { projectPath, sessionId })
    return null
  }

  /**
   * 按标签侧给出的打开意图提交打开：意图由标签能力声明（该打开哪个会话、落到哪个标签），
   * 打开编排统一在这里执行，标签不再反向调用它。
   */
  async function openIntent(intent: ChatOpenIntent): Promise<void> {
    await open(intent.sessionId, intent.allowInterrupt, intent.projectPath, intent.tabKey)
  }

  /** 序列化会话动作；计数覆盖等待中的请求，不能在旧请求 finally 中提前开放输入。 */
  async function enqueueAction(action: () => Promise<void>): Promise<void> {
    queuedActions += 1
    opening.value = true
    const pending = actionTail.then(action)
    actionTail = pending.catch(() => {})
    try {
      await pending
    } finally {
      queuedActions -= 1
      opening.value = queuedActions > 0
      if (!opening.value) openingProjectPath.value = null
    }
  }

  /** 关闭一个尚在打开中的标签前，先等待已提交动作报告其实际实例身份。 */
  function waitForOpenActions(): Promise<void> {
    return actionTail
  }

  function clearPendingTarget(): void {
    pendingSessionId.value = null
    pendingProjectPath.value = null
    pendingTabKey = null
    awaitingInterrupt.value = false
    awaitingTrust.value = false
  }

  /** 切到文件、终端或另一项目时，只取消选择意图，不中断已发送的宿主动作。 */
  function invalidateOpenSelection(): void {
    if (awaitingTrust.value) useTrustStore().cancel()
    openSequence += 1
    // 选择已被放弃：在途日志读取不能再落到新的展示目标上。
    logSequence += 1
    useRuntimeStore().clearPreview()
    openingProjectPath.value = null
    clearPendingTarget()
    actionError.value = null
  }

  /**
   * 重新加载 Pi 资源：在同一 SDK 宿主进程内重建该会话的 services（重新读取 Skills、Prompt Templates、
   * MCP 配置与 Extension），并尽量恢复当前会话。
   * 回传结果只含实例与会话身份：重载不改变列表内容，不需要顺带重读侧栏。
   * 返回是否真的重建成功：被中断确认或信任流程拦下、有在途动作、结果已过期时都算未完成，
   * 调用方（如设置页的「立即重新加载」）据此给出反馈，而不是当成已生效。
   */
  async function reloadCurrent(allowInterrupt = false): Promise<boolean> {
    if (opening.value) return false

    const sequence = ++openSequence
    pendingReload.value = false
    actionError.value = null
    let reloaded = false
    await enqueueAction(async () => {
      const result = await reloadSession(allowInterrupt)
      if (sequence !== openSequence) return
      if (result.ok) {
        pendingReload.value = false
        awaitingInterrupt.value = false
        useTaskWorkspacesStore().accept(result.data.workspace)
        // 重载会按持久绑定重新解析：团队可能已不可开团、专家也可能失效，回显一律以回包为准。
        selectedExpertId.value = result.data.expertId
        selectedTeamId.value = result.data.teamId
        if (result.data.expertId !== null && !expertCatalogLoaded.value) void loadExperts()
        reloaded = true
        return
      }
      if (result.error.code === 'SESSION_SWITCH_BLOCKED' && !allowInterrupt) {
        pendingReload.value = true
        awaitingInterrupt.value = true
        return
      }
      if (result.error.code === 'TRUST_REQUIRED') {
        // 重载的目标是前台实例绑定的会话，它的归属项目可能不是当前项目；信任提示按该实例解析。
        pendingReload.value = true
        awaitingTrust.value = true
        await useTrustStore().openPrompt(useRuntimeStore().foregroundRunId)
        return
      }
      actionError.value = result.error
    })
    return reloaded
  }

  /**
   * 删除会话：`projectPath` 是会话所属项目路径，成功时把主进程回报的删除后列表写入对应项目分片。
   * `allowInterrupt` 表示用户已在确认弹层中同意中断该会话的在途操作；失败只记录在 actionError，
   * 已加载的列表与运行实例不受影响。删除期间若窗口继续扩大，保留已有内容并补读所需的更大窗口。
   */
  async function removeSession(projectPath: string, sessionId: string, allowInterrupt: boolean): Promise<boolean> {
    if (deleting.value) return false

    deleting.value = true
    actionError.value = null
    try {
      const result = await deleteSession(projectPath, sessionId, allowInterrupt, sliceOf(projectPath).limit)
      if (!result.ok) {
        actionError.value = result.error
        return false
      }
      let refill: Promise<void> | null = null
      // 删除后快照是新的基准；旧读取的成功、失败与收尾都不能再覆盖它。
      if (result.data.projectPath === projectPath) {
        const current = sliceOf(projectPath)
        const pending = inflight.get(projectPath)
        const desiredLimit = Math.min(MAX_SESSION_WINDOW,
          Math.max(current.limit, pending?.limit ?? 0, result.data.limit))
        nextListGeneration(projectPath)
        inflight.delete(projectPath)
        if (result.data.limit >= desiredLimit) {
          applyList(result.data)
        } else {
          // 删除回传的窄窗口不能收起已展开内容；旧计数暂留为缓存值，补读完成后整体替换。
          const sessions = current.sessions.filter(session => session.sessionId !== sessionId)
          applySlice(projectPath, { ...current, sessions, phase: sessions.length > 0 ? 'ready' : 'loading',
            loadingMore: true, error: null })
          refill = requestList(projectPath, desiredLimit)
        }
      }
      // 不等待列表补读才移除标签；会话文件已删除，标签承载的实例也已由主进程收敛。
      useWorkspaceTabsStore().dropSession(projectPath, sessionId)
      if (refill !== null) await refill
      return true
    } finally {
      deleting.value = false
    }
  }

  /** 记下待删除会话；确认后由主进程收敛占用再删文件，取消不做任何改动。 */
  function requestRemoval(projectPath: string, session: SessionSummary): void {
    pendingRemoval.value = { projectPath, session }
  }

  function cancelRemoval(): void {
    pendingRemoval.value = null
  }

  /** 确认后以 allowInterrupt 提交删除：先停止该会话的在途操作，再删除它的历史记录文件。 */
  async function confirmRemoval(): Promise<void> {
    const target = pendingRemoval.value
    pendingRemoval.value = null
    if (target !== null) await removeSession(target.projectPath, target.session.sessionId, true)
  }

  /** 信任决定后重试待打开的会话（含新建）或待重载的 Runtime；取消时清空待确认目标。 */
  async function retryPendingAfterTrust(): Promise<void> {
    if (!awaitingTrust.value) return
    awaitingTrust.value = false
    if (pendingReload.value) {
      await reloadCurrent(false)
      return
    }
    const target = pendingSessionId.value
    const projectPath = pendingProjectPath.value
    const key = pendingTabKey
    clearPendingTarget()
    await open(target, false, projectPath ?? undefined, key)
  }

  /** 用户确认中断后带 `allowInterrupt` 重试待确认的切换或重载。 */
  function confirmPending(): void {
    if (!awaitingInterrupt.value) return
    if (pendingReload.value) {
      void reloadCurrent(true)
      return
    }
    void open(pendingSessionId.value, true, pendingProjectPath.value ?? undefined, pendingTabKey)
  }

  /** 放弃待确认的切换；运行中的操作不受影响。 */
  function cancelPending(): void {
    clearPendingTarget()
    pendingReload.value = false
  }

  return {
    view,
    sessions,
    loadedSessionIds,
    skipped,
    remaining,
    loadingMore,
    windowFull,
    windowLimit,
    actionError,
    opening,
    openingProjectPath,
    expertCatalog,
    expertError,
    expertBindingInvalid,
    selectedExpertId,
    selectedTeamId,
    selectedExpertName,
    loadExperts,
    selectExpert,
    selectTeam,
    invalidateOpenSelection,
    waitForOpenActions,
    deleting,
    pendingSessionId,
    awaitingInterrupt,
    awaitingTrust,
    pendingReload,
    pendingRemoval,
    initialize,
    ensureLoaded,
    loadMore,
    refresh,
    sessionsOf,
    viewOf,
    countsOf,
    loadingMoreOf,
    windowFullOf,
    reconcileCurrentSession,
    open,
    openIntent,
    removeSession,
    reloadCurrent,
    retryPendingAfterTrust,
    confirmPending,
    cancelPending,
    requestRemoval,
    cancelRemoval,
    confirmRemoval
  }
})
