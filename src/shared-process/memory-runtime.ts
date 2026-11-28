/** 受管记忆运行环境的固定布局与宿主配置；只读资源，不执行解释器或推断项目环境。 */
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

/** 项目注册表的最小映射：`path` 用于匹配记录归属，`name` 用于会话内选择检索范围。 */
export interface MemoryProject {
  readonly id: string
  readonly name: string
  readonly path: string
}
export interface MemoryHostConfiguration {
  readonly version: 3
  readonly revision: number
  readonly enabled: boolean
  /** 是否由执行模式关闭：用户开关仍开着，但这个会话不注入记忆。 */
  readonly disabledByMode: boolean
  readonly available: boolean
  readonly store: string
  readonly engine: string
  readonly python: string
  /** 服务器记忆 API 连接：桌面宿主必填，权威库在服务器；本地引擎路径只服务独立 CLI。 */
  readonly api: { readonly url: string; readonly token: string }
  readonly tzdata: string | null
  readonly pythonVersion: string | null
  readonly timezoneVersion: string | null
  /** 项目注册表的 id、名称与路径；扩展按工作目录匹配归属，按名称选定检索范围，不推断目录名。 */
  readonly projects: readonly MemoryProject[]
  /** 项目注册表本次读取失败：记忆仍可写入，但记录不带归属，也不能按项目收窄。 */
  readonly projectsUnavailable: boolean
  /** 本产品会话根（会话 JSONL 的分组目录父目录）；风格取样只读这一处，不根据工作目录推断。 */
  readonly sessions: string
  readonly error: string | null
}
export interface MemoryConfigurationProvider {
  /** 按当前开关与资源状态生成一份配置；调用方每次建立宿主前读取一次。 */
  readonly read: (hostEntry: string) => Promise<MemoryHostConfiguration>
}
/**
 * 传递扩展进程内配置的环境变量。
 * 扩展工厂在资源加载阶段同步执行，早于宿主拿到资源加载器的时机，
 * 因此首次配置必须能从进程环境同步读到；后续变更走事件总线推送。
 */
export const MEMORY_CONFIGURATION_ENV = 'PI_DESK_MEMORY_CONFIG'
export function serializeMemoryConfiguration(configuration: MemoryHostConfiguration): string {
  return JSON.stringify(configuration)
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function nullableText(value: unknown): boolean { return value === null || typeof value === 'string' }
export function isMemoryHostConfiguration(value: unknown): value is MemoryHostConfiguration {
  return record(value) && value.version === 3 && typeof value.revision === 'number'
    && Number.isSafeInteger(value.revision) && value.revision >= 0
    && typeof value.enabled === 'boolean' && typeof value.disabledByMode === 'boolean'
    && typeof value.available === 'boolean'
    && typeof value.store === 'string' && isAbsolute(value.store)
    && typeof value.engine === 'string' && isAbsolute(value.engine)
    && typeof value.python === 'string' && isAbsolute(value.python)
    && record(value.api) && Object.keys(value.api).length === 2
    && typeof value.api.url === 'string' && typeof value.api.token === 'string'
    // 未配置连接是合法形态（记忆明确不可用并引导配置）；只有 available=true 才要求连接有效
    && (!value.available || (/^https?:\/\//.test(value.api.url) && value.api.token !== ''))
    && typeof value.sessions === 'string' && isAbsolute(value.sessions)
    && (value.tzdata === null || (typeof value.tzdata === 'string' && isAbsolute(value.tzdata)))
    && nullableText(value.pythonVersion) && nullableText(value.timezoneVersion) && nullableText(value.error)
    && Array.isArray(value.projects) && value.projects.every(project => record(project)
      && Object.keys(project).length === 3 && typeof project.id === 'string' && project.id !== ''
      && typeof project.name === 'string' && project.name !== ''
      && typeof project.path === 'string' && isAbsolute(project.path))
    && typeof value.projectsUnavailable === 'boolean'
    && Object.keys(value).every(key => ['version', 'revision', 'enabled', 'disabledByMode', 'available', 'store', 'engine', 'python', 'api',
      'tzdata', 'pythonVersion', 'timezoneVersion', 'projects', 'projectsUnavailable', 'sessions', 'error'].includes(key))
}
function resource(root: string, name: unknown, directory = false): string {
  if (typeof name !== 'string' || !name || isAbsolute(name) || name.includes('\\') || name.includes(':')
    || name.split('/').some(part => !part || part === '.' || part === '..')) throw new Error('受管运行资源入口无效')
  const path = realpathSync(resolve(root, name))
  const part = relative(root, path)
  if (isAbsolute(part) || part === '..' || part.startsWith(`..${sep}`)) throw new Error('受管运行资源入口越界')
  const info = statSync(path)
  if (directory ? !info.isDirectory() : !info.isFile()) throw new Error('受管运行资源类型不匹配')
  return path
}
export function globalMemoryDirectory(): string { return join(homedir(), '.agents', 'memory-store') }

/** 未配置服务器连接时记忆明确不可用；受管 Python 仅独立 CLI 路径需要，解析失败不再影响可用性。 */
export function managedMemoryConfiguration(hostEntry: string, enabled: boolean, revision: number,
  projects: readonly MemoryProject[], projectsUnavailable: boolean, sessions: string,
  api: { url: string; token: string } | null): MemoryHostConfiguration {
  const hostRoot = dirname(hostEntry)
  const runtimeRoot = join(hostRoot, 'memory-runtime')
  const engine = join(hostRoot, 'agent-resources/skills/memory/scripts/memory_store.py')
  const base: MemoryHostConfiguration = { version: 3, revision, enabled, disabledByMode: false, available: false,
    store: globalMemoryDirectory(), engine, python: join(runtimeRoot, 'unavailable'),
    api: { url: api?.url ?? '', token: api?.token ?? '' }, tzdata: null,
    pythonVersion: null, timezoneVersion: null, projects, projectsUnavailable, sessions, error: null }
  // 远程模式是桌面唯一权威路径：可用性只取决于服务器连接；不因受管 Python 缺失拒绝远程模式。
  if (api === null || !/^https?:\/\//.test(api.url) || api.token === '') {
    return { ...base, error: '未配置记忆服务器连接；请在设置页填写服务器地址与访问令牌。' }
  }
  try {
    const root = realpathSync(runtimeRoot)
    const metadataPath = resource(root, 'runtime.json')
    if (statSync(metadataPath).size > 65_536) throw new Error('运行资源清单过大')
    const metadata: unknown = JSON.parse(readFileSync(metadataPath, 'utf8'))
    if (!record(metadata) || metadata.version !== 1 || metadata.target !== `${process.platform}-${process.arch}`
      || typeof metadata.pythonVersion !== 'string' || typeof metadata.timezoneVersion !== 'string'
      || typeof metadata.pythonSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(metadata.pythonSha256)
      || typeof metadata.timezoneSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(metadata.timezoneSha256)) {
      throw new Error('运行资源清单与平台不匹配')
    }
    const python = resource(root, metadata.python)
    const tzdata = resource(root, metadata.timezoneDirectory, true)
    resource(tzdata, 'UTC')
    return { ...base, available: true, python, tzdata, pythonVersion: metadata.pythonVersion,
      timezoneVersion: metadata.timezoneVersion, error: null }
  } catch {
    // 受管 Python 缺失／无效只影响独立 CLI 路径；桌面远程模式照常可用，字段留空。
    return { ...base, available: true, error: null }
  }
}
