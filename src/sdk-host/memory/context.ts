/** 用户级记忆的分支开关、请求租约、项目范围与读后标注提醒；不预取记忆正文。 */
import { resolve } from 'node:path'
import type { ExtensionContext } from '@earendil-works/pi-coding-agent'
import { array, domain, object, text } from './engine'
import type { Domain, JsonObject, MemoryConfig } from './engine'
import { createMemoryEngine } from './remote-engine'
import type { RemoteMemoryEngine } from './remote-engine'

export const CONTROL_TYPE = 'pi-memory.control.v1'
interface State {
  cwd: string
  sessionId: string
  /** 会话内 `/memory off|on` 的记录；全局关闭时不影响它自身的值。 */
  sessionEnabled: boolean
  /** 全局开关与会话控制同时成立才生效，是各项拦截与状态报告的唯一依据。 */
  enabled: boolean
  closed: boolean
  controller: AbortController
  /** 创建该状态的桌面配置版本；版本变化时整个状态与缓存作废。 */
  hostRevision: number
  /** 本会话已读原文但尚未标注的记录 ID：读后提醒的数据源；标注提交或会话更换后清除对应项。 */
  readUnreinforced?: string[] | undefined
}

export interface Lease {
  signal: AbortSignal
  state: State
  assert(): void
}

/** 历史项目画像保留来源但不自动升格；全局和明确领域的偏好才进入查询结果。 */
export function applicableProfiles(result: JsonObject, requested: Domain, selected: Domain[]): JsonObject {
  let excluded = 0
  const profiles = array(result.profiles, '画像列表').map(value => {
    const row = object(value, '画像')
    if (domain(row.domain) !== requested) throw new Error('引擎返回了其他领域画像')
    text(row.id, '画像 ID'); text(row.title, '画像标题'); text(row.content, '画像正文')
    const scope = text(row.scope, '画像作用域')
    if (scope !== 'global' && !selected.some(item => scope === `domain:${item}`)) { excluded += 1; return null }
    return { ...row, lifecycle: 'current_profile', source: { file: `profile/${requested}.md`, id: row.id } }
  }).filter(value => value !== null)
  return { memory_scope: 'global', domain: requested, applicable_domains: selected, profiles, excluded_by_scope: excluded }
}

/** 路径归一：统一分隔符并去掉尾部斜杠；仅在不区分大小写的平台折叠大小写。 */
function normalizeProjectPath(value: string): string {
  const normalized = value.replace(/\\/g, '/').replace(/\/+$/, '')
  return process.platform === 'win32' || process.platform === 'darwin' ? normalized.toLowerCase() : normalized
}

/** 会话工作目录对应的项目归属：取注册表里最长的路径前缀；未登记返回 null，不按目录名推测。
 * 取样模块同样用它判定会话归属，避免在主进程提示与扩展里各写一份路径比较。 */
export function resolveProjectId(projects: readonly { id: string; name: string; path: string }[], cwd: string): string | null {
  const target = normalizeProjectPath(cwd)
  let matched: { id: string; length: number } | null = null
  for (const project of projects) {
    const base = normalizeProjectPath(project.path)
    if (!base || (target !== base && !target.startsWith(`${base}/`))) continue
    if (matched === null || base.length > matched.length) matched = { id: project.id, length: base.length }
  }
  return matched === null ? null : matched.id
}

/**
 * 会话内指定的检索范围：按 UUID 或项目名称精确匹配注册表，不做前缀、模糊或目录名推测。
 * 名称比较在不区分大小写的平台折叠大小写；重名与未登记都返回 null，由调用方报错并列出可选项目。
 */
export function resolveProjectTarget(
  projects: readonly { id: string; name: string; path: string }[], value: string
): { id: string; name: string } | null {
  const wanted = value.trim()
  if (!wanted) return null
  const byId = projects.find(project => project.id === wanted)
  if (byId !== undefined) return { id: byId.id, name: byId.name }
  const fold = (item: string): string => (process.platform === 'win32' || process.platform === 'darwin' ? item.toLowerCase() : item)
  const matches = projects.filter(project => fold(project.name) === fold(wanted))
  const only = matches[0]
  return matches.length === 1 && only !== undefined ? { id: only.id, name: only.name } : null
}

export class MemoryRuntime {
  private readonly states = new WeakMap<ExtensionContext['sessionManager'], State>()
  /** 同一实例不并发保存；跨宿主并发由服务器协调。 */
  private saving = false
  config: MemoryConfig
  engine: RemoteMemoryEngine
  constructor(config: MemoryConfig, engine: RemoteMemoryEngine) { this.config = config; this.engine = engine }

  /** 当前会话的项目归属；保存时写入记录，也用于 `scope=current-project` 的范围解析。 */
  projectId(cwd: string): string | null { return resolveProjectId(this.config.projects, cwd) }

  /** 当前项目的 id 与名称：供状态查询展示与检索范围核对；未登记返回 null，不按目录名推测。 */
  private currentProject(cwd: string): { id: string; name: string } | null {
    const id = this.projectId(cwd)
    return id === null ? null : resolveProjectTarget(this.config.projects, id)
  }

  /**
   * 采纳桌面推送的新配置。
   * 只替换配置与引擎（更新服务器连接）；已进入执行的操作不被强杀，其租约因版本变化在下一次 assert 失效。
   */
  updateHost(config: MemoryConfig): void {
    this.config = config
    this.engine = createMemoryEngine(config)
  }

  private state(ctx: ExtensionContext): State {
    const manager = ctx.sessionManager
    let state = this.states.get(manager)
    const cwd = resolve(ctx.cwd)
    const sessionId = manager.getSessionId()
    if (state && (state.cwd !== cwd || state.sessionId !== sessionId
      || state.hostRevision !== this.config.revision)) {
      state.closed = true
      state.controller.abort()
      state = undefined
    }
    if (!state) {
      let sessionEnabled = true
      for (const entry of manager.getBranch()) {
        if (entry.type !== 'custom' || entry.customType !== CONTROL_TYPE) continue
        const data = entry.data as { version?: unknown; cwd?: unknown; enabled?: unknown } | undefined
        if (data?.version === 1 && data.cwd === cwd && typeof data.enabled === 'boolean') sessionEnabled = data.enabled
      }
      // 桌面全局关闭是权威的：会话内“开启”不能把它重新打开。
      state = { cwd, sessionId, sessionEnabled, enabled: this.config.hostEnabled && sessionEnabled,
        closed: false, controller: new AbortController(), hostRevision: this.config.revision }
      this.states.set(manager, state)
    }
    return state
  }

  reset(ctx: ExtensionContext): void {
    const old = this.states.get(ctx.sessionManager)
    if (old) { old.closed = true; old.controller.abort() }
    this.states.delete(ctx.sessionManager)
    this.state(ctx)
  }

  shutdown(ctx: ExtensionContext): void {
    const state = this.states.get(ctx.sessionManager)
    if (state) { state.closed = true; state.controller.abort() }
  }

  /** 停用原因是用户开关：恢复动作只有一条，不区分成因。 */
  private disabledMessage(): string {
    return '记忆已停用；先由用户明确恢复记忆'
  }

  /** 记录本会话已读原文但未标注的 ID：去重保序，供 memory_read 回执的读后提醒使用。 */
  markRead(state: State, ids: readonly string[]): void {
    const known = new Set(state.readUnreinforced ?? [])
    for (const id of ids) known.add(id)
    state.readUnreinforced = [...known]
  }

  /** 标注事件真实提交后清除对应项；结果未确认时保留，宁可多提醒一次。 */
  markReinforced(state: State, ids: readonly string[]): void {
    const removed = new Set(ids)
    state.readUnreinforced = (state.readUnreinforced ?? []).filter(id => !removed.has(id))
  }

  /** 读后提醒：读过且未标注时展示最近 8 条 ID，随 memory_read 结果返回，避免改动系统提示前缀。 */
  reinforceReminder(state: State): string | null {
    const ids = state.readUnreinforced ?? []
    if (!ids.length) return null
    const shown = ids.slice(-8)
    const suffix = ids.length > shown.length ? ` 等 ${ids.length} 条` : ''
    return `本会话已读取但未标注的记忆：${shown.join('、')}${suffix}；其中实际影响任务结论的可按 ID 用 memory_reinforce 标注，读取本身不是标注理由。`
  }

  lease(ctx: ExtensionContext, signal?: AbortSignal, allowDisabled = false): Lease {
    const manager = ctx.sessionManager
    const state = this.state(ctx)
    const operationSignal = signal ?? ctx.signal
    const combined = AbortSignal.any(operationSignal ? [state.controller.signal, operationSignal] : [state.controller.signal])
    const assert = (): void => {
      if (state.closed || combined.aborted || this.states.get(manager) !== state
        || manager.getSessionId() !== state.sessionId || resolve(ctx.cwd) !== state.cwd) {
        throw new Error('记忆操作所属会话／分支已变化或取消，旧结果和确认失效')
      }
      if (!allowDisabled && !state.enabled) throw new Error(this.disabledMessage())
    }
    assert()
    return { signal: combined, state, assert }
  }

  beginSave(lease: Lease): () => void {
    lease.assert()
    if (this.saving) throw new Error('已有记忆保存正在处理，请等待其真实结果')
    this.saving = true
    return () => { this.saving = false }
  }

  control(ctx: ExtensionContext, action: 'on' | 'off' | 'refresh', append: (data: JsonObject) => void): JsonObject {
    if (!['on', 'off', 'refresh'].includes(action)) throw new Error('记忆控制动作无效')
    if (action !== 'refresh') append({ version: 1, cwd: resolve(ctx.cwd), enabled: action === 'on' })
    this.reset(ctx)
    return this.status(ctx)
  }

  status(ctx: ExtensionContext): JsonObject {
    const state = this.state(ctx)
    return { enabled: state.enabled && !state.closed, global_enabled: this.config.hostEnabled,
      disabled_by: state.enabled && !state.closed ? null : 'user',
      session_enabled: state.sessionEnabled,
      memory_scope: 'global', session_id: state.sessionId,
      store: this.engine.store,
      available: this.config.available, unavailable_reason: this.config.unavailableReason,
      config_revision: this.config.revision, projects_unavailable: this.config.projectsUnavailable,
      projects: this.config.projects.map(project => ({ id: project.id, name: project.name })),
      current_project: this.currentProject(state.cwd),
      saving: this.saving,
      approval_boundary: '仅覆盖 pi-memory 写入通道；不是全局文件沙箱',
      commands: '/memory status | off | on | refresh', maintenance: '不自动初始化、保存、重建词项或迁移' }
  }
}

/** 摘要读取只做形状判断，缺字段时给占位，不编造计数。 */
function record(value: unknown): JsonObject | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : null
}

/** 只报告当前连接、开关与项目，不把工具查询误报成背景注入。 */
export function statusSummary(data: JsonObject): string {
  const enabled = data.enabled === true
  const head = enabled
    ? `记忆 已启用（${data.global_enabled === true ? '全局开启' : '全局关闭'} · ${data.session_enabled === true ? '会话内开启' : '会话内关闭'}）`
    : `记忆 已停用（${data.disabled_by === 'user' ? '用户开关' : '原因未说明'}）`
  const store = typeof data.store === 'string' ? data.store.split(/[\\/]/).filter(Boolean).slice(-2).join('/') : '库路径未知'
  const revision = typeof data.config_revision === 'number' ? ` · 配置版本 ${data.config_revision}` : ''
  const project = record(data.current_project)
  const registered = Array.isArray(data.projects) ? data.projects.length : 0
  const projectLine = data.projects_unavailable === true ? `当前项目 注册表不可读（登记 ${registered} 项）`
    : project === null ? `当前项目 未识别（登记 ${registered} 项）`
    : `当前项目 ${typeof project.name === 'string' ? project.name : '未命名'}（登记 ${registered} 项）`
  const lines = [head, `库 ${store}${revision}`, projectLine]
  lines.push('明细 /memory status json')
  return lines.join('\n')
}
