/** Antigravity 独立会话、能力探测与账户额度的桌面桥接；不接受 CLI 路径或原始 ACP 请求。 */
import type { ProjectionMessage } from './runtime-api'

export const AGY_PROBE = 'antigravity:probe'
export const AGY_USAGE = 'antigravity:usage'
export const AGY_SESSION_COMMAND = 'antigravity:session-command'
export const AGY_SESSION_EVENT = 'antigravity:session-event'
export const AGY_PROMPT_LIMIT = 64 * 1024

export type AgyAvailabilityStatus =
  | 'unsupported-platform'
  | 'disabled'
  | 'not-installed'
  | 'incompatible-version'
  | 'authentication-required'
  | 'probe-failed'
  | 'ready'

export interface AgyModelSummary {
  readonly id: string
  readonly name: string
  readonly description?: string
}

export interface AgyThinkingOption {
  readonly value: string
  readonly name: string
}

export interface AgyAvailability {
  readonly status: AgyAvailabilityStatus
  readonly message: string
  readonly models: readonly AgyModelSummary[]
  readonly defaultModelId?: string | null
  readonly thinkingLevels?: readonly AgyThinkingOption[]
  readonly defaultThinkingLevel?: string | null
}

export type AgySessionCommand =
  | { kind: 'open'; projectPath: string; modelId?: string; thinkingLevel?: string }
  | { kind: 'prompt'; sessionId: string; text: string }
  | { kind: 'set-model'; sessionId: string; modelId: string }
  | { kind: 'set-thinking'; sessionId: string; thinkingLevel: string }
  | { kind: 'approve'; sessionId: string; approvalId: string; allow: boolean }
  | { kind: 'stop' | 'close'; sessionId: string }

export type AgySessionEvent = { sessionId: string } & (
  | {
      kind: 'config'
      modelId: string | null
      thinkingLevel: string | null
      models: readonly AgyModelSummary[]
      thinkingLevels: readonly AgyThinkingOption[]
    }
  | { kind: 'message'; message: ProjectionMessage }
  | { kind: 'message-delta'; messageId: string; text: string }
  | { kind: 'approval'; approvalId: string; title: string; paths: readonly string[] }
  | { kind: 'approval-ended'; approvalId: string }
  | { kind: 'closed'; reason: string }
)

export type AgySessionResult =
  | { ok: true; sessionId: string; historyWarning?: string }
  | { ok: false; message: string }

export interface AgyUsageWindow {
  readonly id: string
  readonly name: string
  readonly window: string
  readonly remainingPercent: number
  readonly resetAt: number | null
}

export interface AgyUsageGroup {
  readonly name: string
  readonly description?: string
  readonly windows: readonly AgyUsageWindow[]
}

export interface AgyUsageSnapshot {
  readonly groups: readonly AgyUsageGroup[]
  readonly fetchedAt: number
}

export type AgyUsageResult =
  | { readonly ok: true; readonly data: AgyUsageSnapshot }
  | {
      readonly ok: false
      readonly code: 'unsupported-platform' | 'not-installed' | 'authentication-required' | 'probe-failed'
      readonly message: string
    }

export interface AgySessionApi {
  agyProbe(force?: boolean): Promise<AgyAvailability>
  agyUsage(force?: boolean): Promise<AgyUsageResult>
  agySessionCommand(command: AgySessionCommand): Promise<AgySessionResult>
  onAgySessionEvent(listener: (event: AgySessionEvent) => void): () => void
}
