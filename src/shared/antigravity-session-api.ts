/** Antigravity 独立会话与探测的桌面桥接；不接受 CLI 路径或原始 ACP 请求。 */
import type { ProjectionMessage } from './runtime-api'

export const AGY_PROBE = 'antigravity:probe'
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

export interface AgyAvailability {
  readonly status: AgyAvailabilityStatus
  readonly message: string
  readonly models: readonly AgyModelSummary[]
}

export type AgySessionCommand =
  | { kind: 'open'; projectPath: string; modelId?: string }
  | { kind: 'prompt'; sessionId: string; text: string }
  | { kind: 'approve'; sessionId: string; approvalId: string; allow: boolean }
  | { kind: 'stop' | 'close'; sessionId: string }

export type AgySessionEvent = { sessionId: string } & (
  | { kind: 'message'; message: ProjectionMessage }
  | { kind: 'message-delta'; messageId: string; text: string }
  | { kind: 'approval'; approvalId: string; title: string; paths: readonly string[] }
  | { kind: 'approval-ended'; approvalId: string }
  | { kind: 'closed'; reason: string }
)

export type AgySessionResult =
  | { ok: true; sessionId: string; historyWarning?: string }
  | { ok: false; message: string }

export interface AgySessionApi {
  agyProbe(force?: boolean): Promise<AgyAvailability>
  agySessionCommand(command: AgySessionCommand): Promise<AgySessionResult>
  onAgySessionEvent(listener: (event: AgySessionEvent) => void): () => void
}
