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

export type AgyIsolatedMode = 'acp' | 'login' | 'usage'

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
