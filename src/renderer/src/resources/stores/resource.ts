/**
 * 保存 Pi 资源视图的展示状态：运行中会话已加载的资源清单、Runtime 未启动时的资源预读清单、启动诊断、
 * MCP 配置列举、独立探测、当前会话状态、配置写入和行内连接操作。
 *
 * 只保存主进程投影的副本，不缓存历史、不解析 Pi 配置文件；清单与诊断都只在 Runtime 就绪时读取，
 * 代际变化后自动重读（资源在会话建立或重载时加载，重载在同一宿主进程内重建该会话的 services）。
 * 预读清单只用于 Runtime 未启动时的展示与输入框补全，就绪后丢弃，不合并成同一份清单。
 * 配置按名称与来源建立索引，列表区分全量报告、单台检查和当前会话状态。
 * 单条写入后重读配置；批量导入逐项标记待重载、结束时统一刷新。
 * 当前会话状态来自前台绑定的 /mcp；行内登录复用会话准备和 Pi 授权，切换项目或绑定后丢弃过期结果。
 * 连接命令超时后先读取会话状态，确认原操作结束后才允许重试。
 */
import type { ImportRow } from '../services/mcp-json-import'
import { defineStore } from 'pinia'
import { GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS, LEGACY_GITHUB_MCP_URL, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import { computed, ref, watch } from 'vue'
import type {
  ExtensionErrorEntry,
  McpAddRequest,
  McpCommandAction,
  McpConfigListing,
  McpConfigServer,
  McpDraftReport,
  McpInspection,
  McpServerReport,
  PiResourceEntry,
  PromptDisposition,
  RuntimeError,
  RuntimeTarget
} from '../../../../shared/runtime-api'
import { useRuntimeStore } from '../../sessions/stores/runtime'
import { useSessionRunsStore } from '../../sessions/stores/session-runs'
import { useSessionStore } from '../../sessions/stores/session'
import { useProjectStore } from '../../projects/stores/project'
import { parseMcpSessionStatus, summarizeMcpLogin, summarizeMcpLogout } from '../services/mcp-session-status'
import {
  abortMcpInspection,
  addMcpServer,
  removeMcpServer,
  setMcpServerEnabled,
  getDiagnostics,
  getMcpConfig,
  getResourcePreview,
  getResources,
  inspectMcpDraft,
  inspectMcpServers,
  readMcpStatus,
  runMcpCommand
} from '../services/resource'

/** 资源清单的展示状态；`error` 表示清单读取失败，与“确实没有资源”区分。 */
type ResourcesViewState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready' }
  | { phase: 'error'; error: RuntimeError }

/** MCP 状态请求的展示状态；`ready` 保留 Pi 返回的状态文本。 */
type McpViewState =
  | { phase: 'idle' }
  | { phase: 'requesting' }
  | { phase: 'ready'; disposition: PromptDisposition; messages: readonly string[] }
  | { phase: 'error'; error: RuntimeError }

/** MCP 登录/退出/重连的展示状态；登录需要用户在浏览器里完成授权，可能等待较久。 */
type McpRowAction = McpCommandAction | 'reload'
type McpCommandViewState =
  | { phase: 'idle' }
  | { phase: 'preparing' | 'running' | 'uncertain' | 'error' | 'done'; action: McpRowAction; serverName: string; message: string; configureAuth?: boolean }

/** MCP 服务器探测的展示状态；探测会另起官方 CLI 进程重新连接所有已启用服务器。 */
type McpInspectViewState =
  | { phase: 'idle' }
  | { phase: 'inspecting' }
  | { phase: 'ready'; data: McpInspection }
  | { phase: 'error'; error: RuntimeError }

/** MCP 配置文件列举的展示状态；`error` 与「确实没有配置服务器」区分。 */
type McpConfigViewState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready'; data: McpConfigListing }
  | { phase: 'error'; error: RuntimeError }

/** 资源预读的展示状态：`error` 与「确实没有 Skill」区分，`loading` 供按钮反馈。 */
type PreviewViewState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready' }
  | { phase: 'error'; error: RuntimeError }

/** MCP 列表行：以配置文件列举为骨架，按名叠加探测报告。 */
export interface McpServerRow extends McpConfigServer {
  /** 同名且同来源的全量报告；单条检查结果由 serverChecks 单独保存。 */
  readonly report: McpServerReport | null
}

export const useResourceStore = defineStore('resource', () => {
  const runtimeStore = useRuntimeStore()
  const resourcesView = ref<ResourcesViewState>({ phase: 'idle' })
  const entries = ref<readonly PiResourceEntry[]>([])
  /** Runtime 未启动时的预读技能清单；只含技能，就绪后立即清空。 */
  const previewSkills = ref<readonly PiResourceEntry[]>([])
  const previewView = ref<PreviewViewState>({ phase: 'idle' })
  const resourcesTruncated = ref(false)
  const diagnostics = ref<readonly string[]>([])
  const extensionErrors = ref<readonly ExtensionErrorEntry[]>([])
  const diagnosticsLoading = ref(false)
  const diagnosticsError = ref<RuntimeError | null>(null)
  const mcpView = ref<McpViewState>({ phase: 'idle' })
  const mcpCommandView = ref<McpCommandViewState>({ phase: 'idle' })
  // 表单与列表共用单台检查通道；按请求标识接收结果，行内报告按服务器名保存。
  const draftCheck = ref<{
    phase: 'idle' | 'running' | 'cancelling' | 'stale' | 'done' | 'error'
    report?: McpDraftReport
    message?: string
  }>({ phase: 'idle' })
  const cancellingDraft = computed(() => draftCheck.value.phase === 'cancelling')
  const draftBusy = computed(() => draftCheck.value.phase === 'running' || cancellingDraft.value)
  const checkingServer = ref<string | null>(null)
  const serverChecks = ref(new Map<string, McpDraftReport>())
  const savedMcp = ref<{ name: string; needsAuth: boolean; batch?: readonly string[] } | null>(null)
  let activeDraft: string | null = null

  /** 参数变更或离开编辑器时撤销结果，取消回执不能覆盖下一份草稿。 */
  function clearDraftCheck(changed = false): void {
    const id = activeDraft
    activeDraft = null
    checkingServer.value = null
    const stale = changed && draftCheck.value.phase !== 'idle'
    draftCheck.value = { phase: stale ? 'stale' : 'idle' }
    if (id) void abortMcpInspection(id)
  }

  async function cancelDraftCheck(): Promise<void> {
    const id = activeDraft
    if (!id || draftCheck.value.phase !== 'running') return
    draftCheck.value = { phase: 'cancelling' }
    const result = await abortMcpInspection(id)
    if (id !== activeDraft) return
    if (!result.ok) draftCheck.value = { phase: 'running', message: '取消请求失败，可重试。' }
  }

  async function checkMcpDraft(server: McpAddRequest): Promise<void> {
    if (draftBusy.value || mcpInspectView.value.phase === 'inspecting') return
    const id = crypto.randomUUID()
    activeDraft = id
    draftCheck.value = { phase: 'running' }
    const result = await inspectMcpDraft({ id, server })
    if (id !== activeDraft) return
    activeDraft = null
    // 仅 UUID 匹配的请求能发布结果或解除占用，不再在外层 await 后按名称清理。
    const owner = checkingServer.value
    if (owner) {
      if (!cancellingDraft.value) serverChecks.value.set(owner, result.ok ? result.data : {
        state: 'failed', message: result.error.message, tools: [], elapsedMs: 0
      })
      clearDraftCheck()
      return
    }
    if (cancellingDraft.value) draftCheck.value = { phase: 'idle' }
    else draftCheck.value = result.ok ? { phase: 'done', report: result.data } : { phase: 'error', message: result.error.message }
  }

  /** 行内检查沿用独立草稿通道，不拿已有会话的连接状态代替探测结果。 */
  async function checkSavedServer(row: McpServerRow): Promise<void> {
    if (draftBusy.value || mcpInspectView.value.phase === 'inspecting' || !row.enabled || row.authReadOnly
      || mcpConfigView.value.phase !== 'ready' || (!row.url && !row.command)) return
    if (row.scope === 'project' && !mcpConfigView.value.data.projectConfigTrusted) return
    const server: McpAddRequest = {
      name: row.name, exposure: row.exposure, description: row.description,
      transport: row.url
        ? { kind: 'http', url: row.url, headers: { ...row.headers }, oauth: row.oauth ? { ...row.oauth } : null,
            bearerTokenEnvVar: Object.keys(row.headers).some(k => k.toLowerCase() === 'authorization') ? null : row.bearerTokenEnvVar }
        : { kind: 'stdio', command: row.command ?? '', args: [...row.args], cwd: row.cwd, env: { ...row.env } }
    }
    checkingServer.value = row.name
    await checkMcpDraft(server)
  }

  const mcpInspectView = ref<McpInspectViewState>({ phase: 'idle' })
  const mcpConfigView = ref<McpConfigViewState>({ phase: 'idle' })
  /** 与配置同寿命的索引，命令和探测状态刷新不会重建。 */
  const mcpConfigSources = computed(() => {
    const index = new Map<string, string>()
    if (mcpConfigView.value.phase === 'ready') {
      for (const row of mcpConfigView.value.data.servers) index.set(row.name, row.source)
    }
    return index
  })
  const changedServers = ref<ReadonlyMap<string, readonly string[]>>(new Map())
  let statusRead: Promise<void> | null = null
  let mcpRequestId = 0
  let mcpProjectEpoch = 0
  let mcpBindingEpoch = 0
  let configRequestId = 0
  let inspectionRequestId = 0

  /** 已读取过的 Runtime 代际；代际变化后重新读取清单与诊断。 */
  let loadedRuntimeId: number | null = null
  /** 预读请求序号：只接受最后一次请求的结果，切换项目或重复刷新时丢弃过期响应。 */
  let previewRequestId = 0
  let resourcesRead: Promise<void> | null = null
  let readingResourcesFor: string | null = null
  let stopRuntimeWatch: (() => void) | null = null
  let stopProjectWatch: (() => void) | null = null
  let stopMcpBindingWatch: (() => void) | null = null
  /** 用户已请求中止本次探测；中止成功后按取消处理，不当作失败展示。 */
  let inspectionCancelled = false

  const runtimeReady = computed(() => runtimeStore.view.phase === 'ready')
  const currentRuntimeId = computed(() => (
    runtimeStore.view.phase === 'ready' ? runtimeStore.view.snapshot.runtimeId : null
  ))
  /** 读取目标：当前前台实例与它的绑定代际；未就绪或缺少运行身份时为 null，调用方据此不发起请求。 */
  const currentTarget = computed<RuntimeTarget | null>(() => {
    if (runtimeStore.view.phase !== 'ready') return null
    const status = runtimeStore.view.snapshot
    if (status.runId === null) return null
    return { runId: status.runId, runtimeId: status.runtimeId }
  })
  const mcpProjectPath = computed(() => useProjectStore().currentProject?.path ?? null)
  const mcpForeground = computed(() => useSessionRunsStore().runs.find(run => run.isForeground))
  const mcpTarget = computed(() => {
    const target = currentTarget.value
    const foreground = mcpForeground.value
    return target !== null && foreground?.runId === target.runId
      && foreground.projectPath === mcpProjectPath.value ? target : null
  })
  const mcpBinding = computed(() => {
    const target = mcpTarget.value
    return target === null ? null : `${target.runId}/${target.runtimeId}`
  })
  const parsedMcpStatus = computed(() => mcpView.value.phase === 'ready'
    ? parseMcpSessionStatus(mcpView.value) : null)
  const mcpAdapterConflict = computed(() => parsedMcpStatus.value?.adapterConflict === true)
  const mcpSessionServers = computed(() => parsedMcpStatus.value?.servers)
  const mcpSessionComplete = computed(() => parsedMcpStatus.value?.complete === true)
  const mcpActionBusy = computed(() => ['preparing', 'running'].includes(mcpCommandView.value.phase))
  const mcpSessionAvailable = computed(() => mcpBinding.value !== null)
  const canPrepareMcpSession = computed(() => mcpProjectPath.value !== null
    && (mcpForeground.value === undefined
      ? runtimeStore.foregroundRunId === null
      : mcpForeground.value.projectPath === mcpProjectPath.value))

  const skills = computed(() => entries.value.filter((entry) => entry.kind === 'skill'))
  const prompts = computed(() => entries.value.filter((entry) => entry.kind === 'prompt'))
  const commands = computed(() => entries.value.filter((entry) => entry.kind === 'extension'))

  /** 清空运行资源清单与诊断；MCP 请求由其自己的项目与绑定监听作废。 */
  function resetViews(): void {
    resourcesView.value = { phase: 'idle' }
    entries.value = []
    resourcesTruncated.value = false
    diagnostics.value = []
    extensionErrors.value = []
    diagnosticsError.value = null
    loadedRuntimeId = null
  }

  /** 读取资源清单；已读过同一代际时直接复用，`force` 用于用户手动刷新。 */
  async function refreshResources(force = false): Promise<void> {
    const target = currentTarget.value
    if (target === null) {
      resetViews()
      return
    }
    const runtimeId = target.runtimeId
    if (runtimeId === null) return
    const key = `${target.runId}/${runtimeId}`
    if (!force && loadedRuntimeId === runtimeId && resourcesView.value.phase === 'ready') return
    if (resourcesRead !== null) {
      const sameTarget = readingResourcesFor === key
      await resourcesRead
      if (!sameTarget && currentTarget.value?.runId === target.runId && currentRuntimeId.value === runtimeId) {
        await refreshResources()
      }
      return
    }

    readingResourcesFor = key
    if (resourcesView.value.phase !== 'ready') resourcesView.value = { phase: 'loading' }
    resourcesRead = (async () => {
      const result = await getResources(target)
      // 结果必须属于同一仍就绪的实例与代际，否则丢弃，等待新目标的读取。
      if (currentTarget.value?.runId !== target.runId || currentRuntimeId.value !== runtimeId) return
      if (!result.ok) {
        entries.value = []
        resourcesTruncated.value = false
        resourcesView.value = { phase: 'error', error: result.error }
        return
      }
      if (result.data.runtimeId !== runtimeId) return
      if (result.data.error !== null) {
        entries.value = []
        resourcesTruncated.value = false
        resourcesView.value = {
          phase: 'error',
          error: { code: 'RUNTIME_COMMAND_REJECTED', message: result.data.error }
        }
        return
      }
      entries.value = result.data.entries
      resourcesTruncated.value = result.data.truncated
      resourcesView.value = { phase: 'ready' }
      loadedRuntimeId = runtimeId
    })()
    try {
      await resourcesRead
    } finally {
      resourcesRead = null
      readingResourcesFor = null
    }
  }

  /**
   * 读取 Runtime 未启动时的预读技能清单。就绪时立即清空且不探测；只保留技能：
   * 模板与扩展命令仍以运行中会话已加载的资源为准，这里不给出第二份来源。
   * 项目切换、期间 Runtime 就绪或有更新的请求时丢弃响应；失败只记在展示状态里，
   * 不清空失败前的清单、不弹错，页面据此区分「预读失败」与「确实没有 Skill」。
   * `force` 为真时要求主进程绕过它的进程内缓存重新探测，供用户显式重新读取。
   */
  async function refreshPreview(force = false): Promise<void> {
    if (runtimeReady.value) {
      previewSkills.value = []
      previewView.value = { phase: 'idle' }
      return
    }
    const projectPath = useProjectStore().currentProject?.path ?? null
    if (projectPath === null) {
      previewSkills.value = []
      previewView.value = { phase: 'idle' }
      return
    }

    previewRequestId += 1
    const requestId = previewRequestId
    previewView.value = { phase: 'loading' }
    const result = await getResourcePreview(force)
    if (requestId !== previewRequestId) return
    if (runtimeReady.value || useProjectStore().currentProject?.path !== projectPath) {
      previewSkills.value = []
      previewView.value = { phase: 'idle' }
      return
    }
    if (!result.ok) {
      previewView.value = { phase: 'error', error: result.error }
      return
    }
    if (result.data.projectPath !== projectPath) {
      previewSkills.value = []
      previewView.value = { phase: 'idle' }
      return
    }
    if (result.data.entriesError !== null) {
      previewView.value = {
        phase: 'error', error: { code: 'RUNTIME_COMMAND_REJECTED', message: result.data.entriesError }
      }
      return
    }
    previewSkills.value = result.data.entries.filter((entry) => entry.kind === 'skill')
    previewView.value = { phase: 'ready' }
  }

  /** 读取启动诊断与 Extension 运行时错误；诊断是宿主内 SDK 会话的创建期诊断，按纯文本展示。 */
  async function refreshDiagnostics(): Promise<void> {
    if (diagnosticsLoading.value) return
    const target = currentTarget.value
    if (target === null) return
    const runtimeId = target.runtimeId
    diagnosticsLoading.value = true
    diagnosticsError.value = null
    try {
      const result = await getDiagnostics(target)
      if (currentTarget.value?.runId !== target.runId || currentRuntimeId.value !== runtimeId) return
      if (!result.ok) {
        diagnostics.value = []
        extensionErrors.value = []
        diagnosticsError.value = result.error
        return
      }
      if (result.data.runtimeId !== runtimeId) return
      diagnostics.value = result.data.stderrLines
      extensionErrors.value = result.data.extensionErrors
    } finally {
      diagnosticsLoading.value = false
    }
  }

  /**
   * 手动刷新清单、诊断与 MCP 配置列举；Runtime 未就绪时只清空与代际绑定的展示状态。
   * 探测结果属于探测那一刻的独立连接，切换项目或修改配置时作废对应结果。
   */
  async function refresh(): Promise<void> {
    await Promise.all([refreshResources(true), refreshDiagnostics(), refreshMcpConfig()])
  }

  /**
   * 读取 Pi 的 mcp.json 配置列举；与运行中的 Runtime 无关，未启动时也能读。
   * 期间切换了项目就丢弃本次结果，交给新项目的请求收敛。
   */
  async function refreshMcpConfig(): Promise<void> {
    const projectStore = useProjectStore()
    const projectId = projectStore.currentProjectId
    const requestId = ++configRequestId
    // 同项目重读时保留当前行，避免请求期间列表收缩导致滚动位置被截断。
    if (mcpConfigView.value.phase !== 'ready') mcpConfigView.value = { phase: 'loading' }
    const result = await getMcpConfig()
    if (requestId !== configRequestId || projectStore.currentProjectId !== projectId) return
    if (checkingServer.value) clearDraftCheck()
    serverChecks.value.clear()
    mcpConfigView.value = result.ok
      ? { phase: 'ready', data: result.data }
      : { phase: 'error', error: result.error }
  }

  /** 只读取与当前资源项目匹配的前台会话，同一绑定的并发读取共用请求。 */
  function requestMcpStatus(): Promise<void> {
    const target = mcpTarget.value
    if (target === null) return Promise.resolve()
    if (statusRead !== null) return statusRead
    const requestId = ++mcpRequestId
    mcpView.value = { phase: 'requesting' }
    statusRead = (async () => {
      await refreshResources()
      if (requestId !== mcpRequestId) return
      // 未注册的斜杠命令可能成为普通提示词，因此先核对当前绑定的资源清单。
      const result = loadedRuntimeId === target.runtimeId && commands.value.some(entry => entry.name === 'mcp')
        ? await readMcpStatus(target) : null
      if (requestId !== mcpRequestId) return
      statusRead = null
      if (result === null) mcpView.value = { phase: 'idle' }
      else if (result.ok) {
        mcpView.value = { phase: 'ready', disposition: result.data.disposition, messages: result.data.messages }
      } else mcpView.value = { phase: 'error', error: result.error }
      // 宿主的状态命令与授权互斥。状态读取成功才能确认超时的授权命令已经退出。
      const command = mcpCommandView.value
      if (mcpAdapterConflict.value && (command.phase === 'uncertain' || command.phase === 'error')) {
        mcpCommandView.value = { phase: 'idle' }
      } else if (result?.ok && result.data.disposition === 'handled' && command.phase === 'uncertain') {
        mcpCommandView.value = command.action === 'logout'
          ? { ...command, phase: 'error', message: '退出请求已结束，未收到凭据删除回执。' }
          : mcpSessionServers.value?.get(command.serverName)?.state === 'connected'
          ? { phase: 'idle' }
          : { ...command, phase: 'error', message: '原操作已结束，当前未确认连接，可在此重试。' }
      }
    })()
    return statusRead
  }

  /**
   * 探测 MCP 服务器状态：由主进程另起一次固定的 `pi mcp list --json`，结果只反映探测那一刻。
   * 正在探测时不重复发起；探测期间切换了项目就丢弃结果，不把旧项目的状态当成当前项目的。
   */
  async function inspectServers(): Promise<void> {
    if (draftBusy.value || mcpInspectView.value.phase === 'inspecting') return

    const projectStore = useProjectStore()
    const projectId = projectStore.currentProjectId
    const requestId = ++inspectionRequestId
    inspectionCancelled = false
    mcpInspectView.value = { phase: 'inspecting' }
    const result = await inspectMcpServers()
    if (requestId !== inspectionRequestId) return
    if (inspectionCancelled || projectStore.currentProjectId !== projectId) {
      mcpInspectView.value = { phase: 'idle' }
      return
    }
    if (result.ok) serverChecks.value.clear()
    mcpInspectView.value = result.ok
      ? { phase: 'ready', data: result.data }
      : { phase: 'error', error: result.error }
  }

  /**
   * 中止全量检查。取消回执仅更新发起时的请求代际，未中止时继续等原检查返回。
   */
  async function cancelInspection(): Promise<void> {
    if (mcpInspectView.value.phase !== 'inspecting') return
    if (inspectionCancelled) return
    const requestId = inspectionRequestId
    inspectionCancelled = true
    const result = await abortMcpInspection()
    if (requestId !== inspectionRequestId) return
    if (!result.ok || !result.data.aborted) inspectionCancelled = false
  }

  /**
   * MCP 列表：以配置文件列举为骨架，按名叠加探测报告；配置列举不可用时退化为探测结果，
   * 只出现在探测结果里的条目也照实列出，不因为不在配置文件里就静默隐藏。
   */
  const mcpServers = computed<readonly McpServerRow[]>(() => {
    const reports = new Map<string, McpServerReport>()
    if (mcpInspectView.value.phase === 'ready') {
      for (const server of mcpInspectView.value.data.servers) reports.set(server.name, server)
    }
    const listing = mcpConfigView.value.phase === 'ready' ? mcpConfigView.value.data : null
    if (listing === null) {
      return [...reports.values()].map((report) => ({
        cwd: null,
        name: report.name,
        scope: report.scope,
        source: report.source,
        enabled: report.enabled,
        transport: report.transport === '' ? null : report.transport,
        command: null,
        args: [],
        env: {},
        url: null,
        headers: {},
        bearerTokenEnvVar: null,
        description: null,
        exposure: report.exposure === '' ? null : report.exposure,
        override: report.override,
        oauth: null,
        authReadOnly: true,
        report
      }))
    }

    const rows: McpServerRow[] = listing.servers.map((server) => ({
      ...server,
      report: reports.get(server.name)?.source === server.source ? reports.get(server.name) ?? null : null
    }))
    const configured = mcpConfigSources.value
    for (const report of reports.values()) {
      if (configured.has(report.name)) continue
      rows.push({
        cwd: null,
        name: report.name,
        scope: report.scope,
        source: report.source,
        enabled: report.enabled,
        transport: report.transport === '' ? null : report.transport,
        command: null,
        args: [],
        env: {},
        url: null,
        headers: {},
        bearerTokenEnvVar: null,
        description: null,
        exposure: report.exposure === '' ? null : report.exposure,
        override: report.override,
        oauth: null,
        authReadOnly: true,
        report
      })
    }
    return rows
  })

  /** MCP 写入动作的进行态：同时只允许一个动作，失败保留错误供界面就地提示。 */
  const mcpMutateAction = ref<'add' | 'remove' | 'enable' | 'import' | null>(null)
  const importStopping = ref(false)

  function stopMcpImport(): void {
    if (mcpMutateAction.value === 'import') importStopping.value = true
  }

  /** 按选中状态顺序执行仅新增写入，重试只取失败项；停止不打断当前写入，结束时统一刷新并汇总成功项。 */
  async function importMcpRows(rows: ImportRow[], retry: boolean): Promise<void> {
    if (mcpMutateAction.value !== null) return
    const queue = rows.filter(row => row.selected && row.request && row.phase === (retry ? 'failed' : 'pending'))
    if (!queue.length) return
    mcpMutateAction.value = 'import'
    importStopping.value = false
    mcpMutateError.value = null
    const epoch = mcpProjectEpoch
    const project = useProjectStore().currentProjectId
    const current = () => epoch === mcpProjectEpoch && project === useProjectStore().currentProjectId
    try {
      for (const row of queue) {
        if (!current() || importStopping.value) break
        if (!row.request) continue
        row.phase = 'writing'
        row.failure = ''
        // 草稿属于响应式视图，IPC 只传可克隆的普通配置对象。
        const request: McpAddRequest = JSON.parse(JSON.stringify(row.request))
        const result = await addMcpServer({ ...request, createOnly: true })
        if (!current()) return
        if (result.ok) {
          row.phase = 'success'
          row.selected = false
          invalidateMcpServer(row.name)
        } else {
          row.phase = 'failed'
          // CLI 的 stderr 可能包含密钥，不直接拼进批量报告。
          row.failure = result.error.code === 'INVALID_REQUEST' ? '名称冲突或配置无效，请检查后重试。'
            : result.error.code === 'RUNTIME_COMMAND_REJECTED' ? 'Pi 拒绝写入，请检查配置。' : '写入失败，请重试。'
        }
      }
      if (!current()) return
      await refreshMcpConfig()
      if (!current()) return
      const batch = rows.filter(row => row.phase === 'success').map(row => row.name)
      const first = batch[0]
      if (first) savedMcp.value = { name: first, needsAuth: false, batch }
    } finally {
      mcpMutateAction.value = null
      importStopping.value = false
    }
  }
  const mcpMutateError = ref<RuntimeError | null>(null)

  /** 只将已改动的服务器标为待重载，并作废其此前的探测结果。 */
  function invalidateMcpServer(name: string): void {
    serverChecks.value.delete(name)
    if (checkingServer.value === name) clearDraftCheck()
    const binding = mcpBinding.value
    if (binding !== null) {
      const next = new Map(changedServers.value)
      next.set(binding, [...(next.get(binding) ?? []).filter(item => item !== name), name])
      changedServers.value = next
    }
    const view = mcpInspectView.value
    if (view.phase === 'ready') {
      mcpInspectView.value = {
        phase: 'ready',
        data: { ...view.data, servers: view.data.servers.filter(server => server.name !== name) }
      }
    } else if (view.phase === 'inspecting') {
      inspectionCancelled = true
    }
  }

  function mcpServerNeedsReload(name: string): boolean {
    const binding = mcpBinding.value
    return binding !== null && changedServers.value.get(binding)?.includes(name) === true
  }

  /**
   * 保存单台服务器后刷新配置并记录保存反馈。新增和编辑沿用不同的重名策略，
   * 不自动发起连接检查或重新加载会话。
   */
  async function submitMcpServer(request: McpAddRequest): Promise<boolean> {
    if (mcpMutateAction.value !== null) return false
    mcpMutateAction.value = 'add'
    mcpMutateError.value = null
    const epoch = mcpProjectEpoch
    const result = await addMcpServer(request)
    mcpMutateAction.value = null
    if (epoch !== mcpProjectEpoch) return false
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
    invalidateMcpServer(request.name)
    await refreshMcpConfig()
    if (epoch !== mcpProjectEpoch) return false
    savedMcp.value = { name: request.name, needsAuth: draftCheck.value.report?.state === 'needs-auth' }
    return true
  }

  /** 删除一条 MCP 服务器；成功后重读配置列举，失败保留错误。 */
  async function deleteMcpServer(name: string): Promise<boolean> {
    if (mcpMutateAction.value !== null) return false
    mcpMutateAction.value = 'remove'
    mcpMutateError.value = null
    const epoch = mcpProjectEpoch
    const result = await removeMcpServer(name)
    mcpMutateAction.value = null
    if (epoch !== mcpProjectEpoch) return false
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
    if (savedMcp.value?.name === name) savedMcp.value = null
    invalidateMcpServer(name)
    await refreshMcpConfig()
    return true
  }

  /**
   * 启用或停用一条 MCP 服务器：写 mcp.json 的 `enabled`，新会话或重新加载会话后生效。
   * 与增删共用同一把互斥标志，避免并发写同一份文件。
   */
  async function toggleMcpServer(name: string, enabled: boolean): Promise<boolean> {
    if (mcpMutateAction.value !== null) return false
    mcpMutateAction.value = 'enable'
    mcpMutateError.value = null
    const epoch = mcpProjectEpoch
    const result = await setMcpServerEnabled(name, enabled)
    mcpMutateAction.value = null
    if (epoch !== mcpProjectEpoch) return false
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
    invalidateMcpServer(name)
    await refreshMcpConfig()
    return true
  }

  /** 将旧版 GitHub 远程 PAT 条目原地切换为内置本地 stdio（浏览器 OAuth）。 */
  async function migrateLegacyGithubServer(row: McpServerRow): Promise<boolean> {
    if (row.url !== LEGACY_GITHUB_MCP_URL) return false
    const github = findMcpCatalogEntry('github')
    if (!github || github.transport !== 'stdio' || !github.command) return false
    if (row.scope !== 'global' || row.authReadOnly) return false
    const nextDescription = row.description && row.description !== '官方远程端点：访问仓库、议题与 PR'
      ? row.description
      : github.description
    // 剔除静态 PAT 变量，防止旧环境变量覆盖本地 stdio 的浏览器 OAuth 流程。
    const preservedEnv = Object.fromEntries(
      Object.entries(row.env).filter(([key]) => key !== 'GITHUB_TOKEN' && key !== 'GITHUB_PERSONAL_ACCESS_TOKEN')
    )
    return await submitMcpServer({
      createOnly: false,
      name: row.name,
      exposure: row.exposure,
      description: nextDescription,
      timeout: github.timeout ?? GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS,
      transport: {
        kind: 'stdio',
        command: github.command,
        args: [...github.args],
        cwd: row.cwd,
        env: preservedEnv
      }
    })
  }

  /** 已有 Bearer 或不支持动态注册的端点不能靠重复登录恢复。 */
  function needsMcpAuthConfig(row: McpServerRow): boolean {
    const command = mcpCommandView.value
    if (command.phase === 'error' && command.serverName === row.name && command.configureAuth) return true
    if (row.bearerTokenEnvVar || Object.keys(row.headers).some(key => key.toLowerCase() === 'authorization')) return true
    return !row.oauth?.clientId && row.url === LEGACY_GITHUB_MCP_URL
  }

  /** 行内操作沿用会话重载、项目可信确认和 Pi 的浏览器授权。 */
  async function runMcpServerCommand(action: McpRowAction, serverName: string): Promise<void> {
    if (mcpActionBusy.value || mcpMutateAction.value !== null
      || mcpCommandView.value.phase === 'uncertain' || !canPrepareMcpSession.value) return
    const projectPath = mcpProjectPath.value
    if (projectPath === null) return
    const epoch = mcpProjectEpoch
    const initialRun = mcpForeground.value?.runId
    const session = useSessionStore()
    const stillPreparing = () => mcpProjectEpoch === epoch
      && (initialRun === undefined || mcpForeground.value?.runId === initialRun)
    const fail = (message: string, configureAuth = false) => {
      mcpCommandView.value = { phase: 'error', action, serverName, message, configureAuth }
    }
    mcpCommandView.value = { phase: 'preparing', action, serverName, message: '正在准备当前会话…' }
    if (mcpView.value.phase !== 'ready') await requestMcpStatus()
    if (!stillPreparing()) {
      if (mcpProjectEpoch === epoch) mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (action !== 'reload' && mcpAdapterConflict.value) {
      mcpCommandView.value = { phase: 'idle' }
      return
    }
    // 只有完整状态清单才能用于判断某个配置尚未加载。
    const missing = mcpSessionComplete.value && !mcpSessionServers.value?.has(serverName)
    if (action === 'reload' || mcpTarget.value === null || missing || mcpServerNeedsReload(serverName)) {
      const previousBinding = mcpBinding.value
      if (initialRun === undefined) await session.open(null, false, projectPath)
      const reloaded = initialRun !== undefined && await session.reloadCurrent()
      if (!stillPreparing()) {
        if (mcpProjectEpoch === epoch) mcpCommandView.value = { phase: 'idle' }
        return
      }
      if (!reloaded && (session.awaitingTrust || session.awaitingInterrupt)) {
        mcpCommandView.value = { phase: 'preparing', action, serverName, message: '等待会话确认…' }
        await new Promise<void>(resolve => {
          const stop = watch(
            () => [session.pendingReload || session.awaitingTrust || session.awaitingInterrupt,
              session.opening, stillPreparing()] as const,
            ([pending, opening, sameProject]) => {
              if (sameProject && (pending || opening)) return
              stop()
              resolve()
            }
          )
        })
      }
      if (!stillPreparing()) {
        if (mcpProjectEpoch === epoch) mcpCommandView.value = { phase: 'idle' }
        return
      }
      const key = mcpBinding.value
      if (key === null || mcpServerNeedsReload(serverName)
        || (!reloaded && (key === previousBinding || session.actionError !== null))) {
        fail('会话未就绪，可在此重试。')
        return
      }
    }

    const target = mcpTarget.value
    const key = mcpBinding.value
    if (target === null || key === null) {
      fail('请先打开当前项目的会话。')
      return
    }
    const bindingEpoch = mcpBindingEpoch
    const sameBinding = () => mcpBinding.value === key && mcpBindingEpoch === bindingEpoch
    if (mcpView.value.phase !== 'ready') await requestMcpStatus()
    if (!sameBinding()) {
      if (mcpProjectEpoch === epoch && mcpCommandView.value.phase === 'preparing') mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (action === 'reload' || mcpAdapterConflict.value) {
      mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (loadedRuntimeId !== target.runtimeId || !commands.value.some(entry => entry.name === 'mcp')) {
      fail('当前会话未报告 MCP 命令，可刷新会话状态后重试。')
      return
    }
    if (mcpSessionServers.value?.get(serverName)?.state === 'connected' && action === 'login') {
      mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (mcpSessionComplete.value && !mcpSessionServers.value?.has(serverName)) {
      fail('当前会话未加载此服务器，请检查配置和项目可信状态。')
      return
    }
    mcpCommandView.value = {
      phase: 'running', action, serverName,
      message: action === 'login' ? '等待浏览器授权…' : action === 'logout' ? '正在退出登录…' : '正在重连…'
    }
    const result = await runMcpCommand(target, action, serverName)
    if (!sameBinding()) return
    if (!result.ok && result.error.code === 'RUNTIME_TIMEOUT') {
      mcpCommandView.value = { phase: 'uncertain', action, serverName, message: '操作结果未知。原操作结束后可刷新状态。' }
      mcpView.value = { phase: 'idle' }
      await requestMcpStatus()
      return
    }
    await requestMcpStatus()
    if (!sameBinding()) return
    if (action === 'logout') {
      const message = result.ok ? summarizeMcpLogout(result.data.messages, serverName) : null
      if (message) mcpCommandView.value = { phase: 'done', action, serverName, message }
      else fail('未能确认退出登录，请刷新会话状态。')
      return
    }
    const login = result.ok && action === 'login' ? summarizeMcpLogin(result.data.messages) : 'unknown'
    const connected = mcpSessionServers.value?.get(serverName)?.state === 'connected'
    if (mcpAdapterConflict.value || login === 'cancelled' || connected) {
      mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (login === 'connected-later') {
      mcpCommandView.value = { phase: 'error', action: 'reconnect', serverName, message: '已完成授权，服务器重连失败。' }
      return
    }
    if (login === 'no-oauth') {
      fail('此服务器未提供 OAuth 授权入口，请检查服务器配置。', true)
      return
    }
    if (login === 'no-registration') {
      fail('授权服务器不支持动态注册，请配置预注册客户端或访问令牌。', true)
      return
    }
    if (login === 'invalid-client') {
      fail('OAuth 客户端配置不匹配，请检查客户端 ID、密钥引用和回调地址。', true)
      return
    }
    if (login === 'failed') {
      fail('授权未完成，请查看会话中的授权错误。')
      return
    }
    fail(action === 'login' ? '未能确认登录成功，可刷新状态或重试登录。' : '未能确认重连成功，可刷新状态或重试连接。')
  }

  /**
   * 应用启动时读取一次，并监听 Runtime 代际与当前项目的变化；重复调用无副作用。
   * 项目监听丢弃 MCP 探测结果并重读预读清单：两者都只对发起时的项目成立，
   * 而 Runtime 未启动时项目切换不会引起代际变化。
   */
  function initialize(): void {
    const projectStore = useProjectStore()
    if (stopMcpBindingWatch === null) {
      stopMcpBindingWatch = watch([mcpBinding, mcpProjectPath], ([, project], [, oldProject]) => {
        mcpBindingEpoch++
        mcpRequestId++
        statusRead = null
        mcpView.value = { phase: 'idle' }
        if (project !== oldProject) mcpProjectEpoch++
        if (project !== oldProject || mcpCommandView.value.phase !== 'preparing') {
          mcpCommandView.value = { phase: 'idle' }
        }
      }, { flush: 'sync' })
    }
    if (stopRuntimeWatch === null) {
      stopRuntimeWatch = watch(currentRuntimeId, (runtimeId) => {
        if (runtimeId === null) {
          resetViews()
          void refreshPreview()
          return
        }
        void refresh()
        void refreshPreview()
      })
    }
    if (stopProjectWatch === null) {
      stopProjectWatch = watch(
        () => projectStore.currentProjectId,
        () => {
          inspectionRequestId++
          clearDraftCheck()
          serverChecks.value.clear()
          savedMcp.value = null
          mcpConfigView.value = { phase: 'idle' }
          mcpMutateError.value = null
          mcpInspectView.value = { phase: 'idle' }
          void refreshPreview()
          void refreshMcpConfig()
        }
      )
    }
    void refresh()
    void refreshPreview()
  }

  /** 应用卸载时释放监听；重复调用无副作用。 */
  function dispose(): void {
    clearDraftCheck()
    serverChecks.value.clear()
    savedMcp.value = null
    stopMcpBindingWatch?.()
    stopMcpBindingWatch = null
    mcpProjectEpoch++
    mcpBindingEpoch++
    mcpRequestId++
    configRequestId++
    inspectionRequestId++
    statusRead = null
    changedServers.value = new Map()
    mcpView.value = { phase: 'idle' }
    mcpCommandView.value = { phase: 'idle' }
    stopRuntimeWatch?.()
    stopRuntimeWatch = null
    stopProjectWatch?.()
    stopProjectWatch = null
  }

  return {
    resourcesView,
    entries,
    previewSkills,
    previewView,
    skills,
    prompts,
    commands,
    resourcesTruncated,
    diagnostics,
    extensionErrors,
    diagnosticsLoading,
    diagnosticsError,
    mcpView,
    mcpCommandView,
    draftCheck,
    draftBusy,
    checkMcpDraft,
    checkSavedServer,
    serverChecks,
    checkingServer,
    cancelDraftCheck,
    clearDraftCheck,
    savedMcp,
    mcpInspectView,
    mcpConfigView,
    mcpConfigSources,
    mcpServers,
    mcpSessionServers,
    mcpSessionComplete,
    needsMcpAuthConfig,
    mcpAdapterConflict,
    mcpBinding,
    mcpSessionAvailable,
    canPrepareMcpSession,
    mcpActionBusy,
    mcpServerNeedsReload,
    mcpMutateAction,
    mcpMutateError,
    runtimeReady,
    refresh,
    refreshPreview,
    refreshMcpConfig,
    requestMcpStatus,
    inspectServers,
    cancelInspection,
    runMcpServerCommand,
    submitMcpServer,
    migrateLegacyGithubServer,
    importMcpRows,
    importStopping,
    stopMcpImport,
    deleteMcpServer,
    toggleMcpServer,
    initialize,
    dispose
  }
})
