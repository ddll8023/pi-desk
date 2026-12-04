/** 官方 agy 的一次性 ACP 握手：只经包内隔离启动器，不绑定项目或创建会话。 */
import { spawn } from 'node:child_process'
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { Readable } from 'node:stream'
import { StringDecoder } from 'node:string_decoder'
import type { AntigravityAcpDiagnosticFailure } from '../../../shared/antigravity-api'
import { resolveAgyCommand, stopAgyProcessTree } from './agy-cli'

const ACP_PROTOCOL_VERSION = 1
const INITIALIZE_ID = 1
const HANDSHAKE_TIMEOUT_MS = 15_000
const MAX_OUTPUT_BYTES = 256 * 1024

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
function resolveMacSandboxLaunch(): { helper: string; hostHome: string } | null {
  const resources = process.resourcesPath
  const hostHome = homedir()
  if (typeof resources !== 'string' || !isAbsolute(resources) || !isAbsolute(hostHome)) return null
  const executable = 'AntigravitySandboxHelper'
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

/** 隔离启动器交接后才发送 `initialize`；取消时立即走进程回收，不发送后续请求。 */
export async function probeAgyAcp(signal?: AbortSignal): Promise<AgyAcpProbeResult> {
  if (signal?.aborted) return { state: 'cancelled' }
  const command = resolveAgyCommand()
  if (command === null) return { state: 'cli-missing' }
  const windows = process.platform === 'win32'
  // 不依赖工作目录重新定位命令；Windows 不接受脚本包装器或其他可执行文件。
  if (!isAbsolute(command) || (windows && basename(command).toLowerCase() !== 'agy.exe')) {
    return { state: 'start-failed' }
  }

  let child: ChildProcessWithoutNullStreams
  try {
    if (windows) {
      const helper = resolveWindowsSandboxHelper()
      if (helper === null) return { state: 'sandbox-unavailable' }
      child = spawn(helper, [command], {
        cwd: dirname(helper), env: {}, stdio: ['pipe', 'pipe', 'pipe', 'pipe'], windowsHide: true, shell: false
      })
    } else if (process.platform === 'darwin') {
      const sandbox = resolveMacSandboxLaunch()
      if (sandbox === null) return { state: 'sandbox-unavailable' }
      child = spawn(sandbox.helper, [command, sandbox.hostHome], {
        cwd: '/', env: {}, stdio: ['pipe', 'pipe', 'pipe', 'pipe'], detached: true, shell: false
      })
    } else {
      return { state: 'sandbox-unavailable' }
    }
  } catch {
    return { state: 'sandbox-unavailable' }
  }

  return new Promise((resolve) => {
    const statusPipe = child.stdio[3]
    const decoder = new StringDecoder('utf8')
    let pending = ''
    let outputBytes = 0
    let settled = false
    let initializeSent = false
    const finish = (result: AgyAcpProbeResult): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      if (child.pid !== undefined) {
        // Windows 启动器独占 Job 句柄；结束启动器即由系统回收其 Job。
        if (windows) child.kill()
        else stopAgyProcessTree(child)
      }
      child.stdin.destroy()
      child.stdout.destroy()
      child.stderr.destroy()
      statusPipe?.destroy()
      resolve(result)
    }
    const onAbort = (): void => finish({ state: 'cancelled' })
    const failSandbox = (): void => finish({ state: 'sandbox-unavailable' })
    const timer = setTimeout(() => {
      if (!initializeSent) failSandbox()
      else finish({ state: 'handshake-timeout' })
    }, HANDSHAKE_TIMEOUT_MS)
    const countOutput = (chunk: Buffer): boolean => {
      if (settled) return false
      outputBytes += chunk.length
      if (outputBytes <= MAX_OUTPUT_BYTES) return true
      finish({ state: 'invalid-response' })
      return false
    }
    const failHandshake = (): void => finish({ state: 'handshake-failed' })

    child.on('error', failSandbox)
    child.once('close', () => {
      if (!initializeSent) failSandbox()
      else finish({ state: (pending + decoder.end()).trim() === '' ? 'handshake-failed' : 'invalid-response' })
    })
    child.stdin.on('error', failHandshake)
    child.stdout.on('error', failHandshake)
    child.stderr.on('error', failHandshake)
    // 启动状态与 ACP 各走一根管道；握手发出前不读取 ACP 帧，避免抢读 CLI 启动通知。
    child.stdout.pause()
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
    const sendInitialize = (): void => {
      if (settled) return
      initializeSent = true
      const request = {
        jsonrpc: '2.0',
        id: INITIALIZE_ID,
        method: 'initialize',
        params: { protocolVersion: ACP_PROTOCOL_VERSION, clientCapabilities: {} }
      }
      child.stdin.write(`${JSON.stringify(request)}\n`)
      child.stdout.resume()
    }
    if (statusPipe instanceof Readable) {
      // 平台启动器完成隔离启动后才写 R；只接受单字节状态后关闭通道。
      let status = ''
      statusPipe.once('error', failSandbox)
      statusPipe.on('data', (chunk: Buffer) => {
        if (status.length + chunk.length > 1) {
          failSandbox()
          return
        }
        status += chunk.toString('latin1')
      })
      statusPipe.once('end', () => {
        if (status === 'R') sendInitialize()
        else if (status === 'E') finish({ state: 'start-failed' })
        else failSandbox()
      })
    } else {
      failSandbox()
    }
    if (settled) return
    if (signal?.aborted) onAbort()
    else signal?.addEventListener('abort', onAbort, { once: true })
  })
}
