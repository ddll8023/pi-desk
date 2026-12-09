/** 独立 ACP v1 管道；不向 Agent 提供宿主文件、终端或持久许可。 */
import { StringDecoder } from 'node:string_decoder'
import { WINDOWS_AGY_LOGIN_GUIDANCE } from './windows-login'
import { launchWindowsAgy, type WindowsAgyTarget } from './windows-runtime'

interface Permission {
  readonly sessionId: string
  readonly title: string
  readonly paths: readonly string[]
}
interface Options {
  readonly signal?: AbortSignal
  readonly approveOnce?: (permission: Permission, signal: AbortSignal) => Promise<boolean>
  readonly onUpdate?: (update: Record<string, unknown>) => void
  readonly onClose?: (reason: CloseReason) => void
  readonly onChildExitPending?: (exited: Promise<number | null>) => void
}
type Packet = Record<string, unknown>
type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }
const CLOSE_MESSAGES = {
  closed: 'Antigravity ACP 连接已关闭。',
  cancelled: 'Antigravity ACP 连接已取消。',
  timeout: 'Antigravity ACP 请求超时。',
  'process-exited': 'Antigravity CLI 进程已退出。',
  'transport-failed': 'Antigravity ACP 通信失败。'
} as const
type CloseReason = keyof typeof CLOSE_MESSAGES

class AcpConnectionError extends Error {
  constructor(readonly code: CloseReason | 'authentication-required') {
    super(code === 'authentication-required' ? WINDOWS_AGY_LOGIN_GUIDANCE : CLOSE_MESSAGES[code])
  }
}

const LIMIT = 1024 * 1024
const object = (value: unknown): value is Packet => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '' &&
  value.length <= 4096 && !/[\x00-\x1f\x7f]/.test(value)

/**
 * @param target 官方 CLI 路径、项目路径及宿主授权服务。
 * @param options 连接取消信号、单次审批和流式更新回调；中止信号会关闭连接。
 * `onClose` 通知握手成功后的连接关闭，不代表进程已退出；`onChildExitPending` 在握手前提供子进程退出回执。
 * @returns 握手成功时返回连接；失败时返回原因，确认未登录时附固定指引。连接请求以错误码区分关闭原因。
 */
export async function connectWindowsAgy(target: WindowsAgyTarget, options: Options = {}) {
  const child = await launchWindowsAgy(target, options.signal)
  if (!child.ok) return child
  // 类型收窄不进入闭包：此处固化成功分支的进程句柄，后续回调里直接使用，不再判空。
  const proc = child
  options.onChildExitPending?.(proc.exited)
  const pending = new Map<number, Pending>()
  const approvals = new Map<string | number, AbortController>()
  let nextId = 0
  const state: { closeReason?: CloseReason } = {}
  let initialized = false
  let turn: { sessionId: string; accepting: boolean } | undefined
  function revokeApprovals(): void {
    if (turn) turn.accepting = false
    for (const controller of approvals.values()) controller.abort()
    approvals.clear()
  }
  const onAbort = (): void => shutdown('cancelled')
  const close = (): void => shutdown('closed')
  const failTransport = (): void => shutdown('transport-failed')
  function shutdown(reason: CloseReason): void {
    if (state.closeReason) return
    state.closeReason = reason
    options.signal?.removeEventListener('abort', onAbort)
    revokeApprovals()
    for (const item of pending.values()) {
      clearTimeout(item.timer)
      item.reject(new AcpConnectionError(reason))
    }
    pending.clear()
    proc.stop()
    if (initialized) options.onClose?.(reason)
  }
  function send(packet: Packet): void {
    if (state.closeReason) return
    try {
      const frame = JSON.stringify({ jsonrpc: '2.0', ...packet })
      if (Buffer.byteLength(frame) > LIMIT || proc.stdin.writableLength > LIMIT || !proc.stdin.writable) {
        failTransport()
        return
      }
      proc.stdin.write(`${frame}\n`, (error) => { if (error) failTransport() })
    } catch { failTransport() }
  }
  async function request(method: string, params: Packet): Promise<unknown> {
    if (method === 'session/new') return sendRequest(method, { ...params, cwd: proc.projectPath, mcpServers: [] })
    if (method !== 'session/prompt') return sendRequest(method, params)
    if (!initialized || turn || !text(params.sessionId)) throw new Error('Antigravity ACP 不可开启新轮次。')
    const active = { sessionId: params.sessionId, accepting: true }
    turn = active
    try {
      return await sendRequest(method, params, () => {
        revokeApprovals()
        turn = undefined
      })
    } finally {
      if (turn === active) {
        revokeApprovals()
        turn = undefined
      }
    }
  }
  function sendRequest(method: string, params: Packet, finish?: () => void): Promise<unknown> {
    if (state.closeReason) return Promise.reject(new AcpConnectionError(state.closeReason))
    if (pending.size >= 32) return Promise.reject(new Error('Antigravity ACP 连接不可用。'))
    const id = ++nextId
    return new Promise((resolve, reject) => {
      pending.set(id, {
        resolve: (value) => { finish?.(); resolve(value) },
        reject: (error) => { finish?.(); reject(error) },
        timer: setTimeout(() => shutdown('timeout'), method === 'initialize' ? 15_000 : 300_000)
      })
      send({ id, method, params })
    })
  }
  async function permission(id: string | number, params: unknown): Promise<void> {
    if (approvals.has(id)) { failTransport(); return }
    const cancelled = (): void => send({ id, result: { outcome: { outcome: 'cancelled' } } })
    const active = turn
    if (!initialized || !active?.accepting || !object(params) || params.sessionId !== active.sessionId ||
      !object(params.toolCall) || !Array.isArray(params.options) ||
      !options.approveOnce || approvals.size >= 32) { cancelled(); return }
    const { title, locations } = params.toolCall
    const option = (params.options as unknown[]).find((entry): entry is Packet =>
      object(entry) && entry.kind === 'allow_once' && text(entry.optionId))
    // 不猜测缺失的作用目标；未提供明确路径的请求不进入批准流程。
    if (!text(title) || !Array.isArray(locations) || locations.length < 1 || locations.length > 64 || !option) {
      cancelled()
      return
    }
    const paths: string[] = []
    for (const location of locations as unknown[]) {
      if (!object(location) || !text(location.path)) { cancelled(); return }
      paths.push(location.path)
    }
    const controller = new AbortController()
    approvals.set(id, controller)
    const abort = (): void => { if (approvals.delete(id)) cancelled() }
    controller.signal.addEventListener('abort', abort, { once: true })
    const timer = setTimeout(() => controller.abort(), 60_000)
    try {
      const approved = await options.approveOnce({ sessionId: active.sessionId, title, paths }, controller.signal)
      if (approvals.get(id) !== controller) return
      approvals.delete(id)
      if (approved === true && turn === active && active.accepting) send({ id, result: { outcome: { outcome: 'selected', optionId: option.optionId } } })
      else cancelled()
    } catch {
      if (approvals.get(id) === controller) abort()
    } finally {
      clearTimeout(timer)
      controller.signal.removeEventListener('abort', abort)
    }
  }
  function receive(frame: unknown): void {
    if (!object(frame) || frame.jsonrpc !== '2.0') { failTransport(); return }
    const id = frame.id
    if (typeof frame.method === 'string') {
      if (id === undefined) {
        if (frame.method === 'session/update' && object(frame.params)) options.onUpdate?.(frame.params)
      } else if (typeof id === 'string' || (typeof id === 'number' && Number.isSafeInteger(id))) {
        if (frame.method === 'session/request_permission') void permission(id, frame.params).catch(failTransport)
        else send({ id, error: { code: -32601, message: 'Unsupported client method' } })
      } else failTransport()
      return
    }
    if (typeof id !== 'number' || ('result' in frame) === ('error' in frame)) { failTransport(); return }
    const item = pending.get(id)
    if (!item) return
    pending.delete(id)
    clearTimeout(item.timer)
    if ('error' in frame) {
      // 官方未登录错误不转发原文，避免将 CLI 输出中的凭据写入宿主诊断。
      const error = frame.error
      const needsAuth = object(error) && error.code === -32000 && typeof error.message === 'string' &&
        /^authentication required\b/i.test(error.message)
      item.reject(needsAuth ? new AcpConnectionError('authentication-required') : new Error('Antigravity ACP 请求失败。'))
    } else item.resolve(frame.result)
  }
  const decoder = new StringDecoder('utf8')
  let tail = ''
  proc.stdout.on('data', (chunk: Buffer) => {
    if (state.closeReason) return
    const lines = (tail + decoder.write(chunk)).split('\n')
    tail = lines.pop() ?? ''
    if (Buffer.byteLength(tail) > LIMIT) { failTransport(); return }
    for (const line of lines) {
      if (state.closeReason) break
      if (Buffer.byteLength(line) > LIMIT) { failTransport(); break }
      try { receive(JSON.parse(line)) } catch { failTransport() }
    }
  })
  proc.stderr.resume()
  void proc.exited.then(() => shutdown(options.signal?.aborted ? 'cancelled' : 'process-exited'))
  options.signal?.addEventListener('abort', onAbort, { once: true })
  if (options.signal?.aborted) onAbort()
  try {
    const result = await request('initialize', { protocolVersion: 1, clientCapabilities: {} })
    if (!state.closeReason && object(result) && result.protocolVersion === 1) {
      initialized = true
      return { ok: true as const, request, close, cancel(sessionId: string) {
        if (!turn?.accepting || turn.sessionId !== sessionId) return
        // 保留轮次占用直到收到响应，避免取消期间开启下一轮。
        revokeApprovals()
        send({ method: 'session/cancel', params: { sessionId } })
      } }
    }
  } catch (error) {
    if (error instanceof AcpConnectionError && error.code === 'authentication-required') {
      close()
      return { ok: false as const, reason: error.code, message: WINDOWS_AGY_LOGIN_GUIDANCE }
    }
  }
  const reason = state.closeReason ?? 'handshake-failed'
  close()
  return { ok: false as const, reason }
}
