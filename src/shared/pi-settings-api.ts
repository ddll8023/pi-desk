/**
 * Pi 设置（Pi 的 `<agent-dir>/settings.json`）的受限 IPC 契约：默认模型（`defaultProvider`/`defaultModel`）
 * 与按模型覆盖的思考档位（`modelThinkingLevels`）、压缩预留（`compaction.modelOverrides`）。只定义固定通道、结果形状、长度边界与跨进程
 * 响应校验，不含任何凭据内容。
 *
 * 边界：桌面端只读写上述键，settings.json 的其他键（主题、包声明、全局思考档位、全局压缩值等）一律原样保留；
 * 具体文件读写与并发防护在主进程的 `PiSettingsManager`，本契约只描述页面能看到的结果。
 */
import type { DesktopErrorCode } from './desktop-api'
import type { ModelIdentity, ThinkingLevel } from './runtime-api'
import { isModelIdentity, isThinkingLevel } from './runtime-api'

/** 零参数：读取 Pi 的默认模型；settings.json 没有设置时为 null。 */
export const PI_SETTINGS_GET_DEFAULT_MODEL_CHANNEL = 'desktop:pi-settings-get-default-model'
/** 只接受 `{ provider, modelId }`：写入 Pi 的默认模型。 */
export const PI_SETTINGS_SET_DEFAULT_MODEL_CHANNEL = 'desktop:pi-settings-set-default-model'
/** 零参数：读取压缩预留的全局值与逐模型覆盖。 */
export const PI_SETTINGS_GET_COMPACTION_CHANNEL = 'desktop:pi-settings-get-compaction'
/** 只接受 `{ provider, modelId, reserveTokens }`：写入或清除逐模型压缩预留。 */
export const PI_SETTINGS_SET_COMPACTION_CHANNEL = 'desktop:pi-settings-set-compaction'

/** 复用桌面错误码；写失败时保留主进程给出的原因文本。 */
export type PiDefaultModelErrorCode = DesktopErrorCode

export interface PiDefaultModelError {
  readonly code: PiDefaultModelErrorCode
  readonly message: string
}

/** 默认模型读取结果；null 表示 settings.json 未设置这两个键。 */
export type PiDefaultModelResult =
  | { readonly ok: true; readonly data: ModelIdentity | null }
  | { readonly ok: false; readonly error: PiDefaultModelError }

export const PI_SETTINGS_GET_THINKING_CHANNEL = 'desktop:pi-settings-get-model-thinking'
export const PI_SETTINGS_SET_THINKING_CHANNEL = 'desktop:pi-settings-set-model-thinking'

export type PiModelThinkingSnapshot = Readonly<Record<string, ThinkingLevel>>
export type PiModelThinkingResult =
  | { readonly ok: true; readonly data: PiModelThinkingSnapshot }
  | { readonly ok: false; readonly error: PiDefaultModelError }
export interface PiModelThinkingRequest extends ModelIdentity {
  readonly level: ThinkingLevel | null
}

export function isPiModelThinkingRequest(value: unknown): value is PiModelThinkingRequest {
  return isRecord(value) && Object.keys(value).every(key => ['provider', 'modelId', 'level'].includes(key))
    && isBoundedIdentifier(value.provider) && !value.provider.includes('/') && isBoundedIdentifier(value.modelId)
    && (value.level === null || isThinkingLevel(value.level))
}

export function isPiModelThinkingResult(value: unknown): value is PiModelThinkingResult {
  if (!isRecord(value)) return false
  if (value.ok === false) return isPiDefaultModelResult(value)
  return value.ok === true && isRecord(value.data) && Object.values(value.data).every(isThinkingLevel)
}

export interface PiSettingsApi {
  readonly getPiModelThinking: () => Promise<PiModelThinkingResult>
  readonly setPiModelThinking: (request: PiModelThinkingRequest) => Promise<PiModelThinkingResult>
  /** 读取 Pi 的默认模型；不启动 Runtime，也不修改任何文件。 */
  readonly getPiDefaultModel: () => Promise<PiDefaultModelResult>
  /** 写入 Pi 的默认模型；settings.json 的其他键原样保留。 */
  readonly setPiDefaultModel: (model: ModelIdentity) => Promise<PiDefaultModelResult>
  /** 读取压缩预留：全局值与该模型的覆盖值；不启动 Runtime。 */
  readonly getPiCompaction: () => Promise<PiCompactionResult>
  /** 写入或清除某个模型的压缩预留；settings.json 的其他键原样保留。 */
  readonly setPiCompaction: (request: PiCompactionSetRequest) => Promise<PiCompactionResult>
}

/** 单个模型的压缩覆盖；`reserveTokens` 是从压缩触发点反推的预留 token 数。 */
export interface PiCompactionModelOverride {
  readonly provider: string
  readonly modelId: string
  readonly reserveTokens: number
}

/** settings.json 的压缩预算投影；全局值为 null 表示使用 Pi 的内置默认。 */
export interface PiCompactionSnapshot {
  readonly reserveTokens: number | null
  readonly modelOverrides: readonly PiCompactionModelOverride[]
}

export type PiCompactionResult =
  | { readonly ok: true; readonly data: PiCompactionSnapshot }
  | { readonly ok: false; readonly error: PiDefaultModelError }

/** 压缩预留写入请求：`null` 表示删除该模型的覆盖，回退到全局值。 */
export interface PiCompactionSetRequest {
  readonly provider: string
  readonly modelId: string
  readonly reserveTokens: number | null
}

// 与 desktop-api.ts 的共享错误码保持一致；本契约不追加专有错误码。
const PI_DEFAULT_MODEL_ERROR_CODES: readonly string[] = [
  'FORBIDDEN',
  'INVALID_REQUEST',
  'INTERNAL_ERROR',
  'INVALID_RESPONSE',
  'BRIDGE_UNAVAILABLE',
  'BRIDGE_CALL_FAILED'
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// TypeScript 声明不能保证 invoke 的实际返回值；沙箱桥接只放行本契约。
export function isPiDefaultModelResult(value: unknown): value is PiDefaultModelResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return value.data === null || isModelIdentity(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false

  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && PI_DEFAULT_MODEL_ERROR_CODES.includes(code)
}

/** 写请求校验：只接受模型身份本身，拒绝多余字段。 */
export function isPiDefaultModelSetRequest(value: unknown): value is ModelIdentity {
  return isModelIdentity(value)
}

/** 标识长度上限；只限制形状，合法性由 Pi 判定。 */
export const PI_SETTINGS_MAX_IDENTIFIER_CHARS = 128

function isBoundedIdentifier(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && value.length <= PI_SETTINGS_MAX_IDENTIFIER_CHARS
}

function isReserveTokens(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/** 压缩快照校验：全局值可为 null；覆盖项的预留值必须是正整数。 */
export function isPiCompactionResult(value: unknown): value is PiCompactionResult {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    const data = value.data
    if (!isRecord(data)) return false
    if (data.reserveTokens !== null && !isReserveTokens(data.reserveTokens)) return false
    if (!Array.isArray(data.modelOverrides)) return false
    return data.modelOverrides.every((entry: unknown) => (
      isRecord(entry)
      && isBoundedIdentifier(entry.provider)
      && isBoundedIdentifier(entry.modelId)
      && isReserveTokens(entry.reserveTokens)
    ))
  }
  if (value.ok !== false || !isRecord(value.error)) return false
  const { code, message } = value.error
  return typeof message === 'string'
    && typeof code === 'string'
    && PI_DEFAULT_MODEL_ERROR_CODES.includes(code)
}

/** 压缩写入校验：拒绝多余字段；`reserveTokens` 为 null 表示删除覆盖。 */
export function isPiCompactionSetRequest(value: unknown): value is PiCompactionSetRequest {
  if (!isRecord(value)) return false
  if (!Object.keys(value).every((key) => key === 'provider' || key === 'modelId' || key === 'reserveTokens')) return false
  if (!isBoundedIdentifier(value.provider) || !isBoundedIdentifier(value.modelId)) return false
  return value.reserveTokens === null || isReserveTokens(value.reserveTokens)
}
