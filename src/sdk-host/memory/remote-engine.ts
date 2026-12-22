/** 服务器记忆 API 客户端：将端点响应映射为会话工具契约，检索、常驻预算与排除口径由服务器统一处理。 */
import { array, domain, object, text } from './engine'
import type { Domain, JsonObject, MemoryApiConfig, MemoryConfig, SearchMode } from './engine'

/** 普通读取超时；常驻背景由调用方施加更短预算。 */
const READ_TIMEOUT_MS = 30_000
/** 写请求预算覆盖服务器生成计划及提交的时间。 */
const WRITE_TIMEOUT_MS = 90_000
/** 检索与规则端点的服务端上限：超出时客户端夹取，工具语义按 `has_more` 分页保持完整。 */
const LIST_LIMIT_MAX = 50
const RECORD_ID = /^m_[0-9A-HJKMNP-TV-Z]{26}$/
const STYLE_ID = /^t_[0-9A-HJKMNP-TV-Z]{26}$/

export function errorSummary(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 体检项字段白名单：服务端新增字段不需要桌面跟着改，缺字段的项直接丢弃而不是默认通过。 */
function storeChecks(value: unknown): JsonObject[] {
  if (!Array.isArray(value)) return []
  return value.filter(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    const row = item as JsonObject
    return typeof row.id === 'string' && typeof row.label === 'string' && typeof row.ok === 'boolean'
      && typeof row.detail === 'string' && ['ok', 'warn', 'error'].includes(String(row.level))
  }).map(item => {
    const row = item as JsonObject
    // 条数与共享契约同口径：非安全非负整数按缺失处理，不让两份校验对同一响应给出不同结论。
    return { id: row.id, label: row.label, ok: row.ok, count: safeCount(row.count),
      detail: row.detail, level: row.level }
  })
}

/** 未登记归属的条数同口径处理；非法值归零而不是整条丢弃，名字仍可展示。 */
function safeCount(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
}

/** 归属 ID 在服务端注册表解析不到的项目：只保留可读字段，不回传记录原文。 */
function unregisteredProjects(value: unknown): JsonObject[] {
  if (!Array.isArray(value)) return []
  return value.filter(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    const row = item as JsonObject
    return typeof row.id === 'string' && typeof row.name === 'string'
  }).map(item => {
    const row = item as JsonObject
    return { id: row.id, name: row.name, records: safeCount(row.records), dismissed: row.dismissed === true }
  })
}

export class RemoteMemoryEngine {
  readonly store: string
  private readonly config: MemoryConfig
  private readonly api: MemoryApiConfig

  constructor(config: MemoryConfig) {
    this.config = config
    this.api = config.api ?? { url: '', token: '' }
    this.store = this.api.url
  }

  /** 未配置连接时所有记忆操作明确报错：不回落本地引擎，也不当作本地库缺失。 */
  private requireConfigured(): void {
    if (this.config.available === false) {
      throw new Error(this.config.unavailableReason ?? '未配置记忆服务器连接；请在设置页填写服务器地址与访问令牌。')
    }
  }


  /** 统一附加 Bearer 令牌并约束超时；分别报告请求不可达、响应体读取失败和 JSON 解析失败。 */
  private async request(path: string, init: RequestInit | undefined, timeoutMs: number,
    signal?: AbortSignal): Promise<JsonObject> {
    this.requireConfigured()
    let response: Response
    try {
      response = await fetch(`${this.api.url}${path}`, {
        ...init,
        headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${this.api.token}` },
        // 外部取消（会话切换、段级预算）与超时同时生效
        signal: signal === undefined ? AbortSignal.timeout(timeoutMs) : AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
        redirect: 'error',
      })
    } catch (error) {
      throw new Error(`远程记忆 API 不可达（${this.api.url}）：${errorSummary(error)}；未回退本地库`)
    }
    let body: string
    try {
      body = await response.text()
    } catch (error) {
      throw new Error(`远程记忆 API 响应体读取失败（HTTP ${response.status}）：${errorSummary(error)}`)
    }
    let envelope: unknown
    try { envelope = JSON.parse(body) } catch {
      throw new Error(`远程记忆 API 响应不是合法 JSON（HTTP ${response.status}）`)
    }
    const row = object(envelope, '远程记忆响应')
    if (row.ok !== true) {
      const error = object(row.error ?? {}, '远程记忆错误')
      throw new Error(`${String(error.code ?? 'REMOTE_ERROR')}（HTTP ${response.status}）：${String(error.message ?? '远程记忆 API 报告失败')}`)
    }
    return object(row.data ?? {}, '远程记忆数据')
  }

  private get(path: string, timeoutMs = READ_TIMEOUT_MS, signal?: AbortSignal): Promise<JsonObject> {
    return this.request(path, { method: 'GET' }, timeoutMs, signal)
  }

  private post(path: string, body: JsonObject, timeoutMs = WRITE_TIMEOUT_MS, signal?: AbortSignal): Promise<JsonObject> {
    return this.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body) }, timeoutMs, signal)
  }

  /** 月份列表带待更新数量；主题正文和材料版本必须取自同一次月视图读取。 */
  async readMonth(month: string | null, position: number | undefined, signal: AbortSignal): Promise<JsonObject> {
    if (month === null) {
      const data = await this.get('/api/months', READ_TIMEOUT_MS, signal)
      return { months: array(data.months) }
    }
    const data = await this.get(`/api/monthly/${encodeURIComponent(month)}`, READ_TIMEOUT_MS, signal)
    if (data.month !== month || typeof data.exists !== 'boolean' || !Number.isSafeInteger(data.source_version)) {
      throw new Error('月摘要响应缺少有效月份、存在标记或材料版本')
    }
    const topics = array(data.topics).map(value => object(value, '月摘要主题'))
    if (position === undefined || !data.exists) return data
    const topic = topics.find(row => row.position === position)
    if (!topic) throw new Error(`${month} 没有位置为 ${position} 的主题`)
    return { ...data, topics: [topic] }
  }

  /** 计划只在本次请求链内流转；提交前由宿主复核授权，发出提交后不因取消丢弃真实回执。 */
  async publishMonth(payload: JsonObject, signal: AbortSignal, beforeCommit: () => void): Promise<JsonObject> {
    const path = '/api/memory/month'
    const preview = await this.post(path, { op: 'plan', payload }, WRITE_TIMEOUT_MS, signal)
    const planId = text(preview.plan_id, '月摘要计划 ID')
    if (!planId.trim() || preview.operation !== 'month' || preview.month !== payload.month
      || preview.position !== (payload.position ?? null)) throw new Error('月摘要计划与请求不符，未提交')
    beforeCommit()
    const receipt = await this.post(path, { op: 'commit', plan_id: planId })
    if (receipt.operation !== 'month' || receipt.committed !== planId) {
      throw new Error('月摘要提交回执与计划不符，请重新读取月份核对，勿直接重试')
    }
    return { ...receipt, committed: true, plan_id: planId, month: preview.month, position: preview.position,
      topic_count: array(payload.topics).length, source_total: preview.source_total, source_used: preview.source_used,
      source_uncovered_ids: preview.source_uncovered_ids }
  }

  /** 服务器健康与库元数据：memory_status 的 `store` 字段与主进程状态探测共用；
 * `checks` 与 `unregistered_projects` 是服务端唯一的库体检出口，字段非法就丢弃，不把缺口当成通过。 */
  async status(signal?: AbortSignal): Promise<JsonObject> {
    const data = await this.get('/api/health', READ_TIMEOUT_MS, signal)
    const storeInfo = object(data.store ?? {}, '远程库信息')
    return { remote: true, url: this.api.url, change_seq: storeInfo.change_seq ?? null,
      schema_version: storeInfo.schema_version ?? null, timezone: storeInfo.timezone ?? null,
      pending_plans: data.pending_plans ?? null, read_only: data.read_only === true,
      checks: storeChecks(data.checks), unregistered_projects: unregisteredProjects(data.unregistered_projects) }
  }

  async profiles(selected: Domain, signal?: AbortSignal): Promise<JsonObject> {
    const data = await this.get(`/api/memory/profiles?domain=${encodeURIComponent(selected)}`, READ_TIMEOUT_MS, signal)
    return { ...data, memory_scope: 'global' }
  }

  /**
   * 当前生效规则：服务器按 `status=active` 返回，条目为完整记录形状；
   * `project` 是注册表 UUID，需先经镜像推送否则服务器报未知项目（BAD_PARAM）。
   */
  async rules(query: string, offset: number, limit: number, project: string | null, signal?: AbortSignal): Promise<JsonObject> {
    const cappedLimit = Math.min(Math.max(1, limit), LIST_LIMIT_MAX)
    const params = new URLSearchParams({ query: query.slice(0, 200), status: 'active',
      offset: String(Math.max(0, offset)), limit: String(cappedLimit) })
    if (project !== null) params.set('project', project)
    const data = await this.get(`/api/memory/rules?${params.toString()}`, READ_TIMEOUT_MS, signal)
    const rules = array(data.records, '规则列表')
    const total = typeof data.total === 'number' ? data.total : rules.length
    return { memory_scope: 'global', project: project ?? null,
      total_rules: total, total: data.total ?? null, offset: Math.max(0, offset), limit: cappedLimit,
      rules, has_more: offset + rules.length < total,
      next_offset: offset + rules.length < total ? offset + rules.length : null }
  }

  /** 由服务端统一选取摘要；按类型校验 DTO 字段并保留实际返回范围，不以请求值替代。 */
  async recall(query: string, project: string | null, signal?: AbortSignal): Promise<JsonObject> {
    const params = new URLSearchParams({ query })
    if (project !== null) params.set('project', project)
    const data = await this.get(`/api/memory/recall?${params}`, READ_TIMEOUT_MS, signal)
    const returnedProject = data.project === null || data.project === undefined ? null : text(data.project, '项目范围')
    const matches = array(data.records, '召回记录').map(value => {
      const row = object(value, '记忆摘要')
      const kind = text(row.kind, '摘要类型')
      text(row.title, '摘要标题')
      text(row.content, '摘要正文')
      if (kind === 'record') {
        text(row.id, '记录 ID')
        text(row.date, '记录日期')
        text(row.type, '记录类型')
        return row
      }
      if (kind === 'summary') {
        text(row.month, '摘要月份')
        if (!Number.isInteger(row.position) || (row.position as number) < 0) throw new Error('摘要主题位置无效，未展示')
        if (row.pending_since !== undefined && typeof row.pending_since !== 'string') throw new Error('摘要待更新标记无效，未展示')
        const sources = array(row.source_record_ids, '摘要来源')
        for (const sourceId of sources) text(sourceId, '来源记录 ID')
        if (row.source_total !== undefined && (!Number.isInteger(row.source_total) || (row.source_total as number) < sources.length)) {
          throw new Error('摘要来源总数无效，未展示')
        }
        if (row.source_truncated !== undefined && typeof row.source_truncated !== 'boolean') {
          throw new Error('摘要来源截断标识无效，未展示')
        }
        return row
      }
      throw new Error('召回摘要类型无效，未展示')
    })
    if (data.profile !== null && data.profile !== undefined) {
      const profile = object(data.profile, '画像摘要')
      text(profile.id, '画像 ID')
      domain(profile.domain)
      text(profile.scope, '画像作用域')
      text(profile.title, '画像标题')
      text(profile.content, '画像正文')
      matches.push({ ...profile, kind: 'profile' })
    }
    if (matches.length > 5) throw new Error('召回条数超过上限，未展示')
    return { memory_scope: 'global', project: returnedProject, matches }
  }

  /**
   * 全局检索：mode 映射到服务器 scope（auto→layered、records→all），includeClosed 映射 status。
   */
  async search(query: string, mode: SearchMode, offset: number, limit: number,
    project: string | null, signal?: AbortSignal, includeClosed = false): Promise<JsonObject> {
    if (!['auto', 'records', 'recent', 'historical'].includes(mode)) throw new Error('检索模式无效')
    const scope = mode === 'auto' ? 'layered' : mode === 'records' ? 'all' : mode
    const cappedLimit = Math.min(Math.max(1, limit), LIST_LIMIT_MAX)
    const params = new URLSearchParams({ query: query.slice(0, 400), scope,
      offset: String(Math.max(0, offset)), limit: String(cappedLimit), status: includeClosed ? 'all' : 'current' })
    if (project !== null) params.set('project', project)
    const data = await this.get(`/api/memory/search?${params.toString()}`, READ_TIMEOUT_MS, signal)
    const matches = array(data.matches, '检索结果').map(value => {
      const row = object(value)
      const kind = typeof row.kind === 'string' ? row.kind : row.layer === 'summary' ? 'summary' : 'record'
      return { ...row, kind }
    })
    const total = typeof data.total === 'number' ? data.total : matches.length
    return { memory_scope: 'global', mode, month: null, project: project ?? null,
      query: typeof data.query === 'string' ? data.query : query,
      cutoff: typeof data.cutoff === 'string' && data.cutoff ? data.cutoff : null,
      matches, total_matches: total, total: data.total ?? null,
      offset: Math.max(0, offset), limit: cappedLimit,
      has_more: offset + matches.length < total,
      next_offset: offset + matches.length < total ? offset + matches.length : null,
      missing_summaries: data.missing_summaries ?? [] }
  }

  /** 按 1..50 个真实 ID 取原文：服务器只有单条端点，逐条并发取回；任一失败即整体失败，不返回部分结果。 */
  async read(ids: string[], signal?: AbortSignal): Promise<JsonObject> {
    if (!ids.length || ids.length > 50 || ids.some(id => !RECORD_ID.test(id))) throw new Error('原文读取必须指定 1..50 个真实日记 ID')
    const results = await Promise.all(ids.map(async id => {
      const data = await this.get(`/api/memory/record/${id}`, READ_TIMEOUT_MS, signal)
      return object(data.record, `记录 ${id}`)
    }))
    return { memory_scope: 'global', records: results }
  }

  async styles(signal?: AbortSignal): Promise<JsonObject> {
    const data = await this.get('/api/memory/styles', READ_TIMEOUT_MS, signal)
    return { ...data, memory_scope: 'global' }
  }

  async styleRead(ids: string[], signal?: AbortSignal): Promise<JsonObject> {
    if (!ids.length || ids.length > 10 || new Set(ids).size !== ids.length
      || ids.some(id => !STYLE_ID.test(id))) throw new Error('风格读取必须指定 1..10 个真实风格 ID')
    const results = await Promise.all(ids.map(async id => {
      const data = await this.get(`/api/memory/style/${id}`, READ_TIMEOUT_MS, signal)
      return object(data.style, `风格 ${id}`)
    }))
    return { memory_scope: 'global', styles: results }
  }

  /** 已被用户删除或覆盖排除的原句样本：服务端未提供该端点时调用方静默按库内样本继续。 */
  async styleExclusions(signal?: AbortSignal): Promise<JsonObject> {
    return this.get('/api/memory/style-exclusions', READ_TIMEOUT_MS, signal)
  }

  /** 风格蒸馏水位：上次成功保存风格/推进时处理到的用户发言时间戳，未记录时为 null。 */
  async styleProgress(signal?: AbortSignal): Promise<JsonObject> {
    const data = await this.get('/api/memory/style-progress', READ_TIMEOUT_MS, signal)
    if (data.distilled_through !== null && typeof data.distilled_through !== 'string') {
      throw new Error('蒸馏水位返回格式无效')
    }
    return data
  }

  /** 有用性标注：服务端自行取库版本做乐观校验；提交开始后不可撤销，beforeSpawn 仍是提交前的最后一次租约复核。 */
  async reinforce(ids: string[], sessionId: string, beforeSpawn: () => void): Promise<JsonObject> {
    if (!ids.length || ids.length > 50 || ids.some(id => !RECORD_ID.test(id))
      || !sessionId.trim() || sessionId.length > 512) throw new Error('标注的记录或会话身份无效')
    beforeSpawn()
    const data = await this.post('/api/memory/reinforce', { ids: [...new Set(ids)], sessionId })
    return object(data.result, '标注结果')
  }

  /** 直接保存：服务端执行 plan→commit；响应 {preview, committed} 与本地计划预览同源同形状。 */
  async saveViaApi(input: JsonObject, _signal?: AbortSignal): Promise<JsonObject> {
    const body: JsonObject = { records: input.records ?? [], agent: text(input.agent, '写入身份'),
      sessionId: text(input.session_id, '会话身份') }
    if (input.status_updates !== undefined) body.status_updates = input.status_updates
    if (typeof input.project_id === 'string' && input.project_id) body.project = input.project_id
    return this.post('/api/memory/save', body)
  }

  async styleSaveViaApi(input: JsonObject, _signal?: AbortSignal): Promise<JsonObject> {
    return this.post('/api/memory/style-save', { styles: input.styles,
      agent: text(input.agent, '写入身份'), sessionId: text(input.session_id, '会话身份'),
      ...(typeof input.distilled_through === 'string' && input.distilled_through
        ? { distilled_through: input.distilled_through } : {}) })
  }

  /** 画像直接保存：引擎输入白名单不含会话身份，服务端不做会话判重；替换目标的存在性由引擎复核。 */
  async profileSaveViaApi(input: JsonObject, _signal?: AbortSignal): Promise<JsonObject> {
    const profile: JsonObject = { domain: input.domain, scope: input.scope, basis: input.basis,
      title: input.title, content: input.content }
    if (input.source_record_ids !== undefined) profile.source_record_ids = input.source_record_ids
    if (input.replace_profile_ids !== undefined) profile.replace_profile_ids = input.replace_profile_ids
    return this.post('/api/memory/profile-save', { profile })
  }

  /** 删除指定记录：服务器内部执行 plan→commit，客户端只转发真实 ID；受影响关联与月摘要撤回按回执报告。 */
  async deleteViaApi(ids: string[], _signal?: AbortSignal): Promise<JsonObject> {
    const unique = [...new Set(ids)]
    if (!unique.length || unique.length > 50 || unique.some(id => !RECORD_ID.test(id)))
      throw new Error('删除必须指定 1..50 个真实日记 ID')
    return this.post('/api/memory/delete', { ids: unique })
  }
}

/** 缺少连接时客户端仍可报告状态，但不访问其他数据源。 */
export function createMemoryEngine(config: MemoryConfig): RemoteMemoryEngine {
  return new RemoteMemoryEngine(config)
}
