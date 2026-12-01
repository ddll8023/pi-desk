/** 桌面记忆的受管宿主配置：只由主进程生成并注入 SDK 宿主，扩展据此走服务器记忆 API。 */
import { isAbsolute } from 'node:path'

/** 项目注册表的最小映射：`path` 用于匹配记录归属，`name` 用于会话内选择检索范围。 */
export interface MemoryProject {
  readonly id: string
  readonly name: string
  readonly path: string
}
export interface MemoryHostConfiguration {
  readonly version: 4
  readonly revision: number
  readonly enabled: boolean
  /** 是否由执行模式关闭：用户开关仍开着，但这个会话不注入记忆。 */
  readonly disabledByMode: boolean
  readonly available: boolean
  /** 服务器记忆 API 连接：桌面宿主必填，权威库在服务器。 */
  readonly api: { readonly url: string; readonly token: string }
  /** 项目注册表的 id、名称与路径；扩展按工作目录匹配归属，按名称选定检索范围，不推断目录名。 */
  readonly projects: readonly MemoryProject[]
  /** 项目注册表本次读取失败：记忆仍可写入，但记录不带归属，也不能按项目收窄。 */
  readonly projectsUnavailable: boolean
  /** 本产品会话根（会话 JSONL 的分组目录父目录）；风格取样只读这一处，不根据工作目录推断。 */
  readonly sessions: string
  readonly error: string | null
}
export interface MemoryConfigurationProvider {
  /** 按当前开关与连接状态生成一份配置；调用方每次建立宿主前读取一次。 */
  readonly read: () => Promise<MemoryHostConfiguration>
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
  return record(value) && value.version === 4 && typeof value.revision === 'number'
    && Number.isSafeInteger(value.revision) && value.revision >= 0
    && typeof value.enabled === 'boolean' && typeof value.disabledByMode === 'boolean'
    && typeof value.available === 'boolean'
    && record(value.api) && Object.keys(value.api).length === 2
    && typeof value.api.url === 'string' && typeof value.api.token === 'string'
    // 未配置连接是合法形态（记忆明确不可用并引导配置）；只有 available=true 才要求连接有效
    && (!value.available || (/^https?:\/\//.test(value.api.url) && value.api.token !== ''))
    && typeof value.sessions === 'string' && isAbsolute(value.sessions)
    && nullableText(value.error)
    && Array.isArray(value.projects) && value.projects.every(project => record(project)
      && Object.keys(project).length === 3 && typeof project.id === 'string' && project.id !== ''
      && typeof project.name === 'string' && project.name !== ''
      && typeof project.path === 'string' && isAbsolute(project.path))
    && typeof value.projectsUnavailable === 'boolean'
    && Object.keys(value).every(key => ['version', 'revision', 'enabled', 'disabledByMode', 'available', 'api',
      'projects', 'projectsUnavailable', 'sessions', 'error'].includes(key))
}

/** 未配置服务器连接时记忆明确不可用；桌面宿主只走服务器记忆 API。 */
export function managedMemoryConfiguration(enabled: boolean, revision: number,
  projects: readonly MemoryProject[], projectsUnavailable: boolean, sessions: string,
  api: { url: string; token: string } | null): MemoryHostConfiguration {
  const base: MemoryHostConfiguration = { version: 4, revision, enabled, disabledByMode: false, available: false,
    api: { url: api?.url ?? '', token: api?.token ?? '' }, projects, projectsUnavailable, sessions, error: null }
  if (api === null || !/^https?:\/\//.test(api.url) || api.token === '') {
    return { ...base, error: '未配置记忆服务器连接；请在设置页填写服务器地址与访问令牌。' }
  }
  return { ...base, available: true, error: null }
}
