/**
 * 用户级全局记忆的桌面所有者：开关、服务器连接、状态探测、按 ID 的正文、按领域的画像与全量画像／风格读取，
 * 以及会话卡片候选与设置页画像／风格保存（画像保存会在提交前剔除已失效的来源记录）。
 *
 * 权威库在服务器记忆 API：桌面侧所有读写都经 remote-api 调用服务器端点，写语义由服务端引擎执行，
 * 主进程不spawn 本地引擎、不读本地库文件。写入用户数据的动作只有三处：用户点击卡片保存的候选，
 * 以及用户在设置页点击保存的画像与风格（三种写入共用同一把互斥）；页面与宿主都只读这一份结果。
 * 项目注册表变更时把本地项目登记到服务器项目注册表（只登记服务器缺失的项目），失败只留 stderr，不阻断项目操作。
 */
import type { DesktopConfigStore } from '../config/desktop-config-store'
import { projectIdForName } from '../config/project-identity'
import { isPluginDisabledAtStartup } from '../plugins/plugin-gate'
import { getSessionRoot } from '../sessions/session-store'
import type { MemoryHostConfiguration, MemoryConfigurationProvider } from '../../shared-process/memory-runtime'
import { managedMemoryConfiguration } from '../../shared-process/memory-runtime'
import { MemoryRemoteApi, isConfiguredConnection, mapApiError } from './remote-api'
import type { MemoryApiConnection } from './remote-api'
import type { MemoryErrorCode, MemoryPreference, MemoryProfileDomain, MemoryProfileListResult, MemoryProfileReadRecord, MemoryProfileReadResult, MemoryProfileSaveRequest, MemoryProfileSaveResult, MemoryReadRecord, MemoryReadResult, MemoryResult, MemorySaveCandidatesRequest, MemorySaveResult, MemorySnapshot, MemoryStoreCheck, MemoryStyleListResult, MemoryStyleReadRecord, MemoryStyleReadResult, MemoryStyleSampleRecord, MemoryStyleSaveRequest, MemoryStyleSaveResult, MemoryUnregisteredProject, MemoryApiConnectionResult, MemoryApiConnectionTestResult, MemoryApiConnectionSaveRequest } from '../../shared/memory-api'
import { MEMORY_API_SECRET_SENTINEL } from '../../shared/memory-api'

const RECORD_ID = /^m_[0-9A-HJKMNP-TV-Z]{26}$/
const PROFILE_ID = /^p_[0-9A-HJKMNP-TV-Z]{26}$/

export interface MemoryManagerOptions {
  readonly store: DesktopConfigStore
  /** 宿主构建产物入口；受管运行时布局相对它定位（本地路径字段仍需合法值）。 */
  readonly hostEntry: () => string
  /** 配置变化后通知受管宿主；由组合根接到 Runtime 桥上。 */
  readonly notifyHosts: () => Promise<void>
}

function failure(code: MemoryErrorCode, message: string): MemoryResult {
  return { ok: false, error: { code, message } }
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 服务端体检项映射：字段齐全才展示，缺字段直接丢弃，不把缺口当成通过。 */
function storeChecks(value: unknown): MemoryStoreCheck[] {
  if (!Array.isArray(value)) return []
  return value.flatMap(item => {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.label !== 'string'
      || typeof item.ok !== 'boolean' || typeof item.detail !== 'string') return []
    const level = item.level
    if (level !== 'ok' && level !== 'warn' && level !== 'error') return []
    return [{ id: item.id, label: item.label, ok: item.ok,
      count: typeof item.count === 'number' && Number.isSafeInteger(item.count) ? item.count : 0,
      detail: item.detail, level }]
  })
}

/** 未登记归属只保留可读名与条数：服务端不回传记录正文，桌面也不据此推断项目身份。 */
function unregisteredProjects(value: unknown): MemoryUnregisteredProject[] {
  if (!Array.isArray(value)) return []
  return value.flatMap(item => {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') return []
    return [{ id: item.id, name: item.name,
      records: typeof item.records === 'number' && Number.isSafeInteger(item.records) ? item.records : 0,
      dismissed: item.dismissed === true }]
  })
}

/** 只搬展示所需字段：API 行缺少可选文本时留空，不因缺字段丢掉整条正文。 */
function toReadRecord(value: unknown): MemoryReadRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.content !== 'string') return null
  const text = (item: unknown): string => (typeof item === 'string' ? item : '')
  return { id: value.id, title: text(value.title), type: text(value.type), date: text(value.date),
    topic: text(value.topic), status: text(value.status), content: value.content }
}

/** 画像行只搬展示字段：依据与来源记录随行返回，设置页编辑时按原值带出（失效来源在提交前剔除）。 */
function toProfileRecord(value: unknown): MemoryProfileReadRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.content !== 'string') return null
  const text = (item: unknown): string => (typeof item === 'string' ? item : '')
  const sources = Array.isArray(value.source_record_ids)
    ? value.source_record_ids.filter((item): item is string => typeof item === 'string')
    : []
  return { id: value.id, domain: text(value.domain), scope: text(value.scope), basis: text(value.basis),
    title: text(value.title), content: value.content, source_record_ids: sources }
}

/**
 * 风格行只搬展示字段：要点与逐字原句是给卡片展开用的正文，
 * 缺字段的样本整条丢弃，不用空字符串冒充原句。
 */
function toStyleRecord(value: unknown): MemoryStyleReadRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') return null
  const text = (item: unknown): string => (typeof item === 'string' ? item : '')
  const samples: MemoryStyleSampleRecord[] = []
  if (Array.isArray(value.samples)) {
    for (const item of value.samples) {
      if (!isRecord(item)) continue
      const quote = typeof item.quote === 'string' ? item.quote : ''
      const sourceSession = typeof item.source_session === 'string' ? item.source_session : ''
      const sourceDate = typeof item.source_date === 'string' ? item.source_date : ''
      if (!quote || !sourceSession || !sourceDate) continue
      samples.push({ quote, source_session: sourceSession, source_date: sourceDate })
    }
  }
  return { id: value.id, name: value.name, scene: text(value.scene), points: text(value.points),
    date: text(value.date), samples }
}

type ApiFailure = { code: MemoryErrorCode; message: string }
const toApiFailure = (error: { code: string; message: string }): ApiFailure =>
  ({ code: error.code as MemoryErrorCode, message: error.message })

export class MemoryManager {
  /** 配置版本：任一开关或资源变化都递增，用于让扩展侧丢弃旧会话状态。 */
  private revision = 0
  /** 写入互斥：三种远程写入共用一个标记，避免交叉提交。 */
  private writing = false
  private readonly api = new MemoryRemoteApi()
  readonly provider: MemoryConfigurationProvider = {
    read: hostEntry => this.configuration(hostEntry)
  }

  constructor(private readonly options: MemoryManagerOptions) {}

  /** 读取当前开关；配置不可读时按关闭处理并如实记录，不把故障当作已开启。 */
  private async enabled(): Promise<{ enabled: boolean; notice: string | null }> {
    try {
      return { enabled: (await this.options.store.readMemoryEnabled()).enabled, notice: null }
    } catch {
      return { enabled: false, notice: '本地配置暂时无法读取，本次运行按关闭处理，不会保存开关。' }
    }
  }

  /** 服务器连接：配置缺失或损坏按未配置处理，由调用方给出可操作的原因。 */
  private async connection(): Promise<MemoryApiConnection | null> {
    try { return await this.options.store.readMemoryApi() } catch { return null }
  }

  private async configuration(hostEntry: string): Promise<MemoryHostConfiguration> {
    const state = await this.enabled()
    const registry = await this.projects()
    // 插件停用与用户开关是两层：任一层关闭都不向会话注入；插件层看启动期快照，重启后才变。
    const enabled = state.enabled && !isPluginDisabledAtStartup('memory')
    return managedMemoryConfiguration(hostEntry, enabled, this.revision, registry.projects, registry.unavailable,
      getSessionRoot(), await this.connection())
  }

  /** 写入与读取共用的连接前置检查：未配置时不发起请求，直接给出可操作的错误。 */
  private async readyConnection(): Promise<{ ok: true; connection: MemoryApiConnection } | { ok: false; error: ApiFailure }> {
    const connection = await this.connection()
    if (!isConfiguredConnection(connection)) {
      return { ok: false, error: { code: 'RUNTIME_MISSING',
        message: '未配置记忆服务器连接；请在设置页填写服务器地址与访问令牌。' } }
    }
    return { ok: true, connection }
  }

  /**
   * 启动对齐专用：把记忆库里旧项目归属改判到派生 ID。
   *
   * 权威库在服务器且没有 reassign 端点：远程模式跳过迁移并留 stderr 记录——
   * 旧归属记录仍在服务器，项目改名后旧 ID 的归属按服务器现状保留（已知限制：按项目收窄的检索对改名前的旧记录失配）。
   */
  async reassignProjects(
    pairs: readonly { readonly id: string; readonly name: string; readonly next: string }[]
  ): Promise<{ migrated: number; skipped: number; failed: readonly string[] }> {
    if (pairs.length === 0) return { migrated: 0, skipped: 0, failed: [] }
    const connection = await this.connection()
    if (isConfiguredConnection(connection)) {
      console.error(`[memory] 服务器模式下跳过项目归属迁移（${pairs.length} 项）：服务器库无 reassign 端点，旧归属保持原样。`)
      return { migrated: 0, skipped: pairs.length, failed: [] }
    }
    return { migrated: 0, skipped: pairs.length, failed: [] }
  }

  /**
   * 项目映射用于记录归属与按项目收窄检索：`path` 供工作目录匹配归属，`name` 供会话内选择检索范围。
   * 注册表读不到时置标记，记忆仍可用，只是不标项目、不能按项目收窄。
   */
  private async projects(): Promise<{ projects: { id: string; name: string; path: string }[]; unavailable: boolean }> {
    try {
      const list = await this.options.store.list()
      return { projects: list.projects.map(project => ({ id: project.id, name: project.name, path: project.path })), unavailable: false }
    } catch { return { projects: [], unavailable: true } }
  }

  /**
   * 注册表变更后的服务器登记：只对服务器缺失的项目调用登记端点，重复执行不产生新增。
   *
   * 登记端点按项目名派生 ID 并拒绝同名（`REGISTRY_NAME_TAKEN`），所以先读服务器注册表，
   * 用本地项目名的派生 ID 与服务器 `id`／`derivedId` 比对；命中即视为已登记（含并发写入触发的同名拒绝）。
   * 失败只留 stderr，不阻断项目操作。
   */
  async mirrorProjects(): Promise<void> {
    const registry = await this.projects()
    if (registry.unavailable) return
    const connection = await this.connection()
    if (!isConfiguredConnection(connection)) return
    let known: Set<string>
    try {
      known = new Set((await this.api.registryProjects(connection)).flatMap(project => [project.id, project.derivedId]))
    } catch (error) {
      console.error(`[memory] 服务器项目注册表读取失败：${error instanceof Error ? error.message : String(error)}`)
      return
    }
    for (const project of registry.projects) {
      if (known.has(projectIdForName(project.name))) continue
      try {
        await this.api.registerProject(connection, { name: project.name, paths: [project.path] })
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        // 名称归一后重名（全半角、大小写差异）由服务端拒绝，等价于已登记，不再重复报告
        if (/REGISTRY_NAME_TAKEN/.test(message)) continue
        console.error(`[memory] 项目登记失败（${project.name}）：${message}`)
      }
    }
  }

  /** 状态读取不写任何用户数据；服务器连通性与配置状态分别报告。 */
  async snapshot(): Promise<MemoryResult> {
    const state = await this.enabled()
    const registry = await this.projects()
    const configuration = await this.configuration(this.options.hostEntry())
    return { ok: true, data: {
      enabled: state.enabled,
      activation: 'applied',
      notice: state.notice,
      runtime: {
        state: configuration.available ? 'available' : 'missing',
        pythonVersion: configuration.api.url === '' ? configuration.pythonVersion : null,
        timezoneVersion: configuration.api.url === '' ? configuration.timezoneVersion : null,
        message: configuration.error
      },
      library: await this.inspectServer(configuration)
    } }
  }

  /** 服务器探测：ready 表示连通且令牌有效；不可达与未配置都如实给出原因。体检项只做展示。 */
  private async inspectServer(configuration: MemoryHostConfiguration): Promise<MemorySnapshot['library']> {
    if (!configuration.available) {
      return { state: 'unavailable', path: configuration.api.url, timezone: null, message: configuration.error }
    }
    try {
      const data = await this.api.health(configuration.api)
      const storeInfo = isRecord(data.store) ? data.store : {}
      // 服务端没给体检字段时保持缺省：设置页据此区分「没有体检信息」与「体检全通过」。
      return { state: 'ready', path: configuration.api.url,
        timezone: typeof storeInfo.timezone === 'string' ? storeInfo.timezone : null, message: null,
        ...(data.checks === undefined ? {} : { checks: storeChecks(data.checks) }),
        ...(data.unregistered_projects === undefined ? {} : { unregisteredProjects: unregisteredProjects(data.unregistered_projects) }) }
    } catch (error) {
      return { state: 'unavailable', path: configuration.api.url, timezone: null,
        message: error instanceof Error ? error.message : '远程记忆 API 不可达。' }
    }
  }

  /** 开关保存成功后才生效；随后推进配置版本并让已就绪宿主采纳新配置。 */
  async setEnabled(preference: MemoryPreference): Promise<MemoryResult> {
    try {
      await this.options.store.saveMemoryEnabled(preference)
    } catch (error) {
      return failure('INTERNAL_ERROR', error instanceof Error ? error.message : '记忆开关未保存。')
    }
    this.revision += 1
    return this.settleHosts()
  }

  /** 宿主推送失败只影响当前会话是否已采纳新配置，不掩盖已保存的真相。 */
  private async settleHosts(): Promise<MemoryResult> {
    try {
      await this.options.notifyHosts()
    } catch {
      const snapshot = await this.snapshot()
      return snapshot.ok
        ? { ok: true, data: { ...snapshot.data, activation: 'unconfirmed',
          notice: '配置已保存，但当前会话未确认采纳；重新加载资源后会生效。' } }
        : snapshot
    }
    return this.snapshot()
  }

  /** 连接配置读取：令牌以哨兵回传，页面永不接触真实值；半配置不会落盘——配置只存地址，读取时令牌缺失按未配置处理。 */
  async connectionView(): Promise<MemoryApiConnectionResult> {
    const connection = await this.connection()
    if (!isConfiguredConnection(connection)) {
      return { ok: true, data: { url: '', token: '', configured: false } }
    }
    return { ok: true, data: { url: connection.url, token: MEMORY_API_SECRET_SENTINEL, configured: true } }
  }

  /** 连接配置保存：哨兵表示沿用磁盘上的旧令牌；保存成功即推进版本、推送宿主，并补推项目登记（先登记项目、后配置连接的场景）。 */
  async saveConnection(request: MemoryApiConnectionSaveRequest): Promise<MemoryResult> {
    let token = request.token
    if (token === MEMORY_API_SECRET_SENTINEL) {
      const stored = await this.connection()
      token = stored?.token ?? ''
    }
    try {
      await this.options.store.saveMemoryApi({ url: request.url.trim(), token })
    } catch (error) {
      return failure('INTERNAL_ERROR', error instanceof Error ? error.message : '服务器连接未保存。')
    }
    this.revision += 1
    // 镜像推送失败只留 stderr，不影响保存结果；不等待推送完成再返回。
    void this.mirrorProjects()
    return this.settleHosts()
  }

  /** 连接测试：用表单当前值直接探测服务器，不落盘、不改变运行状态。 */
  async testConnection(request: MemoryApiConnectionSaveRequest): Promise<MemoryApiConnectionTestResult> {
    let token = request.token
    if (token === MEMORY_API_SECRET_SENTINEL) {
      const stored = await this.connection()
      token = stored?.token ?? ''
    }
    const candidate = { url: request.url.trim(), token }
    if (!isConfiguredConnection(candidate)) {
      return { ok: true, data: { state: 'unavailable', message: '地址或令牌不完整：地址须以 http(s) 开头，令牌不能为空。' } }
    }
    try {
      await this.api.health(candidate)
      return { ok: true, data: { state: 'ready', message: null } }
    } catch (error) {
      const mapped = mapApiError(error)
      return { ok: true, data: { state: 'unavailable', message: mapped.message } }
    }
  }

  /**
   * 只读读取记录正文：ID 由调用方给出，逐条经服务器取回。
   * 不写库、不产生标注；不存在的 ID 与网络故障都如实报告，不把它当成空结果。
   */
  async readRecords(ids: readonly string[]): Promise<MemoryReadResult> {
    const ready = await this.readyConnection()
    if (!ready.ok) return { ok: false, error: ready.error }
    try {
      const records = await Promise.all(ids.map(async id => {
        const data = await this.api.readRecord(ready.connection, id)
        return toReadRecord(data.record)
      }))
      if (records.some(record => record === null) || records.length !== ids.length) {
        return { ok: false, error: { code: 'INVALID_RESPONSE', message: '记忆服务器返回的记录与请求不一致。' } }
      }
      return { ok: true, data: { records: records as readonly MemoryReadRecord[] } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    }
  }

  /**
   * 画像读取的唯一实现：`domain` 为空时读全部（设置页列表），否则只读该领域（会话注入卡展开）。
   * 不写库、不产生标注；服务器没有画像时返回空列表，不是失败——「没有画像」与「读不到」必须区分。
   */
  private async loadProfiles(domain: MemoryProfileDomain | null): Promise<MemoryProfileListResult> {
    const ready = await this.readyConnection()
    if (!ready.ok) return { ok: false, error: ready.error }
    try {
      const data = await this.api.profiles(ready.connection, domain)
      const profiles = Array.isArray(data.profiles)
        ? data.profiles.map(toProfileRecord).filter((profile): profile is MemoryProfileReadRecord => profile !== null)
        : []
      return { ok: true, data: { profiles } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    }
  }

  /** 按领域读取画像正文：领域是固定枚举，不提供按 ID、关键词或数量扫描的入口。 */
  async readProfiles(domain: MemoryProfileDomain): Promise<MemoryProfileReadResult> {
    return this.loadProfiles(domain)
  }

  /** 设置页画像列表：读全部画像，不按领域收窄。 */
  async listProfiles(): Promise<MemoryProfileListResult> {
    return this.loadProfiles(null)
  }

  /**
   * 风格读取的唯一实现：`ids` 为空时读全部（设置页列表），否则按 ID 逐条读（会话注入卡与按需复核）。
   * 样本按服务器顺序保留，缺字段的样本整条丢弃；按 ID 读时返回条数与请求不一致不冒充成功。
   */
  private async loadStyles(ids: readonly string[] | null): Promise<MemoryStyleListResult> {
    const ready = await this.readyConnection()
    if (!ready.ok) return { ok: false, error: ready.error }
    try {
      if (ids === null) {
        const data = await this.api.styles(ready.connection)
        const styles = Array.isArray(data.styles)
          ? data.styles.map(toStyleRecord).filter((style): style is MemoryStyleReadRecord => style !== null)
          : []
        return { ok: true, data: { styles } }
      }
      const styles = await Promise.all(ids.map(async id => {
        const data = await this.api.style(ready.connection, id)
        return toStyleRecord(data.style)
      }))
      if (styles.some(style => style === null) || styles.length !== ids.length) {
        return { ok: false, error: { code: 'INVALID_RESPONSE', message: '记忆服务器返回的风格与请求不一致。' } }
      }
      return { ok: true, data: { styles: styles as readonly MemoryStyleReadRecord[] } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    }
  }

  /** 按真实风格 ID 读取要点与全部原句：只供会话内的注入条目展开。 */
  async readStyles(ids: readonly string[]): Promise<MemoryStyleReadResult> {
    return this.loadStyles(ids)
  }

  /** 设置页风格列表：读全部风格与原句样本。 */
  async listStyles(): Promise<MemoryStyleListResult> {
    return this.loadStyles(null)
  }

  /**
   * 保存会话内卡片候选：只接收用户在卡片上改过的条目，经服务器写端点以新增记录替代原记录。
   * 归属按项目注册表匹配 projectPath，拿不到留空（全局记忆）；会话身份由服务器生成（不传 sessionId）。
   */
  async saveCandidates(request: MemorySaveCandidatesRequest): Promise<MemorySaveResult> {
    const ready = await this.readyConnection()
    if (!ready.ok) return { ok: false, error: ready.error }
    if (this.writing) {
      return { ok: false, error: { code: 'BUSY', message: '已有记忆写入正在进行，请等待其真实结果。' } }
    }
    this.writing = true
    try {
      const registry = await this.projects()
      const project = request.projectPath === ''
        ? null
        : registry.projects.find(item => item.path === request.projectPath) ?? null
      const data = await this.api.saveRecords(ready.connection, {
        agent: 'pi-desk',
        records: request.candidates.map(candidate => ({
          type: candidate.type, topic: candidate.topic, content: candidate.content,
          ...(candidate.rule_key === undefined ? {} : { rule_key: candidate.rule_key }),
          ...(candidate.status === undefined ? {} : { status: candidate.status }),
          ...(candidate.source_record_ids === undefined ? {} : { source_record_ids: candidate.source_record_ids }),
          ...(candidate.supersede_record_ids === undefined ? {} : { supersede_record_ids: candidate.supersede_record_ids }),
          ...(candidate.supersession_reason === undefined ? {} : { supersession_reason: candidate.supersession_reason })
        })),
        ...(project === null ? {} : { project: project.id })
      })
      const preview = isRecord(data.preview) ? data.preview : {}
      const newRecords = Array.isArray(preview.new_records) ? preview.new_records : []
      const recordIds = newRecords
        .map(record => (isRecord(record) && typeof record.id === 'string' ? record.id : ''))
        .filter(id => RECORD_ID.test(id))
      // 引擎对完全重复的候选逐条跳过（部分重复时 new_records 少于候选数，提交已成功）；
      // 一条都没写入且没有状态更新才按失败处理。
      if (recordIds.length === 0) {
        return { ok: false, error: { code: 'INVALID_REQUEST', message: '候选与库内记录完全重复，未写入任何内容。' } }
      }
      return { ok: true, data: { savedCount: recordIds.length, recordIds } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    } finally {
      this.writing = false
    }
  }

  /**
   * 保存设置页画像：服务器语义是「新增一条并替换旧条目」，因此保存等于新版本替换旧 ID。
   * 领域与作用域由契约限定；来源记录沿用原条目，已不存在的来源会在提交前剔除，
   * 剔除结果随回执返回，由页面如实告知。写入锁从探测开始持有，避免并发请求交叉提交。
   */
  async saveProfile(request: MemoryProfileSaveRequest): Promise<MemoryProfileSaveResult> {
    if (this.writing) {
      return { ok: false, error: { code: 'BUSY', message: '已有记忆写入正在进行，请等待其真实结果。' } }
    }
    this.writing = true
    try {
      const ready = await this.readyConnection()
      if (!ready.ok) return { ok: false, error: ready.error }
      const sources = await this.existingSources(ready.connection, request.sourceRecordIds)
      if (!sources.ok) return { ok: false, error: sources.error }
      const kept = new Set(sources.ids)
      const droppedSourceIds = request.sourceRecordIds.filter(id => !kept.has(id))
      const data = await this.api.saveProfile(ready.connection, {
        domain: request.domain,
        scope: request.scope,
        basis: request.basis,
        title: request.title,
        content: request.content,
        source_record_ids: sources.ids,
        replace_profile_ids: request.replaceProfileIds
      })
      const preview = isRecord(data.preview) ? data.preview : {}
      // 新画像 ID 与替换目标都在计划预览里；缺失时如实报告「已提交但结果未确认」。
      const newProfile = isRecord(preview.new_profile) ? preview.new_profile : {}
      const profileId = typeof newProfile.id === 'string' ? newProfile.id : ''
      if (!PROFILE_ID.test(profileId)) {
        return { ok: false, error: { code: 'INVALID_RESPONSE',
          message: '画像已在服务器提交，但响应缺少新画像 ID；请重新读取画像列表确认结果。' } }
      }
      const replaced = preview.replace_profile_ids
      if (!Array.isArray(replaced)) {
        return { ok: false, error: { code: 'INVALID_RESPONSE',
          message: '画像已在服务器提交，但响应缺少替换目标；请重新读取画像列表确认结果。' } }
      }
      const replacedIds = replaced.filter((id): id is string => typeof id === 'string' && PROFILE_ID.test(id))
      if (replacedIds.length !== replaced.length) {
        return { ok: false, error: { code: 'INVALID_RESPONSE',
          message: '画像已在服务器提交，但替换目标形态异常；请重新读取画像列表确认结果。' } }
      }
      return { ok: true, data: {
        profileId,
        replacedProfileIds: [...new Set(replacedIds)],
        droppedSourceIds
      } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    } finally {
      this.writing = false
    }
  }

  /**
   * 提交前过滤已失效的来源记录：服务器对任一不存在的来源 ID 都整批拒绝，
   * 而保存入口没有编辑来源的入口，不剔除会让这类画像在页面上永远保存失败。
   * 逐条探测只保留真实存在的记录；读取本身失败（超时、不可达）直接返回错误，不把读取故障当成「来源已失效」。
   */
  private async existingSources(
    connection: MemoryApiConnection,
    ids: readonly string[]
  ): Promise<{ ok: true; ids: string[] } | { ok: false; error: ApiFailure }> {
    const kept: string[] = []
    for (const id of ids) {
      try {
        const data = await this.api.readRecord(connection, id)
        if (isRecord(data.record) && typeof data.record.id === 'string') kept.push(id)
      } catch (error) {
        // 明确的「记录不存在」按来源已失效剔除；其他错误（不可达、令牌）照实失败，不静默丢来源。
        if (/RECORD_NOT_FOUND/.test(error instanceof Error ? error.message : String(error))) continue
        return { ok: false, error: toApiFailure(mapApiError(error)) }
      }
    }
    return { ok: true, ids: kept }
  }

  /**
   * 保存设置页风格：未指定替换且同名时按合并（样本去重追加），
   * 指定 replaceStyleIds（可含本条自身）时按覆盖处理，由服务端引擎在计划阶段判定。
   */
  async saveStyle(request: MemoryStyleSaveRequest): Promise<MemoryStyleSaveResult> {
    const ready = await this.readyConnection()
    if (!ready.ok) return { ok: false, error: ready.error }
    if (this.writing) {
      return { ok: false, error: { code: 'BUSY', message: '已有记忆写入正在进行，请等待其真实结果。' } }
    }
    this.writing = true
    try {
      const styles = request.styles.map(item => ({
        name: item.name, scene: item.scene, points: item.points,
        samples: item.samples.map(sample => ({
          quote: sample.quote, source_session: sample.sourceSession, source_date: sample.sourceDate
        })),
        ...(item.replaceStyleIds.length === 0 ? {} : { replace_style_ids: item.replaceStyleIds })
      }))
      const data = await this.api.saveStyles(ready.connection, { styles, agent: 'pi-desk' })
      const committed = isRecord(data.committed) ? data.committed : {}
      const idList = (value: unknown): readonly string[] | null => (Array.isArray(value)
        && value.every(id => typeof id === 'string') ? value as readonly string[] : null)
      const newIds = idList(committed.new_style_ids)
      const mergedIds = idList(committed.merged_style_ids)
      const replacedIds = idList(committed.replaced_style_ids)
      if (newIds === null || mergedIds === null || replacedIds === null) {
        return { ok: false, error: { code: 'INVALID_RESPONSE', message: '记忆服务器提交回执缺少风格 ID。' } }
      }
      return { ok: true, data: { newStyleIds: newIds, mergedStyleIds: mergedIds, replacedStyleIds: replacedIds } }
    } catch (error) {
      return { ok: false, error: toApiFailure(mapApiError(error)) }
    } finally {
      this.writing = false
    }
  }
}
