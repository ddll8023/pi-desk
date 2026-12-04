/** 官方 agy 的一次性 ACP 握手：不绑定项目、不创建会话，也不向 CLI 提供任何客户端工具。 */
import { spawn } from 'node:child_process'
import type { ChildProcessWithoutNullStreams } from 'node:child_process'
import { tmpdir } from 'node:os'
import { extname, isAbsolute } from 'node:path'
import { StringDecoder } from 'node:string_decoder'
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
  | { readonly state: 'cli-missing' | 'start-failed' | 'handshake-timeout' | 'handshake-failed' | 'invalid-response' }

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

/** 仅通过 `initialize` 判定协议兼容性，版本字符串只作诊断，不参与判定。 */
export async function probeAgyAcp(): Promise<AgyAcpProbeResult> {
  const command = resolveAgyCommand()
  if (command === null) return { state: 'cli-missing' }
  // 不依赖子进程的工作目录重新定位命令，也不为 Windows 脚本包装器启用 shell。
  if (!isAbsolute(command) || (process.platform === 'win32' && extname(command).toLowerCase() !== '.exe')) {
    return { state: 'start-failed' }
  }

  let child: ChildProcessWithoutNullStreams
  try {
    child = spawn(command, ['acp'], {
      cwd: tmpdir(),
      stdio: 'pipe',
      detached: process.platform !== 'win32',
      windowsHide: true,
      shell: false
    })
  } catch {
    return { state: 'start-failed' }
  }

  return new Promise((resolve) => {
    const decoder = new StringDecoder('utf8')
    let pending = ''
    let outputBytes = 0
    let settled = false
    const finish = (result: AgyAcpProbeResult): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (child.pid !== undefined) stopAgyProcessTree(child)
      child.stdin.destroy()
      child.stdout.destroy()
      child.stderr.destroy()
      resolve(result)
    }
    const timer = setTimeout(() => finish({ state: 'handshake-timeout' }), HANDSHAKE_TIMEOUT_MS)
    const countOutput = (chunk: Buffer): boolean => {
      if (settled) return false
      outputBytes += chunk.length
      if (outputBytes <= MAX_OUTPUT_BYTES) return true
      finish({ state: 'invalid-response' })
      return false
    }
    const failHandshake = (): void => finish({ state: 'handshake-failed' })

    child.once('error', () => finish({ state: 'start-failed' }))
    child.once('close', () => {
      finish({ state: (pending + decoder.end()).trim() === '' ? 'handshake-failed' : 'invalid-response' })
    })
    child.stdin.on('error', failHandshake)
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
    child.once('spawn', () => {
      if (settled) return
      const request = {
        jsonrpc: '2.0',
        id: INITIALIZE_ID,
        method: 'initialize',
        params: { protocolVersion: ACP_PROTOCOL_VERSION, clientCapabilities: {} }
      }
      child.stdin.write(`${JSON.stringify(request)}\n`)
    })
  })
}
