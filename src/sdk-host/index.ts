/** SDK 宿主入口：初始化不建立会话（就绪后异步预热随包公共资源与全局已编译 JS/MJS 扩展模块缓存，不阻塞握手、不读取项目配置或项目扩展、不执行会话级工厂），内部生命周期与解除等待控制分开分派，不提供页面提交入口；日志读取与投影检查点在同一进程内共享，绑定可直接复用查看时解析出的首页。 */
import { randomUUID } from 'node:crypto'
import { isAbsolute, join, resolve } from 'node:path'
import { SDK_HOST_PROTOCOL_VERSION, isSdkHostRequest } from './protocol'
import type {
  SdkHostEvent,
  SdkHostFailureCode,
  SdkHostFrame,
  SdkHostRequest,
  SdkSessionAuthorization,
  SdkSessionReference
} from './protocol'
import { loadSdkModule } from '../shared-process/runtime'
import { prepareBundledSkills, prewarmGlobalJsExtensions } from './product-resources'
import { logHostTiming } from './host-timing'
import type { SdkModule } from '../shared-process/runtime'
import { SdkSessionFailure, SdkSessionRuntime } from './session-runtime'
import { MemoryConfigurationHolder } from './memory-configuration'
import { readSessionLog } from './log-reader'
import { ProjectionCheckpoints } from './projection/checkpoint'
import { cleanupOrphanBackgroundTasks } from './background-tasks/registry'

const parentPort = process.parentPort
const INITIALIZE_WAIT_MS = 30_000
const AUTHORIZATION_WAIT_MS = 15_000
let hostId: number | null = null
let initializing = false
let ready = false
let closing = false
let seq = 0
let sessions: SdkSessionRuntime | null = null
/** 桌面记忆配置在本进程的唯一持有者；无桌面配置时保持空，由扩展自行退回 CLI 行为。
 * 扩展订阅的总线由宿主在加载 SDK 后创建：`ExtensionRuntime` 不对外暴露 `events`，
 * 只能把同一实例显式交给资源加载器，才能让推送与订阅相连。
 */
let memoryConfiguration: MemoryConfigurationHolder | null = null
/** 已加载的官方 SDK 模块：预览只需要它的解析与内存会话管理，不建立 AgentSession。 */
let sdkModule: SdkModule | null = null
/** 进程内共享检查点：首页由日志读取提供，稳定活动由运行时累计，两类状态分别校验和复用。 */
const checkpoints = new ProjectionCheckpoints()
let shutdownTask: Promise<void> | null = null
const authorizations = new Map<string, {
  readonly bindingId: number | null
  readonly timer: ReturnType<typeof setTimeout>
  readonly resolve: (authorization: SdkSessionAuthorization) => void
  readonly reject: (error: SdkSessionFailure) => void
}>()

/** 通信只发送声明的投影，原始 SDK 异常与环境变量不进入通道。 */
function send(frame: SdkHostFrame | SdkHostEvent): void { parentPort?.postMessage(frame) }
/** 错误只携带预定义分类。 */
function fail(request: SdkHostRequest, code: SdkHostFailureCode): void {
  send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, requestId: request.requestId, type: 'failed', code })
}
/** 已固定目录只复核，不寻找替代 SDK 或另一份配置。 */
function samePath(left: string, right: string): boolean {
  const a = resolve(left)
  const b = resolve(right)
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b
}

/**
 * 反向授权只是只读目标准备；回应直接解除 Promise，不进入会话操作队列。
 * 绑定代际只能来自主进程，因此与目标一起返回，宿主不另行编号。
 */
function authorize(reference: SdkSessionReference, bindingId: number | null, projectPath: string | null): Promise<SdkSessionAuthorization> {
  const currentHostId = hostId
  if (currentHostId === null || closing || authorizations.size >= 8) return Promise.reject(new SdkSessionFailure('AUTHORIZATION_FAILED'))
  const requestId = randomUUID()
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => {
      authorizations.delete(requestId)
      reject(new SdkSessionFailure('AUTHORIZATION_FAILED'))
    }, AUTHORIZATION_WAIT_MS)
    authorizations.set(requestId, { bindingId, timer, resolve: resolvePromise, reject })
    send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: currentHostId, requestId,
      type: 'authorize-target', bindingId, projectPath, reference })
  })
}

/** 失效绑定的授权等待不能在新绑定创建后继续生效。 */
function cancelAuthorizations(bindingId?: number | null): void {
  for (const [id, pending] of authorizations) {
    if (bindingId !== undefined && pending.bindingId !== bindingId) continue
    clearTimeout(pending.timer)
    authorizations.delete(id)
    pending.reject(new SdkSessionFailure('STALE_SESSION'))
  }
}

/** 官方包按需加载；只有独立的后续生命周期请求才会建立 services 与 Agent。 */
async function initialize(request: Extract<SdkHostRequest, { type: 'initialize' }>): Promise<void> {
  if (closing || initializing || hostId !== null) { fail(request, 'HOST_NOT_READY'); return }
  hostId = request.hostId
  initializing = true
  clearTimeout(initializeTimer)
  try {
    if (!isAbsolute(request.agentDir) || !isAbsolute(request.sharedAgentDir)
      || !isAbsolute(request.productResourcesDir)
      || process.env.PI_CODING_AGENT_DIR !== request.agentDir) {
      fail(request, 'AGENT_DIR_MISMATCH'); return
    }
    const sdk = await loadSdkModule()
    if (closing) return
    sdkModule = sdk
    const actualAgentDir = sdk.getAgentDir()
    if (!isAbsolute(actualAgentDir) || !samePath(actualAgentDir, request.agentDir)) {
      fail(request, 'AGENT_DIR_MISMATCH'); return
    }
    // 上一次宿主被强杀时留下的常驻命令会继续占端口：只清理 owner 已不在的台账文件，
    // 其他会话宿主的文件保持不动，避免打开第二个会话杀掉第一个会话的后台进程。
    await cleanupOrphanBackgroundTasks(join(actualAgentDir, 'runtime', 'background-tasks'),
      join(actualAgentDir, 'runtime', 'background-tasks', `${request.hostId}.json`))
    // 扩展工厂在资源加载阶段同步读进程环境，因此在建立会话前先写入首次配置。
    memoryConfiguration = new MemoryConfigurationHolder(sdk.createEventBus())
    memoryConfiguration.apply(request.memoryConfiguration)
    sessions = new SdkSessionRuntime(sdk, {
      hostId: request.hostId, agentDir: actualAgentDir, productResourcesDir: request.productResourcesDir,
      sharedAgentDir: request.sharedAgentDir,
      memory: memoryConfiguration,
      authorize, checkpoints,
      onState: status => {
        if (status.phase === 'invalid') cancelAuthorizations(status.bindingId)
        send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, type: 'session-state', seq: ++seq, status })
      },
      onUiRequest: (bindingId, payload) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'ui-request', seq: ++seq, bindingId, payload }),
      onUiCancel: (bindingId, dialogId) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'ui-cancel', seq: ++seq, bindingId, dialogId }),
      onTurnNotice: (bindingId, failed, preview) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'turn-notice', seq: ++seq, bindingId, failed, preview }),
      onProjectionBatch: (bindingId, batch) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'projection-batch', seq: ++seq, bindingId, batch }),
      onEntryMap: (bindingId, messageId, entryId) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'entry-map', seq: ++seq, bindingId, messageId, entryId }),
      onBackgroundTasks: (bindingId, tasks) => send({ version: SDK_HOST_PROTOCOL_VERSION,
        hostId: request.hostId, type: 'background-tasks', seq: ++seq, bindingId, tasks })
    })
    ready = true
    send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, requestId: request.requestId,
      type: 'ready', agentDir: actualAgentDir, sdkVersion: sdk.VERSION })
    send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, type: 'session-state', seq: ++seq,
      status: sessions.getStatus() })
    // 不延迟握手；预热失败由正式装配重试并报告原始资源错误。
    setImmediate(() => {
      if (closing || !ready) return
      try { prepareBundledSkills(sdk, request.productResourcesDir) } catch { /* 预热不决定宿主可用性。 */ }
      const prewarmAt = Date.now()
      void prewarmGlobalJsExtensions(sdk, actualAgentDir, () => !closing && ready)
        .then(result => {
          logHostTiming('extension-prewarm', {
            hostId: request.hostId,
            loaded: result.loaded,
            skippedTs: result.skippedTs,
            failed: result.failed,
            wait: Date.now() - prewarmAt
          })
        })
        .catch(() => { /* 预热失败不影响宿主可用性，正式装配仍会按原路径加载。 */ })
    })
  } catch { if (!closing) fail(request, 'SDK_LOAD_FAILED') } finally { initializing = false }
}

/** 先收敛实际会话，再确认关闭；超时强制结束属于父进程的监督责任。 */
async function shutdown(request: Extract<SdkHostRequest, { type: 'shutdown' }>): Promise<void> {
  closing = true
  ready = false
  clearTimeout(initializeTimer)
  cancelAuthorizations()
  shutdownTask ??= sessions?.shutdown() ?? Promise.resolve()
  try {
    await shutdownTask
    send({ version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, requestId: request.requestId, type: 'closed' })
    setImmediate(() => process.exit(0))
  } catch {
    fail(request, 'SESSION_CLOSE_FAILED')
    setImmediate(() => process.exit(1))
  }
}

/** 控制请求不等待生命周期完成，否则授权、审批及中止都可能自锁。 */
async function dispatch(request: SdkHostRequest): Promise<void> {
  if (request.type === 'initialize') { await initialize(request); return }
  if (request.hostId !== hostId) { fail(request, 'HOST_NOT_READY'); return }
  if (request.type === 'shutdown') { await shutdown(request); return }
  if (request.type === 'memory-configuration') {
    // 初始化之前没有扩展加载，也没有可推送的总线；此时只保留首次配置由 initialize 写入。
    if (memoryConfiguration === null) { fail(request, 'HOST_NOT_READY'); return }
    memoryConfiguration.apply(request.memoryConfiguration)
    return
  }
  if (request.type === 'authorization-result') {
    const pending = authorizations.get(request.requestId)
    if (pending === undefined || pending.bindingId !== request.bindingId) return
    authorizations.delete(request.requestId)
    clearTimeout(pending.timer)
    if (request.target !== null && request.error === null && request.generation !== null) {
      pending.resolve({ target: request.target, generation: request.generation })
    } else {
      pending.reject(new SdkSessionFailure(request.error ?? 'AUTHORIZATION_FAILED'))
    }
    return
  }
  const runtime = sessions
  if (runtime === null || (!ready && request.type !== 'ui-response' && request.type !== 'session-abort'
    && request.type !== 'projection-ack')) {
    fail(request, 'HOST_NOT_READY'); return
  }
  const envelope = { version: SDK_HOST_PROTOCOL_VERSION, hostId: request.hostId, requestId: request.requestId } as const
  switch (request.type) {
    case 'session': {
      if (closing) { fail(request, 'HOST_NOT_READY'); return }
      const result = await runtime.execute(request)
      send({ ...envelope, type: 'session-result', seq, status: runtime.getStatus(), cancelled: result.cancelled })
      return
    }
    case 'session-abort':
      await runtime.abort(request.bindingId)
      send({ ...envelope, type: 'session-result', seq, status: runtime.getStatus(), cancelled: false })
      return
    case 'sub-agent-cancel':
      await runtime.cancelSubAgents(request.bindingId, request.taskIds)
      send({ ...envelope, type: 'session-result', seq, status: runtime.getStatus(), cancelled: false })
      return
    case 'background-stop':
      // 停止结果直接回传完整清单：页面无需自己合并，也不保留已终止任务的旧状态。
      send({ ...envelope, type: 'background-result', tasks: await runtime.stopBackgroundTask(request.bindingId, request.taskId) })
      return
    case 'background-output':
      send({ ...envelope, type: 'background-output-result',
        ...runtime.readBackgroundOutput(request.bindingId, request.taskId, request.lines) })
      return
    case 'prompt':
      send({ ...envelope, type: 'prompt-result',
        disposition: await runtime.submit(request.bindingId, request.message, request.images, request.behavior) })
      return
    case 'queue':
      send({ ...envelope, type: 'queue-result',
        ...await runtime.queueCommand(request.bindingId, request.action, request.index) })
      return
    case 'set-model':
      await runtime.setModel(request.bindingId, request.provider, request.modelId)
      send({ ...envelope, type: 'session-result', seq, status: runtime.getStatus(), cancelled: false })
      return
    case 'set-thinking-level':
      // 结果回能力清单：实际生效档位可能被模型能力 clamp，调用方据此确认。
      await runtime.setThinkingLevel(request.bindingId, request.level)
      send({ ...envelope, type: 'capabilities-result', capabilities: runtime.capabilities(request.bindingId) })
      return
    case 'rewind': {
      const result = await runtime.rewind(request.bindingId, request.messageId)
      send({ ...envelope, type: 'rewind-result', ...result })
      return
    }
    case 'compact':
      await runtime.compact(request.bindingId, request.instructions)
      send({ ...envelope, type: 'compact-result' })
      return
    case 'capabilities':
      send({ ...envelope, type: 'capabilities-result', capabilities: runtime.capabilities(request.bindingId) })
      return
    case 'resources':
      send({ ...envelope, type: 'resources-result', resources: runtime.readResources(request.bindingId) })
      return
    case 'diagnostics':
      send({ ...envelope, type: 'diagnostics-result', diagnostics: runtime.readDiagnostics(request.bindingId) })
      return
    case 'mcp-status':
      send({ ...envelope, type: 'mcp-status-result', status: await runtime.readMcpStatus(request.bindingId) })
      return
    case 'mcp-command':
      send({ ...envelope, type: 'mcp-command-result',
        status: await runtime.runMcpCommand(request.bindingId, request.action, request.serverName) })
      return
    case 'history':
      send({ ...envelope, type: 'history-result', data: runtime.readHistory(request.bindingId, request.sessionId, request.query) })
      return
    case 'projection-snapshot': {
      const projection = runtime.getProjection(request.bindingId)
      if (projection === null) { fail(request, 'STALE_SESSION'); return }
      send({ ...envelope, type: 'projection-result', projection })
      return
    }
    case 'projection-ack':
      runtime.ackProjection(request.bindingId, request.seq)
      send({ ...envelope, type: 'ack-result' })
      return
    case 'session-log': {
      const sdk = sdkModule
      if (sdk === null) { fail(request, 'HOST_NOT_READY'); return }
      send({ ...envelope, type: 'log-result', data: await readSessionLog(sdk, request.target, checkpoints) })
      return
    }
    case 'ui-response':
      if (!runtime.respond(request.bindingId, request.dialogId, request.response)) {
        fail(request, 'INTERACTION_INVALID'); return
      }
      send({ ...envelope, type: 'ui-result' })
      return
  }
}

/** 消息先校验；异步分派只捕获安全分类，不把异常详情传播给页面。 */
function handleMessage(value: unknown): void {
  if (!isSdkHostRequest(value)) { process.exit(1); return }
  void dispatch(value).catch(error => fail(value,
    error instanceof SdkSessionFailure ? error.code : 'SESSION_CREATE_FAILED'))
}
const initializeTimer = setTimeout(() => process.exit(1), INITIALIZE_WAIT_MS)
if (parentPort === null || parentPort === undefined) { clearTimeout(initializeTimer); process.exit(1) }
else parentPort.on('message', event => handleMessage(event.data))
// 未捕获故障让监督收敛；不输出可能包含配置或凭据的原始异常。
process.on('uncaughtException', () => process.exit(1))
process.on('unhandledRejection', () => process.exit(1))
