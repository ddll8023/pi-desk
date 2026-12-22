/** 生成物类型声明：与 memory-manager-web/server/style-sampling.mjs 的导出一致（vendor 的 .mjs 由同步脚本维护）。 */
import type { JsonObject } from '../engine'

export interface StyleSamplingProject {
  readonly id: string
  readonly name: string
  readonly path?: string
}

export interface StyleSamplingMessage {
  readonly quote: string
  readonly session_id: string
  readonly date: string
  readonly timestamp: string
  readonly cwd?: string | undefined
}

export interface StyleSamplingRequest {
  /** Agent 自行解析会话后提交的用户发言列表（按时间从前到后）。 */
  readonly messages: readonly StyleSamplingMessage[]
  /** 上次蒸馏水位（ISO 时间戳）；为空表示首次取样。 */
  readonly since: string | null
  readonly scope: 'current-project' | 'all'
  /** `scope` 为 current-project 时的注册表项目 ID。 */
  readonly projectId: string | null
  readonly projects: readonly StyleSamplingProject[]
  readonly maxChars: number
  readonly minChars: number
  /** 库里已收录样本与删除原句的键集合：由调用方读库后构造，取样模块不自己访问库。 */
  readonly usedKeys: ReadonlySet<string>
  /** 是否保留已收录样本：默认过滤，留作核对或重建时使用。 */
  readonly includeUsed: boolean
}

export const STYLE_SAMPLE_DEFAULTS: { readonly maxChars: number; readonly minChars: number }

export function sampleKey(sessionId: string, quote: string): string

export function isIsoTimestamp(value: unknown): boolean

export function collectStyleSamples(request: StyleSamplingRequest,
  projectIdOf: (cwd: string) => string | null): JsonObject
