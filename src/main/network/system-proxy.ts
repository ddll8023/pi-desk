/**
 * 网络代理运行时：按已保存偏好解析有效代理（自动：环境变量优先、其次 Electron 系统代理/PAC；手动：指定 HTTP(S) 地址；
 * 关闭：忽略全部代理），生成受管进程代理环境，并为主进程请求与连接测试提供按目标解析的 fetch 入口。
 *
 * 只接受不含账号密码的 HTTP(S) 代理：Pi 的 Codex WebSocket 路径与 Node 内置 fetch 都不支持 SOCKS，
 * 解析失败、DIRECT 或仅 SOCKS 时一律按无代理处理，不阻断启动；回环、内网与不走代理列表目标始终直连。
 */
import { session } from 'electron'
import { ProxyAgent, type Dispatcher } from 'undici'
import {
  DEFAULT_NETWORK_PROXY_PREFERENCE,
  normalizeHttpProxyUrl,
  normalizeHttpTestUrl,
  sanitizeNetworkProxyPreference
} from '../../shared/network-api'
import type { NetworkProxyPreference, NetworkProxyTestInfo } from '../../shared/network-api'

/** 自动模式下探测系统代理的目标：Codex 与 Pi 模型请求同域入口，系统代理/PAC 对它分流。 */
const PROXY_PROBE_URL = 'https://chatgpt.com'
/** 固定直连的回环地址；随代理环境变量写入，避免进程访问本机服务时绕到代理。 */
const LOOPBACK_NO_PROXY = 'localhost,127.0.0.1,::1'
/** 连接测试上限：超过视为代理不可达，不无限占用页面等待。 */
const CONNECTION_TEST_TIMEOUT_MS = 10_000

let preference: NetworkProxyPreference = { ...DEFAULT_NETWORK_PROXY_PREFERENCE, noProxy: [] }
/** 自动模式的启动快照：环境变量与系统代理只取一个来源，环境变量优先。 */
let envProxyUrl: string | null = null
let systemProxyUrl: string | null = null
let manualProxyUrl: string | null = null
let initialized = false
let generation = 0
const dispatchers = new Map<string, Dispatcher>()

/** 环境变量优先且顺序与 Pi SDK 一致：协议专用变量先于 ALL_PROXY，大小写两套都认。 */
function readEnvProxy(): string | null {
  const env = process.env
  const candidates = [
    env.HTTPS_PROXY, env.https_proxy,
    env.HTTP_PROXY, env.http_proxy,
    env.ALL_PROXY, env.all_proxy
  ]
  for (const candidate of candidates) {
    if (candidate === undefined || candidate.trim() === '') continue
    const normalized = normalizeHttpProxyUrl(candidate)
    if (normalized !== null) return normalized
  }
  return null
}

/** 解析 Chromium/Electron 的 PAC 结果串；只取可用的 PROXY/HTTPS 条目，SOCKS 与 DIRECT 留空。 */
function parseResolveProxyResult(result: string): string | null {
  for (const entry of result.split(/[;\n]/)) {
    const tokens = entry.trim().split(/\s+/)
    const kind = tokens[0]?.toUpperCase()
    const target = tokens[1]
    if (target === undefined || target === '') continue
    if (kind === 'PROXY') return normalizeHttpProxyUrl(`http://${target}`)
    if (kind === 'HTTPS') return normalizeHttpProxyUrl(`https://${target}`)
  }
  return null
}

/** 解析自动模式的启动快照；环境变量或系统代理都不可用时保持直连。 */
async function resolveAutoProxy(current: number): Promise<void> {
  const fromEnv = readEnvProxy()
  let fromSystem: string | null = null
  if (fromEnv === null) {
    try {
      fromSystem = parseResolveProxyResult(await session.defaultSession.resolveProxy(PROXY_PROBE_URL))
    } catch (error) {
      console.error(`[system-proxy] 解析系统代理失败，按直连处理：${error instanceof Error ? error.message : String(error)}`)
    }
  }
  if (current !== generation) return
  envProxyUrl = fromEnv
  systemProxyUrl = fromSystem
}

/**
 * 应用就绪后固定一次启动快照；重复调用幂等，失败按无代理处理。
 * 偏好由 Desktop 配置在启动时传入，运行期保存后经 `applyNetworkProxyPreference` 更新。
 */
export async function initializeSystemProxy(next: NetworkProxyPreference = DEFAULT_NETWORK_PROXY_PREFERENCE): Promise<void> {
  if (initialized) return
  initialized = true
  await applyNetworkProxyPreference(next)
}

/** 应用新偏好：主进程后续请求与新启动的子进程读取新结果；已在运行的子进程不改写其环境。 */
export async function applyNetworkProxyPreference(next: NetworkProxyPreference): Promise<void> {
  const current = ++generation
  const sanitized = sanitizeNetworkProxyPreference(next)
  preference = { mode: sanitized.mode, proxyUrl: sanitized.proxyUrl, noProxy: [...sanitized.noProxy] }
  manualProxyUrl = preference.mode === 'manual' ? normalizeHttpProxyUrl(preference.proxyUrl) : null
  envProxyUrl = null
  systemProxyUrl = null
  if (preference.mode === 'auto') await resolveAutoProxy(current)
}

/** 合并固定回环地址与给定条目，去重后输出环境变量格式。 */
function mergeNoProxy(entries: readonly string[]): string {
  const seen = new Set<string>()
  for (const raw of [...entries, LOOPBACK_NO_PROXY]) {
    for (const part of raw.split(/[,\s]+/)) {
      const entry = part.trim()
      if (entry !== '') seen.add(entry)
    }
  }
  return [...seen].join(',')
}

/** 关闭代理时清空从父进程继承的代理变量，并停用 Node 内置 fetch 的代理支持。 */
function directProxyEnvironment(): NodeJS.ProcessEnv {
  return {
    HTTP_PROXY: '', HTTPS_PROXY: '', ALL_PROXY: '',
    http_proxy: '', https_proxy: '', all_proxy: '',
    NO_PROXY: LOOPBACK_NO_PROXY, no_proxy: LOOPBACK_NO_PROXY,
    NODE_USE_ENV_PROXY: ''
  }
}

/**
 * 受管进程需要注入的代理环境：手动与生效中的自动代理注入大写/小写变量并开启 Node 内置 fetch 代理支持；
 * 关闭时强制清空代理变量。`NODE_USE_ENV_PROXY` 需在进程启动前可见，因此随环境传入。
 */
export function getManagedProxyEnvironment(): NodeJS.ProcessEnv {
  if (preference.mode === 'off') return directProxyEnvironment()
  if (preference.mode === 'manual') {
    if (manualProxyUrl === null) return directProxyEnvironment()
    const noProxy = mergeNoProxy(preference.noProxy)
    return {
      HTTP_PROXY: manualProxyUrl,
      HTTPS_PROXY: manualProxyUrl,
      ALL_PROXY: manualProxyUrl,
      http_proxy: manualProxyUrl,
      https_proxy: manualProxyUrl,
      all_proxy: manualProxyUrl,
      NO_PROXY: noProxy,
      no_proxy: noProxy,
      NODE_USE_ENV_PROXY: '1'
    }
  }
  const proxyUrl = envProxyUrl ?? systemProxyUrl
  if (proxyUrl === null) return {}
  const noProxy = mergeNoProxy([`${process.env.NO_PROXY ?? ''},${process.env.no_proxy ?? ''}`])
  return {
    HTTP_PROXY: proxyUrl,
    HTTPS_PROXY: proxyUrl,
    ALL_PROXY: proxyUrl,
    http_proxy: proxyUrl,
    https_proxy: proxyUrl,
    all_proxy: proxyUrl,
    NO_PROXY: noProxy,
    no_proxy: noProxy,
    NODE_USE_ENV_PROXY: '1'
  }
}

/** 本机、回环、链路本地与私有网段目标默认直连，避免本地模型端点或内网服务被送进代理。 */
function isDirectHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === '' || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true
  if (host === '::1' || host === '0.0.0.0') return true
  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) return true
  const parts = host.split('.')
  if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part))) return false
  const octets = parts.map(Number)
  if (octets.some(octet => octet > 255)) return false
  // 上面已保证 parts 长度为 4，这里只是显式满足 noUncheckedIndexedAccess 的类型要求。
  const [first, second] = octets
  if (first === undefined || second === undefined) return false
  return first === 127 || first === 10
    || (first === 192 && second === 168)
    || (first === 172 && second >= 16 && second <= 31)
    || (first === 169 && second === 254)
}

/** 判断目标是否命中不走代理列表；支持主机、域名后缀、端口、通配前缀与 `*`。 */
function matchesNoProxy(target: URL, entries: readonly string[]): boolean {
  const hostname = target.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  const port = target.port === '' ? (target.protocol === 'https:' ? '443' : '80') : target.port
  const tokens = entries.flatMap(entry => entry.split(/[,\s]+/))
  for (const raw of tokens) {
    let entry = raw.trim().toLowerCase()
    if (entry === '') continue
    if (entry === '*') return true
    let entryPort = ''
    if (entry.startsWith('[')) {
      const bracket = entry.indexOf(']')
      if (bracket < 0) continue
      const hostPart = entry.slice(1, bracket)
      if (entry[bracket + 1] === ':') entryPort = entry.slice(bracket + 2)
      if (entryPort !== '' && entryPort !== port) continue
      if (hostname === hostPart || hostname.endsWith(`.${hostPart}`)) return true
      continue
    }
    const colon = entry.lastIndexOf(':')
    if (colon > 0 && entry.indexOf(':') === colon) {
      entryPort = entry.slice(colon + 1)
      entry = entry.slice(0, colon)
    }
    if (entryPort !== '' && entryPort !== port) continue
    if (entry.startsWith('*.')) entry = entry.slice(2)
    else if (entry.startsWith('.') || entry.startsWith('*')) entry = entry.slice(1)
    if (entry !== '' && (hostname === entry || hostname.endsWith(`.${entry}`))) return true
  }
  return false
}

/** 按偏好解析目标代理：手动模式取地址，关闭模式直连，自动模式按环境变量或 Chromium 的分流结果解析。 */
async function resolveProxyForPreference(target: NetworkProxyPreference, targetUrl: string): Promise<string | null> {
  let url: URL
  try {
    url = new URL(targetUrl)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  const entries = target.mode === 'manual'
    ? target.noProxy
    : [`${process.env.NO_PROXY ?? ''},${process.env.no_proxy ?? ''}`]
  if (isDirectHostname(url.hostname) || matchesNoProxy(url, entries)) return null
  if (target.mode === 'off') return null
  if (target.mode === 'manual') return normalizeHttpProxyUrl(target.proxyUrl)
  const fromEnv = readEnvProxy()
  if (fromEnv !== null) return fromEnv
  try {
    return parseResolveProxyResult(await session.defaultSession.resolveProxy(targetUrl))
  } catch {
    return null
  }
}

/** 按代理地址复用分派器，避免每次请求新建连接池。 */
function dispatcherFor(proxyUrl: string): Dispatcher {
  let dispatcher = dispatchers.get(proxyUrl)
  if (dispatcher === undefined) {
    dispatcher = new ProxyAgent(proxyUrl)
    dispatchers.set(proxyUrl, dispatcher)
  }
  return dispatcher
}

/**
 * 主进程外部 HTTP 请求：按当前偏好与目标地址解析代理后发起；直连目标与非 http(s) 目标保持原生 fetch。
 * 不修改全局 dispatcher，也不影响本机请求。
 */
export async function fetchWithSystemProxy(targetUrl: string, init: RequestInit = {}): Promise<Response> {
  const proxyUrl = await resolveProxyForPreference(preference, targetUrl)
  if (proxyUrl === null) return fetch(targetUrl, init)
  const proxyInit: RequestInit & { dispatcher: Dispatcher } = { ...init, dispatcher: dispatcherFor(proxyUrl) }
  return fetch(targetUrl, proxyInit)
}

/**
 * 连接测试：用请求给定的偏好（可尚未保存）访问测试地址，任一 HTTP 响应即视为链路可达。
 * 返回状态码、耗时与实际使用的代理地址；网络错误交给调用方映射为可展示原因。
 */
export async function testNetworkProxyConnection(
  target: NetworkProxyPreference,
  targetUrl: string
): Promise<NetworkProxyTestInfo> {
  const sanitized = sanitizeNetworkProxyPreference(target)
  const normalizedTarget = normalizeHttpTestUrl(targetUrl)
  if (normalizedTarget === null) throw new Error('测试地址必须是 http:// 或 https:// 开头的有效地址。')
  const proxyUrl = await resolveProxyForPreference(sanitized, normalizedTarget)
  const startedAt = performance.now()
  const init: RequestInit & { dispatcher?: Dispatcher } = {
    method: 'GET',
    redirect: 'manual',
    signal: AbortSignal.timeout(CONNECTION_TEST_TIMEOUT_MS)
  }
  if (proxyUrl !== null) init.dispatcher = dispatcherFor(proxyUrl)
  const response = await fetch(normalizedTarget, init)
  const elapsedMs = Math.max(0, Math.round(performance.now() - startedAt))
  void response.body?.cancel().catch(() => undefined)
  return { status: response.status, elapsedMs, proxyUrl }
}
