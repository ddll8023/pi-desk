/** 独立 ACP v1 管道；不向 Agent 提供宿主文件、终端或持久许可。 */
import { StringDecoder } from 'node:string_decoder'
import { launchWindowsAgy } from './windows-runtime'

interface Permission {
  readonly sessionId: string
  readonly title: string
  readonly paths: readonly string[]
}
interface Options {
  readonly signal?: AbortSignal
  readonly online?: boolean
  readonly approveOnce?: (permission: Permission, signal: AbortSignal) => Promise<boolean>
  readonly onUpdate?: (update: Record<string, unknown>) => void
}
type Packet = Record<string, unknown>
type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }
const LIMIT = 1024 * 1024
const object = (value: unknown): value is Packet => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '' &&
  value.length <= 4096 && !/[\x00-\x1f\x7f]/.test(value)

/** 只有隔离交接及 ACP 握手成功才交付连接；不据此推断登录完成。 */
export async function connectWindowsAgy(cliPath: string, options: Options = {}) {
  const child = await launchWindowsAgy(cliPath, options.signal, options.online ? 'online-acp' : 'acp')
  if (!child.ok) return child
  const pending = new Map<number, Pending>()
  const approvals = new Map<string | number, AbortController>()
  let nextId = 0
  let closed = false
  let initialized = false
  let turn: { sessionId: string; accepting: boolean } | undefined
  function revokeApprovals(): void {
    if (turn) turn.accepting = false
    for (const controller of approvals.values()) controller.abort()
    approvals.clear()
  }
  const close = (): void => {
    if (closed) return
    closed = true
    options.signal?.removeEventListener('abort', close)
    revokeApprovals()
    for (const item of pending.values()) {
      clearTimeout(item.timer)
      item.reject(new Error('Antigravity ACP 连接已关闭。'))
    }
    pending.clear()
    child.stop()
  }
  function send(packet: Packet): void {
    if (closed) return
    try {
      const frame = JSON.stringify({ jsonrpc: '2.0', ...packet })
      if (Buffer.byteLength(frame) > LIMIT || child.stdin.writableLength > LIMIT || !child.stdin.writable) {
        close()
        return
      }
      child.stdin.write(`${frame}\n`, (error) => { if (error) close() })
    } catch { close() }
  }
  async function request(method: string, params: Packet): Promise<unknown> {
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
    if (closed || pending.size >= 32) return Promise.reject(new Error('Antigravity ACP 连接不可用。'))
    const id = ++nextId
    return new Promise((resolve, reject) => {
      pending.set(id, {
        resolve: (value) => { finish?.(); resolve(value) },
        reject: (error) => { finish?.(); reject(error) },
        timer: setTimeout(close, method === 'initialize' ? 15_000 : 300_000)
      })
      send({ id, method, params })
    })
  }
  async function permission(id: string | number, params: unknown): Promise<void> {
    if (approvals.has(id)) { close(); return }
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
    if (!object(frame) || frame.jsonrpc !== '2.0') { close(); return }
    const id = frame.id
    if (typeof frame.method === 'string') {
      if (id === undefined) {
        if (frame.method === 'session/update' && object(frame.params)) options.onUpdate?.(frame.params)
      } else if (typeof id === 'string' || (typeof id === 'number' && Number.isSafeInteger(id))) {
        if (frame.method === 'session/request_permission') void permission(id, frame.params).catch(close)
        else send({ id, error: { code: -32601, message: 'Unsupported client method' } })
      } else close()
      return
    }
    if (typeof id !== 'number' || ('result' in frame) === ('error' in frame)) { close(); return }
    const item = pending.get(id)
    if (!item) return
    pending.delete(id)
    clearTimeout(item.timer)
    if ('error' in frame) item.reject(new Error('Antigravity ACP 请求失败。'))
    else item.resolve(frame.result)
  }
  const decoder = new StringDecoder('utf8')
  let tail = ''
  child.stdout.on('data', (chunk: Buffer) => {
    if (closed) return
    const lines = (tail + decoder.write(chunk)).split('\n')
    tail = lines.pop() ?? ''
    if (Buffer.byteLength(tail) > LIMIT) { close(); return }
    for (const line of lines) {
      if (closed) break
      if (Buffer.byteLength(line) > LIMIT) { close(); break }
      try { receive(JSON.parse(line)) } catch { close() }
    }
  })
  child.stderr.resume()
  void child.exited.then(close)
  options.signal?.addEventListener('abort', close, { once: true })
  if (options.signal?.aborted) close()
  try {
    const result = await request('initialize', { protocolVersion: 1, clientCapabilities: {} })
    if (!closed && object(result) && result.protocolVersion === 1) {
      initialized = true
      return { ok: true as const, request, close, cancel(sessionId: string) {
        if (!turn?.accepting || turn.sessionId !== sessionId) return
        // 保留轮次占用直到收到响应，避免取消期间开启下一轮。
        revokeApprovals()
        send({ method: 'session/cancel', params: { sessionId } })
      } }
    }
  } catch { /* 不转发 Agent 错误原文。 */ }
  close()
  return { ok: false as const, reason: options.signal?.aborted ? 'cancelled' : 'handshake-failed' }
}
