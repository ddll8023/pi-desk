/**
 * Pi 设置的唯一读写者：读写 Pi 的 `<agent-dir>/settings.json` 里的 `defaultProvider`、
 * `defaultModel`、`modelThinkingLevels` 与按模型覆盖的压缩预留，并把结果投影成页面契约
 * （`shared/pi-settings-api.ts`）。
 *
 * 边界：
 * - 只处理 `defaultProvider`、`defaultModel`、`modelThinkingLevels` 与 `compaction.modelOverrides`。其他键
 *   （主题、包声明、全局思考档位和全局压缩值等）一律原样保留；不读也不写 Pi 的其他配置文件
 *   （`models.json`、`auth.json`、`mcp.json`）。
 * - 写入是同目录临时文件加改名替换；写入前比对上次读盘记录的文件标识，磁盘被其他写入者
 *   （例如 Pi 进程自己）改过就放弃本次保存，不用过期内容覆盖它。新文件沿用原文件的权限位。
 * - 读-改-写整体在 `file-lock.ts` 的协作锁内完成，且锁内重新读盘：并发保存不会用同一份过期内容
 *   互相覆盖，两个桌面实例也不会交错。SDK 写 settings.json 时不取锁，外部写入仍靠文件标识比对发现。
 * - 文件存在但无法读取或解析时只报告错误并拒绝写入，绝不用空内容覆盖用户的文件。
 * - 校验只保证写入的是非空字符串与正整数；值是否被 Pi 接受最终由加载时的 schema 判定，这里不重算它。
 */
import { chmod, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { ModelIdentity, ThinkingLevel } from '../../shared/runtime-api'
import { isThinkingLevel } from '../../shared/runtime-api'
import type {
  PiCompactionModelOverride,
  PiCompactionSnapshot,
  PiDefaultModelErrorCode,
  PiModelThinkingRequest,
  PiModelThinkingSnapshot
} from '../../shared/pi-settings-api'
import { FileLockError, withFileLock } from '../shared/file-lock'
import { getPiAgentDir } from '../shared/pi-paths'

/** 与 Pi 一致：用户级设置固定在 agent 目录下的 settings.json。 */
const SETTINGS_FILE_NAME = 'settings.json'
/** 配置文件的读取上限；与仓库其他有界读取一致，超限不读入内存。 */
const MAX_SETTINGS_BYTES = 512 * 1024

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
export class PiSettingsError extends Error {
  constructor(readonly code: PiDefaultModelErrorCode, message: string) {
    super(message)
  }
}

/** 只把成对的非空字符串当作已设置的默认模型；缺一个或类型不符都按未设置处理。 */
function readDefaultModel(parsed: Record<string, unknown> | null): ModelIdentity | null {
  if (parsed === null) return null
  const provider = parsed.defaultProvider
  const modelId = parsed.defaultModel
  if (typeof provider !== 'string' || provider.trim() === '') return null
  if (typeof modelId !== 'string' || modelId.trim() === '') return null
  return { provider, modelId }
}

/** 与 Pi 一致：压缩覆盖的键是 `provider/modelId`。 */
function compactionKey(provider: string, modelId: string): string {
  return `${provider}/${modelId}`
}

function isEmptyRecord(value: Record<string, unknown>): boolean {
  return Object.keys(value).length === 0
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/** 投影压缩预算：全局值缺失时为 null，覆盖项只保留正整数预留值。 */
function readCompaction(parsed: Record<string, unknown> | null): PiCompactionSnapshot {
  if (parsed === null) return { reserveTokens: null, modelOverrides: [] }
  const compaction: Record<string, unknown> = isRecord(parsed.compaction) ? parsed.compaction : {}
  const raw = compaction.reserveTokens
  const rawOverrides: Record<string, unknown> = isRecord(compaction.modelOverrides) ? compaction.modelOverrides : {}
  const modelOverrides: PiCompactionModelOverride[] = []
  for (const [key, value] of Object.entries(rawOverrides)) {
    if (!isRecord(value) || !isPositiveInteger(value.reserveTokens)) continue
    const slash = key.indexOf('/')
    if (slash <= 0 || slash === key.length - 1) continue
    modelOverrides.push({
      provider: key.slice(0, slash),
      modelId: key.slice(slash + 1),
      reserveTokens: value.reserveTokens
    })
  }
  return {
    reserveTokens: typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0 ? raw : null,
    modelOverrides
  }
}

export class PiSettingsManager {
  /** 上次读盘的结果与文件标识；写入前用它发现「磁盘在读取后被其他写入者改过」。 */
  private parsed: Record<string, unknown> | null = null
  private parseError: string | null = null
  private stamp: string | null = null
  /** 原文件的权限位（已去掉文件类型位）；文件不存在时为 null，新建时用默认权限。 */
  private mode: number | null = null

  /**
   * 读取 Pi 的默认模型；文件不存在或未设置这两个键时返回 null。
   * 读取不加锁：写入用改名替换，读到的总是一份完整内容（可能是稍早的一份）。
   */
  async getDefaultModel(): Promise<ModelIdentity | null> {
    await this.read()
    if (this.parseError !== null) throw new PiSettingsError('INTERNAL_ERROR', this.parseError)
    return readDefaultModel(this.parsed)
  }

  /**
   * 写入默认模型：覆盖 `defaultProvider` 与 `defaultModel`，其他键原样保留。
   * 锁内重新读盘，因此并发保存会依次叠加而不是互相覆盖。
   */
  async setDefaultModel(model: ModelIdentity): Promise<ModelIdentity> {
    await this.withLock(async () => {
      await this.read()
      this.requireWritable()
      await this.persist({
        ...(this.parsed ?? {}),
        defaultProvider: model.provider,
        defaultModel: model.modelId
      })
    })
    return { provider: model.provider, modelId: model.modelId }
  }

  /** 只投影 Pi 能识别的档位；写入时原样保留其他模型的条目。 */
  private modelThinkingSnapshot(): PiModelThinkingSnapshot {
    const levels = this.parsed?.modelThinkingLevels
    return isRecord(levels)
      ? Object.fromEntries<ThinkingLevel>(Object.entries(levels).flatMap(([key, level]) =>
        isThinkingLevel(level) ? [[key, level] as const] : [])) : {}
  }

  async getModelThinking(): Promise<PiModelThinkingSnapshot> {
    await this.read()
    if (this.parseError !== null) throw new PiSettingsError('INTERNAL_ERROR', this.parseError)
    return this.modelThinkingSnapshot()
  }

  async setModelThinking({ provider, modelId, level }: PiModelThinkingRequest): Promise<PiModelThinkingSnapshot> {
    return this.withLock(async () => {
      await this.read()
      this.requireWritable()
      const next = { ...this.parsed }
      const configured = next.modelThinkingLevels
      if (configured !== undefined && !isRecord(configured)) {
        throw new PiSettingsError('INVALID_REQUEST', 'modelThinkingLevels 格式无效，未保存。')
      }
      const levels = { ...configured }
      const key = `${provider}/${modelId}`
      if (level === null && !Object.hasOwn(levels, key)) return this.modelThinkingSnapshot()
      if (level === null) delete levels[key]
      else levels[key] = level
      if (isEmptyRecord(levels)) delete next.modelThinkingLevels
      else next.modelThinkingLevels = levels
      await this.persist(next)
      return this.modelThinkingSnapshot()
    })
  }

  /**
   * 读取压缩预算：全局 `compaction.reserveTokens` 与逐模型覆盖。
   * 覆盖只投影正整数，形状不符的条目跳过，不猜造数值。
   */
  async getCompaction(): Promise<PiCompactionSnapshot> {
    await this.read()
    if (this.parseError !== null) throw new PiSettingsError('INTERNAL_ERROR', this.parseError)
    return readCompaction(this.parsed)
  }

  /**
   * 写入或清除某个模型的压缩预留：只动 `compaction.modelOverrides["provider/modelId"].reserveTokens`，
   * 模型条目与 compaction 段里的其他字段原样保留；逐级清理空对象。
   * `null` 表示删除覆盖，回到全局值。
   */
  async setCompactionReserve(
    provider: string,
    modelId: string,
    reserveTokens: number | null
  ): Promise<PiCompactionSnapshot> {
    await this.withLock(async () => {
      await this.read()
      this.requireWritable()

      const parsed: Record<string, unknown> = this.parsed ?? {}
      const compaction: Record<string, unknown> = isRecord(parsed.compaction) ? { ...parsed.compaction } : {}
      const currentOverrides = compaction.modelOverrides
      const overrides: Record<string, unknown> = isRecord(currentOverrides) ? { ...currentOverrides } : {}
      const key = compactionKey(provider, modelId)
      const currentEntry = overrides[key]
      if (currentEntry === undefined && reserveTokens === null) return
      const entry: Record<string, unknown> = isRecord(currentEntry) ? { ...currentEntry } : {}

      if (reserveTokens === null) delete entry.reserveTokens
      else entry.reserveTokens = reserveTokens

      if (isEmptyRecord(entry)) delete overrides[key]
      else overrides[key] = entry
      if (isEmptyRecord(overrides)) delete compaction.modelOverrides
      else compaction.modelOverrides = overrides

      const next: Record<string, unknown> = { ...parsed }
      if (isEmptyRecord(compaction)) delete next.compaction
      else next.compaction = compaction
      await this.persist(next)
    })
    return readCompaction(this.parsed)
  }

  /** 解析失败时不允许写入：既不能拿空内容覆盖，也不能在一个已损坏的对象上做局部修改。 */
  private requireWritable(): void {
    if (this.parseError !== null) {
      throw new PiSettingsError('INVALID_REQUEST', `settings.json 当前无法解析，已拒绝保存：${this.parseError}`)
    }
  }

  /** 取锁超时归为内部错误并保留原文；锁内抛出的其他异常（含 PiSettingsError）原样传播。 */
  private async withLock<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await withFileLock(this.filePath(), fn)
    } catch (error) {
      if (error instanceof FileLockError) throw new PiSettingsError('INTERNAL_ERROR', error.message)
      throw error
    }
  }

  /** 每次都重新读盘；文件缺失不是错误，解析或格式错误如实进入 `parseError`。 */
  private async read(): Promise<void> {
    const file = this.filePath()
    this.parsed = null
    this.parseError = null
    this.stamp = null
    this.mode = null

    let text: string
    try {
      const info = await stat(file)
      if (info.size > MAX_SETTINGS_BYTES) {
        this.parseError = `${file}：文件超过 ${MAX_SETTINGS_BYTES} 字节上限，未读取。`
        return
      }
      text = await readFile(file, 'utf8')
      this.mode = info.mode & 0o777
    } catch (error) {
      // 文件不存在按「还没有用户级设置」处理，不创建文件、也不算错误。
      if (isMissingPath(error)) return
      this.parseError = `${file}：无法读取（${describeError(error)}）。`
      return
    }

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
    this.parsed = value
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
      throw new PiSettingsError(
        'INTERNAL_ERROR',
        'settings.json 已被其他程序修改，本次保存已放弃；请重新读取后再试。'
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
      throw new PiSettingsError('INTERNAL_ERROR', `无法保存 settings.json：${describeError(error)}`)
    }

    this.parsed = next
    this.stamp = await this.stampOf(file)
  }

  private filePath(): string {
    return join(getPiAgentDir(), SETTINGS_FILE_NAME)
  }
}
