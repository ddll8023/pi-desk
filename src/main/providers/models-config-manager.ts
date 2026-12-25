/**
 * Pi `models.json` 的唯一读写者：读取供应商条目与内置模型的参数覆盖、按单个条目新增或替换、删除条目、
 * 写入或清除某个模型的上下文窗口覆盖，向端点探测可用模型列表，并把结果投影成页面契约
 * （`shared/models-config-api.ts`）。
 *
 * 边界：
 * - 只处理顶层 `providers` 映射。其他顶层键、其他供应商条目、以及被编辑条目里未涉及的字段
 *   （`compat`、`thinkingLevelMap`、`cost` 等）一律原样保留；不读也不写 Pi 的
 *   其他配置文件（`settings.json`、`auth.json`、`mcp.json`）。
 * - 只声明了 `modelOverrides` 的条目属于覆盖层：单独投影为 `overlays`，不进供应商清单，
 *   避免内置 provider 因此被当成自定义供应商；空对象条目在读取时直接跳过，不归入供应商清单或覆盖层。
 * - 凭据边界：回传前把 `apiKey` 与 `headers` 的值替换为哨兵，保存时按位置还原为磁盘上的原值。
 *   本模块不把密钥写进日志、错误文本或页面快照。
 * - 写入是同目录临时文件加改名替换；写入前比对上次读盘记录的文件标识，磁盘被其他写入者改过
 *   就放弃本次保存，不用过期内容覆盖它。新文件沿用原文件的权限位，不因重写把可能装着密钥的
 *   文件放宽。
 * - 读-改-写整体在 `file-lock.ts` 的协作锁内完成，且锁内重新读盘：并发保存不会用同一份过期内容
 *   互相覆盖，两个桌面实例也不会交错。SDK 写 models.json 时不取锁，外部写入仍靠文件标识比对发现。
 * - 文件存在但无法读取或解析时只报告错误并拒绝写入，绝不用空内容覆盖用户的文件。
 * - 校验只保证写入的是形状合法的 JSON 对象；字段合法性最终由 Pi 在加载时判定，这里不重算它的 schema。
 */
import { chmod, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type {
  ModelsConfigErrorCode,
  ModelsConfigFetchedModel,
  ModelsConfigFetchEndpointModelsRequest,
  ModelsConfigModelOverride,
  ModelsConfigOverlayEntry,
  ModelsConfigProvider,
  ModelsConfigSnapshot
} from '../../shared/models-config-api'
import {
  MODELS_CONFIG_MAX_OVERLAYS,
  MODELS_CONFIG_MAX_PROVIDERS,
  MODELS_CONFIG_SECRET_SENTINEL
} from '../../shared/models-config-api'
import { FileLockError, withFileLock } from '../shared/file-lock'
import { getPiAgentDir } from '../shared/pi-paths'
import { fetchWithSystemProxy } from '../network/system-proxy'

/** 与 Pi 一致：自定义供应商配置固定放在 agent 目录下的 models.json。 */
const CONFIG_FILE_NAME = 'models.json'
/** 配置文件的读取上限；与仓库其他有界读取一致，超限不读入内存。 */
const MAX_CONFIG_BYTES = 512 * 1024

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMissingPath(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const code = (error as NodeJS.ErrnoException).code
  return code === 'ENOENT' || code === 'ENOTDIR'
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 读写失败：错误码直接映射到共享契约，`message` 只放面向用户的一句话结论。 */
export class ModelsConfigError extends Error {
  constructor(readonly code: ModelsConfigErrorCode, message: string) {
    super(message)
  }
}

/**
 * 回传前的脱敏：`apiKey` 与非字符串以外的每个 `headers` 值都替换为哨兵。
 * 只处理这两个位置，其他字段原样展示，避免猜造哪些值算凭据。
 */
function maskSecrets(entry: Record<string, unknown>): Record<string, unknown> {
  const masked: Record<string, unknown> = { ...entry }
  if (typeof masked.apiKey === 'string') masked.apiKey = MODELS_CONFIG_SECRET_SENTINEL
  if (isRecord(entry.headers)) {
    const headers: Record<string, unknown> = {}
    for (const [name, value] of Object.entries(entry.headers)) {
      headers[name] = typeof value === 'string' ? MODELS_CONFIG_SECRET_SENTINEL : value
    }
    masked.headers = headers
  }
  return masked
}

/**
 * 保存前的还原：把等于哨兵的值换回磁盘上同名位置的原值。
 * 原值已经不存在（例如用户在表单里改了 header 名）时删除该字段，不留下一个假的密钥。
 */
function restoreSecrets(entry: Record<string, unknown>, current: Record<string, unknown> | undefined): void {
  if (entry.apiKey === MODELS_CONFIG_SECRET_SENTINEL) {
    if (current !== undefined && typeof current.apiKey === 'string') entry.apiKey = current.apiKey
    else delete entry.apiKey
  }
  if (!isRecord(entry.headers)) return

  const currentHeaders = current !== undefined && isRecord(current.headers) ? current.headers : undefined
  for (const [name, value] of Object.entries(entry.headers)) {
    if (value !== MODELS_CONFIG_SECRET_SENTINEL) continue
    const original = currentHeaders === undefined ? undefined : currentHeaders[name]
    if (typeof original === 'string') entry.headers[name] = original
    else delete entry.headers[name]
  }
}

/**
 * 写入前的形状校验：只拒绝会让 Pi 无法解析的类型错误与缺失模型 id。
 * 未知字段一律放行（Pi 的 schema 不禁止额外属性），由 Pi 在加载时给出结论。
 */
function validateEntry(value: unknown): string | null {
  if (!isRecord(value)) return '供应商配置必须是一个 JSON 对象。'
  for (const key of ['name', 'baseUrl', 'api', 'apiKey'] as const) {
    const field = value[key]
    if (field !== undefined && typeof field !== 'string') return `${key} 必须是字符串。`
  }
  if (value.headers !== undefined) {
    if (!isRecord(value.headers)) return 'headers 必须是对象。'
    for (const headerValue of Object.values(value.headers)) {
      if (typeof headerValue !== 'string') return 'headers 的每个值都必须是字符串。'
    }
  }
  if (value.models !== undefined) {
    if (!Array.isArray(value.models)) return 'models 必须是数组。'
    for (const model of value.models) {
      if (!isRecord(model)) return 'models 的每一项都必须是对象。'
      if (typeof model.id !== 'string' || model.id.trim() === '') return '每个模型都需要一个非空的 id。'
    }
  }
  return null
}

/** 只有这些键都不存在时，`modelOverrides` 条目才是纯覆盖层，而不是供应商定义。 */
const PROVIDER_DEFINITION_KEYS = [
  'name', 'baseUrl', 'api', 'apiKey', 'headers', 'oauth', 'models', 'compat', 'authHeader'
] as const

function isEmptyRecord(value: Record<string, unknown>): boolean {
  return Object.keys(value).length === 0
}

/** 条目是否只声明了模型参数覆盖：这类条目不得进供应商清单，否则内置 provider 会被当自定义条目。 */
function isOverlayOnlyEntry(entry: Record<string, unknown>): boolean {
  if (!isRecord(entry.modelOverrides)) return false
  return PROVIDER_DEFINITION_KEYS.every((key) => entry[key] === undefined)
}

/** 投影一个条目的 `modelOverrides`；只保留页面需要的窗口值，其余覆盖字段留在原始条目里。 */
function readModelOverrides(providerId: string, entry: Record<string, unknown>): ModelsConfigModelOverride[] {
  const raw = entry.modelOverrides
  if (!isRecord(raw)) return []
  const overlays: ModelsConfigModelOverride[] = []
  for (const [modelId, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue
    const window = value.contextWindow
    overlays.push({
      providerId,
      modelId,
      contextWindow: typeof window === 'number' && Number.isFinite(window) && window > 0 ? window : null
    })
  }
  return overlays
}

/**
 * 从解析结果里投影出页面需要的供应商条目；形状不符的条目跳过，不猜造。
 * 纯覆盖条目单独进 `overlays`，不参与供应商清单与数量上限。
 */
function readProviders(
  parsed: Record<string, unknown> | null
): {
  readonly entries: readonly ModelsConfigProvider[]
  readonly overlays: readonly ModelsConfigModelOverride[]
  readonly overlayEntries: readonly ModelsConfigOverlayEntry[]
  readonly truncated: boolean
} {
  const raw = parsed === null ? undefined : parsed.providers
  if (!isRecord(raw)) return { entries: [], overlays: [], overlayEntries: [], truncated: false }

  const entries: ModelsConfigProvider[] = []
  const overlays: ModelsConfigModelOverride[] = []
  const overlayEntries: ModelsConfigOverlayEntry[] = []
  let truncated = false
  for (const [id, value] of Object.entries(raw)) {
    if (!isRecord(value) || isEmptyRecord(value)) continue
    if (isOverlayOnlyEntry(value)) {
      if (overlays.length < MODELS_CONFIG_MAX_OVERLAYS) overlays.push(...readModelOverrides(id, value))
      else truncated = true
      if (overlayEntries.length < MODELS_CONFIG_MAX_PROVIDERS) {
        overlayEntries.push({ id, json: JSON.stringify(maskSecrets(value), null, 2) })
      } else truncated = true
      continue
    }
    if (entries.length >= MODELS_CONFIG_MAX_PROVIDERS) {
      truncated = true
      break
    }
    const models = Array.isArray(value.models) ? value.models : []
    entries.push({
      id,
      json: JSON.stringify(maskSecrets(value), null, 2),
      hasApiKey: typeof value.apiKey === 'string' && value.apiKey.trim() !== '',
      modelCount: models.filter((model) => (
        isRecord(model) && typeof model.id === 'string' && model.id.trim() !== ''
      )).length
    })
  }
  return { entries, overlays, overlayEntries, truncated }
}

export class ModelsConfigManager {
  /** 上次读盘的结果与文件标识；写入前用它发现「磁盘在读取后被其他写入者改过」。 */
  private exists = false
  private parsed: Record<string, unknown> | null = null
  private parseError: string | null = null
  private stamp: string | null = null
  /** 原文件的权限位（已去掉文件类型位）；文件不存在时为 null，新建时用默认权限。 */
  private mode: number | null = null

  /** 重新读盘并返回快照；这次读取同时成为后续保存的比对基线。 */
  async getSnapshot(): Promise<ModelsConfigSnapshot> {
    await this.read()
    return this.snapshot()
  }

  /**
   * 新增或整体替换一个供应商条目；`json` 必须是形状合法的 JSON 对象文本。
   * 形状校验在取锁前完成（纯输入检查）；真正的读-改-写在锁内重新读盘后进行。
   */
  async saveProvider(providerId: string, json: string): Promise<ModelsConfigSnapshot> {
    let submitted: unknown
    try {
      submitted = JSON.parse(json)
    } catch (error) {
      throw new ModelsConfigError('INVALID_REQUEST', `供应商配置不是合法 JSON：${describeError(error)}`)
    }
    const problem = validateEntry(submitted)
    if (problem !== null) throw new ModelsConfigError('INVALID_REQUEST', problem)

    return this.withLock(async () => {
      await this.read()
      this.requireWritable()

      const entry = submitted as Record<string, unknown>
      restoreSecrets(entry, this.providerEntry(providerId))

      const currentProviders = this.parsed === null ? undefined : this.parsed.providers
      const providers: Record<string, unknown> = isRecord(currentProviders) ? { ...currentProviders } : {}
      // 空条目在 Pi 里没有含义，也不该以内置 provider 的身份出现在供应商清单里：保存空对象等于删除。
      if (isEmptyRecord(entry)) delete providers[providerId]
      else providers[providerId] = entry
      await this.persist({ ...(this.parsed ?? {}), providers })
      return this.snapshot()
    })
  }

  /** 删除一个供应商条目；条目不存在时不动文件，直接返回当前快照。 */
  async deleteProvider(providerId: string): Promise<ModelsConfigSnapshot> {
    return this.withLock(async () => {
      await this.read()
      this.requireWritable()

      const current = this.parsed === null ? undefined : this.parsed.providers
      if (!isRecord(current) || !(providerId in current)) return this.snapshot()

      const providers: Record<string, unknown> = { ...current }
      delete providers[providerId]
      await this.persist({ ...(this.parsed ?? {}), providers })
      return this.snapshot()
    })
  }

  /**
   * 写入或清除某个模型的上下文窗口覆盖。
   * 只动 `providers[providerId].modelOverrides[modelId].contextWindow`，其余字段与条目原样保留；
   * 逐级清理空对象，避免在文件里留下空壳条目。
   */
  async setContextWindowOverride(
    providerId: string,
    modelId: string,
    contextWindow: number | null
  ): Promise<ModelsConfigSnapshot> {
    return this.withLock(async () => {
      await this.read()
      this.requireWritable()

      const parsed: Record<string, unknown> = this.parsed ?? {}
      const currentProviders = parsed.providers
      const providers: Record<string, unknown> = isRecord(currentProviders) ? { ...currentProviders } : {}
      const currentEntry = providers[providerId]
      if (currentEntry === undefined && contextWindow === null) return this.snapshot()
      const entry: Record<string, unknown> = isRecord(currentEntry) ? { ...currentEntry } : {}

      const currentOverrides = entry.modelOverrides
      const overrides: Record<string, unknown> = isRecord(currentOverrides) ? { ...currentOverrides } : {}
      const currentModel = overrides[modelId]
      const model: Record<string, unknown> = isRecord(currentModel) ? { ...currentModel } : {}

      if (contextWindow === null) delete model.contextWindow
      else model.contextWindow = contextWindow

      if (isEmptyRecord(model)) delete overrides[modelId]
      else overrides[modelId] = model
      if (isEmptyRecord(overrides)) delete entry.modelOverrides
      else entry.modelOverrides = overrides

      if (isEmptyRecord(entry)) delete providers[providerId]
      else providers[providerId] = entry

      await this.persist({ ...parsed, providers })
      return this.snapshot()
    })
  }

  /** 取锁超时归为内部错误并保留原文；锁内抛出的其他异常（含 ModelsConfigError）原样传播。 */
  private async withLock<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await withFileLock(this.filePath(), fn)
    } catch (error) {
      if (error instanceof FileLockError) throw new ModelsConfigError('INTERNAL_ERROR', error.message)
      throw error
    }
  }

  private providerEntry(providerId: string): Record<string, unknown> | undefined {
    const providers = this.parsed === null ? undefined : this.parsed.providers
    if (!isRecord(providers)) return undefined
    const entry = providers[providerId]
    return isRecord(entry) ? entry : undefined
  }

  /** 解析失败时不允许写入：既不能拿空内容覆盖，也不能在一个已损坏的对象上做局部修改。 */
  private requireWritable(): void {
    if (this.parseError !== null) {
      throw new ModelsConfigError('INVALID_REQUEST', `models.json 当前无法解析，已拒绝保存：${this.parseError}`)
    }
  }

  /** 每次都重新读盘；文件缺失不是错误，解析或格式错误如实进入 `parseError`。 */
  private async read(): Promise<void> {
    const file = this.filePath()
    this.exists = false
    this.parsed = null
    this.parseError = null
    this.stamp = null
    this.mode = null

    let text: string
    try {
      const info = await stat(file)
      if (info.size > MAX_CONFIG_BYTES) {
        this.parseError = `${file}：文件超过 ${MAX_CONFIG_BYTES} 字节上限，未读取。`
        return
      }
      text = await readFile(file, 'utf8')
      this.mode = info.mode & 0o777
    } catch (error) {
      // 文件不存在按「还没有配置」处理，不创建文件、也不算错误。
      if (isMissingPath(error)) return
      this.parseError = `${file}：无法读取（${describeError(error)}）。`
      return
    }

    this.exists = true
    this.stamp = await this.stampOf(file)

    let value: unknown
    try {
      value = JSON.parse(text)
    } catch (error) {
      this.parseError = `${file}：无法解析 JSON（${describeError(error)}）。`
      return
    }
    if (!isRecord(value)) {
      this.parseError = `${file}：顶层必须是一个对象。`
      return
    }
    if (value.providers !== undefined && !isRecord(value.providers)) {
      this.parseError = `${file}：providers 必须是一个对象。`
      return
    }
    this.parsed = value
  }

  private snapshot(): ModelsConfigSnapshot {
    const file = this.filePath()
    if (this.parseError !== null) {
      return {
        filePath: file,
        exists: this.exists,
        providers: [],
        overlays: [],
        overlayEntries: [],
        parseError: this.parseError,
        truncated: false
      }
    }
    const { entries, overlays, overlayEntries, truncated } = readProviders(this.parsed)
    return { filePath: file, exists: this.exists, providers: entries, overlays, overlayEntries, parseError: null, truncated }
  }

  /** 文件标识；文件不存在返回 null。只用于发现外部写入，不参与内容校验。 */
  private async stampOf(file: string): Promise<string | null> {
    try {
      const info = await stat(file)
      return `${info.mtimeMs}:${info.size}`
    } catch {
      return null
    }
  }

  /** 同目录临时文件加改名替换，中断时不会留下半份配置。 */
  private async persist(next: Record<string, unknown>): Promise<void> {
    const file = this.filePath()
    const temporary = `${file}.${process.pid}-${Date.now()}.tmp`

    // 磁盘在读取后被别的写入者改过时，宁可放弃本次保存，也不用过期内容覆盖它。
    if (await this.stampOf(file) !== this.stamp) {
      throw new ModelsConfigError(
        'INTERNAL_ERROR',
        'models.json 已被其他程序修改，本次保存已放弃；请重新读取后再试。'
      )
    }

    try {
      await mkdir(dirname(file), { recursive: true })
      await writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, 'utf8')
      // 权限调整失败不阻断保存：宁可用默认权限，也不要因为 chmod 失败而丢掉本次写入。
      if (this.mode !== null) await chmod(temporary, this.mode).catch(() => undefined)
      await rename(temporary, file)
    } catch (error) {
      await rm(temporary, { force: true }).catch(() => undefined)
      throw new ModelsConfigError('INTERNAL_ERROR', `无法保存 models.json：${describeError(error)}`)
    }

    this.exists = true
    this.parsed = next
    this.stamp = await this.stampOf(file)
  }

  private filePath(): string {
    return join(getPiAgentDir(), CONFIG_FILE_NAME)
  }

  /**
   * 向指定 Base URL 探测可用模型列表（例如兼容 OpenAI 的 `/models` 端点）。
   * 若密钥为哨兵且提供了 providerId，则还原为磁盘上已保存的真实密钥。
   */
  async fetchEndpointModels(request: ModelsConfigFetchEndpointModelsRequest): Promise<ModelsConfigFetchedModel[]> {
    const rawUrl = request.baseUrl.trim()
    if (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')) {
      throw new ModelsConfigError('INVALID_REQUEST', 'Base URL 必须以 http:// 或 https:// 开头。')
    }

    // 解析出实际密钥
    let apiKey = request.apiKey?.trim()
    if ((apiKey === undefined || apiKey === '' || apiKey === MODELS_CONFIG_SECRET_SENTINEL) && request.providerId) {
      // 尝试从已解析的 providers 中恢复
      if (this.parsed === null) await this.read()
      if (this.parsed && isRecord(this.parsed.providers)) {
        const existing = this.parsed.providers[request.providerId]
        if (isRecord(existing) && typeof existing.apiKey === 'string') {
          apiKey = existing.apiKey
        }
      }
    }
    if (apiKey === MODELS_CONFIG_SECRET_SENTINEL) apiKey = undefined

    // 组合请求头
    const headers: Record<string, string> = {
      Accept: 'application/json'
    }
    if (apiKey && apiKey !== '') {
      headers.Authorization = `Bearer ${apiKey}`
    }
    if (request.headers) {
      for (const [name, value] of Object.entries(request.headers)) {
        if (value !== MODELS_CONFIG_SECRET_SENTINEL) {
          headers[name] = value
        } else if (request.providerId && this.parsed && isRecord(this.parsed.providers)) {
          const existing = this.parsed.providers[request.providerId]
          if (isRecord(existing) && isRecord(existing.headers) && typeof existing.headers[name] === 'string') {
            headers[name] = existing.headers[name]
          }
        }
      }
    }

    const cleanBase = rawUrl.replace(/\/+$/, '')
    // 优先探测 `/models`；若基础 URL 尚未包含 /v1 且第一次失败，可兜底探测 /v1/models
    const candidateUrls = cleanBase.endsWith('/models')
      ? [cleanBase]
      : cleanBase.endsWith('/v1')
        ? [`${cleanBase}/models`]
        : [`${cleanBase}/models`, `${cleanBase}/v1/models`]

    let lastError: string | null = null
    for (const targetUrl of candidateUrls) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 10_000)
      try {
        const response = await fetchWithSystemProxy(targetUrl, {
          method: 'GET',
          headers,
          signal: controller.signal
        })
        if (!response.ok) {
          lastError = `端点返回 HTTP ${response.status} (${response.statusText})`
          continue
        }
        const data: unknown = await response.json()
        const models = parseModelsFromResponse(data)
        if (models.length > 0) return models
        lastError = '端点未返回任何模型项。'
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          lastError = '连接端点超时（10秒），请检查网络连接或 Base URL。'
        } else {
          lastError = `请求端点失败：${describeError(err)}`
        }
      } finally {
        clearTimeout(timer)
      }
    }

    throw new ModelsConfigError('INTERNAL_ERROR', lastError ?? '无法从端点获取模型列表。')
  }
}

/** 从端点返回的 JSON 中提取模型列表（兼容 OpenAI 与 Ollama 格式）。 */
function parseModelsFromResponse(data: unknown): ModelsConfigFetchedModel[] {
  if (!isRecord(data)) return []
  const list: ModelsConfigFetchedModel[] = []
  const seen = new Set<string>()

  // OpenAI: { data: [{ id: "...", name?: "..." }] }
  if (Array.isArray(data.data)) {
    for (const item of data.data) {
      if (isRecord(item) && typeof item.id === 'string' && item.id.trim() !== '') {
        const id = item.id.trim()
        if (!seen.has(id)) {
          seen.add(id)
          const name = typeof item.name === 'string' && item.name.trim() !== '' ? item.name.trim() : undefined
          list.push({ id, ...(name ? { name } : {}) })
        }
      }
    }
  }

  // Ollama: { models: [{ name: "...", model: "..." }] }
  if (list.length === 0 && Array.isArray(data.models)) {
    for (const item of data.models) {
      if (isRecord(item)) {
        const rawId = typeof item.name === 'string' && item.name.trim() !== ''
          ? item.name.trim()
          : typeof item.model === 'string' && item.model.trim() !== ''
            ? item.model.trim()
            : null
        if (rawId && !seen.has(rawId)) {
          seen.add(rawId)
          list.push({ id: rawId })
        }
      }
    }
  }

  return list
}
