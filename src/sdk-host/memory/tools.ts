/** 按需检索、受控保存与删除工具；Memory Skill 决定何时用记忆，有用性标注由模型在记忆实际影响任务时显式发起；月摘要发布和删除还须经过宿主确认。 */
import { createHash, randomUUID } from 'node:crypto'
import { readStyleBatch, styleSourceId } from './style-source'
import { Type } from '@earendil-works/pi-ai'
import type { JsonValue } from '@earendil-works/pi-ai'
import type { ExtensionAPI, ExtensionToolContext } from '@earendil-works/pi-coding-agent'
import { CONTROL_TYPE, applicableProfiles, resolveProjectId, resolveProjectTarget } from './context'
import type { Lease, MemoryRuntime } from './context'
import { DOMAINS, array, domain, errorText, object, text } from './engine'
import type { JsonObject } from './engine'
import { STYLE_SAMPLE_DEFAULTS, collectStyleSamples, isIsoTimestamp, sampleKey } from './style-sampling'
import { assertWritableHost } from './write-gate'

const MonthSchema = Type.String({ pattern: '^[0-9]{4}-(0[1-9]|1[0-2])$', description: '月份 YYYY-MM' })
const MonthPosition = Type.Optional(Type.Integer({ minimum: 0, maximum: 1000, description: '月摘要返回的主题位置，从 0 开始' }))
const MonthTopic = Type.Object({
  title: Type.String({ minLength: 1, pattern: '^[^\\r\\n]+$' }),
  content: Type.String({ minLength: 1 }),
  source_record_ids: Type.Array(Type.String({ pattern: '^m_[0-9A-HJKMNP-TV-Z]{26}$' }), { minItems: 1 })
}, { additionalProperties: false })
const DomainSchema = Type.Union(DOMAINS.map(value => Type.Literal(value)))
const Ids = Type.Array(Type.String({ pattern: '^m_[0-9A-HJKMNP-TV-Z]{26}$' }), { maxItems: 50 })
/** 风格 ID 用独立前缀：与记录、画像 ID 不通用，也不能靠笔误读到日记。 */
const StyleId = Type.String({ pattern: '^t_[0-9A-HJKMNP-TV-Z]{26}$' })
/** 取样默认值：设计把具体数值交给实现取定，这里集中一处，工具描述不另写一份。 */
const Offset = Type.Optional(Type.Integer({ minimum: 0 }))
const Limit = Type.Optional(Type.Integer({ minimum: 1, maximum: 200 }))
const Output = Type.Object({ ok: Type.Literal(true), data: Type.Unknown(), error: Type.Null() })
const ReadHints = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }
/** 读后提示：出现在模型刚看完记忆的时刻；读取本身不是标注理由。 */
const REINFORCE_HINT = '以上记忆实际影响本次任务的判断或产出时，用 memory_reinforce 标注对应记录；读取或命中本身不是标注理由。'
/** 检索范围：默认全库；非全库档在引擎侧总连同无归属的通用记录一起返回。 */
const Scope = Type.Optional(Type.Union([Type.Literal('all'), Type.Literal('current-project'), Type.Literal('project')]))
const ProjectArg = Type.Optional(Type.String({ minLength: 1, maxLength: 200 }))

/**
 * 解析本次检索的项目范围：`all` 返回 null（全库），其他档返回注册表内唯一匹配的项目。
 * 未登记、重名、条件矛盾或注册表不可读都直接报错，不静默降级成全库。
 */
function projectScope(runtime: MemoryRuntime, cwd: string, scope: string | undefined, project: string | undefined):
{ id: string; name: string } | null {
  const selected = scope ?? 'all'
  if (selected !== 'current-project' && selected !== 'project') {
    if (project !== undefined) throw new Error('scope 不是 project 时不接受 project 参数，未扩大检索范围')
    return null
  }
  if (runtime.config.projectsUnavailable) throw new Error('项目注册表不可读，无法按项目收窄检索；去掉 scope 可按全库检索')
  if (selected === 'current-project') {
    if (project !== undefined) throw new Error('scope=current-project 不接受 project 参数')
    const id = runtime.projectId(cwd)
    if (id === null) throw new Error('当前工作目录未登记为项目，无法按当前项目收窄；可改用 scope=project 并指定项目名')
    const target = resolveProjectTarget(runtime.config.projects, id)
    if (target === null) throw new Error('当前项目不在项目注册表内，未按项目收窄')
    return target
  }
  if (project === undefined || project.trim() === '') throw new Error('scope=project 必须同时给出 project（项目名称或 ID）')
  const target = resolveProjectTarget(runtime.config.projects, project)
  if (target !== null) return target
  const names = runtime.config.projects.map(item => item.name).slice(0, 20)
  throw new Error(`未找到唯一匹配的项目「${project}」；可选：${names.join('、') || '（注册表为空）'}。重名时请改用项目 ID`)
}

/** 引擎回显的项目范围必须与请求一致，否则不展示已经越界的结果。 */
function assertScoped(data: JsonObject, project: { id: string; name: string } | null): void {
  const returned = data.project === undefined || data.project === null ? null : text(data.project, '项目范围')
  if (returned !== (project?.id ?? null)) throw new Error('检索返回的项目范围与请求不一致，未展示')
}

function result(data: JsonObject) {
  const value = { ok: true as const, data, error: null }
  const json = JSON.stringify(value, null, 2)
  if (json.length > 180_000) throw new Error('结果超过单次完整输出上限；请缩小 limit 或查询范围，未截断正文')
  return { content: [{ type: 'text' as const, text: json }], details: data, structuredContent: JSON.parse(json) as JsonValue }
}
function keys(data: JsonObject, allowed: string[]): void {
  if (Object.keys(data).some(key => !allowed.includes(key))) throw new Error('候选包含未允许字段；不接受 approved、plan_id 或模型授权声明')
}
function boundedPage(offset: number | undefined, limit: number | undefined): [number, number] {
  const start = offset ?? 0
  const count = limit ?? 20
  if (!Number.isInteger(start) || start < 0 || !Number.isInteger(count) || count < 1 || count > 200) throw new Error('分页范围无效')
  return [start, count]
}
/** Pi 会话使用 UUID，引擎要求 s_ULID；稳定编码，不能换 ID 绕过重复保存。 */
function diarySessionId(sessionId: string): string {
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  let value = BigInt(`0x${createHash('sha256').update(`pi-memory.global\0${sessionId}`).digest('hex').slice(0, 32)}`)
  let encoded = ''
  for (let index = 0; index < 26; index++) { encoded = alphabet[Number(value & 31n)] + encoded; value >>= 5n }
  return `s_${encoded}`
}
/** 回执只列本次提交的内容摘要；记录 ID 以提交返回的 new_record_ids 为准，save 另透传 status_updates 明细与非空 similar_rules 同主题预警。 */
function receipt(operation: 'save' | 'profile' | 'style', preview: JsonObject): JsonObject {
  if (operation === 'profile') {
    return { profile: preview.new_profile ?? null, replace_profile_ids: preview.replace_profile_ids ?? null }
  }
  if (operation === 'style') {
    const styles = Array.isArray(preview.styles) ? preview.styles : []
    const replaced = Array.isArray(preview.replaced_styles) ? preview.replaced_styles : []
    const merged = Array.isArray(preview.merged_styles) ? preview.merged_styles : []
    return { date: preview.date ?? null,
      styles: styles.map(value => {
        const row = object(value)
        const samples = Array.isArray(row.samples) ? row.samples : []
        return { id: row.id ?? null, name: row.name ?? null, scene: row.scene ?? null,
          sample_count: samples.length, merged: row.merge === true }
      }),
      merged_style_ids: merged.map(value => object(value).id ?? null),
      replaced_style_ids: replaced.map(value => object(value).id ?? null) }
  }
  const records = Array.isArray(preview.new_records) ? preview.new_records : []
  const statusUpdates = Array.isArray(preview.status_updates) ? preview.status_updates : []
  const similarRules = Array.isArray(preview.similar_rules) ? preview.similar_rules : []
  return { date: preview.date ?? null,
    records: records.map(value => {
      const row = object(value)
      return { type: row.type ?? null, topic: row.topic ?? null, rule_key: row.rule_key ?? null }
    }),
    ...(statusUpdates.length > 0 ? {
      status_updates: statusUpdates.map(value => {
        const row = object(value)
        return { id: row.id ?? null, status: row.status ?? null, reason: row.reason ?? null }
      })
    } : {}),
    ...(similarRules.length > 0 ? {
      similar_rules: similarRules.map(value => {
        const row = object(value)
        return { id: row.id ?? null, date: row.date ?? null, type: row.type ?? null,
          topic: row.topic ?? null, rule_key: row.rule_key ?? null,
          project_id: row.project_id ?? null, overlap: row.overlap ?? null }
      })
    } : {}) }
}

/**
 * 删除确认框摘要：只列用户能核对的字段，正文压成一行并整体截断，不把整篇塞进弹窗。
 * 受影响关联不在摘要里：服务器删除端点没有 dry-run，只能按删除后的回执核对。
 */
function deleteSummary(rows: readonly JsonObject[]): string {
  const lines = rows.slice(0, 20).map(row => {
    const type = typeof row.type === 'string' ? row.type : '记录'
    const date = typeof row.date === 'string' ? row.date : ''
    const topic = typeof row.topic === 'string' ? row.topic : ''
    const content = typeof row.content === 'string' ? row.content.replace(/\s+/g, ' ').slice(0, 60) : ''
    return `· ${type} ${date} ${topic}：${content}`
  })
  if (rows.length > lines.length) lines.push(`· 另有 ${rows.length - lines.length} 条未展开`)
  const message = `将删除 ${rows.length} 条记录（无法撤销）：\n${lines.join('\n')}`
  return message.length > 1_200 ? `${message.slice(0, 1_200)}…` : message
}

/**
 * 已收录样本：库内风格的样本与用户删除过的原句（排除集合）合并成「会话 ID + 逐字原句」键集合。
 * 库内样本和排除集合独立读取；一项失败时仍使用另一项可用的结果去重，不阻断本地取样。
 */
async function usedStyleSamples(runtime: MemoryRuntime, signal: AbortSignal | undefined):
Promise<{ usedKeys: Set<string>; usedSource: string }> {
  const usedKeys = new Set<string>()
  let storeError: string | undefined
  try {
    const data = await runtime.engine.styles(signal)
    for (const value of array(data.styles)) {
      const row = object(value)
      const samples = row.samples === undefined ? [] : array(row.samples)
      for (const sample of samples) {
        const item = object(sample)
        if (typeof item.source_session !== 'string' || typeof item.quote !== 'string') continue
        usedKeys.add(sampleKey(item.source_session, item.quote))
      }
    }
  } catch (error) {
    storeError = errorText(error)
  }
  let usedSource = storeError === undefined
    ? (usedKeys.size > 0 ? 'store' : 'empty')
    : `unavailable：${storeError}`
  try {
    const data = await runtime.engine.styleExclusions(signal)
    for (const value of array(data.exclusions)) {
      const item = object(value)
      if (typeof item.source_session !== 'string' || typeof item.quote !== 'string') continue
      usedKeys.add(sampleKey(item.source_session, item.quote))
    }
    // 用户删掉的原句不该在下次蒸馏时又被取回来，因此排除集合与库内样本同属「已收录」。
    if (storeError !== undefined) usedSource = `exclusions；store unavailable：${storeError}`
    else if (usedKeys.size > 0) usedSource = 'store+exclusions'
  } catch { /* 排除集合不可用时仍按库内样本去重。 */ }
  return { usedKeys, usedSource }
}

export function registerMemoryTools(pi: ExtensionAPI, runtime: MemoryRuntime, sessionRoot: string): void {
  const styleSource = styleSourceId(sessionRoot)
  let pendingStyle: { id: string; owner: string; store: string; batch: JsonObject } | undefined
  // 全局检索不探测项目目录；停用、取消和会话换代仍使用同一租约边界。
  const globalRead = async (ctx: ExtensionToolContext, signal: AbortSignal | undefined,
    work: (lease: Lease) => Promise<JsonObject>) => {
    const lease = runtime.lease(ctx, signal)
    const data = await work(lease)
    lease.assert()
    return result(data)
  }
  /** 控制与状态在停用、全局关闭或服务器连接不可用时仍可读，以便说明真实原因。 */
  const controlRead = async (ctx: ExtensionToolContext, signal: AbortSignal | undefined,
    work: (lease: Lease) => Promise<JsonObject>) => {
    const lease = runtime.lease(ctx, signal, true)
    const data = await work(lease)
    lease.assert()
    return result(data)
  }
  const save = async (ctx: ExtensionToolContext, signal: AbortSignal | undefined, operation: 'save' | 'profile' | 'style',
    prepare: (lease: Lease) => Promise<JsonObject>) => {
    // 无可用交互桥时，连计划技术缓存也不生成。
    assertWritableHost(ctx)
    const lease = runtime.lease(ctx, signal)
    const finishSave = runtime.beginSave(lease)
    try {
      const leaf = ctx.sessionManager.getLeafId()
      const input = await prepare(lease)
      const stillCurrent = (): void => {
        lease.assert()
        if (ctx.sessionManager.getLeafId() !== leaf) throw new Error('准备保存期间当前分支已改变，未提交')
        assertWritableHost(ctx)
      }
      // 准备前记录分支，发请求前复核；提交开始后不撤销，以服务端回执为准。
      stillCurrent()
      if (lease.signal.aborted) throw new Error('保存已取消，未提交权威记忆')
      const write = operation === 'save' ? runtime.engine.saveViaApi
        : operation === 'style' ? runtime.engine.styleSaveViaApi : runtime.engine.profileSaveViaApi
      const data = await write.call(runtime.engine, input, lease.signal)
      const preview = object(data.preview, '保存预览')
      const committed = object(data.committed ?? {}, '提交回执')
      // 提交期间换代也返回真实结果而不是宣称撤销；committed 的记录/风格/状态 ID 照常带出，供卡片修订按 ID 引用。
      return result({ ...committed, committed: true,
        plan_id: typeof preview.plan_id === 'string' ? preview.plan_id : null,
        receipt: receipt(operation, preview),
        source_pi_session_id: lease.state.sessionId, source_cwd: lease.state.cwd,
        note: '已在服务器提交；没有其他文件沙箱或跨域事务保证' })
    } finally { finishSave() }
  }

  pi.registerTool({
    name: 'memory_status', label: '读取记忆库状态',
    description: '读取用户级全局记忆库的连接、启停与可用状态；不可用时返回原因，不初始化、重建词项或迁移。',
    parameters: Type.Object({}), outputSchema: Output, annotations: ReadHints,
    async execute(_id, _params, signal, _onUpdate, ctx) {
      return controlRead(ctx, signal, async lease => {
        let store: JsonObject
        try { store = await runtime.engine.status(lease.signal) }
        catch (error) { store = { status: 'unavailable', error: errorText(error) } }
        return { memory_scope: 'global', runtime: runtime.status(ctx), store }
      })
    }
  })
  pi.registerTool({
    name: 'memory_control', label: '控制记忆召回', exposure: 'model-only', executionMode: 'sequential',
    description: '遵从用户要求停用、恢复或刷新记忆。off/on 只记录当前分支控制选项，不保存记忆正文或写入授权；refresh 使旧缓存和待提交计划失效。',
    parameters: Type.Object({ action: Type.Union([Type.Literal('off'), Type.Literal('on'), Type.Literal('refresh')]) }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    async execute(_id, params, _signal, _onUpdate, ctx) {
      return result(runtime.control(ctx, params.action, data => pi.appendEntry(CONTROL_TYPE, data)))
    }
  })
  pi.registerTool({
    name: 'memory_profiles', label: '按领域读取适用画像',
    description: '按领域读取全局或领域适用的画像及来源，支持分页。历史项目画像不自动升格为全局偏好；current_profile 不代表事实已核实。',
    parameters: Type.Object({ domain: DomainSchema, offset: Offset, limit: Limit }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const selected = domain(params.domain)
        const data = applicableProfiles(await runtime.engine.profiles(selected, lease.signal), selected,
          [...new Set([...runtime.config.profileDomains, selected])])
        const profiles = array(data.profiles)
        const [offset, limit] = boundedPage(params.offset, params.limit)
        return { ...data, store: runtime.engine.store, total_profiles: profiles.length, offset,
          profiles: profiles.slice(offset, offset + limit), has_more: offset + limit < profiles.length,
          next_offset: offset + limit < profiles.length ? offset + limit : null }
      })
    }
  })
  pi.registerTool({
    name: 'memory_rules', label: '读取当前有效规则',
    description: '起草或修改文档、清单、索引、规范，或调整既有约定、判断某项要求是否仍然有效时先查询。读取用户级全局库当前有效决定和约束，支持按 rule_key 主题查询与分页。默认检索全库；scope 可收窄到当前项目或指定项目，收窄时仍包含无项目归属的通用约定。历史来源与适用条件不变；摘要需 memory_read 读取全文，不自动重建词项。',
    parameters: Type.Object({ query: Type.Optional(Type.String()), offset: Offset, limit: Limit,
      scope: Scope, project: ProjectArg }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const [offset, limit] = boundedPage(params.offset, params.limit)
        const target = projectScope(runtime, lease.state.cwd, params.scope, params.project)
        const data = await runtime.engine.rules(params.query ?? '', offset, limit, target?.id ?? null, lease.signal)
        if (data.memory_scope !== 'global') throw new Error('规则返回的检索范围不一致，未展示')
        assertScoped(data, target)
        return { ...data, requested_scope: { memory_scope: 'global', scope: params.scope ?? 'all', project: target },
          reinforce_hint: REINFORCE_HINT,
          rules: array(data.rules).map(value => {
          const row = object(value)
          if (row.status !== 'active') {
            throw new Error('规则生命周期无效，未展示')
          }
          return { ...row, status_basis: '仅投影当前有效版本；不证明事实已核实或适用于当前任务',
            source: { store: runtime.engine.store, command: 'rules', date: row.date,
              source_project: row.source_project ?? row.project_id ?? null, id: row.id } }
        }) }
      })
    }
  })
  const searchModes = Type.Optional(Type.Union([Type.Literal('auto'), Type.Literal('records'), Type.Literal('recent'), Type.Literal('historical')]))
  pi.registerTool({
    name: 'memory_recall', label: '召回任务记忆',
    description: '新实质性任务默认先查，即使用户未提历史；任务转向、纠正或问题复现时补查。返回最多五条规则、经验、历史或画像摘要，同一任务依据充分时复用。scope 只收窄项目记录，用户画像独立匹配。',
    parameters: Type.Object({ query: Type.String({ minLength: 1, maxLength: 400 }), scope: Scope, project: ProjectArg }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const target = projectScope(runtime, lease.state.cwd, params.scope, params.project)
        const data = await runtime.engine.recall(params.query, target?.id ?? null, lease.signal)
        assertScoped(data, target)
        return { ...data, requested_scope: { memory_scope: 'global', scope: params.scope ?? 'all', project: target },
          read_hint: '记录用 memory_read 核实原文；带 pending_since 的月摘要仅作历史导航，来源截断时先用 memory_month_read 指定 position 取完整来源；画像用 memory_profiles 按领域核实；未命中不代表没有约定。' }
      })
    }
  })
  pi.registerTool({
    name: 'memory_search', label: '深入检索历史记忆',
    description: '追溯历史决定、问题根因或过去讨论时，按关键词深入检索日记。默认 mode=auto 按时间分层且只检索当前生效/替代记录（current），include_closed=true 时一并包含 archived/resolved 历史记录；近窗口内的日记参与检索，更早的月份优先用月摘要代表，缺摘要时回退该月最多两条日记；每条结果带 layer，返回体带 missing_summaries 列出尚未归档的月份。records 才是全历史检索。scope 可收窄到当前项目或指定项目，收窄时仍包含无项目归属的通用约定。recent 限近期日记，historical 查询月摘要。支持分页；日记用 memory_read 按记录 ID 读原文，月摘要可通过 source_record_ids 回查来源日记。不自动重建词项或扩大明确时间范围。',
    parameters: Type.Object({ query: Type.String({ minLength: 1 }),
      mode: searchModes,
      include_closed: Type.Optional(Type.Boolean()),
      offset: Offset, limit: Limit,
      scope: Scope, project: ProjectArg }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const [offset, limit] = boundedPage(params.offset, params.limit)
        const mode = params.mode ?? 'auto'
        const includeClosed = params.include_closed === true
        const target = projectScope(runtime, lease.state.cwd, params.scope, params.project)
        const data = await runtime.engine.search(params.query, mode, offset, limit, target?.id ?? null, lease.signal, includeClosed)
        if (data.memory_scope !== 'global' || data.mode !== mode) throw new Error('搜索返回的范围不一致，未展示')
        assertScoped(data, target)
        const summaryOnly = mode === 'historical'
        const matches = array(data.matches).map(value => {
          const row = object(value)
          const isSummary = row.kind === 'summary'
          // auto 模式会同时命中日记与月摘要，其余模式仍要求单一记录类型。
          if (row.kind !== 'record' && row.kind !== 'summary') throw new Error('搜索返回的记录类型不一致，未展示')
          if (summaryOnly !== isSummary && mode !== 'auto') throw new Error('搜索返回的记录类型不一致，未展示')
          return { ...row, source: { store: runtime.engine.store, command: 'recall', source_project: row.project_id ?? null,
            ...(isSummary ? { month: row.month, source_record_ids: row.source_record_ids } : { id: row.id, date: row.date }) } }
        })
        return { ...data, matches,
          requested_scope: { memory_scope: 'global', mode, month: null, include_closed: includeClosed, query: params.query,
            scope: params.scope ?? 'all', project: target },
          reinforce_hint: REINFORCE_HINT,
          has_more_matches: data.has_more === true }
      })
    }
  })
  pi.registerTool({
    name: 'memory_month_read', label: '读取月摘要',
    description: 'list_months=true 列出已发布月份与待更新数量；否则按 month 读取整月（默认上海时区当月），可用 position 读取单个主题。修订时使用同次读取的 source_version 和来源记录。',
    parameters: Type.Object({ list_months: Type.Optional(Type.Boolean()), month: Type.Optional(MonthSchema),
      position: MonthPosition }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      keys(params, ['list_months', 'month', 'position'])
      return globalRead(ctx, signal, async lease => {
        if (params.list_months && (params.month !== undefined || params.position !== undefined)) {
          throw new Error('列出月份时不能同时指定 month 或 position')
        }
        const month = params.list_months ? null : params.month ?? new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit'
        }).format(new Date())
        const data = await runtime.engine.readMonth(month, params.position, lease.signal)
        return { ...data, memory_scope: 'global' }
      })
    }
  })
  pi.registerTool({
    name: 'memory_month_save', label: '保存月摘要', exposure: 'model-only', executionMode: 'sequential',
    description: '仅用户明确要求时发布整月摘要或修订单个主题，提交前由宿主确认。单主题须传 position、读取时的 source_version 和一个完整主题；材料冲突须重读，不自动覆盖。已有月份仅明确要求重建时传 rebuild_existing；当月仅明确收口后传 closed_today_confirmed。不可传外部计划 ID。',
    parameters: Type.Object({
      month: MonthSchema, topics: Type.Array(MonthTopic, { minItems: 1 }), position: MonthPosition,
      source_version: Type.Optional(Type.Integer({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })),
      rebuild_existing: Type.Optional(Type.Boolean()), closed_today_confirmed: Type.Optional(Type.Boolean())
    }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      keys(params, ['month', 'topics', 'position', 'source_version', 'rebuild_existing', 'closed_today_confirmed'])
      const candidate = structuredClone(params)
      const { month, topics, position, source_version: version } = candidate
      if (position !== undefined) {
        if (version === undefined || topics.length !== 1 || candidate.rebuild_existing) {
          throw new Error('单主题修订须提供 source_version 和一个主题，不能同时重建整月')
        }
      } else if (version !== undefined) throw new Error('source_version 仅适用于指定 position 的单主题修订')
      for (const topic of topics) {
        keys(topic, ['title', 'content', 'source_record_ids'])
        if (!topic.title.trim() || !topic.content.trim()) throw new Error('月摘要标题和正文不能为空')
      }
      assertWritableHost(ctx)
      const lease = runtime.lease(ctx, signal)
      const finish = runtime.beginSave(lease)
      try {
        const leaf = ctx.sessionManager.getLeafId()
        const assertCurrent = (): void => {
          lease.assert()
          if (ctx.sessionManager.getLeafId() !== leaf) throw new Error('当前分支已改变，未提交月摘要')
          assertWritableHost(ctx)
        }
        const action = position !== undefined ? `修订位置 ${position} 的主题` : candidate.rebuild_existing
          ? '重建整月摘要，覆盖已有主题' : '发布整月摘要'
        const titles = topics.slice(0, 8).map(topic => topic.title.slice(0, 80)).join('、')
        const confirmed = await ctx.ui.confirm('提交月摘要？',
          `${month} · ${action}（${topics.length} 个主题）${candidate.closed_today_confirmed ? '，确认当月已收口' : ''}\n${titles}${topics.length > 8 ? '…' : ''}`)
        if (!confirmed) return result({ committed: false, month, note: '用户取消，未提交月摘要' })
        // 确认后和服务器生成计划后各复核一次，避免对已切换的会话执行旧计划。
        assertCurrent()
        return result(await runtime.engine.publishMonth(candidate, lease.signal, assertCurrent))
      } finally { finish() }
    }
  })
  pi.registerTool({
    name: 'memory_read', label: '读取指定日记原文',
    description: '按 1..50 个真实日记 ID 读取全局库原文，保留历史来源、状态和适用条件，不要求项目登记。原文为纯读取；内容实际影响本次任务的判断或产出时，用 memory_reinforce 标注对应记录。',
    parameters: Type.Object({ ids: Type.Array(Type.String({ pattern: '^m_[0-9A-HJKMNP-TV-Z]{26}$' }), { minItems: 1, maxItems: 50 }) }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      const lease = runtime.lease(ctx, signal)
      const data = await runtime.engine.read(params.ids, lease.signal)
      lease.assert()
      if (data.memory_scope !== 'global') throw new Error('原文返回的范围不一致，未展示')
      const values = array(data.records)
      if (values.length !== params.ids.length) throw new Error('原文返回的记录数量不一致，未展示')
      const records = values.map((value, index) => {
        const row = object(value)
        if (row.id !== params.ids[index]) {
          throw new Error('原文身份不一致，未展示')
        }
        return { ...row, status: row.status ?? 'active',
          source: { store: runtime.engine.store, date: row.date, source_project: row.project_id ?? null, id: row.id } }
      })
      // 纯读取不再写统计；会话内留下「已读未标注」身份，随本次读取结果返回提醒，避免在系统提示里变动。
      runtime.markRead(lease.state, params.ids)
      return result({ ...data, records, reinforce_hint: runtime.reinforceReminder(lease.state) })
    }
  })
  pi.registerTool({
    name: 'memory_reinforce', label: '标注有用记忆', exposure: 'model-only', executionMode: 'sequential',
    description: '某条记忆的内容实际影响了本次任务的判断或产出时，用真实记录 ID 显式标注，提升后续同类任务的检索排名。每记录每会话只计一次，乘子受时间衰减与封顶约束。读取、检索命中或用户提及本身不是标注理由；不接受外部权重、时间或理由参数。只写去重事件，不改记忆正文；停用或取消时不写，提交开始后不撤销。',
    parameters: Type.Object({ ids: Type.Array(Type.String({ pattern: '^m_[0-9A-HJKMNP-TV-Z]{26}$' }), { minItems: 1, maxItems: 50 }) }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      const lease = runtime.lease(ctx, signal)
      const recorded = await runtime.engine.reinforce(params.ids, lease.state.sessionId, lease.assert)
      lease.assert()
      const added = recorded.new_records
      const duplicate = recorded.duplicate_records
      if (typeof added !== 'number' || !Number.isInteger(added) || added < 0
        || typeof duplicate !== 'number' || !Number.isInteger(duplicate) || duplicate < 0
        || added + duplicate !== new Set(params.ids).size
        || recorded.status !== (added > 0 ? 'recorded' : 'duplicate')) throw new Error('标注返回的计数或状态不一致')
      // 事件真实提交后才清除提醒项；结果未确认时保留，宁可多提醒一次。
      runtime.markReinforced(lease.state, params.ids)
      return result({ status: recorded.status, new_records: added, duplicate_records: duplicate,
        note: '标注只影响检索排名乘子，不代表事实正确；清空事件表可整体回滚' })
    }
  })
  const RecordStatus = Type.Optional(Type.Union([Type.Literal('active'), Type.Literal('resolved'), Type.Literal('archived')]))
  const StatusUpdateSchema = Type.Object({
    id: Type.String({ pattern: '^m_[0-9A-HJKMNP-TV-Z]{26}$' }),
    status: Type.Union([Type.Literal('resolved'), Type.Literal('archived')]),
    reason: Type.String({ minLength: 1, maxLength: 2000 })
  }, { additionalProperties: false })
  const RecordSchema = Type.Object({
    type: Type.Union(['decision', 'constraint', 'progress', 'issue', 'fact', 'preference_evidence'].map(value => Type.Literal(value))),
    topic: Type.String({ minLength: 1, maxLength: 200 }), content: Type.String({ minLength: 1, maxLength: 20_000 }),
    status: RecordStatus,
    rule_key: Type.Optional(Type.String({ minLength: 1 })), source_record_ids: Type.Optional(Ids),
    supersede_record_ids: Type.Optional(Ids), supersession_reason: Type.Optional(Type.String({ minLength: 1 }))
  }, { additionalProperties: false })
  pi.registerTool({
    name: 'memory_save', label: '保存工作日记', exposure: 'model-only', executionMode: 'sequential',
    description: '本轮产出后续仍会使用的结论、约束或未决状态时直接传入完整候选并提交，不等待确认；按 memory Skill 先核实事实与现行规则，只保存后续仍会使用的结论、约束与未决状态，历史流水归历史层。records 与 status_updates 至少传一项；仅关闭既有活跃记录时可省略 records。画像与删除仍需用户明确要求。progress 必须显式给 status：active 只表示仍待推进的未决状态，已完成流水用 archived；引擎会拒绝缺省状态和带提交号／改动行数的 active progress，以及测试占位符与未核实流水。若回执包含 similar_rules，需核对是否应当替代旧规则。工具生成计划后直接提交并返回提交结果与回执，不再逐次等待确认；取消、分支变化或无写入能力宿主不提交。会写计划技术缓存，可清理过期计划；不是只读操作。不接受 approved 或外部 plan_id。',
    parameters: Type.Object({
      records: Type.Optional(Type.Array(RecordSchema, { minItems: 0, maxItems: 50 })),
      status_updates: Type.Optional(Type.Array(StatusUpdateSchema, { maxItems: 50 }))
    }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      keys(params, ['records', 'status_updates'])
      // 固化候选，后续交互不复用可被另一处理器修改的参数引用。
      const candidate = object(JSON.parse(JSON.stringify(params)))
      return save(ctx, signal, 'save', async lease => {
        const records = candidate.records === undefined ? [] : array(candidate.records).map(value => {
          const row = object(value)
          keys(row, ['type', 'topic', 'content', 'status', 'rule_key', 'source_record_ids', 'supersede_record_ids', 'supersession_reason'])
          return row
        })
        const statusUpdates = candidate.status_updates === undefined ? [] : array(candidate.status_updates).map(value => {
          const row = object(value)
          keys(row, ['id', 'status', 'reason'])
          return row
        })
        if (records.length === 0 && statusUpdates.length === 0) {
          throw new Error('records 与 status_updates 不能同时为空')
        }
        // 归属由宿主按项目注册表解析；未登记项目时留空，不根据目录名推测。
        const project = runtime.projectId(lease.state.cwd)
        return { agent: ctx.mode === 'tui' ? 'pi' : 'pi-desk',
          session_id: diarySessionId(ctx.sessionManager.getSessionId()), records, status_updates: statusUpdates,
          ...(project === null ? {} : { project_id: project }) }
      })
    }
  })
  pi.registerTool({
    name: 'memory_profile_save', label: '保存个人画像', exposure: 'model-only', executionMode: 'sequential',
    description: '仅在用户明确要求维护画像/长期偏好时使用，不因保存日记或一次行为顺带更新。先读取相关画像，再提供完整正文、依据、作用域及替换 ID。生成具体计划后直接提交并返回回执；不接受模型批准标志。',
    parameters: Type.Object({ domain: DomainSchema, scope: Type.String({ pattern: '^(global|domain:[a-z0-9-]+)$' }),
      basis: Type.Union([Type.Literal('explicit'), Type.Literal('inferred_confirmed')]),
      title: Type.String({ minLength: 1, maxLength: 200 }), content: Type.String({ minLength: 1, maxLength: 20_000 }),
      source_record_ids: Type.Optional(Ids), replace_profile_ids: Type.Optional(Type.Array(Type.String({ pattern: '^p_[0-9A-HJKMNP-TV-Z]{26}$' }), { maxItems: 50 }))
    }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      keys(params, ['domain', 'scope', 'basis', 'title', 'content', 'source_record_ids', 'replace_profile_ids'])
      const candidate = object(JSON.parse(JSON.stringify(params)))
      return save(ctx, signal, 'profile', async () => {
        domain(candidate.domain)
        const scope = text(candidate.scope)
        if (scope !== 'global' && scope !== `domain:${candidate.domain}`) throw new Error('画像作用域须为 global 或所选领域')
        return candidate
      })
    }
  })

  // ---- 风格库：按需读取要点、原句，提供取样与保存；不参与词法检索 ----
  pi.registerTool({
    name: 'style_sample', label: '取样用户发言样本',
    description: '传 messages 为手工挑样，不推进断点；省略 messages 则顺序读取本机 pi-desk 历史，返回样本和可提交的 batch_id。未读完可继续下一批。',
    parameters: Type.Object({
      messages: Type.Optional(Type.Array(Type.Object({
        quote: Type.String({ minLength: 1, maxLength: 20_000 }),
        session_id: Type.String({ minLength: 1, maxLength: 200 }),
        date: Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' }),
        timestamp: Type.String({ minLength: 1, maxLength: 64 }),
        cwd: Type.Optional(Type.String({ maxLength: 2_000 }))
      }, { additionalProperties: false }), { minItems: 1, maxItems: 5_000 })),
      scope: Type.Optional(Type.Union([Type.Literal('current-project'), Type.Literal('all')])),
      max_chars: Type.Optional(Type.Integer({ minimum: 2_000, maximum: 40_000 })),
      min_chars: Type.Optional(Type.Integer({ minimum: 1, maximum: 1_000 })),
      include_used: Type.Optional(Type.Boolean())
    }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const scope = params.scope ?? 'all'
        const maxChars = params.max_chars ?? STYLE_SAMPLE_DEFAULTS.maxChars
        if (params.messages === undefined) {
          if (scope !== 'all' || params.include_used) throw new Error('连续批次只处理完整来源，不支持项目筛选或重用原句')
          pendingStyle = undefined
          const engine = runtime.engine
          const data = await engine.styleProgress(styleSource, lease.signal)
          const current = data.progress === null ? null : object(data.progress)
          const base = current === null ? null : text(current.revision, '断点版本')
          const page = await readStyleBatch(sessionRoot, current ? object(current.positions) : {}, maxChars, lease.signal)
          const { usedKeys, usedSource } = await usedStyleSamples(runtime, lease.signal)
          const collected = collectStyleSamples({ messages: page.messages, since: null, scope: 'all', projectId: null,
            projects: [], maxChars, minChars: params.min_chars ?? STYLE_SAMPLE_DEFAULTS.minChars, usedKeys, includeUsed: false }, () => null)
          lease.assert()
          if (collected.stopped_by === 'budget') throw new Error('连续批次取样未完成，未生成可提交断点')
          if (page.lines > 0) pendingStyle = { id: randomUUID(), owner: ctx.sessionManager.getSessionId(), store: engine.store,
            batch: { source: styleSource, base, positions: page.positions } }
          const { processed_through: _through, ...result } = collected
          return { ...result, source: styleSource, processed_lines: page.lines, batch_id: pendingStyle?.id ?? null, used_source: usedSource }
        }
        const projectId = scope === 'current-project' ? runtime.projectId(lease.state.cwd) : null
        if (scope === 'current-project' && projectId === null) {
          throw new Error('当前工作目录未登记为项目，无法按当前项目筛选；可改用 scope=all')
        }
        const isCalendarDate = (value: string): boolean => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
          const parsed = new Date(`${value}T00:00:00Z`)
          return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
        }
        const messages = params.messages.map((item) => {
          if (!isCalendarDate(item.date)) throw new Error(`messages 的 date 必须是合法的 YYYY-MM-DD 日期：${item.session_id}`)
          if (!isIsoTimestamp(item.timestamp)) throw new Error(`messages 的 timestamp 必须是合法的 ISO 8601 时间：${item.session_id}`)
          return { quote: item.quote, session_id: item.session_id, date: item.date, timestamp: item.timestamp,
            ...(item.cwd === undefined ? {} : { cwd: item.cwd }) }
        })
        const { usedKeys, usedSource } = await usedStyleSamples(runtime, lease.signal)
        const collected = collectStyleSamples({ messages, since: null, scope, projectId,
          projects: runtime.config.projects,
          maxChars: params.max_chars ?? STYLE_SAMPLE_DEFAULTS.maxChars,
          minChars: params.min_chars ?? STYLE_SAMPLE_DEFAULTS.minChars,
          usedKeys, includeUsed: params.include_used === true },
        cwd => (typeof cwd === 'string' && cwd.trim() ? resolveProjectId(runtime.config.projects, cwd) : null))
        const { processed_through: _through, ...result } = collected
        return { ...result, batch_id: null, used_source: usedSource }
      })
    }
  })
  pi.registerTool({
    name: 'style_list', label: '列出风格库',
    description: '列出风格资产（名称、场景、要点与原句数），支持分页。模仿用户工作表达前先查要点，按需用 style_read 读取原句；风格不参与词法检索，也不代表当前适用的决定。',
    parameters: Type.Object({ offset: Offset, limit: Limit }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const [offset, limit] = boundedPage(params.offset, params.limit)
        const data = await runtime.engine.styles(lease.signal)
        lease.assert()
        if (data.memory_scope !== 'global') throw new Error('风格列表返回的范围不一致，未展示')
        const styles = array(data.styles)
        return { ...data, store: runtime.engine.store, total_styles: styles.length, offset,
          styles: styles.slice(offset, offset + limit),
          has_more: offset + limit < styles.length,
          next_offset: offset + limit < styles.length ? offset + limit : null }
      })
    }
  })
  pi.registerTool({
    name: 'style_read', label: '按 ID 读取风格',
    description: '按 1..10 个真实风格 ID 读取完整条目（要点与全部原句样本），返回顺序与请求一致；身份不一致或 ID 不存在即报错，不扫描其他条目。',
    parameters: Type.Object({ ids: Type.Array(StyleId, { minItems: 1, maxItems: 10 }) }, { additionalProperties: false }),
    outputSchema: Output, annotations: ReadHints,
    async execute(_id, params, signal, _onUpdate, ctx) {
      return globalRead(ctx, signal, async lease => {
        const data = await runtime.engine.styleRead(params.ids, lease.signal)
        lease.assert()
        if (data.memory_scope !== 'global') throw new Error('风格读取返回的范围不一致，未展示')
        const values = array(data.styles)
        if (values.length !== params.ids.length) throw new Error('风格返回的条目数量不一致，未展示')
        const styles = values.map((value, index) => {
          const row = object(value)
          if (row.id !== params.ids[index]) throw new Error('风格身份不一致，未展示')
          return row
        })
        return { ...data, store: runtime.engine.store, styles }
      })
    }
  })
  const StyleSchema = Type.Object({
    name: Type.String({ minLength: 1, maxLength: 200 }),
    scene: Type.String({ minLength: 1, maxLength: 2_000 }),
    points: Type.String({ minLength: 1, maxLength: 4_000 }),
    samples: Type.Array(Type.Object({
      quote: Type.String({ minLength: 1, maxLength: 1_000 }),
      source_session: Type.String({ minLength: 1, maxLength: 200 }),
      source_date: Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })
    }, { additionalProperties: false }), { minItems: 1, maxItems: 12 }),
    replace_style_ids: Type.Optional(Type.Array(StyleId, { maxItems: 10 }))
  }, { additionalProperties: false })
  pi.registerTool({
    name: 'style_save', label: '保存风格资产', exposure: 'model-only', executionMode: 'sequential',
    description: '仅在用户明确要求提炼或更新自己的表达风格时使用，并先经 style_sample 取样、核实语料规模。只保存工作表达类风格（提要求、评审意见、决策与收尾）；不用于对外文案、私人消息或需要体裁模板的成文材料——会话语料里没有这类体裁。同名且未指定替换时自动合并（保留 ID 与创建日期，样本去重追加，合计不超过 12 条）；若本条 name 与某条既有风格同名，把该既有风格的 ID 放进 replace_style_ids 即整体覆盖该条（样本按本次列表写入，可删改原句，至少保留 1 条，仅当用户明确要求覆盖时使用）；改名换条目同样用 replace_style_ids。生成计划后直接提交并返回回执，不接受 approved 或外部 plan_id。',
    parameters: Type.Object({
      styles: Type.Optional(Type.Array(StyleSchema, { maxItems: 10 })),
      batch_id: Type.Optional(Type.String({ minLength: 36, maxLength: 36, description: '仅接受宿主连续读取返回的批次 ID，提交时与风格同事务推进该来源断点；省略时只保存风格' }))
    }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      keys(params, ['styles', 'batch_id'])
      // 固化候选：后续交互不复用可被另一处理器修改的参数引用。
      const candidate = object(JSON.parse(JSON.stringify(params)))
      return save(ctx, signal, 'style', async lease => {
        const styles = (candidate.styles === undefined ? [] : array(candidate.styles)).map(value => {
          const row = object(value)
          keys(row, ['name', 'scene', 'points', 'samples', 'replace_style_ids'])
          for (const sample of array(row.samples)) keys(object(sample), ['quote', 'source_session', 'source_date'])
          return row
        })
        const pending = pendingStyle
        const batch = candidate.batch_id === undefined ? undefined : pending?.batch
        if (candidate.batch_id !== undefined && (!pending || pending.id !== candidate.batch_id
          || pending.owner !== ctx.sessionManager.getSessionId() || pending.store !== runtime.engine.store)) throw new Error('连续批次不可用，请重新取样')
        if (styles.length === 0 && !batch) throw new Error('请提供风格候选或有效连续批次')
        // 会话身份与日记保存同源：同一会话重跑不会因 ID 变化绕过重复判断。
        return { agent: ctx.mode === 'tui' ? 'pi' : 'pi-desk',
          session_id: diarySessionId(ctx.sessionManager.getSessionId()), styles,
          ...(batch === undefined ? {} : { batch }) }
      })
    }
  })

  // ---- 删除：只由用户明确要求触发；宿主确认是唯一放行条件，模型不能自带批准标志 ----
  pi.registerTool({
    name: 'memory_delete', label: '删除记忆记录', exposure: 'model-only', executionMode: 'sequential',
    description: '仅在用户明确要求忘记、删除或纠正某条记忆时使用，并先按真实 ID 读回原文核对。工具会取原文并弹出宿主确认框（条数、类型、日期、主题与正文摘要），用户确认后才经服务器删除；取消或拒绝不删除，确认后提交的删除不可撤销。服务器删除端点没有 dry-run，受影响的替代链、画像来源、标注事件与月摘要撤回只在回执里可见。',
    parameters: Type.Object({ ids: Ids }, { additionalProperties: false }),
    outputSchema: Output, annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    async execute(_id, params, signal, _onUpdate, ctx) {
      assertWritableHost(ctx)
      const ids = [...new Set(params.ids)]
      if (!ids.length) throw new Error('删除必须指定 1..50 个真实日记 ID')
      const lease = runtime.lease(ctx, signal)
      // 确认要等用户操作，写入互斥只覆盖提交阶段，避开这段时间拦住其他保存。
      const data = await runtime.engine.read(ids, lease.signal)
      lease.assert()
      const rows = array(data.records).map(value => object(value))
      if (rows.length !== ids.length) throw new Error('读回的记录数量与请求不一致，未删除')
      // 摘要按读回顺序生成，身份也必须对齐，否则用户核对的正文与实际删除的 ID 不是同一条。
      if (rows.some((row, index) => row.id !== ids[index])) throw new Error('读回的记录身份与请求不一致，未删除')
      const leaf = ctx.sessionManager.getLeafId()
      const confirmed = await ctx.ui.confirm('删除记忆？', deleteSummary(rows))
      if (!confirmed) return result({ deleted: false, ids, note: '用户取消，未删除任何记录' })
      lease.assert()
      if (ctx.sessionManager.getLeafId() !== leaf) throw new Error('确认期间当前分支已改变，未删除')
      assertWritableHost(ctx)
      const finishSave = runtime.beginSave(lease)
      try {
        const deleted = await runtime.engine.deleteViaApi(ids, lease.signal)
        // 已删记录不再需要标注：清掉待标注提醒，免得模型按已删 ID 标注失败。
        runtime.markReinforced(lease.state, ids)
        return result({ deleted: true, ids, preview: deleted.preview ?? null, committed: deleted.committed ?? null,
          note: '已在服务器删除；受影响的替代链、画像来源、标注事件与月摘要撤回按回执核对' })
      } finally { finishSave() }
    }
  })
}
