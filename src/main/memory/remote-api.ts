/**
 * 记忆服务器 API 的主进程客户端：状态探测、只读读取、三类写入与项目登记。
 * 与宿主侧 `src/sdk-host/memory/remote-engine.ts` 同一信封约定（`{ok,data}` / `{ok:false,error:{code,message}}`），
 * 只在本目录内引用，内核不感知远程细节；令牌由调用方从用户配置传入，不落日志。
 */
import { fetchWithSystemProxy } from '../network/system-proxy'

/** 读请求预算：与本地引擎的短片预算同级。 */
const READ_TIMEOUT_MS = 30_000
/** 写请求预算：服务端执行引擎两步提交，比本地单步更久。 */
const WRITE_TIMEOUT_MS = 90_000

export interface MemoryApiConnection {
  readonly url: string
  readonly token: string
}

export function isConfiguredConnection(connection: MemoryApiConnection | null): connection is MemoryApiConnection {
  return connection !== null && /^https?:\/\//.test(connection.url) && connection.token !== ''
}

/** 带状态的 API 异常：message 已含可区分归因（错误码 + HTTP 状态），调用方按前缀映射桌面错误码。 */
export class MemoryApiError extends Error {
  constructor(message: string, readonly status: number | null = null) {
    super(message)
    this.name = 'MemoryApiError'
  }
}

/** API 错误 → 桌面错误码：令牌被拒与不可达都属「库不可用」，参数问题透传，其余按内部错误。 */
export function mapApiError(error: unknown): { code: string; message: string } {
  const message = error instanceof Error ? error.message : String(error)
  if (/UNAUTHORIZED/.test(message)) {
    return { code: 'STORE_UNAVAILABLE', message: '服务器拒绝了访问令牌；请核对设置页里的令牌。' }
  }
  if (/不可达/.test(message)) return { code: 'STORE_UNAVAILABLE', message }
  if (/BAD_PARAM|BAD_REQUEST|NOT_WRITABLE|BODY_TOO_LARGE/.test(message)) return { code: 'INVALID_REQUEST', message }
  if (/RECORD_NOT_FOUND|STYLE_NOT_FOUND|NOT_FOUND/.test(message)) return { code: 'STORE_UNAVAILABLE', message }
  return { code: 'INTERNAL_ERROR', message }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export class MemoryRemoteApi {
  private async request(connection: MemoryApiConnection, path: string,
    init: RequestInit | undefined, timeoutMs: number): Promise<Record<string, unknown>> {
    let response: Response
    try {
      response = await fetchWithSystemProxy(`${connection.url}${path}`, {
        ...init,
        headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${connection.token}` },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'error'
      })
    } catch (error) {
      throw new MemoryApiError(`远程记忆 API 不可达（${connection.url}）：${error instanceof Error ? error.message : String(error)}`)
    }
    let envelope: unknown
    try { envelope = JSON.parse(await response.text()) } catch {
      throw new MemoryApiError(`远程记忆 API 响应不是合法 JSON（HTTP ${response.status}）`, response.status)
    }
    if (!isRecord(envelope) || envelope.ok !== true) {
      const error = isRecord(envelope) && isRecord(envelope.error) ? envelope.error : {}
      const code = typeof error.code === 'string' ? error.code : 'REMOTE_ERROR'
      const message = typeof error.message === 'string' ? error.message : '远程记忆 API 报告失败'
      throw new MemoryApiError(`${code}（HTTP ${response.status}）：${message}`, response.status)
    }
    if (!isRecord(envelope.data)) throw new MemoryApiError(`远程记忆 API 响应缺少数据段（${path}）`, response.status)
    return envelope.data
  }

  private get(connection: MemoryApiConnection, path: string, timeoutMs = READ_TIMEOUT_MS) {
    return this.request(connection, path, { method: 'GET' }, timeoutMs)
  }

  private post(connection: MemoryApiConnection, path: string, body: unknown, timeoutMs = WRITE_TIMEOUT_MS) {
    return this.request(connection, path, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body) }, timeoutMs)
  }

  /** 服务器健康与库元数据：设置页概览与状态探测共用。 */
  async health(connection: MemoryApiConnection): Promise<Record<string, unknown>> {
    return this.get(connection, '/api/health')
  }

  async readRecord(connection: MemoryApiConnection, id: string): Promise<Record<string, unknown>> {
    return this.get(connection, `/api/memory/record/${id}`)
  }

  /** `domain` 为空读全部（设置页列表），否则只读该领域；响应条目带 source_record_ids。 */
  async profiles(connection: MemoryApiConnection, domain: string | null): Promise<Record<string, unknown>> {
    const suffix = domain === null ? '' : `?domain=${encodeURIComponent(domain)}`
    return this.get(connection, `/api/memory/profiles${suffix}`)
  }

  async styles(connection: MemoryApiConnection): Promise<Record<string, unknown>> {
    return this.get(connection, '/api/memory/styles')
  }

  async style(connection: MemoryApiConnection, id: string): Promise<Record<string, unknown>> {
    return this.get(connection, `/api/memory/style/${id}`)
  }

  /** 直接保存：服务端执行 plan→commit；返回 {preview, committed}。 */
  async saveRecords(connection: MemoryApiConnection,
    body: { records: unknown; statusUpdates?: unknown; agent?: string; project?: string; sessionId?: string }):
    Promise<Record<string, unknown>> {
    return this.post(connection, '/api/memory/save', {
      records: body.records,
      ...(body.statusUpdates === undefined || (Array.isArray(body.statusUpdates) && body.statusUpdates.length === 0)
        ? {} : { status_updates: body.statusUpdates }),
      ...(body.agent === undefined ? {} : { agent: body.agent }),
      ...(body.project === undefined || body.project === '' ? {} : { project: body.project }),
      ...(body.sessionId === undefined ? {} : { sessionId: body.sessionId })
    })
  }

  async saveProfile(connection: MemoryApiConnection, profile: unknown): Promise<Record<string, unknown>> {
    return this.post(connection, '/api/memory/profile-save', { profile })
  }

  async saveStyles(connection: MemoryApiConnection, body: { styles: unknown; agent?: string }):
    Promise<Record<string, unknown>> {
    return this.post(connection, '/api/memory/style-save', {
      styles: body.styles,
      ...(body.agent === undefined ? {} : { agent: body.agent })
    })
  }

  /**
   * 服务器项目注册表：已登记项目的 `id` 与按名派生的 `derivedId`。
   *
   * 登记端点按项目名派生 ID 且拒绝同名，因此推送前先读这一份，只登记服务器缺失的项目。
   */
  async registryProjects(connection: MemoryApiConnection):
    Promise<{ readonly id: string; readonly name: string; readonly derivedId: string }[]> {
    const data = await this.get(connection, '/api/registry')
    const projects = Array.isArray(data.projects) ? data.projects : []
    return projects.filter(isRecord).map(project => ({
      id: typeof project.id === 'string' ? project.id : '',
      name: typeof project.name === 'string' ? project.name : '',
      derivedId: typeof project.derivedId === 'string' ? project.derivedId : ''
    }))
  }

  /** 登记项目：服务端按项目名派生 ID（不传 id），`paths` 为各机器上的项目目录；同名已登记返回 `REGISTRY_NAME_TAKEN`。 */
  async registerProject(connection: MemoryApiConnection,
    project: { readonly name: string; readonly paths: readonly string[] }): Promise<void> {
    await this.post(connection, '/api/registry-entry', { name: project.name, paths: [...project.paths] })
  }
}
