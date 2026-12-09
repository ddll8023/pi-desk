/** Windows 本机 Antigravity CLI 路径发现与只读 ACP 就绪探测。 */
import { spawn } from 'node:child_process'
import { realpath, stat } from 'node:fs/promises'
import { win32 } from 'node:path'
import { StringDecoder } from 'node:string_decoder'
import type { AgyAvailability, AgyModelSummary } from '../../../shared/antigravity-session-api'
import { WINDOWS_AGY_LOGIN_GUIDANCE } from './windows-login'
import { isLocalAgyPath } from './windows-runtime'

const PROBE_TIMEOUT_MS = 10_000
const MAX_FRAME_BYTES = 1024 * 1024
const DEFAULT_AGY_MODEL: AgyModelSummary = {
  id: 'default',
  name: 'Antigravity 默认模型',
  description: '由本机 Antigravity CLI 决定当前模型'
}

type Packet = Record<string, unknown>
const isObject = (value: unknown): value is Packet =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

let cachedCliPath: string | null | undefined
let cachedProbe: AgyAvailability | null = null
let inflightProbe: Promise<AgyAvailability> | null = null

/** 校验单个候选路径是否为本机存在的官方 agy.exe。 */
async function validateAgyCandidate(candidate: string): Promise<string | undefined> {
  if (!isLocalAgyPath(candidate)) return undefined
  try {
    const resolved = await realpath(candidate)
    if (!isLocalAgyPath(resolved)) return undefined
    const info = await stat(resolved)
    return info.isFile() ? resolved : undefined
  } catch {
    return undefined
  }
}

/**
 * 查找 Windows 本机受信的 `agy.exe` 绝对路径。
 * 顺序：当前进程 `PATH` 目录下的 `agy.exe` → 标准用户安装目录 `%LOCALAPPDATA%\Programs\Antigravity\bin\agy.exe`。
 */
export async function resolveTrustedWindowsAgyPath(force = false): Promise<string | undefined> {
  if (process.platform !== 'win32') return undefined
  if (!force && cachedCliPath !== undefined) return cachedCliPath ?? undefined

  const candidates: string[] = []
  const pathEnv = process.env.PATH ?? process.env.Path ?? ''
  for (const rawDir of pathEnv.split(';')) {
    const dir = rawDir.trim().replace(/^"+|"+$/g, '')
    if (!dir) continue
    candidates.push(win32.join(dir, 'agy.exe'))
  }
  const localAppData = process.env.LOCALAPPDATA?.trim()
  if (localAppData) {
    candidates.push(win32.join(localAppData, 'Programs', 'Antigravity', 'bin', 'agy.exe'))
  }

  for (const candidate of candidates) {
    const verified = await validateAgyCandidate(candidate)
    if (verified) {
      cachedCliPath = verified
      return verified
    }
  }
  cachedCliPath = null
  return undefined
}

/** 从 ACP initialize 返回中提取真实模型清单；未返回清单时退回单个默认入口，绝不猜测模型名称。 */
function extractAgyModels(result: Packet): readonly AgyModelSummary[] {
  const rawList = Array.isArray(result.models)
    ? result.models
    : Array.isArray(result.availableModels)
      ? result.availableModels
      : isObject(result.capabilities) && Array.isArray(result.capabilities.models)
        ? result.capabilities.models
        : null
  if (!rawList) return [DEFAULT_AGY_MODEL]

  const models: AgyModelSummary[] = []
  const seen = new Set<string>()
  for (const item of rawList) {
    if (!isObject(item)) continue
    const id = typeof item.id === 'string' && item.id.trim()
      ? item.id.trim()
      : typeof item.modelId === 'string' && item.modelId.trim()
        ? item.modelId.trim()
        : null
    if (!id || seen.has(id)) continue
    seen.add(id)
    const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : id
    const description = typeof item.description === 'string' && item.description.trim()
      ? item.description.trim() : undefined
    models.push(description ? { id, name, description } : { id, name })
  }
  return models.length > 0 ? models : [DEFAULT_AGY_MODEL]
}

async function runAcpHandshakeProbe(cliPath: string): Promise<AgyAvailability> {
  return new Promise<AgyAvailability>((resolve) => {
    let settled = false
    let child: ReturnType<typeof spawn> | undefined
    const finish = (availability: AgyAvailability): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { child?.kill() } catch { /* 探测进程已结束或无须再停。 */ }
      resolve(availability)
    }

    const timer = setTimeout(() => {
      finish({ status: 'probe-failed', message: '探测 Antigravity CLI 超时，请稍后重试。', models: [] })
    }, PROBE_TIMEOUT_MS)

    try {
      child = spawn(cliPath, ['acp'], { shell: false, windowsHide: true, stdio: 'pipe' })
    } catch {
      finish({ status: 'probe-failed', message: '无法启动 Antigravity CLI 进行探测。', models: [] })
      return
    }

    const { stdin, stdout, stderr } = child
    if (!stdin || !stdout || !stderr) {
      finish({ status: 'probe-failed', message: 'Antigravity CLI 探测管道不可用。', models: [] })
      return
    }

    stderr.resume()
    child.once('error', () => {
      finish({ status: 'probe-failed', message: '无法启动 Antigravity CLI 进行探测。', models: [] })
    })
    child.once('close', () => {
      finish({ status: 'probe-failed', message: 'Antigravity CLI 在完成握手前退出。', models: [] })
    })

    const decoder = new StringDecoder('utf8')
    let tail = ''
    stdout.on('data', (chunk: Buffer) => {
      if (settled) return
      const lines = (tail + decoder.write(chunk)).split('\n')
      tail = lines.pop() ?? ''
      if (Buffer.byteLength(tail) > MAX_FRAME_BYTES) {
        finish({ status: 'probe-failed', message: 'Antigravity CLI 返回了异常长度的响应。', models: [] })
        return
      }
      for (const line of lines) {
        if (!line.trim()) continue
        let frame: unknown
        try {
          frame = JSON.parse(line)
        } catch {
          finish({ status: 'probe-failed', message: 'Antigravity CLI 返回了无效的 ACP 响应。', models: [] })
          return
        }
        if (!isObject(frame) || frame.jsonrpc !== '2.0' || frame.id !== 1) continue
        if ('error' in frame) {
          const error = frame.error
          const needsAuth = isObject(error) && error.code === -32000 && typeof error.message === 'string'
            && /^authentication required\b/i.test(error.message)
          if (needsAuth) {
            finish({ status: 'authentication-required', message: WINDOWS_AGY_LOGIN_GUIDANCE, models: [] })
          } else {
            finish({ status: 'incompatible-version', message: '本机 Antigravity CLI 版本不兼容当前 ACP 协议。', models: [] })
          }
          return
        }
        const result = frame.result
        if (!isObject(result) || result.protocolVersion !== 1) {
          finish({ status: 'incompatible-version', message: '本机 Antigravity CLI 版本不兼容当前 ACP 协议（需要 v1）。', models: [] })
          return
        }
        finish({
          status: 'ready',
          message: 'Antigravity CLI 已就绪。',
          models: extractAgyModels(result)
        })
        return
      }
    })

    child.once('spawn', () => {
      try {
        const request = JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: { protocolVersion: 1, clientCapabilities: {} }
        })
        stdin.write(`${request}\n`)
      } catch {
        finish({ status: 'probe-failed', message: '无法向 Antigravity CLI 发送探测请求。', models: [] })
      }
    })
  })
}

/** 探测本机 Antigravity CLI 就绪状态与可用模型，不打开项目会话、不生成猜测模型。 */
export async function probeWindowsAgyAvailability(force = false): Promise<AgyAvailability> {
  if (process.platform !== 'win32') {
    return { status: 'unsupported-platform', message: '当前平台尚未接入 Antigravity ACP。', models: [] }
  }
  if (!force && cachedProbe) return cachedProbe
  if (inflightProbe) return inflightProbe

  inflightProbe = (async () => {
    const cliPath = await resolveTrustedWindowsAgyPath(force)
    if (!cliPath) {
      const missing: AgyAvailability = {
        status: 'not-installed',
        message: '未检测到本机 Antigravity CLI（agy.exe），请先安装官方 CLI。',
        models: []
      }
      cachedProbe = missing
      return missing
    }
    const result = await runAcpHandshakeProbe(cliPath)
    cachedProbe = result
    return result
  })()

  try {
    return await inflightProbe
  } finally {
    inflightProbe = null
  }
}
