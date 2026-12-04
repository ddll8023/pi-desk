/** 服务器记忆 API 的远程引擎实现：读走 GET 端点、写走服务端执行引擎的 POST 端点。
 * 方法面与本地 MemoryEngine 对齐（engine.ts 的 MemoryEngineLike）；响应在客户端补齐
 * 本地形状字段（memory_scope／mode／kind 等），检索、常驻预算与排除口径只在服务器，不在此复制。 */
import { array, object, text } from './engine'
import { MemoryEngine } from './engine'
import type { Domain, GeneratedPlan, JsonObject, MemoryApiConfig, MemoryConfig, MemoryEngineLike, SearchMode } from './engine'
import { fingerprint } from './files'

/** 读请求预算：与本地引擎的短片预算同级；服务器结算失败按段降级，不拖住整次装配。 */
const READ_TIMEOUT_MS = 30_000
/** 写请求预算：服务端执行引擎两步提交（plan→commit），比本地单步更久。 */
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

export class RemoteMemoryEngine implements MemoryEngineLike {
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

  /** 权威库在服务器：不探测本地文件；连通性与令牌由各请求如实报告。 */
  async hasStore(): Promise<boolean> { return true }
  async requireStore(): Promise<void> { this.requireConfigured() }

  /**
   * 远程模式不提供轻量变更序号：签名恒定，缓存以会话为界，
   * 保存与 `/memory refresh` 失效；跨宿主写入在下一个会话可见。
   */
  async storeVersion(_signal?: AbortSignal): Promise<number> { return 0 }

  async profileSignature(selected: Domain[], _signal?: AbortSignal) {
    return { version: 0, signature: fingerprint(JSON.stringify(['remote', [...selected].sort()])) }
  }

  /** 统一请求：Bearer 令牌、超时、信封解析；网络失败归因为不可达，不把 fetch 细节漏给模型。 */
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
    let envelope: unknown
    try { envelope = JSON.parse(await response.text()) } catch {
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

  private post(path: string, body: JsonObject, timeoutMs = WRITE_TIMEOUT_MS): Promise<JsonObject> {
    return this.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body) }, timeoutMs)
  }

  /** 服务器健康与库元数据：memory_status 的 `store` 字段与主进程状态探测共用；
 * `checks` 与 `unregistered_projects` 是服务端唯一的库体检出口，字段非法就丢弃，不把缺口当成通过。 */
  async status(_signal?: AbortSignal): Promise<JsonObject> {
    const data = await this.get('/api/health')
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

  /** 远程常驻装配走 `resident` 端点；单独的近况查询没有对应端点，也不该被调用。 */
  async recentNotes(_project: string, _dateFrom: string, _limit: number, _signal?: AbortSignal): Promise<JsonObject> {
    throw new Error('远程记忆 API 的近况由 resident 端点统一结算')
  }

  /** 服务器端已结算的常驻背景（约定块、索引行、近况与全套统计）；project 为 null 表示未解析到项目，服务端返回空装配。 */
  async resident(project: string | null, signal?: AbortSignal): Promise<JsonObject> {
    const params = new URLSearchParams()
    if (project !== null) params.set('project', project)
    const query = params.toString()
    return this.get(`/api/memory/resident${query ? `?${query}` : ''}`, READ_TIMEOUT_MS, signal)
  }

  /**
   * 全局检索：mode 映射到服务器 scope（auto→layered、records→all），includeClosed 映射 status（默认 current，true 为 all）；
   * `month` 在服务器没有对应口径，明确拒绝，不用近似结果冒充。
   */
  async search(query: string, mode: SearchMode, month: string | undefined,
    offset: number, limit: number, project: string | null, signal?: AbortSignal, includeClosed = false): Promise<JsonObject> {
    if (!['auto', 'records', 'recent', 'historical', 'month'].includes(mode)) throw new Error('检索模式无效')
    if (mode === 'month') {
      throw new Error('远程记忆 API 不支持按月检索（month）；改用 historical 查月摘要或 memory_read 按日期取原文')
    }
    if (mode !== 'auto' && month !== undefined) throw new Error('非按月模式不接受 month，未扩大范围')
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
      agent: text(input.agent, '写入身份'), sessionId: text(input.session_id, '会话身份') })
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

  /** 远程模式没有本地计划协议：plan→commit 在服务器内部完成，客户端只持响应。 */
  async plan(_operation: 'save' | 'profile' | 'style', _input: JsonObject, _signal?: AbortSignal): Promise<GeneratedPlan> {
    throw new Error('远程记忆 API 直接提交，不生成本地计划')
  }
  async assertPlan(_plan: GeneratedPlan): Promise<void> {
    throw new Error('远程记忆 API 直接提交，无本地计划可核对')
  }
  async commit(_plan: GeneratedPlan, _stillCurrent: () => void): Promise<JsonObject> {
    throw new Error('远程记忆 API 直接提交，无本地计划可提交')
  }
}

/**
 * 引擎工厂：桌面配置带服务器连接段时走远程实现（未配置连接时远程引擎按 available 明确报错），
 * 本地实现只服务独立 CLI。桌面宿主永远远程——配置缺失不回落本地库，避免出现第二份权威数据。
 */
export function createMemoryEngine(config: MemoryConfig): MemoryEngineLike {
  return config.api !== null ? new RemoteMemoryEngine(config) : new MemoryEngine(config)
}
