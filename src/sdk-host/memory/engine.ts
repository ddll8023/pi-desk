/** 服务器记忆客户端的配置与响应类型边界，不探测或读取本地记忆库。 */
import { fileURLToPath } from 'node:url'
import type { MemoryHostConfiguration } from '../../shared-process/memory-runtime'
import { missing, readText } from './files'

export const DOMAINS = ['communication', 'coding', 'learning', 'workflow'] as const
export type Domain = typeof DOMAINS[number]
export type SearchMode = 'auto' | 'records' | 'recent' | 'historical'
export type JsonObject = Record<string, unknown>
export type MemoryApiConfig = NonNullable<MemoryHostConfiguration['api']>
export type MemoryConfig = Pick<MemoryHostConfiguration,
  'revision' | 'available' | 'projects' | 'projectsUnavailable'> & {
  api: MemoryApiConfig | null
  sessions: string | null
  profileDomains: Domain[]
  hostEnabled: boolean
  unavailableReason: string | null
}

/** 服务器画像与风格缓存共用的签名。 */
export interface ProfileSignature {
  readonly signature: string
}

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
export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 连接只来自桌面宿主；缺失时保留不可用原因，不启用其他数据来源。 */
export async function loadConfig(host?: MemoryHostConfiguration): Promise<MemoryConfig> {
  let data: JsonObject = {}
  try {
    const configPath = fileURLToPath(new URL('./config.json', import.meta.url))
    data = object(JSON.parse(await readText(configPath, 65_536)), '配置')
  } catch (error) {
    if (!missing(error)) throw error
  }
  const profileDomains = Array.isArray(data.profileDomains)
    ? [...new Set(data.profileDomains.map(domain))]
    : [...DOMAINS]
  return { profileDomains, revision: host?.revision ?? 0, hostEnabled: host?.enabled ?? true,
    available: host?.available ?? false, unavailableReason: host === undefined ? '记忆连接未配置' : host.error,
    api: host?.api ?? null, projects: host?.projects ?? [], projectsUnavailable: host?.projectsUnavailable ?? false,
    sessions: host?.sessions ?? null }
}
