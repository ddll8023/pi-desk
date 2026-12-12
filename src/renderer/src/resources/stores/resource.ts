/**
 * 保存 Pi 资源视图的展示状态：运行中会话已加载的资源清单、Runtime 未启动时的资源预读清单、启动诊断、
 * MCP 配置列举、独立探测、当前会话状态、配置写入和行内连接操作。
 *
 * 只保存主进程投影的副本，不缓存历史、不解析 Pi 配置文件；清单与诊断都只在 Runtime 就绪时读取，
 * 代际变化后自动重读（资源在会话建立或重载时加载，重载在同一宿主进程内重建该会话的 services）。
 * 预读清单只用于 Runtime 未启动时的展示与输入框补全，就绪后丢弃，不合并成同一份清单。
 * MCP 列表以配置列举为骨架，按服务器名和配置来源叠加独立探测。写入成功后重读配置并标记待重载。
 * 当前会话状态来自前台绑定的 /mcp；行内登录复用会话准备和 Pi 授权，切换项目或绑定后丢弃过期结果。
 * 连接命令超时后先读取会话状态，确认原操作结束后才允许重试。
 */
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type {
  ExtensionErrorEntry,
  McpAddRequest,
  McpCommandAction,
  McpConfigListing,
  McpConfigServer,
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
import { parseMcpSessionStatus, summarizeMcpLogin } from '../services/mcp-session-status'
import {
  abortMcpInspection,
  addMcpServer,
  removeMcpServer,
  setMcpServerEnabled,
  getDiagnostics,
  getMcpConfig,
  getResourcePreview,
  getResources,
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
  | { phase: 'preparing' | 'running' | 'uncertain' | 'error'; action: McpRowAction; serverName: string; message: string }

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
  /** 探测报告；null 表示本次没有测到（尚未探测，或探测不覆盖的条目）。 */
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
  const mcpInspectView = ref<McpInspectViewState>({ phase: 'idle' })
  const mcpConfigView = ref<McpConfigViewState>({ phase: 'idle' })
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
    mcpConfigView.value = { phase: 'loading' }
    const result = await getMcpConfig()
    if (requestId !== configRequestId || projectStore.currentProjectId !== projectId) return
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
      if (result?.ok && result.data.disposition === 'handled' && command.phase === 'uncertain') {
        mcpCommandView.value = mcpSessionServers.value?.get(command.serverName)?.state === 'connected'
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
    if (mcpInspectView.value.phase === 'inspecting') return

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
    mcpInspectView.value = result.ok
      ? { phase: 'ready', data: result.data }
      : { phase: 'error', error: result.error }
  }

  /**
   * 中止进行中的探测；中止请求没有生效时保持等待，
   * 让原请求的结果或错误自己收敛，不把未确认的中止当成已完成。
   */
  async function cancelInspection(): Promise<void> {
    if (mcpInspectView.value.phase !== 'inspecting') return
    inspectionCancelled = true
    const result = await abortMcpInspection()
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
        report
      }))
    }

    const rows: McpServerRow[] = listing.servers.map((server) => ({
      ...server,
      report: reports.get(server.name)?.source === server.source ? reports.get(server.name) ?? null : null
    }))
    const configured = new Set(listing.servers.map((server) => server.name))
    for (const report of reports.values()) {
      if (configured.has(report.name)) continue
      rows.push({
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
        report
      })
    }
    return rows
  })

  /** MCP 写入动作的进行态：同时只允许一个动作，失败保留错误供界面就地提示。 */
  const mcpMutateAction = ref<'add' | 'remove' | 'enable' | null>(null)
  const mcpMutateError = ref<RuntimeError | null>(null)

  /** 只将已改动的服务器标为待重载，并作废其此前的探测结果。 */
  function invalidateMcpServer(name: string): void {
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
   * 新增或替换一条 MCP 服务器；成功后重读配置列举。
   * 不自动探测：探测会另起 Pi 进程重连所有已启用服务器，代价高，交给用户显式触发。
   */
  async function submitMcpServer(request: McpAddRequest): Promise<boolean> {
    if (mcpMutateAction.value !== null) return false
    mcpMutateAction.value = 'add'
    mcpMutateError.value = null
    const result = await addMcpServer(request)
    mcpMutateAction.value = null
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
    invalidateMcpServer(request.name)
    await refreshMcpConfig()
    return true
  }

  /** 删除一条 MCP 服务器；成功后重读配置列举，失败保留错误。 */
  async function deleteMcpServer(name: string): Promise<boolean> {
    if (mcpMutateAction.value !== null) return false
    mcpMutateAction.value = 'remove'
    mcpMutateError.value = null
    const result = await removeMcpServer(name)
    mcpMutateAction.value = null
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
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
    const result = await setMcpServerEnabled(name, enabled)
    mcpMutateAction.value = null
    if (!result.ok) {
      mcpMutateError.value = result.error
      return false
    }
    invalidateMcpServer(name)
    await refreshMcpConfig()
    return true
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
    const fail = (message: string) => {
      mcpCommandView.value = { phase: 'error', action, serverName, message }
    }
    mcpCommandView.value = { phase: 'preparing', action, serverName, message: '正在准备当前会话…' }
    if (mcpView.value.phase !== 'ready') await requestMcpStatus()
    if (!stillPreparing()) {
      if (mcpProjectEpoch === epoch) mcpCommandView.value = { phase: 'idle' }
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
        fail(session.actionError?.message ?? '会话未就绪，可在此重试。')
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
    if (action === 'reload') {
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
      message: action === 'login' ? '等待浏览器授权…' : '正在重连…'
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
    const login = result.ok && action === 'login' ? summarizeMcpLogin(result.data.messages) : 'unknown'
    const connected = mcpSessionServers.value?.get(serverName)?.state === 'connected'
    if (login === 'cancelled' || connected) {
      mcpCommandView.value = { phase: 'idle' }
      return
    }
    if (login === 'connected-later') {
      mcpCommandView.value = { phase: 'error', action: 'reconnect', serverName, message: '已完成授权，服务器重连失败。' }
      return
    }
    if (login === 'no-oauth') {
      fail('此服务器未提供 OAuth 授权入口，请检查服务器配置。')
      return
    }
    if (login === 'failed') {
      fail('浏览器授权失败，可重新登录。')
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
    mcpInspectView,
    mcpConfigView,
    mcpServers,
    mcpSessionServers,
    mcpSessionComplete,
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
    deleteMcpServer,
    toggleMcpServer,
    initialize,
    dispose
  }
})
