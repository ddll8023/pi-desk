/** Windows 本机 Antigravity CLI 路径发现与只读 ACP 就绪探测。 */
import { spawn } from 'node:child_process'
import { realpath, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { win32 } from 'node:path'
import { StringDecoder } from 'node:string_decoder'
import type {
  AgyAvailability,
  AgyModelSummary,
  AgyThinkingOption,
  AgyUsageGroup,
  AgyUsageResult,
  AgyUsageSnapshot,
  AgyUsageWindow
} from '../../../shared/antigravity-session-api'
import { WINDOWS_AGY_LOGIN_GUIDANCE } from './windows-login'
import { isLocalAgyPath } from './windows-runtime'

const PROBE_TIMEOUT_MS = 10_000
const USAGE_TIMEOUT_MS = 15_000
const USAGE_CACHE_TTL_MS = 60_000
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
let cachedUsage: AgyUsageSnapshot | null = null
let inflightUsage: Promise<AgyUsageResult> | null = null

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

export interface AgyParsedCapabilities {
  readonly models: readonly AgyModelSummary[]
  readonly defaultModelId: string | null
  readonly thinkingLevels: readonly AgyThinkingOption[]
  readonly defaultThinkingLevel: string | null
  readonly usesConfigOptions: boolean
  readonly modelConfigId: string | null
  readonly thinkingConfigId: string | null
}

function readConfigOption(
  configOptions: unknown,
  category: 'model' | 'thought_level'
): { configId: string; currentValue: string | null; options: readonly { value: string; name: string; description?: string }[] } | null {
  if (!Array.isArray(configOptions)) return null
  const entry = configOptions.find(
    (item): item is Packet => isObject(item) && (item.category === category || item.id === category)
  )
  if (!entry || !Array.isArray(entry.options)) return null
  const configId = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : category
  const options: { value: string; name: string; description?: string }[] = []
  const seen = new Set<string>()
  for (const raw of entry.options) {
    if (!isObject(raw)) continue
    const value = typeof raw.value === 'string' && raw.value.trim() ? raw.value.trim() : null
    if (!value || seen.has(value)) continue
    seen.add(value)
    const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : value
    const description = typeof raw.description === 'string' && raw.description.trim()
      ? raw.description.trim() : undefined
    options.push(description ? { value, name, description } : { value, name })
  }
  if (options.length === 0) return null
  const first = options[0]
  if (!first) return null
  const currentValue = typeof entry.currentValue === 'string' && entry.currentValue.trim()
    ? entry.currentValue.trim() : first.value
  return { configId, currentValue, options }
}

/** 从 ACP `session/new`（或兼容字段）提取真实模型清单与思考档位；优先读取 `configOptions`。 */
export function parseAgySessionCapabilities(result: Packet): AgyParsedCapabilities {
  const modelConfig = readConfigOption(result.configOptions, 'model')
  const thinkingConfig = readConfigOption(result.configOptions, 'thought_level')
  if (modelConfig) {
    return {
      models: modelConfig.options.map(item => (
        item.description
          ? { id: item.value, name: item.name, description: item.description }
          : { id: item.value, name: item.name }
      )),
      defaultModelId: modelConfig.currentValue,
      thinkingLevels: thinkingConfig?.options.map(item => ({ value: item.value, name: item.name })) ?? [],
      defaultThinkingLevel: thinkingConfig?.currentValue ?? null,
      usesConfigOptions: true,
      modelConfigId: modelConfig.configId,
      thinkingConfigId: thinkingConfig?.configId ?? null
    }
  }

  const rawModels = isObject(result.models) && Array.isArray(result.models.availableModels)
    ? result.models.availableModels
    : Array.isArray(result.models)
      ? result.models
      : Array.isArray(result.availableModels)
        ? result.availableModels
        : isObject(result.capabilities) && Array.isArray(result.capabilities.models)
          ? result.capabilities.models
          : null

  const models: AgyModelSummary[] = []
  const seen = new Set<string>()
  if (rawModels) {
    for (const item of rawModels) {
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
  }

  const currentModelId = isObject(result.models) && typeof result.models.currentModelId === 'string'
    && result.models.currentModelId.trim()
    ? result.models.currentModelId.trim()
    : models[0]?.id ?? DEFAULT_AGY_MODEL.id

  return {
    models: models.length > 0 ? models : [DEFAULT_AGY_MODEL],
    defaultModelId: currentModelId,
    thinkingLevels: thinkingConfig?.options.map(item => ({ value: item.value, name: item.name })) ?? [],
    defaultThinkingLevel: thinkingConfig?.currentValue ?? null,
    usesConfigOptions: thinkingConfig !== null,
    modelConfigId: null,
    thinkingConfigId: thinkingConfig?.configId ?? null
  }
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
        if (Buffer.byteLength(line) > MAX_FRAME_BYTES) {
          finish({ status: 'probe-failed', message: 'Antigravity CLI 返回了异常长度的响应。', models: [] })
          return
        }
        let frame: unknown
        try {
          frame = JSON.parse(line)
        } catch {
          finish({ status: 'probe-failed', message: 'Antigravity CLI 返回了无效的 ACP 响应。', models: [] })
          return
        }
        if (!isObject(frame) || frame.jsonrpc !== '2.0') continue
        if (frame.id !== 1 && frame.id !== 2) continue
        if ('error' in frame) {
          const error = frame.error
          const needsAuth = isObject(error) && error.code === -32000 && typeof error.message === 'string'
            && /^authentication required\b/i.test(error.message)
          if (needsAuth) {
            finish({ status: 'authentication-required', message: WINDOWS_AGY_LOGIN_GUIDANCE, models: [] })
          } else if (frame.id === 1) {
            finish({ status: 'incompatible-version', message: '本机 Antigravity CLI 版本不兼容当前 ACP 协议。', models: [] })
          } else {
            finish({ status: 'probe-failed', message: '无法读取 Antigravity 可用模型列表。', models: [] })
          }
          return
        }
        const result = frame.result
        if (frame.id === 1) {
          if (!isObject(result) || result.protocolVersion !== 1) {
            finish({ status: 'incompatible-version', message: '本机 Antigravity CLI 版本不兼容当前 ACP 协议（需要 v1）。', models: [] })
            return
          }
          try {
            // 模型与思考档位由 session/new 返回，握手后立即建立只读探测会话并在收到响应后终止进程。
            const newSessionReq = JSON.stringify({
              jsonrpc: '2.0',
              id: 2,
              method: 'session/new',
              params: { cwd: tmpdir(), mcpServers: [] }
            })
            stdin.write(`${newSessionReq}\n`)
          } catch {
            finish({ status: 'probe-failed', message: '无法读取 Antigravity 可用模型列表。', models: [] })
          }
          continue
        }
        if (!isObject(result)) {
          finish({ status: 'probe-failed', message: 'Antigravity CLI 返回了无效的会话响应。', models: [] })
          return
        }
        const parsed = parseAgySessionCapabilities(result)
        finish({
          status: 'ready',
          message: 'Antigravity CLI 已就绪。',
          models: parsed.models,
          defaultModelId: parsed.defaultModelId,
          thinkingLevels: parsed.thinkingLevels,
          defaultThinkingLevel: parsed.defaultThinkingLevel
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
  if (!force && inflightProbe) return inflightProbe

  const probe = (async () => {
    const cliPath = await resolveTrustedWindowsAgyPath(force)
    if (!cliPath) {
      cachedProbe = null
      return {
        status: 'not-installed',
        message: '未检测到本机 Antigravity CLI（agy.exe），请先安装官方 CLI。',
        models: []
      } satisfies AgyAvailability
    }
    const result = await runAcpHandshakeProbe(cliPath)
    cachedProbe = result.status === 'ready' ? result : null
    return result
  })()
  inflightProbe = probe

  try {
    return await probe
  } finally {
    if (inflightProbe === probe) inflightProbe = null
  }
}

function parseAgyUsageSnapshot(payload: unknown): AgyUsageSnapshot | null {
  if (!isObject(payload) || payload.status !== 'SUCCESS' || !isObject(payload.command) || payload.command.name !== 'usage') {
    return null
  }
  const data = payload.command.data
  if (!isObject(data) || !Array.isArray(data.groups)) return null
  const groups: AgyUsageGroup[] = []
  for (const rawGroup of data.groups) {
    if (!isObject(rawGroup) || typeof rawGroup.name !== 'string' || !Array.isArray(rawGroup.buckets)) continue
    const windows: AgyUsageWindow[] = []
    for (const rawBucket of rawGroup.buckets) {
      if (!isObject(rawBucket) || typeof rawBucket.id !== 'string' || typeof rawBucket.name !== 'string') continue
      const fraction = typeof rawBucket.remaining_fraction === 'number' && Number.isFinite(rawBucket.remaining_fraction)
        ? rawBucket.remaining_fraction : null
      if (fraction === null) continue
      const remainingPercent = Math.max(0, Math.min(100, fraction * 100))
      const parsedReset = typeof rawBucket.reset_time === 'string' ? Date.parse(rawBucket.reset_time) : Number.NaN
      windows.push({
        id: rawBucket.id,
        name: rawBucket.name,
        window: typeof rawBucket.window === 'string' && rawBucket.window.trim() ? rawBucket.window.trim() : rawBucket.id,
        remainingPercent,
        resetAt: Number.isFinite(parsedReset) ? parsedReset : null
      })
    }
    if (windows.length > 0) {
      const description = typeof rawGroup.description === 'string' && rawGroup.description.trim()
        ? rawGroup.description.trim() : undefined
      groups.push(description ? { name: rawGroup.name, description, windows } : { name: rawGroup.name, windows })
    }
  }
  return { groups, fetchedAt: Date.now() }
}

/**
 * 额度查询的命令形态，按顺序尝试：
 * 1. `agy usage --output-format json`：1.5.22 起提供的子命令，不启动会话、不消耗模型额度。
 * 2. `agy -p /usage --output-format json`：旧版斜杠命令回退；新版本已把它当普通提示送进模型，只在前者不返回额度信封时使用。
 */
const USAGE_INVOCATIONS: readonly (readonly string[])[] = [
  ['usage', '--output-format', 'json'],
  ['-p', '/usage', '--output-format', 'json']
]

/** 单次额度命令的结果：拿到快照、需要登录，或因具体原因失败（只有格式类失败才值得换命令重试）。 */
type UsageAttempt =
  | { kind: 'snapshot'; snapshot: AgyUsageSnapshot }
  | { kind: 'authentication'; message: string }
  | { kind: 'failure'; message: string; retryable: boolean }

/** 运行一次额度命令并解析输出信封。 */
async function runAgyUsageCommand(cliPath: string, args: readonly string[]): Promise<UsageAttempt> {
  return new Promise<UsageAttempt>((resolve) => {
    let settled = false
    let child: ReturnType<typeof spawn> | undefined
    const finish = (result: UsageAttempt): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { child?.kill() } catch { /* 进程已结束或无须再停。 */ }
      resolve(result)
    }

    const timer = setTimeout(() => {
      finish({ kind: 'failure', message: '读取 Antigravity 额度超时，请稍后重试。', retryable: false })
    }, USAGE_TIMEOUT_MS)

    try {
      // 未登录时若 stdin 可读，agy 打印模式会阻塞等待输入，必须显式设为 ignore（EOF）。
      child = spawn(cliPath, [...args], {
        shell: false,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
      })
    } catch {
      finish({ kind: 'failure', message: '无法启动 Antigravity CLI 读取额度。', retryable: false })
      return
    }

    const { stdout, stderr } = child
    if (!stdout || !stderr) {
      finish({ kind: 'failure', message: 'Antigravity CLI 额度输出管道不可用。', retryable: false })
      return
    }

    let outBytes = 0
    let errBytes = 0
    const outChunks: Buffer[] = []
    const errChunks: Buffer[] = []
    stdout.on('data', (chunk: Buffer) => {
      if (settled) return
      outBytes += chunk.length
      if (outBytes > MAX_FRAME_BYTES) {
        finish({ kind: 'failure', message: 'Antigravity CLI 返回了异常长度的额度响应。', retryable: false })
        return
      }
      outChunks.push(chunk)
    })
    stderr.on('data', (chunk: Buffer) => {
      if (settled || errBytes >= 16_384) return
      errBytes += chunk.length
      errChunks.push(chunk)
    })
    child.once('error', () => {
      finish({ kind: 'failure', message: '无法启动 Antigravity CLI 读取额度。', retryable: false })
    })
    child.once('close', () => {
      if (settled) return
      const outText = Buffer.concat(outChunks).toString('utf8').trim()
      const errText = Buffer.concat(errChunks).toString('utf8').trim()
      if (/authentication required/i.test(outText) || /authentication required/i.test(errText)) {
        finish({ kind: 'authentication', message: WINDOWS_AGY_LOGIN_GUIDANCE })
        return
      }
      let payload: unknown
      try {
        payload = JSON.parse(outText)
      } catch {
        finish({
          kind: 'failure',
          message: describeUnparsableUsage(outText, errText),
          retryable: true
        })
        return
      }
      const snapshot = parseAgyUsageSnapshot(payload)
      if (!snapshot) {
        // 已能解析为 JSON 但缺少 usage 信封：按格式不识别处理，换下一种命令形态再看。
        finish({ kind: 'failure', message: 'Antigravity CLI 返回的额度格式无法识别。', retryable: true })
        return
      }
      finish({ kind: 'snapshot', snapshot })
    })
  })
}

/**
 * 把非额度信封的输出转成可读失败原因。
 * 保留 CLI 自己给出的短说明（如 `GEMINI_API_KEY` 会话无账户额度、权限被拒），只在过长时截断。
 */
function describeUnparsableUsage(outText: string, errText: string): string {
  const detail = (errText || outText).replace(/\s+/g, ' ').trim()
  if (!detail) return 'Antigravity CLI 返回的额度格式无法识别。'
  const clipped = detail.length > 180 ? `${detail.slice(0, 180)}…` : detail
  return `Antigravity CLI 未返回额度数据：${clipped}`
}

/** 依次尝试额度命令形态，拿到快照或需要登录即停止；只有格式类失败才换下一种命令。 */
async function runAgyUsageProbe(cliPath: string): Promise<AgyUsageResult> {
  let lastFailure = 'Antigravity CLI 返回的额度格式无法识别。'
  for (const args of USAGE_INVOCATIONS) {
    const attempt = await runAgyUsageCommand(cliPath, args)
    if (attempt.kind === 'snapshot') return { ok: true, data: attempt.snapshot }
    if (attempt.kind === 'authentication') {
      return { ok: false, code: 'authentication-required', message: attempt.message }
    }
    lastFailure = attempt.message
    if (!attempt.retryable) break
  }
  return { ok: false, code: 'probe-failed', message: lastFailure }
}

/** 通过官方 `agy usage --output-format json`（旧版回退 `-p /usage`）读取账户额度快照，带 60 秒内存缓存。 */
export async function probeWindowsAgyUsage(force = false): Promise<AgyUsageResult> {
  if (process.platform !== 'win32') {
    return { ok: false, code: 'unsupported-platform', message: '当前平台尚未接入 Antigravity 额度查询。' }
  }
  if (!force && cachedUsage && Date.now() - cachedUsage.fetchedAt < USAGE_CACHE_TTL_MS) {
    return { ok: true, data: cachedUsage }
  }
  if (!force && inflightUsage) return inflightUsage

  const usageProbe = (async () => {
    const cliPath = await resolveTrustedWindowsAgyPath(force)
    if (!cliPath) {
      cachedUsage = null
      return { ok: false, code: 'not-installed', message: '未检测到本机 Antigravity CLI（agy.exe）。' } satisfies AgyUsageResult
    }
    const result = await runAgyUsageProbe(cliPath)
    cachedUsage = result.ok ? result.data : null
    return result
  })()
  inflightUsage = usageProbe

  try {
    return await usageProbe
  } finally {
    if (inflightUsage === usageProbe) inflightUsage = null
  }
}
