/** 记忆引擎的本地协议适配与配置加载；不提供 shell、初始化、迁移、维护或外部计划提交入口。`MemoryEngineLike` 是本地与远程（`remote-engine.ts`）实现的共同方法面。 */
import { spawn } from 'node:child_process'
import { lstat, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fingerprint, missing, readText } from './files.ts'

export const DOMAINS = ['communication', 'coding', 'learning', 'workflow'] as const
export type Domain = typeof DOMAINS[number]
export type SearchMode = 'auto' | 'records' | 'recent' | 'historical' | 'month'
export type JsonObject = Record<string, unknown>
/** 服务器记忆 API 连接：桌面配置下发，令牌随宿主配置注入，不进仓库代码。 */
export interface MemoryApiConfig { url: string; token: string }
export interface MemoryConfig {
  python: string
  engine: string
  store: string
  profileDomains: Domain[]
  /** 桌面传入的配置版本；变化后旧会话状态与缓存整个作废。 */
  revision: number
  /** 是否由桌面显式提供受管运行环境；是则不探测宿主 cwd、系统 PATH 或项目虚拟环境。 */
  managed: boolean
  /** 全局启用开关；桌面缺省关闭，独立 CLI 缺省开启。 */
  hostEnabled: boolean
  /** 宿主按执行模式关闭；此时 hostEnabled 为 false，但用户开关并未改动。 */
  hostDisabledByMode: boolean
  /** 受管运行环境是否完整可用；不可用时读取与保存都明确失败，不回退其他解释器。 */
  available: boolean
  unavailableReason: string | null
  /** 桌面下发的服务器记忆 API 连接；非空时引擎走远程实现，本地引擎只服务独立 CLI。 */
  api: MemoryApiConfig | null
  /** 随包 IANA 时区目录；仅本地路径需要，远程模式下不用。 */
  tzdata: string | null
  pythonVersion: string | null
  timezoneVersion: string | null
  /** 项目注册表映射；独立 CLI 为空，保存时项目归属留空，也不能按项目收窄。 */
  projects: readonly { id: string; name: string; path: string }[]
  /** 桌面项目注册表本次读取失败；仅用于状态报告，不改变检索范围。 */
  projectsUnavailable: boolean
  /** 宿主注入的会话根（本产品会话 JSONL 的父目录）；独立 CLI 没有该值，风格取样明确报错不回退。 */
  sessions: string | null
}
/** 桌面显式配置；结构由 host.ts 校验，这里只声明引擎需要的最小字段。 */
export interface ManagedHostConfig {
  revision: number
  enabled: boolean
  /** 宿主按执行模式关闭，而不是用户关掉了开关。 */
  disabledByMode: boolean
  available: boolean
  store: string
  engine: string
  python: string
  /** 服务器记忆 API 连接；桌面宿主必填，远程模式是唯一权威路径。 */
  api: MemoryApiConfig
  tzdata: string | null
  pythonVersion: string | null
  timezoneVersion: string | null
  projects: readonly { id: string; path: string }[]
  projectsUnavailable: boolean
  /** 会话根绝对路径；风格取样只读这一处，不探测宿主 cwd 或工作目录。 */
  sessions: string
  error: string | null
}
export interface GeneratedPlan {
  readonly id: string
  readonly operation: 'save' | 'profile' | 'style'
  readonly raw: JsonObject
  readonly preview: JsonObject
  readonly engineSha256: string
}
/** 库变更序号与由它派生的画像缓存键；两者必须成对使用，否则复核到的不是同一份库状态。 */
export interface ProfileSignature {
  readonly version: number
  readonly signature: string
}
const MAX_OUTPUT = 2_097_152
const MAX_INPUT = 262_144
const PLAN_ID = /^s_[0-9A-HJKMNP-TV-Z]{26}$/
const RECORD_ID = /^m_[0-9A-HJKMNP-TV-Z]{26}$/
/** 风格资产用独立前缀：`t_` 与记录、画像、计划 ID 不通用。 */
const STYLE_ID = /^t_[0-9A-HJKMNP-TV-Z]{26}$/
const READ_TIMEOUT = 30_000
/** 画像缓存键查询与常驻段共用短片预算：库忙或卡住时按段降级，不拖住整次请求。 */
const STATUS_TIMEOUT = 3_000
/** 权威数据只有一份库文件；宿主传入的 store 仍是目录，由引擎定位库。 */
const STORE_FILE = 'memory.db'
const PLAN_VERSION = 4

export function object(value: unknown, label = '对象'): JsonObject {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label}格式无效`)
  return value as JsonObject
}
export function array(value: unknown, label = '数组'): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${label}格式无效`)
  return value
}
export function text(value: unknown, label = '文本'): string {
  if (typeof value !== 'string') throw new Error(`${label}格式无效`)
  return value
}
export function domain(value: unknown): Domain {
  if (!DOMAINS.includes(value as Domain)) throw new Error('画像领域必须为 communication/coding/learning/workflow')
  return value as Domain
}
export function domains(value: unknown): Domain[] {
  return [...new Set(array(value, '画像领域').map(domain))]
}
export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Python 解释器动态探测链：
 * 1. 显式环境变量 PYTHON 或 PI_PYTHON；
 * 2. 传入目录（缺省为宿主 cwd）下的虚拟环境，不代表业务项目身份；
 * 3. 系统 PATH 中的全局解释器（POSIX 优先 python3，Windows 优先 python）。
 */
export async function detectPython(hostDirectory?: string): Promise<string> {
  const envPython = process.env.PI_PYTHON || process.env.PYTHON
  if (envPython && envPython.trim()) return envPython.trim()

  if (hostDirectory) {
    const isWin = process.platform === 'win32'
    const venvCandidate = isWin
      ? join(hostDirectory, '.venv', 'Scripts', 'python.exe')
      : join(hostDirectory, '.venv', 'bin', 'python')
    try {
      const info = await lstat(venvCandidate)
      if (info.isFile()) return venvCandidate
    } catch {}
  }

  return process.platform === 'win32' ? 'python' : 'python3'
}

/**
 * 引擎脚本动态定位链：
 * 1. 显式配置路径；
 * 2. 同一资源树内相对寻址：../../skills/memory/scripts/memory_store.py
 * 3. 同一资源树内备选寻址：../../skills/memory-skill/memory/scripts/memory_store.py
 * 4. 全局用户技能路径回退：~/.agents/skills/...
 */
export async function detectEngine(configured?: string): Promise<string> {
  if (configured && configured.trim()) {
    try {
      const abs = resolve(configured.trim())
      if ((await lstat(abs)).isFile()) return abs
    } catch {}
  }

  const candidates = [
    fileURLToPath(new URL('../../skills/memory/scripts/memory_store.py', import.meta.url)),
    fileURLToPath(new URL('../../skills/memory-skill/memory/scripts/memory_store.py', import.meta.url)),
    join(homedir(), '.agents', 'skills', 'memory', 'scripts', 'memory_store.py'),
    join(homedir(), '.agents', 'skills', 'memory-skill', 'memory', 'scripts', 'memory_store.py')
  ]

  for (const candidate of candidates) {
    try {
      const info = await lstat(candidate)
      if (info.isFile()) return candidate
    } catch {}
  }

  return fileURLToPath(new URL('../../skills/memory/scripts/memory_store.py', import.meta.url))
}

/**
 * 加载记忆配置。
 * 桌面传入受管配置时只采纳它，不做任何解释器与脚本探测；
 * 无桌面通道时保留独立 CLI 的探测行为。两边都只从入口旁 config.json 取画像领域。
 */
export async function loadConfig(host?: ManagedHostConfig): Promise<MemoryConfig> {
  let data: JsonObject = {}
  try {
    const configPath = fileURLToPath(new URL('./config.json', import.meta.url))
    data = object(JSON.parse(await readText(configPath, 65_536)), '配置')
  } catch (error) {
    if (!missing(error)) throw error
    // 零配置：允许 config.json 不存在
  }

  // 桌面宿主不下发 profileDomains（配置契约无此字段，产品扩展目录也不带 config.json），
  // 零配置即四域：只取两域会让 coding/learning 的现有画像永不进入背景。
  const rawDomains = Array.isArray(data.profileDomains)
    ? data.profileDomains
    : ['communication', 'coding', 'learning', 'workflow']
  const profileDomains = domains(rawDomains)

  if (host !== undefined) {
    return { python: host.python, engine: host.engine, store: host.store, profileDomains,
      revision: host.revision, managed: true, hostEnabled: host.enabled, hostDisabledByMode: host.disabledByMode,
      available: host.available,
      unavailableReason: host.error, api: host.api, tzdata: host.tzdata, pythonVersion: host.pythonVersion,
      timezoneVersion: host.timezoneVersion, projects: host.projects,
      projectsUnavailable: host.projectsUnavailable, sessions: host.sessions }
  }

  const rawPython = typeof data.python === 'string' && data.python.trim() ? data.python.trim() : undefined
  const rawEngine = typeof data.engine === 'string' && data.engine.trim() ? data.engine.trim() : undefined
  const python = rawPython || await detectPython(process.cwd())
  const engine = await detectEngine(rawEngine)
  return { python, engine, store: join(homedir(), '.agents', 'memory-store'), profileDomains,
    revision: 0, managed: false, hostEnabled: true, hostDisabledByMode: false, available: true, unavailableReason: null,
    api: null, tzdata: null, pythonVersion: null, timezoneVersion: null, projects: [], projectsUnavailable: false,
    sessions: null }
}

/**
 * 本地与远程引擎的共同方法面：调用方（context.ts / tools.ts）只依赖它，不感知实现。
 * 远程实现额外提供 resident / saveViaApi / styleSaveViaApi（服务器端结算与直接提交），
 * 本地引擎没有对应物——本地常驻装配在 context.ts、本地写入走 plan→commit。
 */
export interface MemoryEngineLike {
  readonly store: string
  hasStore(): Promise<boolean>
  requireStore(): Promise<void>
  storeVersion(signal?: AbortSignal): Promise<number>
  profileSignature(selected: Domain[], signal?: AbortSignal): Promise<ProfileSignature>
  status(signal?: AbortSignal): Promise<JsonObject>
  profiles(selected: Domain, signal?: AbortSignal): Promise<JsonObject>
  rules(query: string, offset: number, limit: number, project: string | null, signal?: AbortSignal): Promise<JsonObject>
  recentNotes(project: string, dateFrom: string, limit: number, signal?: AbortSignal): Promise<JsonObject>
  search(query: string, mode: SearchMode, month: string | undefined,
    offset: number, limit: number, project: string | null, signal?: AbortSignal): Promise<JsonObject>
  read(ids: string[], signal?: AbortSignal): Promise<JsonObject>
  styles(signal?: AbortSignal): Promise<JsonObject>
  styleRead(ids: string[], signal?: AbortSignal): Promise<JsonObject>
  styleExclusions(signal?: AbortSignal): Promise<JsonObject>
  reinforce(ids: string[], sessionId: string, beforeSpawn: () => void): Promise<JsonObject>
  plan(operation: 'save' | 'profile' | 'style', input: JsonObject, signal?: AbortSignal): Promise<GeneratedPlan>
  assertPlan(plan: GeneratedPlan): Promise<void>
  commit(plan: GeneratedPlan, stillCurrent: () => void): Promise<JsonObject>
  /** 仅远程引擎：服务器端已结算的常驻装配。 */
  resident?(project: string | null, signal?: AbortSignal): Promise<JsonObject>
  /** 仅远程引擎：经服务器写端点直接提交（服务端执行 plan→commit）。 */
  saveViaApi?(input: JsonObject, signal?: AbortSignal): Promise<JsonObject>
  styleSaveViaApi?(input: JsonObject, signal?: AbortSignal): Promise<JsonObject>
  profileSaveViaApi?(input: JsonObject, signal?: AbortSignal): Promise<JsonObject>
  /** 仅远程引擎：删除指定记录（服务端执行 plan→commit）；本地引擎没有该命令，独立 CLI 直接用 python CLI 的 `plan delete`（TS 侧 plan 类型不含 delete）。 */
  deleteViaApi?(ids: string[], signal?: AbortSignal): Promise<JsonObject>
}

export class MemoryEngine implements MemoryEngineLike {
  readonly store: string
  constructor(readonly config: MemoryConfig) { this.store = config.store }

  /** 受管环境不可用时只报告原因，不用其他解释器代替。 */
  private requireAvailable(): void {
    if (!this.config.available) throw new Error(this.config.unavailableReason ?? '受管记忆运行环境不可用')
  }

  /** 检查用户级记忆库目录与库文件是否存在；缺库时不自建、不迁移。 */
  async hasStore(): Promise<boolean> {
    try {
      const info = await lstat(this.store)
      if (!info.isDirectory()) throw new Error('全局记忆库根不是目录')
    } catch (error) {
      if (missing(error)) return false
      throw error
    }
    try {
      const database = await lstat(join(this.store, STORE_FILE))
      return database.isFile()
    } catch (error) {
      if (missing(error)) return false
      throw error
    }
  }

  /** 与引擎边界保持一致：用户库及其内部组件均不接受符号链接。 */
  private async storePath(parts: string[]): Promise<string> {
    let path = this.store
    for (const part of [null, ...parts]) {
      if (part !== null) path = join(path, part)
      const info = await lstat(path)
      if (info.isSymbolicLink()) throw new Error(`记忆库不允许符号链接：${path}`)
    }
    return path
  }

  async requireStore(): Promise<void> {
    try {
      const root = await this.storePath([])
      if (!(await lstat(root)).isDirectory()) throw new Error('记忆库根不是目录')
    } catch (error) {
      if (missing(error)) throw new Error('用户级记忆库不存在；未初始化')
      throw error
    }
    try {
      const database = await lstat(await this.storePath([STORE_FILE]))
      if (!database.isFile()) throw new Error('记忆库文件不是普通文件')
    } catch (error) {
      if (missing(error)) throw new Error('记忆库文件缺失；未自动创建或迁移')
      throw error
    }
  }

  /** 库变更序号：`status.change_seq` 随写入递增，`store_version` 是 schema 版本（常量），不能用来判断变化。 */
  async storeVersion(signal?: AbortSignal): Promise<number> {
    await this.requireStore()
    const status = await this.run(['status'], undefined, signal, false, undefined, STATUS_TIMEOUT)
    const version = status.change_seq
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) throw new Error('记忆库变更序号无效')
    return version
  }

  /**
   * 画像与风格共用的缓存键：库变更序号 + 领域集合指纹。
   * 版本号一并返回，供调用方拿本次读取响应的 `store_version` 直接复核，不再为复核多起一次引擎。
   */
  async profileSignature(selected: Domain[], signal?: AbortSignal): Promise<ProfileSignature> {
    const version = await this.storeVersion(signal)
    return { version, signature: fingerprint(JSON.stringify([version, [...selected].sort()])) }
  }

  /** 固定参数数组启动现有脚本；-I/-B 避免项目 Python 路径和字节码缓存。 */
  private async run(args: string[], input?: unknown, signal?: AbortSignal, committing: boolean | 'statistics' = false,
    beforeSpawn?: () => void, readTimeout = READ_TIMEOUT): Promise<JsonObject> {
    this.requireAvailable()
    await this.requireStore()
    beforeSpawn?.()
    if (signal?.aborted) throw new Error('记忆操作已取消，未提交')
    const body = input === undefined ? '' : JSON.stringify(input)
    if (Buffer.byteLength(body) > MAX_INPUT) throw new Error('候选超过输入上限，未截断或提交')
    return new Promise((resolveResult, reject) => {
      const pinned = this.config.tzdata === null ? [] : ['--tzdata', this.config.tzdata]
      const child = spawn(this.config.python, ['-I', '-B', this.config.engine,
        ...pinned, '--store', this.config.store, ...args], {
        cwd: homedir(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true
      })
      const output: Buffer[] = []
      let size = 0
      let stderr = ''
      let problem: Error | undefined
      let done = false
      let timer: ReturnType<typeof setTimeout> | undefined
      const stop = (message: string): void => {
        problem ??= new Error(message)
        // 权威提交与标注事件写入开始后不强杀、不重试；取消不等于撤销。
        if (!committing) child.kill()
      }
      const abort = (): void => stop('记忆操作已取消，未提交')
      if (!committing) {
        signal?.addEventListener('abort', abort, { once: true })
        timer = setTimeout(() => stop('记忆引擎等待超时；未自动重试或恢复'), readTimeout)
        if (signal?.aborted) abort()
      }
      const finish = (error?: Error, result?: JsonObject): void => {
        if (done) return
        done = true
        if (timer) clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
        if (error) reject(error)
        else resolveResult(result!)
      }
      child.on('error', error => finish(new Error(`无法启动既有记忆引擎：${error.message}`)))
      child.stdout.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size <= MAX_OUTPUT) output.push(chunk)
        else stop('记忆引擎输出超过上限，未将截断结果当作完整数据')
      })
      child.stderr.on('data', (chunk: Buffer) => { stderr = (stderr + chunk.toString('utf8')).slice(0, 8_192) })
      child.stdin.on('error', error => { problem ??= new Error(`无法发送完整候选：${error.message}`) })
      child.on('close', code => {
        const unknown = committing === 'statistics'
          ? '；标注提交结果未确认，未自动重试或改写权威记忆'
          : committing ? '；提交结果未确认，不得自动重试，需先读取实际记忆状态' : ''
        if (problem) { finish(new Error(problem.message + unknown)); return }
        try {
          const response = object(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(output))), '引擎响应')
          if (response.ok !== true || code !== 0) {
            const error = object(response.error ?? {}, '引擎错误')
            throw new Error(`${String(error.type ?? 'ENGINE_ERROR')}：${String(error.message ?? (stderr || `exit ${code}`))}`)
          }
          finish(undefined, object(response.data, '引擎数据'))
        } catch (error) { finish(new Error(`记忆引擎失败：${errorText(error)}${unknown}`)) }
      })
      child.stdin.end(body)
    })
  }

  status(signal?: AbortSignal): Promise<JsonObject> { return this.run(['status'], undefined, signal) }
  profiles(selected: Domain, signal?: AbortSignal): Promise<JsonObject> {
    return this.run(['profiles', '--domain', selected], undefined, signal)
  }
  rules(query: string, offset: number, limit: number, project: string | null, signal?: AbortSignal): Promise<JsonObject> {
    const args = ['rules', '--query', query, '--offset', String(offset), '--limit', String(limit)]
    if (project !== null) args.push('--project', project)
    return this.run(args, undefined, signal)
  }
  /** 当前项目近况：`status=active` 的非规则类记录按日期倒序取有限条，不经词法筛选，也不参与常驻去重。 */
  recentNotes(project: string, dateFrom: string, limit: number, signal?: AbortSignal): Promise<JsonObject> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(project)) throw new Error('近况查询的项目归属无效')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) throw new Error('近况查询的起始日期无效')
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 10) throw new Error('近况查询条数无效')
    return this.run(['project-notes', '--project', project, '--date-from', dateFrom, '--limit', String(limit)], undefined, signal)
  }
  /** 全局召回走独立协议，旧 search 的近期默认不随部署前后的工具定义悄悄改变。 */
  search(query: string, mode: SearchMode, month: string | undefined,
    offset: number, limit: number, project: string | null, signal?: AbortSignal): Promise<JsonObject> {
    if (!['auto', 'records', 'recent', 'historical', 'month'].includes(mode)) throw new Error('检索模式无效')
    const args = ['recall', '--query', query, '--mode', mode, '--offset', String(offset), '--limit', String(limit)]
    // 收窄范围时明确下发项目：引擎把无归属的通用记录一并保留，空值表示不收窄。
    if (project !== null) args.push('--project', project)
    if (mode === 'month') {
      if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('按月搜索必须明确 YYYY-MM')
      args.push('--month', month)
    } else if (month !== undefined) throw new Error('非按月模式不接受 month，未扩大范围')
    return this.run(args, undefined, signal)
  }
  read(ids: string[], signal?: AbortSignal): Promise<JsonObject> {
    if (!ids.length || ids.length > 50 || ids.some(id => !RECORD_ID.test(id))) throw new Error('原文读取必须指定 1..50 个真实日记 ID')
    return this.run(['read', ...ids], undefined, signal)
  }
  /** 风格库列表：不进词法检索与月摘要；要点与原句由扩展注入背景，本方法只做分页读取。 */
  styles(signal?: AbortSignal): Promise<JsonObject> { return this.run(['styles'], undefined, signal) }
  styleRead(ids: string[], signal?: AbortSignal): Promise<JsonObject> {
    if (!ids.length || ids.length > 10 || new Set(ids).size !== ids.length
      || ids.some(id => !STYLE_ID.test(id))) throw new Error('风格读取必须指定 1..10 个真实风格 ID')
    return this.run(['style-read', ...ids], undefined, signal)
  }
  /** 已被用户删除的原句：取样去重时与库内样本合并，不进入背景注入。 */
  styleExclusions(signal?: AbortSignal): Promise<JsonObject> {
    return this.run(['style-exclusions'], undefined, signal)
  }

  /**
   * 先取当前库变更序号再写标注；引擎按同一序号校验，写入前变化则拒绝，不自动重试。
   * 必须用 `change_seq`：`status` 的 `store_version` 是 schema 版本常量，拿它当并发标记会导致标注永远被拒。
   */
  async reinforce(ids: string[], sessionId: string, beforeSpawn: () => void): Promise<JsonObject> {
    if (!ids.length || ids.length > 50 || ids.some(id => !RECORD_ID.test(id))
      || !sessionId.trim() || sessionId.length > 512) throw new Error('标注的记录或会话身份无效')
    const status = await this.status()
    const version = status.change_seq
    if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0) throw new Error('记忆库变更序号无效')
    return this.run(['reinforce', '--input', '-'], {
      ids: [...new Set(ids)], session_id: sessionId, store_version: String(version)
    }, undefined, 'statistics', beforeSpawn)
  }

  async plan(operation: 'save' | 'profile' | 'style', input: JsonObject, signal?: AbortSignal): Promise<GeneratedPlan> {
    const engineSha256 = fingerprint(await readText(await realpath(this.config.engine)))
    const preview = await this.run(['plan', operation, '--input', '-'], input, signal)
    const id = text(preview.plan_id, '实际计划 ID')
    if (!PLAN_ID.test(id)) throw new Error('引擎返回非法计划 ID')
    const raw = object(await this.run(['plan-show', '--plan-id', id], undefined, signal), '计划')
    if (raw.plan_version !== PLAN_VERSION || raw.memory_scope !== 'global' || raw.plan_id !== id || raw.operation !== operation
      || preview.plan_version !== PLAN_VERSION || preview.memory_scope !== 'global' || preview.operation !== operation) throw new Error('计划协议或身份不一致，禁止提交')
    const payload = object(raw.payload, '计划正文')
    const pairs: [string, string][] = operation === 'save'
      ? [['date', 'date'], ['new_records', 'records'],
          ['superseded_records', 'supersede'], ['withdrawn_months', 'withdrawn_months']]
      : operation === 'style'
        ? [['date', 'date'], ['styles', 'styles'], ['replaced_styles', 'replaced_styles']]
        : [['new_profile', 'profile'], ['replace_profile_ids', 'replace_ids'], ['replaced_profiles', 'replaced_profiles']]
    if (pairs.some(([key, source]) => JSON.stringify(preview[key]) !== JSON.stringify(payload[source]))) {
      throw new Error('计划内容与引擎预览不一致，禁止提交')
    }
    if (engineSha256 !== fingerprint(await readText(await realpath(this.config.engine)))) throw new Error('生成计划期间引擎已变化')
    return Object.freeze({ id, operation, raw, preview, engineSha256 })
  }

  async assertPlan(plan: GeneratedPlan): Promise<void> {
    await this.requireStore()
    const raw = object(await this.run(['plan-show', '--plan-id', plan.id]), '计划')
    if (JSON.stringify(raw.payload) !== JSON.stringify(plan.raw.payload) || raw.created_at !== plan.raw.created_at) {
      throw new Error('计划内容已变化，旧确认失效；必须重新生成并展示')
    }
    const created = plan.raw.created_at
    if (typeof created !== 'number' || !Number.isFinite(created) || Date.now() / 1000 - created > 86_400 || created > Date.now() / 1000 + 60) {
      throw new Error('计划已过期或时间无效；必须重新生成并展示')
    }
    if (fingerprint(await readText(await realpath(this.config.engine))) !== plan.engineSha256) throw new Error('引擎内容已变化，旧确认失效')
  }

  /** 只能由插件持有的具体计划进入；模型工具没有 plan_id/approved/commit 参数。 */
  async commit(plan: GeneratedPlan, stillCurrent: () => void): Promise<JsonObject> {
    await this.assertPlan(plan)
    // 最后的绑定复核在 run 完成异步前置检查后、同步 spawn 前执行。
    const result = await this.run(['commit', '--plan-id', plan.id, '--approved'], undefined, undefined, true, stillCurrent)
    if (result.committed !== plan.id || result.operation !== plan.operation) {
      throw new Error('提交响应与具体计划不一致，结果未确认；不得自动重试')
    }
    return result
  }
}
