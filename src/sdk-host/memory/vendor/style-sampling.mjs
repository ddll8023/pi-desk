// 唯一源：memory-manager-web/server/style-sampling.mjs（sha256 4dcb3124b2d89a41cea8281da2ad75f8ae7bfd1c239043587db54fbf87200242）；由 scripts/sync-style-sampling.mjs 同步，勿手改。
/**
 * 风格取样规则（唯一实现）：只处理调用方提交的用户发言列表，不读取任何会话文件。
 *
 * 会话格式属于各宿主，由本地 Agent 自行识别与解析后以 `{quote, session_id, date, timestamp, cwd?}`
 * 提交；本模块只做规则判定：早于蒸馏水位（`since`）的发言、确认句、系统与技能注入段、代码与 diff、
 * 图片标记、以路径或日志为主、符号密度过高、短于下限、已收录（会话 + 逐字原句）与超单条预算的发言
 * 都剔除并计入过滤计数。每会话最多 12 条样本，总长度受预算约束。
 *
 * 纯函数、零依赖、不落盘、不访问记忆库或网络。本文件是唯一维护源，pi-desk 的
 * `src/sdk-host/memory/vendor/style-sampling.mjs` 是它的构建期副本。
 */

/** 单会话贡献的样本上限，与一条风格 12 条原句的上限一致。 */
const SAMPLES_PER_SESSION = 12
/** 长／短样本阈值：蒸馏阶段据此区分「需求式长句」与「短指令」。 */
const LONG_SAMPLE_CHARS = 200
/** 非空白字符中符号占比超过该值即视为表达式或代码为主。 */
const SYMBOL_DENSITY_LIMIT = 0.2

/** 取样默认值：桌面端与桥共用同一组默认参数。 */
export const STYLE_SAMPLE_DEFAULTS = { maxChars: 12_000, minChars: 24 }

const FILTER_ORDER = ['before_watermark', 'confirm', 'injection', 'code', 'image', 'paths', 'logs', 'symbols', 'used', 'too_long', 'short']

/** 整条只是应答的确认句：这类发言不承载表达方式，进样本只会放大口头禅。 */
const CONFIRM_ONLY = /^(?:继续(?:执行|当前步骤)?|确认|同意|可以|好的?|收到|了解|明白|行|嗯+|哦+|ok|okay|continue|proceed|yes|y)[\s。.!！,，、]*$/i
/** 系统、技能与记忆背景的注入标记：它们以 user 身份落盘，但不是用户本人说的话。 */
const INJECTION_MARKERS = ['<skill ', '以下是 pi-memory 为本次请求提供的', '【适用偏好】', '【常驻约定',
  '【当前项目近况', '<project_context>', '<system-reminder', '<tools>', '<intent-summary>', '<instructions']
/** 代码围栏与 diff 标记：代码块内的自然语言不是表达样本。 */
const CODE_MARKER = /```|^~~~|^\s*(?:diff --git|index [0-9a-f]{7,}|@@ )/m
const IMAGE_MARKER = /!\[[^\]]*\]\(|<image|data:image\//i
/** 单行以绝对路径、盘符或相对路径开头。 */
const PATH_LINE = /^(?:[A-Za-z]:[\\/]|\\\\|\/|~[\\/]|\.{1,2}[\\/])/
const PATH_SHAPE = /(?:[A-Za-z]:)?(?:[\\/][\w.@$-]+){2,}/
const LOG_LINE = /^\s*(?:at\s+[\w$.<>]+\s*\(|File ".*", line \d+|Traceback |\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|\[(?:info|warn|error|debug)\]|(?:error|warn|info|debug)\s*:)/i
const SYMBOL_CHARS = /[{}[\]()<>=+*/\\|&^%~$#@`]/g

/**
 * 已收录样本的键：会话 ID 与逐字原句的组合。
 * 桌面端与桥必须用同一口径构造，否则「已收录」判定会错位。
 */
export function sampleKey(sessionId, quote) {
  return `${sessionId}\u0000${quote}`
}

/** 时间戳比较：解析失败返回 NaN，由调用方按无效时间戳拒绝。 */
const timestampValue = (value) => (typeof value === 'string' && value.trim() ? Date.parse(value) : Number.NaN)

/** 严格 ISO 8601 时间戳：带时分秒与时区，且可被 Date.parse 解析。 */
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/

/** 是否为严格 ISO 8601 时间戳（桌面端、桥与引擎共用同一口径）。 */
export function isIsoTimestamp(value) {
  return typeof value === 'string' && ISO_TIMESTAMP.test(value.trim()) && Number.isFinite(Date.parse(value.trim()))
}

/**
 * 硬过滤：只覆盖可判定形态，不做主观筛选。
 * 顺序与规范一致——确认句、注入段、代码、图片、路径为主、日志为主、符号密度、长度下限；
 * 长度判定放最后，保证被记为 `short` 的条目确实只是太短，而不是同时更像代码或日志。
 */
function filterReason(text, minChars) {
  const trimmed = text.trim()
  if (trimmed === '') return 'short'
  if (CONFIRM_ONLY.test(trimmed)) return 'confirm'
  if (INJECTION_MARKERS.some((marker) => trimmed.includes(marker))) return 'injection'
  if (CODE_MARKER.test(trimmed)) return 'code'
  if (IMAGE_MARKER.test(trimmed)) return 'image'
  const lines = trimmed.split('\n').filter((line) => line.trim() !== '')
  if (lines.length > 1) {
    const pathLines = lines.filter((line) => PATH_LINE.test(line.trim()) || PATH_SHAPE.test(line.trim())).length
    if (pathLines / lines.length >= 0.6) return 'paths'
    const logLines = lines.filter((line) => LOG_LINE.test(line)).length
    if (logLines / lines.length >= 0.4) return 'logs'
  }
  const visible = trimmed.replace(/\s+/g, '')
  if ((visible.match(SYMBOL_CHARS) ?? []).length / visible.length > SYMBOL_DENSITY_LIMIT) return 'symbols'
  if (trimmed.length < minChars) return 'short'
  return null
}

/**
 * 收集风格样本。
 *
 * 输入 `messages` 由 Agent 提供，顺序按时间从前到后；每条必须带可解析的 `timestamp`。
 * `since` 为上次蒸馏已处理到的时间戳：`timestamp <= since` 的发言计入 `before_watermark` 并剔除。
 * 单会话样本达到 12 条后该会话余下发言不再取样；总字符预算触顶即停止并置 `stopped_by='budget'`。
 * 返回值里的 `processed_through` 是本批真正处理到（含被过滤）的最大时间戳，供提交方在保存成功后推进水位；
 * 预算中断时只推进到已处理部分，避免跳过未看过的发言。
 * `projectIdOf` 由调用方给出（注册表最长前缀匹配），本模块不自行推断项目身份。
 */
export function collectStyleSamples(request, projectIdOf) {
  const messages = Array.isArray(request.messages) ? request.messages : []
  const usedKeys = request.usedKeys instanceof Set ? request.usedKeys : new Set()
  let sinceValue = Number.NaN
  if (request.since !== undefined && request.since !== null && request.since !== '') {
    if (!isIsoTimestamp(request.since)) throw new Error('since 必须是合法的 ISO 8601 时间戳')
    sinceValue = Date.parse(request.since)
  }
  const hasWatermark = Number.isFinite(sinceValue)
  const scope = request.scope === 'current-project' ? 'current-project' : 'all'
  const scoped = []
  for (const message of messages) {
    if (scope === 'current-project') {
      if (request.projectId === null || projectIdOf(message.cwd) !== request.projectId) continue
    }
    scoped.push(message)
  }

  const filtered = {
    before_watermark: 0, confirm: 0, injection: 0, code: 0, image: 0, paths: 0, logs: 0, symbols: 0,
    used: 0, too_long: 0, short: 0,
  }
  const samples = []
  const perSession = new Map()
  const seenKeys = new Set()
  let chars = 0
  let keptPerSessionSkipped = 0
  let processedThrough = null
  let stoppedBy = 'end'

  for (const message of scoped) {
    const timestamp = message.timestamp
    if (!isIsoTimestamp(timestamp)) {
      throw new Error(`messages 的 timestamp 必须是合法的 ISO 8601 时间：${String(timestamp ?? '')}`)
    }
    if (hasWatermark && timestampValue(timestamp) <= sinceValue) {
      filtered.before_watermark += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    const quote = String(message.quote ?? '').trim()
    if (!quote) {
      filtered.short += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    const reason = filterReason(quote, request.minChars)
    if (reason !== null) {
      filtered[reason] += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    const key = sampleKey(message.session_id, quote)
    if (seenKeys.has(key)) {
      filtered.used += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    if (!request.includeUsed && usedKeys.has(key)) {
      filtered.used += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    // 单会话样本达上限即止：一个长会话不应占满整批样本。
    const sessionCount = perSession.get(message.session_id) || 0
    if (sessionCount >= SAMPLES_PER_SESSION) {
      keptPerSessionSkipped += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    // 单条长于整份预算时跳过而不是截断：截断会把别人的半句话当成表达样本。
    if (quote.length > request.maxChars) {
      filtered.too_long += 1
      processedThrough = maxTimestamp(processedThrough, timestamp)
      continue
    }
    if (chars + quote.length > request.maxChars) {
      stoppedBy = 'budget'
      break
    }
    seenKeys.add(key)
    perSession.set(message.session_id, sessionCount + 1)
    samples.push({
      quote,
      session_id: message.session_id,
      date: message.date,
      timestamp,
      kind: quote.length >= LONG_SAMPLE_CHARS ? 'long' : 'short',
    })
    chars += quote.length
    processedThrough = maxTimestamp(processedThrough, timestamp)
  }

  return {
    scope,
    project: scope === 'current-project' && request.projectId !== null ? {
      id: request.projectId,
      name: (request.projects || []).find((project) => project.id === request.projectId)?.name ?? null,
    } : null,
    since: hasWatermark ? request.since : null,
    messages_received: messages.length,
    messages_in_scope: scoped.length,
    sessions_seen: new Set(scoped.map((m) => m.session_id)).size,
    max_chars: request.maxChars,
    min_chars: request.minChars,
    include_used: request.includeUsed,
    used_keys: usedKeys.size,
    samples_per_session: SAMPLES_PER_SESSION,
    chars_used: chars,
    long_threshold: LONG_SAMPLE_CHARS,
    samples,
    stats: {
      messages: scoped.length,
      kept: samples.length,
      skipped_per_session: keptPerSessionSkipped,
      filtered: Object.fromEntries(FILTER_ORDER.filter((name) => filtered[name] > 0)
        .map((name) => [name, filtered[name]])),
    },
    stopped_by: stoppedBy,
    processed_through: processedThrough,
    note: '只筛选调用方提交的用户发言；样本是表达素材，不代表当前适用的决定，也不含会话之外的内容',
  }
}

/** 取两个时间戳中较晚的一个（字符串原样保留，缺失为 null）。 */
function maxTimestamp(current, candidate) {
  if (typeof candidate !== 'string' || !candidate.trim()) return current
  if (current === null) return candidate
  return timestampValue(candidate) > timestampValue(current) ? candidate : current
}
