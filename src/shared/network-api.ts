/**
 * 网络代理设置契约：模式、手动代理地址与不走代理列表，以及读取、保存、连接测试的通道与结果校验。
 *
 * 只接受不含账号密码的 HTTP(S) 代理地址；地址校验与列表规范化在页面、主进程和配置读取三处共用同一口径。
 */
export const NETWORK_PROXY_GET_CHANNEL = 'desktop:network-proxy-get'
export const NETWORK_PROXY_SET_CHANNEL = 'desktop:network-proxy-set'
export const NETWORK_PROXY_TEST_CHANNEL = 'desktop:network-proxy-test'

/** 代理模式：自动检测（环境变量优先，其次系统代理/PAC）、手动 HTTP(S) 代理、不使用代理。 */
export type NetworkProxyMode = 'auto' | 'manual' | 'off'

export interface NetworkProxyPreference {
  readonly mode: NetworkProxyMode
  /** 手动模式的 HTTP(S) 代理地址；其他模式保留已填写的有效地址，便于切回后继续编辑。 */
  readonly proxyUrl: string
  /** 手动模式不走代理的主机条目；按小写、去重保存。 */
  readonly noProxy: readonly string[]
}

export const MAX_PROXY_URL_CHARS = 2048
export const MAX_NO_PROXY_ENTRIES = 64
export const MAX_NO_PROXY_ENTRY_CHARS = 253
export const MAX_NETWORK_TEST_URL_CHARS = 2048

export const DEFAULT_NETWORK_PROXY_PREFERENCE: NetworkProxyPreference = {
  mode: 'auto',
  proxyUrl: '',
  noProxy: []
}

export function isNetworkProxyMode(value: unknown): value is NetworkProxyMode {
  return value === 'auto' || value === 'manual' || value === 'off'
}

/** 规范化代理地址：只接受 http(s)://host[:port]，拒绝路径、查询、片段与内嵌账号密码。 */
export function normalizeHttpProxyUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (value === '' || value.length > MAX_PROXY_URL_CHARS) return null
  try {
    const url = new URL(value)
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.hostname === '') return null
    if (url.username !== '' || url.password !== '') return null
    if (url.pathname !== '' && url.pathname !== '/') return null
    if (url.search !== '' || url.hash !== '') return null
    return `${url.protocol}//${url.host}`
  } catch {
    return null
  }
}

/** 测试目标地址：允许路径与查询，但仍要求 http(s) 且不含账号密码。 */
export function normalizeHttpTestUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (value === '' || value.length > MAX_NETWORK_TEST_URL_CHARS) return null
  try {
    const url = new URL(value)
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.hostname === '') return null
    if (url.username !== '' || url.password !== '') return null
    return url.href
  } catch {
    return null
  }
}

/** 不走代理列表：逐项 trim、转小写、去重并截断到上限；含空白或逗号的条目由调用方拆分后传入。 */
export function normalizeNoProxyEntries(values: readonly unknown[]): string[] {
  const accepted: string[] = []
  const seen = new Set<string>()
  for (const value of values) {
    if (typeof value !== 'string') continue
    const entry = value.trim().toLowerCase().slice(0, MAX_NO_PROXY_ENTRY_CHARS)
    if (entry === '' || seen.has(entry)) continue
    if (!/^[a-z0-9._*:\-\[\]]+$/.test(entry)) continue
    seen.add(entry)
    accepted.push(entry)
    if (accepted.length >= MAX_NO_PROXY_ENTRIES) break
  }
  return accepted
}

/** 读取配置或响应时的容错规范化：非法模式回落自动，非法地址丢弃，手动模式无地址时回落自动。 */
export function sanitizeNetworkProxyPreference(value: unknown): NetworkProxyPreference {
  if (!isRecord(value)) return cloneDefaultPreference()
  const mode = isNetworkProxyMode(value.mode) ? value.mode : 'auto'
  const proxyUrl = normalizeHttpProxyUrl(value.proxyUrl) ?? ''
  const noProxy = Array.isArray(value.noProxy) ? normalizeNoProxyEntries(value.noProxy) : []
  if (mode === 'manual' && proxyUrl === '') return { mode: 'auto', proxyUrl: '', noProxy }
  return { mode, proxyUrl, noProxy }
}

function cloneDefaultPreference(): NetworkProxyPreference {
  return { ...DEFAULT_NETWORK_PROXY_PREFERENCE, noProxy: [] }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 页面与 preload 提交的偏好必须已满足完整约束，不接受未知字段。 */
export function isNetworkProxyPreference(value: unknown): value is NetworkProxyPreference {
  if (!isRecord(value)) return false
  if (Object.keys(value).some(key => key !== 'mode' && key !== 'proxyUrl' && key !== 'noProxy')) return false
  if (!isNetworkProxyMode(value.mode)) return false
  if (typeof value.proxyUrl !== 'string' || value.proxyUrl.length > MAX_PROXY_URL_CHARS) return false
  if (!Array.isArray(value.noProxy) || value.noProxy.length > MAX_NO_PROXY_ENTRIES) return false
  if (!value.noProxy.every(entry => typeof entry === 'string' && entry.length > 0
    && entry.length <= MAX_NO_PROXY_ENTRY_CHARS)) return false
  if (value.proxyUrl !== '' && normalizeHttpProxyUrl(value.proxyUrl) === null) return false
  if (value.mode === 'manual' && value.proxyUrl === '') return false
  return true
}

export interface NetworkProxyError {
  readonly code: NetworkProxyErrorCode
  readonly message: string
}

export type NetworkProxyErrorCode =
  | 'FORBIDDEN'
  | 'INVALID_REQUEST'
  | 'STORAGE_FAILED'
  | 'CONNECTION_FAILED'
  | 'INTERNAL_ERROR'
  | 'INVALID_RESPONSE'

const NETWORK_PROXY_ERROR_CODES: readonly NetworkProxyErrorCode[] = [
  'FORBIDDEN', 'INVALID_REQUEST', 'STORAGE_FAILED', 'CONNECTION_FAILED', 'INTERNAL_ERROR', 'INVALID_RESPONSE'
]

export type NetworkProxyResult =
  | { readonly ok: true; readonly data: NetworkProxyPreference }
  | { readonly ok: false; readonly error: NetworkProxyError }

export interface NetworkProxyTestRequest {
  readonly preference: NetworkProxyPreference
  readonly targetUrl: string
}

export interface NetworkProxyTestInfo {
  /** 测试请求收到的 HTTP 状态码；任何 HTTP 响应都表示链路已通。 */
  readonly status: number
  readonly elapsedMs: number
  /** 实际使用的代理地址；直接连接为 null。 */
  readonly proxyUrl: string | null
}

export type NetworkProxyTestResult =
  | { readonly ok: true; readonly data: NetworkProxyTestInfo }
  | { readonly ok: false; readonly error: NetworkProxyError }

export interface NetworkApi {
  readonly getNetworkProxy: () => Promise<NetworkProxyResult>
  readonly setNetworkProxy: (preference: NetworkProxyPreference) => Promise<NetworkProxyResult>
  readonly testNetworkProxy: (request: NetworkProxyTestRequest) => Promise<NetworkProxyTestResult>
}

function isNetworkProxyError(value: unknown): value is NetworkProxyError {
  if (!isRecord(value)) return false
  return Object.keys(value).every(key => key === 'code' || key === 'message')
    && typeof value.code === 'string'
    && NETWORK_PROXY_ERROR_CODES.includes(value.code as NetworkProxyErrorCode)
    && typeof value.message === 'string'
}

export function isNetworkProxyResult(value: unknown): value is NetworkProxyResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isNetworkProxyPreference(value.data)
  if (value.ok === false) return isNetworkProxyError(value.error)
  return false
}

export function isNetworkProxyTestRequest(value: unknown): value is NetworkProxyTestRequest {
  if (!isRecord(value)) return false
  if (Object.keys(value).some(key => key !== 'preference' && key !== 'targetUrl')) return false
  return isNetworkProxyPreference(value.preference)
    && typeof value.targetUrl === 'string'
    && normalizeHttpTestUrl(value.targetUrl) !== null
}

function isNetworkProxyTestInfo(value: unknown): value is NetworkProxyTestInfo {
  if (!isRecord(value)) return false
  if (Object.keys(value).some(key => key !== 'status' && key !== 'elapsedMs' && key !== 'proxyUrl')) return false
  return typeof value.status === 'number' && Number.isInteger(value.status)
    && value.status >= 100 && value.status <= 599
    && typeof value.elapsedMs === 'number' && Number.isFinite(value.elapsedMs) && value.elapsedMs >= 0
    && (value.proxyUrl === null || normalizeHttpProxyUrl(value.proxyUrl) !== null)
}

export function isNetworkProxyTestResult(value: unknown): value is NetworkProxyTestResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isNetworkProxyTestInfo(value.data)
  if (value.ok === false) return isNetworkProxyError(value.error)
  return false
}
