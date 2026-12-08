/**
 * Antigravity 订阅额度查询与 JSON 归一化：`agy -p /usage --output-format json` → `AntigravityQuotaView`。
 *
 * 实测 `agy 1.5.21` 返回 `status` 与 `command.data.groups[].buckets[]`（`window`、`remaining_fraction`、`reset_time`），
 * 不包含账户邮箱与套餐字段。缺值保留 null，不推算金额；支持 60s 内存缓存、在途请求合并及失败保留 `stale` 快照。
 */
import type {
  AntigravityQuotaGroup,
  AntigravityQuotaView,
  AntigravityQuotaWindow
} from '../../../shared/antigravity-api'
import { runAgyUsage } from './agy-cli'

const QUOTA_CACHE_TTL_MS = 60_000

const NOT_LOGGED_IN_PATTERN = /(not\s+logged\s+in|not\s+authenticated|unauthenticated|unauthorized|authentication\s+required|visit\s+the\s+url\s+to\s+log\s+in|please\s+(?:log\s*in|sign\s*in|authenticate)|run\s+`?agy(?:\s+acp)?\s+--login|no\s+credentials|login\s+required)/i

export type QuotaReadOutcome =
  | { readonly ok: true; readonly data: AntigravityQuotaView }
  | { readonly ok: false; readonly kind: 'not-logged-in' | 'failed'; readonly message: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function roundPercent(value: number): number {
  const clamped = Math.min(100, Math.max(0, value))
  return Math.round(clamped * 10) / 10
}

function parseIsoTimestamp(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  return Number.isNaN(Date.parse(value)) ? null : value.trim()
}

function slugifyId(name: string, index: number): string {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug === '' ? `group-${index + 1}` : slug
}

function normalizeWindow(raw: unknown): AntigravityQuotaWindow | null {
  if (!isRecord(raw)) return null
  const label = typeof raw.window === 'string' && raw.window.trim() !== ''
    ? raw.window.trim()
    : typeof raw.name === 'string' && raw.name.trim() !== ''
      ? raw.name.trim()
      : typeof raw.id === 'string' && raw.id.trim() !== ''
        ? raw.id.trim()
        : null
  if (label === null) return null

  let remainingPercent: number | null = null
  let usedPercent: number | null = null
  if (typeof raw.remaining_fraction === 'number' && Number.isFinite(raw.remaining_fraction)) {
    remainingPercent = roundPercent(raw.remaining_fraction * 100)
    usedPercent = roundPercent(100 - remainingPercent)
  }

  return {
    label,
    usedPercent,
    remainingPercent,
    resetsAt: parseIsoTimestamp(raw.reset_time)
  }
}

function normalizeGroups(rawGroups: unknown): AntigravityQuotaGroup[] | null {
  if (!Array.isArray(rawGroups)) return null
  const groups: AntigravityQuotaGroup[] = []
  for (let index = 0; index < rawGroups.length; index += 1) {
    const entry = rawGroups[index]
    if (!isRecord(entry)) continue
    const label = typeof entry.name === 'string' && entry.name.trim() !== ''
      ? entry.name.trim()
      : `分组 ${index + 1}`
    const id = typeof entry.id === 'string' && entry.id.trim() !== ''
      ? entry.id.trim()
      : slugifyId(label, index)
    const buckets = Array.isArray(entry.buckets) ? entry.buckets : []
    const windows = buckets
      .map(normalizeWindow)
      .filter((item): item is AntigravityQuotaWindow => item !== null)
    groups.push({ id, label, windows })
  }
  return groups
}

/** 从 CLI 原始输出中解析 JSON；可能混有前后提示文本时定位整段 JSON 对象。 */
function parseUsageJson(stdout: string): unknown {
  const trimmed = stdout.trim()
  if (trimmed === '') return null
  try {
    return JSON.parse(trimmed)
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    if (start < 0 || end <= start) return null
    try {
      return JSON.parse(trimmed.slice(start, end + 1))
    } catch {
      return null
    }
  }
}

/** 解析单次 `/usage` 执行结果；区分「确认未登录」与「查询故障」。 */
export function interpretUsageOutput(
  exitCode: number | null,
  stdout: string,
  stderr: string,
  timedOut: boolean,
  sandboxUnavailable = false
): QuotaReadOutcome {
  if (sandboxUnavailable) {
    return { ok: false, kind: 'failed', message: stderr.trim() || 'Antigravity 联网隔离启动器不可用，无法执行额度查询。' }
  }
  if (timedOut) {
    return { ok: false, kind: 'failed', message: '查询 Antigravity 额度超时，请稍后重试。' }
  }
  const combinedText = `${stdout}\n${stderr}`.trim()
  const parsed = parseUsageJson(stdout)
  if (isRecord(parsed)) {
    const status = typeof parsed.status === 'string' ? parsed.status : null
    const responseText = typeof parsed.response === 'string' ? parsed.response : ''
    if (NOT_LOGGED_IN_PATTERN.test(`${responseText}\n${combinedText}`)) {
      return { ok: false, kind: 'not-logged-in', message: 'Antigravity 尚未登录，请先完成授权。' }
    }
    const command = isRecord(parsed.command) ? parsed.command : null
    const data = command && isRecord(command.data) ? command.data : null
    const groups = data ? normalizeGroups(data.groups) : null
    if (status === 'SUCCESS' && groups !== null) {
      return {
        ok: true,
        data: {
          groups,
          account: null,
          fetchedAt: new Date().toISOString(),
          stale: false
        }
      }
    }
    const detail = responseText.trim() || (status ? `状态 ${status}` : '返回结构不符合预期')
    return { ok: false, kind: 'failed', message: `Antigravity 额度查询失败：${detail.slice(0, 200)}` }
  }

  if (NOT_LOGGED_IN_PATTERN.test(combinedText)) {
    return { ok: false, kind: 'not-logged-in', message: 'Antigravity 尚未登录，请先完成授权。' }
  }
  const reason = exitCode === null
    ? '进程异常中止'
    : `退出码 ${exitCode}${stderr.trim() ? `：${stderr.trim().slice(0, 160)}` : ''}`
  return { ok: false, kind: 'failed', message: `无法解析 Antigravity 额度输出（${reason}）。` }
}

/** 订阅额度读取器：60s 内存缓存、在途请求合并、失败保留上一份快照并标 `stale`。 */
export class AntigravityQuotaReader {
  private cache: { readonly data: AntigravityQuotaView; readonly expiresAt: number } | null = null
  private lastSuccess: AntigravityQuotaView | null = null
  private inFlight: Promise<QuotaReadOutcome> | null = null
  private generation = 0

  /** 登录开始或完成后立即失效缓存与上一份快照，避免旧态污染新会话。 */
  invalidate(): void {
    this.generation += 1
    this.cache = null
    this.lastSuccess = null
    this.inFlight = null
  }

  async read(command: string, force: boolean, signal?: AbortSignal): Promise<QuotaReadOutcome> {
    if (!force && this.cache !== null && Date.now() < this.cache.expiresAt) {
      return { ok: true, data: this.cache.data }
    }
    if (!force && this.inFlight !== null) {
      return this.inFlight
    }
    while (this.inFlight !== null) {
      await this.inFlight.catch(() => {})
      if (signal?.aborted) {
        return { ok: false, kind: 'failed', message: 'Antigravity 额度查询已取消。' }
      }
    }

    const currentGeneration = this.generation
    const task = (async (): Promise<QuotaReadOutcome> => {
      try {
        const result = await runAgyUsage(command, signal)
        const interpreted = interpretUsageOutput(
          result.exitCode,
          result.stdout,
          result.stderr,
          result.timedOut,
          result.sandboxUnavailable
        )
        if (currentGeneration !== this.generation) {
          return interpreted
        }
        if (interpreted.ok) {
          this.lastSuccess = interpreted.data
          this.cache = { data: interpreted.data, expiresAt: Date.now() + QUOTA_CACHE_TTL_MS }
          return interpreted
        }
        if (interpreted.kind === 'not-logged-in') {
          this.cache = null
          this.lastSuccess = null
          return interpreted
        }
        if (this.lastSuccess !== null) {
          return { ok: true, data: { ...this.lastSuccess, stale: true } }
        }
        return interpreted
      } catch (error) {
        if (currentGeneration === this.generation && this.lastSuccess !== null) {
          return { ok: true, data: { ...this.lastSuccess, stale: true } }
        }
        return {
          ok: false,
          kind: 'failed',
          message: `执行 agy 额度查询失败：${error instanceof Error ? error.message : String(error)}`
        }
      }
    })()

    this.inFlight = task
    try {
      return await task
    } finally {
      if (this.inFlight === task) this.inFlight = null
    }
  }
}
