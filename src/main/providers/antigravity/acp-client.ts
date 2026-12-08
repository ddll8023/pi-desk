/**
 * 官方 `agy` 的受控隔离启动与一次性 ACP 握手：只经包内隔离启动器交接，不回退裸启。
 */
import { spawn } from 'node:child_process'
import type { ChildProcessWithoutNullStreams, ChildProcessByStdio } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { Readable } from 'node:stream'
import type { Writable } from 'node:stream'
import { StringDecoder } from 'node:string_decoder'
import type { AntigravityAcpDiagnosticFailure } from '../../../shared/antigravity-api'
import { resolveAgyCommand, stopAgyProcessTree } from './agy-cli'

const ACP_PROTOCOL_VERSION = 1
const INITIALIZE_ID = 1
const HANDSHAKE_TIMEOUT_MS = 15_000
const LAUNCH_HANDOFF_TIMEOUT_MS = 10_000
const MAX_OUTPUT_BYTES = 256 * 1024

export type AgyIsolatedMode = 'acp' | 'acp-session' | 'login' | 'usage'

export type IsolatedAgyChild = ChildProcessByStdio<Writable | null, Readable, Readable>

export type IsolatedLaunchResult =
  | { readonly ok: true; readonly child: IsolatedAgyChild; readonly stop: () => void }
  | { readonly ok: false; readonly reason: 'sandbox-unavailable' | 'start-failed' }

export interface AgyAcpCapabilities {
  readonly loadSession: boolean
  readonly session: { readonly list: boolean; readonly resume: boolean; readonly fork: boolean }
  readonly prompt: { readonly image: boolean; readonly audio: boolean; readonly embeddedContext: boolean }
}

export type AgyAcpProbeResult =
  | { readonly state: 'ready'; readonly protocolVersion: number; readonly agentVersion: string | null;
      readonly capabilities: AgyAcpCapabilities }
  | { readonly state: 'incompatible-protocol'; readonly protocolVersion: number; readonly agentVersion: string | null }
  | { readonly state: AntigravityAcpDiagnosticFailure }
  | { readonly state: 'cancelled' }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readCapabilities(value: unknown): AgyAcpCapabilities | null {
  if (value !== undefined && !isRecord(value)) return null
  const prompt = value?.promptCapabilities
  const session = value?.sessionCapabilities
  if ((prompt !== undefined && !isRecord(prompt)) || (session !== undefined && !isRecord(session))) return null
  return {
    loadSession: value?.loadSession === true,
    session: {
      list: isRecord(session?.list),
      resume: isRecord(session?.resume),
      fork: isRecord(session?.fork)
    },
    prompt: {
      image: prompt?.image === true,
      audio: prompt?.audio === true,
      embeddedContext: prompt?.embeddedContext === true
    }
  }
}

/** 只接受握手响应和通知；收到服务端反向请求时结束探测，不提供处理入口。 */
function readInitializeFrame(line: string): AgyAcpProbeResult | null {
  let frame: unknown
  try {
    frame = JSON.parse(line)
  } catch {
    return { state: 'invalid-response' }
  }
  if (!isRecord(frame) || frame.jsonrpc !== '2.0') return { state: 'invalid-response' }
  if ('method' in frame) {
    return typeof frame.method === 'string' && frame.method !== ''
      && !('id' in frame) && !('result' in frame) && !('error' in frame)
      ? null : { state: 'invalid-response' }
  }
  if (frame.id !== INITIALIZE_ID || ('result' in frame) === ('error' in frame)) {
    return { state: 'invalid-response' }
  }
  if ('error' in frame) {
    const error = frame.error
    return isRecord(error) && typeof error.code === 'number' && Number.isInteger(error.code)
      && typeof error.message === 'string' ? { state: 'handshake-failed' } : { state: 'invalid-response' }
  }

  const result = frame.result
  if (!isRecord(result)) return { state: 'invalid-response' }
  const { protocolVersion, agentInfo } = result
  if (typeof protocolVersion !== 'number' || !Number.isSafeInteger(protocolVersion) || protocolVersion < 1) {
    return { state: 'invalid-response' }
  }
  const version = isRecord(agentInfo) ? agentInfo.version : undefined
  const agentVersion = typeof version === 'string' ? version.trim().slice(0, 128) || null : null
  if (protocolVersion !== ACP_PROTOCOL_VERSION) {
    return { state: 'incompatible-protocol', protocolVersion, agentVersion }
  }
  const capabilities = readCapabilities(result.agentCapabilities)
  return capabilities === null
    ? { state: 'invalid-response' }
    : { state: 'ready', protocolVersion, agentVersion, capabilities }
}

/** macOS 只认包内 Contents/Helpers 的独立启动器，不从环境变量或 PATH 查找。 */
function resolveMacSandboxLaunch(mode: AgyIsolatedMode): { helper: string; hostHome: string } | null {
  const resources = process.resourcesPath
  const hostHome = homedir()
  if (typeof resources !== 'string' || !isAbsolute(resources) || !isAbsolute(hostHome)) return null
  const executable = mode === 'acp' ? 'AntigravitySandboxHelper' : 'AntigravityNetworkSandboxHelper'
  const helper = join(resources, '..', 'Helpers', `${executable}.app`, 'Contents', 'MacOS', executable)
  try {
    accessSync(helper, constants.X_OK)
    // 宿主也须有目录访问权，否则 helper 的拒绝不能作为隔离信号。
    accessSync(join(hostHome, 'Library', 'Application Support'), constants.R_OK | constants.X_OK)
    return { helper, hostHome }
  } catch {
    return null
  }
}

/** Windows 只使用随包的 AppContainer 启动器，开发态缺少启动器时也不回退直启。 */
function resolveWindowsSandboxHelper(): string | null {
  const resources = process.resourcesPath
  if (typeof resources !== 'string' || !isAbsolute(resources)) return null
  const helper = join(resources, 'AntigravitySandboxHelper.exe')
  try {
    accessSync(helper, constants.F_OK)
    return helper
  } catch {
    return null
  }
}

/** 终止隔离启动器及其子进程树。 */
export function stopIsolatedAgyChild(child: Pick<ChildProcessWithoutNullStreams, 'pid' | 'kill' | 'exitCode' | 'signalCode'>): void {
  if (child.pid === undefined) return
  if (process.platform === 'win32') {
    // Windows 启动器独占 Job 句柄；结束启动器即由系统回收其 Job。
    child.kill()
  } else {
    stopAgyProcessTree(child as ChildProcessWithoutNullStreams)
  }
}

/**
 * 通过随包隔离启动器启动 `agy`，等待 `fd 3` 回报交接结果（`R` 就绪、`E` 启动失败、`S` 隔离不可用）。
 * 交接成功后方返回子进程句柄；失败时自动回收启动器，不回退非隔离执行。
 */
export async function launchIsolatedAgy(
  command: string,
  mode: AgyIsolatedMode,
  options: { readonly stdin: 'pipe' | 'ignore'; readonly signal?: AbortSignal } = { stdin: 'pipe' }
): Promise<IsolatedLaunchResult> {
  if (options.signal?.aborted) return { ok: false, reason: 'start-failed' }
  const windows = process.platform === 'win32'
  // 不依赖工作目录重新定位命令；Windows 不接受脚本包装器或其他可执行文件。
  if (!isAbsolute(command) || (windows && basename(command).toLowerCase() !== 'agy.exe')) {
    return { ok: false, reason: 'start-failed' }
  }

  let child: IsolatedAgyChild
  try {
    if (windows) {
      const helper = resolveWindowsSandboxHelper()
      if (helper === null) return { ok: false, reason: 'sandbox-unavailable' }
      child = spawn(helper, [command, mode], {
        cwd: dirname(helper),
        env: {},
        stdio: [options.stdin, 'pipe', 'pipe', 'pipe'],
        windowsHide: true,
        shell: false
      }) as IsolatedAgyChild
    } else if (process.platform === 'darwin') {
      const sandbox = resolveMacSandboxLaunch(mode)
      if (sandbox === null) return { ok: false, reason: 'sandbox-unavailable' }
      child = spawn(sandbox.helper, [command, sandbox.hostHome, mode], {
        cwd: '/',
        env: {},
        stdio: [options.stdin, 'pipe', 'pipe', 'pipe'],
        detached: true,
        shell: false
      }) as IsolatedAgyChild
    } else {
      return { ok: false, reason: 'sandbox-unavailable' }
    }
  } catch {
    return { ok: false, reason: 'sandbox-unavailable' }
  }

  const stop = (): void => stopIsolatedAgyChild(child)

  return new Promise((resolve) => {
    const statusPipe = child.stdio[3]
    let settled = false
    let status = ''

    const fail = (reason: 'sandbox-unavailable' | 'start-failed'): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      options.signal?.removeEventListener('abort', onAbort)
      stop()
      child.stdin?.destroy()
      child.stdout.destroy()
      child.stderr.destroy()
      if (statusPipe instanceof Readable) statusPipe.destroy()
      resolve({ ok: false, reason })
    }

    const onAbort = (): void => fail('start-failed')
    const timer = setTimeout(() => fail('sandbox-unavailable'), LAUNCH_HANDOFF_TIMEOUT_MS)

    if (!(statusPipe instanceof Readable)) {
      fail('sandbox-unavailable')
      return
    }

    // 启动状态与子进程输出各走独立管道；交接完成前不读取业务流。
    child.stdout.pause()
    child.once('error', () => fail('sandbox-unavailable'))
    child.once('close', () => fail('sandbox-unavailable'))
    statusPipe.once('error', () => fail('sandbox-unavailable'))
    statusPipe.on('data', (chunk: Buffer) => {
      if (status.length + chunk.length > 1) {
        fail('sandbox-unavailable')
        return
      }
      status += chunk.toString('latin1')
    })
    statusPipe.once('end', () => {
      if (settled) return
      if (status === 'R') {
        settled = true
        clearTimeout(timer)
        options.signal?.removeEventListener('abort', onAbort)
        statusPipe.destroy()
        resolve({ ok: true, child, stop })
      } else if (status === 'E') {
        fail('start-failed')
      } else {
        fail('sandbox-unavailable')
      }
    })
    options.signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/** 隔离启动器交接后才发送 `initialize`；取消时立即走进程回收，不发送后续请求。 */
export async function probeAgyAcp(signal?: AbortSignal): Promise<AgyAcpProbeResult> {
  if (signal?.aborted) return { state: 'cancelled' }
  const command = resolveAgyCommand()
  if (command === null) return { state: 'cli-missing' }

  const launched = await launchIsolatedAgy(command, 'acp', { stdin: 'pipe', signal })
  if (!launched.ok) {
    if (signal?.aborted) return { state: 'cancelled' }
    return { state: launched.reason }
  }

  const { child, stop } = launched
  return new Promise((resolve) => {
    const decoder = new StringDecoder('utf8')
    let pending = ''
    let outputBytes = 0
    let settled = false

    const finish = (result: AgyAcpProbeResult): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      stop()
      child.stdin?.destroy()
      child.stdout.destroy()
      child.stderr.destroy()
      resolve(result)
    }
    const onAbort = (): void => finish({ state: 'cancelled' })
    const timer = setTimeout(() => finish({ state: 'handshake-timeout' }), HANDSHAKE_TIMEOUT_MS)
    const countOutput = (chunk: Buffer): boolean => {
      if (settled) return false
      outputBytes += chunk.length
      if (outputBytes <= MAX_OUTPUT_BYTES) return true
      finish({ state: 'invalid-response' })
      return false
    }
    const failHandshake = (): void => finish({ state: 'handshake-failed' })

    child.on('error', failHandshake)
    child.once('close', () => {
      finish({ state: (pending + decoder.end()).trim() === '' ? 'handshake-failed' : 'invalid-response' })
    })
    child.stdin?.on('error', failHandshake)
    child.stdout.on('error', failHandshake)
    child.stderr.on('error', failHandshake)
    // stderr 只计入输出上限，不存储或回传 CLI 原始诊断。
    child.stderr.on('data', countOutput)
    child.stdout.on('data', (chunk: Buffer) => {
      if (!countOutput(chunk)) return
      pending += decoder.write(chunk)
      let newline = pending.indexOf('\n')
      while (newline !== -1) {
        const line = pending.slice(0, newline).trim()
        pending = pending.slice(newline + 1)
        if (line !== '') {
          const result = readInitializeFrame(line)
          if (result !== null) {
            finish(result)
            return
          }
        }
        newline = pending.indexOf('\n')
      }
    })

    const request = {
      jsonrpc: '2.0',
      id: INITIALIZE_ID,
      method: 'initialize',
      params: { protocolVersion: ACP_PROTOCOL_VERSION, clientCapabilities: {} }
    }
    child.stdin?.write(`${JSON.stringify(request)}\n`)
    child.stdout.resume()

    if (signal?.aborted) onAbort()
    else signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export interface AcpConfigOptionValue {
  readonly value: string
  readonly name?: string
  readonly description?: string
}

export interface AcpConfigOptionGroup {
  readonly group: string
  readonly name?: string
  readonly options: readonly AcpConfigOptionValue[]
}

export interface AcpConfigOption {
  readonly id: string
  readonly name?: string
  readonly category?: string
  readonly type?: string
  readonly currentValue?: string
  readonly options?: readonly (AcpConfigOptionValue | AcpConfigOptionGroup)[]
}

export interface AcpSessionModelEntry {
  readonly modelId: string
  readonly name?: string
}

export interface AcpNewSessionResult {
  readonly sessionId: string
  readonly configOptions?: readonly AcpConfigOption[]
  readonly models?: {
    readonly availableModels?: readonly AcpSessionModelEntry[]
    readonly currentModelId?: string
  }
}

export interface AcpPromptResult {
  readonly stopReason: string
  readonly usage?: {
    readonly inputTokens?: number
    readonly outputTokens?: number
    readonly cachedReadTokens?: number
    readonly cachedWriteTokens?: number
    readonly thoughtTokens?: number
    readonly totalTokens?: number
  }
}

export interface AcpSessionUpdate {
  readonly sessionUpdate: string
  readonly content?: { readonly type: string; readonly text?: string }
  readonly toolCallId?: string
  readonly name?: string
  readonly title?: string
  readonly status?: string
  readonly kind?: string
  readonly configOptions?: readonly AcpConfigOption[]
  readonly used?: number
  readonly size?: number
  readonly [key: string]: unknown
}

export class AgyAcpError extends Error {
  constructor(
    readonly code: 'CLI_MISSING' | 'SANDBOX_UNAVAILABLE' | 'START_FAILED' | 'PROTOCOL_ERROR' | 'TIMEOUT' | 'CLOSED' | 'RPC_ERROR',
    message: string
  ) {
    super(message)
  }
}

interface PendingRpc {
  readonly resolve: (value: unknown) => void
  readonly reject: (reason: Error) => void
  readonly timer: ReturnType<typeof setTimeout> | null
}

/**
 * 全双工隔离 ACP 会话客户端：通过 `acp-session` 联网隔离启动器运行 `agy acp`，
 * 维护单进程 JSON-RPC 2.0 链路并按 `sessionId` 分发 `session/update` 通知。
 */
export class AgyAcpConnection {
  private child: IsolatedAgyChild | null = null
  private stopChild: (() => void) | null = null
  private nextId = 1
  private readonly pending = new Map<number, PendingRpc>()
  private readonly sessionListeners = new Map<string, (update: AcpSessionUpdate) => void>()
  private readonly closeListeners = new Set<(error: Error) => void>()
  private capabilities: AgyAcpCapabilities | null = null
  private closed = false
  private decoder = new StringDecoder('utf8')
  private lineBuffer = ''

  get isAlive(): boolean {
    return !this.closed && this.child !== null
  }

  get serverCapabilities(): AgyAcpCapabilities | null {
    return this.capabilities
  }

  onClose(listener: (error: Error) => void): () => void {
    this.closeListeners.add(listener)
    return () => this.closeListeners.delete(listener)
  }

  async start(signal?: AbortSignal): Promise<AgyAcpCapabilities> {
    if (this.child !== null) {
      if (this.capabilities !== null) return this.capabilities
      throw new AgyAcpError('START_FAILED', 'ACP 连接正在初始化。')
    }
    const command = resolveAgyCommand()
    if (command === null) {
      throw new AgyAcpError('CLI_MISSING', '未找到官方 agy CLI，请先安装并确认可执行。')
    }
    const launched = await launchIsolatedAgy(command, 'acp-session', { stdin: 'pipe', signal })
    if (!launched.ok) {
      throw new AgyAcpError(
        launched.reason === 'sandbox-unavailable' ? 'SANDBOX_UNAVAILABLE' : 'START_FAILED',
        launched.reason === 'sandbox-unavailable' ? 'Antigravity 运行隔离环境不可用。' : '无法启动官方 agy ACP 进程。'
      )
    }

    this.child = launched.child
    this.stopChild = launched.stop
    this.closed = false

    launched.child.on('error', () => this.failAll(new AgyAcpError('CLOSED', 'ACP 进程发生异常。')))
    launched.child.once('close', (code) => {
      this.failAll(new AgyAcpError('CLOSED', `ACP 进程已退出（code=${code ?? 'null'}）。`))
    })
    launched.child.stdin?.on('error', () => this.failAll(new AgyAcpError('CLOSED', 'ACP 输入通道已断开。')))
    launched.child.stdout.on('error', () => this.failAll(new AgyAcpError('CLOSED', 'ACP 输出通道已断开。')))
    launched.child.stderr.on('data', () => {
      // stderr 不回传页面，避免泄露内部诊断。
    })
    launched.child.stdout.on('data', (chunk: Buffer) => this.handleStdoutChunk(chunk))
    launched.child.stdout.resume()

    try {
      const initResult = await this.request<Record<string, unknown>>(
        'initialize',
        {
          protocolVersion: ACP_PROTOCOL_VERSION,
          clientCapabilities: {},
          clientInfo: { name: 'pi-desk', version: '1.0.0' }
        },
        HANDSHAKE_TIMEOUT_MS
      )
      if (!isRecord(initResult) || initResult.protocolVersion !== ACP_PROTOCOL_VERSION) {
        throw new AgyAcpError('PROTOCOL_ERROR', '官方 agy ACP 协议版本不兼容。')
      }
      const caps = readCapabilities(initResult.agentCapabilities)
      if (caps === null) {
        throw new AgyAcpError('PROTOCOL_ERROR', '官方 agy ACP 返回无效的能力声明。')
      }
      this.capabilities = caps
      return caps
    } catch (error) {
      this.close()
      throw error
    }
  }

  async newSession(
    params: Record<string, unknown>,
    onUpdate: (update: AcpSessionUpdate) => void
  ): Promise<AcpNewSessionResult> {
    const result = await this.request<AcpNewSessionResult>('session/new', params, 30_000)
    if (!isRecord(result) || typeof result.sessionId !== 'string' || result.sessionId === '') {
      throw new AgyAcpError('PROTOCOL_ERROR', 'session/new 未返回有效的 sessionId。')
    }
    if (this.isAlive) this.sessionListeners.set(result.sessionId, onUpdate)
    return result
  }

  async resumeSession(
    params: Record<string, unknown>,
    onUpdate: (update: AcpSessionUpdate) => void
  ): Promise<AcpNewSessionResult> {
    const result = await this.request<AcpNewSessionResult>('session/resume', params, 30_000)
    if (!isRecord(result) || typeof result.sessionId !== 'string' || result.sessionId === '') {
      throw new AgyAcpError('PROTOCOL_ERROR', 'session/resume 未返回有效的 sessionId。')
    }
    if (this.isAlive) this.sessionListeners.set(result.sessionId, onUpdate)
    return result
  }

  async setConfigOption(sessionId: string, configId: string, value: string): Promise<readonly AcpConfigOption[]> {
    const result = await this.request<{ readonly configOptions?: readonly AcpConfigOption[] }>(
      'session/set_config_option',
      { sessionId, configId, value },
      30_000
    )
    return Array.isArray(result?.configOptions) ? result.configOptions : []
  }

  prompt(sessionId: string, prompt: readonly unknown[]): Promise<AcpPromptResult> {
    return this.request<AcpPromptResult>('session/prompt', { sessionId, prompt }, null)
  }

  cancel(sessionId: string): void {
    this.notify('session/cancel', { sessionId })
  }

  async closeSession(sessionId: string): Promise<void> {
    this.sessionListeners.delete(sessionId)
    if (!this.isAlive) return
    try {
      await this.request('session/close', { sessionId }, 10_000)
    } catch {
      // 关闭失败由进程回收接管。
    }
  }

  close(): void {
    this.failAll(new AgyAcpError('CLOSED', 'ACP 连接已关闭。'))
  }

  private request<T>(method: string, params: unknown, timeoutMs: number | null): Promise<T> {
    if (!this.isAlive || this.child?.stdin === null || this.child?.stdin === undefined) {
      return Promise.reject(new AgyAcpError('CLOSED', 'ACP 连接不可用。'))
    }
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      const timer = timeoutMs === null
        ? null
        : setTimeout(() => {
            this.pending.delete(id)
            reject(new AgyAcpError('TIMEOUT', `ACP 请求超时：${method}`))
          }, timeoutMs)
      this.pending.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timer
      })
      const payload = JSON.stringify({ jsonrpc: '2.0', id, method, params })
      this.child?.stdin?.write(`${payload}\n`)
    })
  }

  private notify(method: string, params: unknown): void {
    if (!this.isAlive || this.child?.stdin === null || this.child?.stdin === undefined) return
    const payload = JSON.stringify({ jsonrpc: '2.0', method, params })
    this.child.stdin.write(`${payload}\n`)
  }

  private respond(id: string | number, result: unknown): void {
    if (!this.isAlive || this.child?.stdin === null || this.child?.stdin === undefined) return
    this.child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`)
  }

  private respondError(id: string | number, code: number, message: string): void {
    if (!this.isAlive || this.child?.stdin === null || this.child?.stdin === undefined) return
    this.child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } })}\n`)
  }

  private handleStdoutChunk(chunk: Buffer): void {
    this.lineBuffer += this.decoder.write(chunk)
    let newline = this.lineBuffer.indexOf('\n')
    while (newline !== -1) {
      const line = this.lineBuffer.slice(0, newline).trim()
      this.lineBuffer = this.lineBuffer.slice(newline + 1)
      if (line !== '') this.handleFrame(line)
      newline = this.lineBuffer.indexOf('\n')
    }
  }

  private handleFrame(line: string): void {
    let frame: unknown
    try {
      frame = JSON.parse(line)
    } catch {
      return
    }
    if (!isRecord(frame) || frame.jsonrpc !== '2.0') return

    // 1. 响应帧
    if (typeof frame.id === 'number' && !('method' in frame)) {
      const entry = this.pending.get(frame.id)
      if (!entry) return
      this.pending.delete(frame.id)
      if (entry.timer !== null) clearTimeout(entry.timer)
      if ('error' in frame && isRecord(frame.error)) {
        const msg = typeof frame.error.message === 'string' ? frame.error.message : 'ACP 请求失败。'
        entry.reject(new AgyAcpError('RPC_ERROR', msg))
      } else {
        entry.resolve(frame.result)
      }
      return
    }

    // 2. 服务端通知帧
    if (typeof frame.method === 'string' && !('id' in frame)) {
      if (frame.method === 'session/update' && isRecord(frame.params)) {
        const sessionId = frame.params.sessionId
        const update = frame.params.update
        if (typeof sessionId === 'string' && isRecord(update) && typeof update.sessionUpdate === 'string') {
          this.sessionListeners.get(sessionId)?.(update as AcpSessionUpdate)
        }
      }
      return
    }

    // 3. 服务端反向请求（不开放文件与终端代办）
    if (typeof frame.method === 'string' && (typeof frame.id === 'string' || typeof frame.id === 'number')) {
      if (frame.method === 'session/request_permission') {
        this.respond(frame.id, { outcome: { outcome: 'cancelled' } })
      } else {
        this.respondError(frame.id, -32601, `${frame.method} is not supported by pi-desk`)
      }
    }
  }

  private failAll(error: Error): void {
    if (this.closed) return
    this.closed = true
    for (const entry of this.pending.values()) {
      if (entry.timer !== null) clearTimeout(entry.timer)
      entry.reject(error)
    }
    this.pending.clear()
    this.sessionListeners.clear()
    this.stopChild?.()
    this.stopChild = null
    this.child?.stdin?.destroy()
    this.child?.stdout.destroy()
    this.child?.stderr.destroy()
    this.child = null
    for (const listener of this.closeListeners) listener(error)
  }
}
