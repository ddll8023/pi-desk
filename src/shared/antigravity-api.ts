/**
 * Google Antigravity 插件的跨进程契约：状态、ACP 连接诊断、订阅额度、登录控制与事件推送。
 *
 * 凭据始终由本机官方 `agy` CLI 持有，不进 Pi 的 `auth.json` 与桌面配置；
 * 预加载层与主进程共用本文件声明的通道和校验函数，拒绝联合之外的错误码与未声明字段。
 */
export const ANTIGRAVITY_STATUS_CHANNEL = 'desktop:antigravity-status'
export const ANTIGRAVITY_ACP_DIAGNOSTIC_CHANNEL = 'desktop:antigravity-acp-diagnostic'
export const ANTIGRAVITY_QUOTA_CHANNEL = 'desktop:antigravity-quota'
export const ANTIGRAVITY_LOGIN_START_CHANNEL = 'desktop:antigravity-login-start'
export const ANTIGRAVITY_LOGIN_SUBMIT_CODE_CHANNEL = 'desktop:antigravity-login-submit-code'
export const ANTIGRAVITY_LOGIN_CANCEL_CHANNEL = 'desktop:antigravity-login-cancel'
export const ANTIGRAVITY_WORKSPACE_PREVIEW_CHANNEL = 'desktop:antigravity-workspace-preview'
export const ANTIGRAVITY_WORKSPACE_APPLY_CHANNEL = 'desktop:antigravity-workspace-apply'
/** 登录输出与结束事件，主进程 → 页面单向推送。 */
export const ANTIGRAVITY_LOGIN_OUTPUT_EVENT = 'desktop:antigravity-login-output'
export const ANTIGRAVITY_LOGIN_DONE_EVENT = 'desktop:antigravity-login-done'

/** 登录会启动隔离内 `agy acp --login` 并流式推送输出；行数与单行字符保持有界，防止异常刷屏。 */
export const ANTIGRAVITY_MAX_OUTPUT_LINE_CHARS = 1_000
export const ANTIGRAVITY_MAX_URL_CHARS = 2_048
export const ANTIGRAVITY_MAX_SESSION_ID_CHARS = 128
export const ANTIGRAVITY_MAX_AUTH_CODE_CHARS = 4_096

export type AntigravityIssueCode =
  | 'ANTIGRAVITY_CLI_MISSING'
  | 'ANTIGRAVITY_CLI_OUTDATED'
  | 'ANTIGRAVITY_SANDBOX_UNAVAILABLE'
  | 'ANTIGRAVITY_NOT_LOGGED_IN'
  | 'ANTIGRAVITY_QUOTA_FAILED'
  | 'ANTIGRAVITY_LOGIN_BUSY'
  | 'FORBIDDEN'
  | 'INVALID_REQUEST'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'TRUST_REQUIRED'
  | 'INTERNAL_ERROR'
  | 'INVALID_RESPONSE'
  | 'BRIDGE_UNAVAILABLE'
  | 'BRIDGE_CALL_FAILED'

const ANTIGRAVITY_ISSUE_CODES: readonly AntigravityIssueCode[] = [
  'ANTIGRAVITY_CLI_MISSING',
  'ANTIGRAVITY_CLI_OUTDATED',
  'ANTIGRAVITY_SANDBOX_UNAVAILABLE',
  'ANTIGRAVITY_NOT_LOGGED_IN',
  'ANTIGRAVITY_QUOTA_FAILED',
  'ANTIGRAVITY_LOGIN_BUSY',
  'FORBIDDEN',
  'INVALID_REQUEST',
  'CONFLICT',
  'NOT_FOUND',
  'TRUST_REQUIRED',
  'INTERNAL_ERROR',
  'INVALID_RESPONSE',
  'BRIDGE_UNAVAILABLE',
  'BRIDGE_CALL_FAILED'
]

export interface AntigravityAccountInfo {
  readonly email: string | null
  readonly plan: string | null
}

/** 额度窗口：上游只给百分比与重置时间，不推算金额；缺值保留 null，不补零。 */
export interface AntigravityQuotaWindow {
  readonly label: string
  readonly usedPercent: number | null
  readonly remainingPercent: number | null
  readonly resetsAt: string | null
}

export interface AntigravityQuotaGroup {
  readonly id: string
  readonly label: string
  readonly windows: readonly AntigravityQuotaWindow[]
}

export interface AntigravityStatusView {
  /** `agy` 可执行性与版本；`outdated` 指低于 `1.5.18`。 */
  readonly cli: { readonly state: 'ready' | 'missing' | 'outdated'; readonly version: string | null }
  /** 登录态由一次 `/usage` 探测判定；`unknown` 表示探测失败且无法区分未登录与网络故障。 */
  readonly login: 'signed-in' | 'signed-out' | 'unknown'
  readonly account: AntigravityAccountInfo | null
  readonly checkedAt: string
}

const ACP_DIAGNOSTIC_FAILURES = [
  'cli-missing',
  'sandbox-unavailable',
  'start-failed',
  'handshake-timeout',
  'handshake-failed',
  'invalid-response'
] as const

export type AntigravityAcpDiagnosticFailure = typeof ACP_DIAGNOSTIC_FAILURES[number]

/** 仅反映一次隔离握手，不包含进程原文、登录状态或会话能力。 */
export type AntigravityAcpDiagnosticView =
  | { readonly state: 'ready' | 'incompatible-protocol'; readonly protocolVersion: number }
  | { readonly state: AntigravityAcpDiagnosticFailure }

export interface AntigravityQuotaView {
  readonly groups: readonly AntigravityQuotaGroup[]
  readonly account: AntigravityAccountInfo | null
  readonly fetchedAt: string
  /** 上游失败但存在上次成功快照时为 true，页面须标「上次结果」。 */
  readonly stale: boolean
}

export interface AntigravityLoginStartPayload {
  readonly sessionId: string
}

export interface AntigravityLoginOutputEvent {
  readonly sessionId: string
  readonly line: string
  readonly authUrl: string | null
}

export type AntigravityLoginOutcome = 'signed-in' | 'failed' | 'cancelled'

export interface AntigravityLoginDoneEvent {
  readonly sessionId: string
  readonly outcome: AntigravityLoginOutcome
  readonly message: string
}

export interface AntigravityError {
  readonly code: AntigravityIssueCode
  readonly message: string
}

export type AntigravityResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: AntigravityError }

export interface AntigravityQuotaRequest {
  readonly force: boolean
}

export interface AntigravityLoginCancelRequest {
  readonly sessionId: string
}

export interface AntigravityLoginSubmitCodeRequest {
  readonly sessionId: string
  readonly codeOrUrl: string
}

export type AntigravityWorkspaceChangeOperation = 'create' | 'modify' | 'delete'

export interface AntigravityWorkspaceChangeProposal {
  readonly relativePath: string
  readonly operation: AntigravityWorkspaceChangeOperation
  readonly content?: string
}

export interface AntigravityWorkspaceDiffEntry {
  readonly relativePath: string
  readonly operation: AntigravityWorkspaceChangeOperation
  readonly beforeSha256: string | null
  readonly afterSha256: string | null
  readonly beforeContent: string | null
  readonly afterContent: string | null
  readonly addedLines: number
  readonly removedLines: number
}

export interface AntigravityWorkspaceDiffPreview {
  readonly previewId: string
  readonly projectPath: string
  readonly createdAt: string
  readonly entries: readonly AntigravityWorkspaceDiffEntry[]
}

export interface AntigravityWorkspaceWritebackResult {
  readonly appliedPaths: readonly string[]
}

export interface AntigravityWorkspacePreviewRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly proposals: readonly AntigravityWorkspaceChangeProposal[]
}

export interface AntigravityWorkspaceApplyRequest {
  readonly runId: number
  readonly runtimeId: number
  readonly previewId: string
}

export interface AntigravityApi {
  readonly getAntigravityStatus: () => Promise<AntigravityResult<AntigravityStatusView>>
  readonly diagnoseAntigravityAcp: () => Promise<AntigravityResult<AntigravityAcpDiagnosticView>>
  readonly getAntigravityQuota: (force: boolean) => Promise<AntigravityResult<AntigravityQuotaView>>
  readonly startAntigravityLogin: () => Promise<AntigravityResult<AntigravityLoginStartPayload>>
  readonly submitAntigravityLoginCode: (sessionId: string, codeOrUrl: string) => Promise<AntigravityResult<null>>
  readonly cancelAntigravityLogin: (sessionId: string) => Promise<AntigravityResult<null>>
  readonly previewAntigravityWorkspaceChanges: (
    request: AntigravityWorkspacePreviewRequest
  ) => Promise<AntigravityResult<AntigravityWorkspaceDiffPreview>>
  readonly applyAntigravityWorkspaceWriteback: (
    request: AntigravityWorkspaceApplyRequest
  ) => Promise<AntigravityResult<AntigravityWorkspaceWritebackResult>>
  readonly onAntigravityLoginOutput: (listener: (event: AntigravityLoginOutputEvent) => void) => () => void
  readonly onAntigravityLoginDone: (listener: (event: AntigravityLoginDoneEvent) => void) => () => void
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every(key => keys.includes(key))
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isNullablePercent(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100)
}

export function isAntigravityIssueCode(value: unknown): value is AntigravityIssueCode {
  return typeof value === 'string' && ANTIGRAVITY_ISSUE_CODES.some(code => code === value)
}

function isAccountInfo(value: unknown): value is AntigravityAccountInfo | null {
  if (value === null) return true
  if (!isRecord(value) || !hasOnlyKeys(value, ['email', 'plan'])) return false
  return isNullableString(value.email) && isNullableString(value.plan)
}

function isQuotaWindow(value: unknown): value is AntigravityQuotaWindow {
  if (!isRecord(value) || !hasOnlyKeys(value, ['label', 'usedPercent', 'remainingPercent', 'resetsAt'])) {
    return false
  }
  return typeof value.label === 'string'
    && isNullablePercent(value.usedPercent)
    && isNullablePercent(value.remainingPercent)
    && isNullableString(value.resetsAt)
}

function isQuotaGroup(value: unknown): value is AntigravityQuotaGroup {
  if (!isRecord(value) || !hasOnlyKeys(value, ['id', 'label', 'windows'])) return false
  return typeof value.id === 'string'
    && typeof value.label === 'string'
    && Array.isArray(value.windows)
    && value.windows.every(isQuotaWindow)
}

export function isAntigravityStatusView(value: unknown): value is AntigravityStatusView {
  if (!isRecord(value) || !hasOnlyKeys(value, ['cli', 'login', 'account', 'checkedAt'])) {
    return false
  }
  if (!isRecord(value.cli) || !hasOnlyKeys(value.cli, ['state', 'version'])) return false
  if (value.cli.state !== 'ready' && value.cli.state !== 'missing' && value.cli.state !== 'outdated') {
    return false
  }
  if (!isNullableString(value.cli.version)) return false
  if (value.login !== 'signed-in' && value.login !== 'signed-out' && value.login !== 'unknown') return false
  return isAccountInfo(value.account) && typeof value.checkedAt === 'string'
}

export function isAntigravityAcpDiagnosticView(value: unknown): value is AntigravityAcpDiagnosticView {
  if (!isRecord(value)) return false
  const { state, protocolVersion } = value
  if (state === 'ready' || state === 'incompatible-protocol') {
    return hasOnlyKeys(value, ['state', 'protocolVersion']) && typeof protocolVersion === 'number'
      && Number.isSafeInteger(protocolVersion) && protocolVersion > 0
  }
  return hasOnlyKeys(value, ['state']) && ACP_DIAGNOSTIC_FAILURES.some(failure => state === failure)
}

export function isAntigravityQuotaView(value: unknown): value is AntigravityQuotaView {
  if (!isRecord(value) || !hasOnlyKeys(value, ['groups', 'account', 'fetchedAt', 'stale'])) return false
  return Array.isArray(value.groups)
    && value.groups.every(isQuotaGroup)
    && isAccountInfo(value.account)
    && typeof value.fetchedAt === 'string'
    && typeof value.stale === 'boolean'
}

export function isAntigravityLoginStartPayload(value: unknown): value is AntigravityLoginStartPayload {
  if (!isRecord(value) || !hasOnlyKeys(value, ['sessionId'])) return false
  return typeof value.sessionId === 'string'
    && value.sessionId.length > 0
    && value.sessionId.length <= ANTIGRAVITY_MAX_SESSION_ID_CHARS
}

export function isAntigravityQuotaRequest(value: unknown): value is AntigravityQuotaRequest {
  if (!isRecord(value) || !hasOnlyKeys(value, ['force'])) return false
  return typeof value.force === 'boolean'
}

export function isAntigravityLoginCancelRequest(value: unknown): value is AntigravityLoginCancelRequest {
  if (!isRecord(value) || !hasOnlyKeys(value, ['sessionId'])) return false
  return typeof value.sessionId === 'string'
    && value.sessionId.trim() !== ''
    && value.sessionId.length <= ANTIGRAVITY_MAX_SESSION_ID_CHARS
}

export function isAntigravityLoginSubmitCodeRequest(value: unknown): value is AntigravityLoginSubmitCodeRequest {
  if (!isRecord(value) || !hasOnlyKeys(value, ['sessionId', 'codeOrUrl'])) return false
  if (typeof value.sessionId !== 'string' || value.sessionId.trim() === '' || value.sessionId.length > ANTIGRAVITY_MAX_SESSION_ID_CHARS) {
    return false
  }
  if (typeof value.codeOrUrl !== 'string') return false
  const trimmed = value.codeOrUrl.trim()
  return trimmed.length > 0 && trimmed.length <= ANTIGRAVITY_MAX_AUTH_CODE_CHARS && !/[\r\n\0]/.test(trimmed)
}

export function isAntigravityResult<T>(
  value: unknown,
  isData: (data: unknown) => data is T
): value is AntigravityResult<T> {
  if (!isRecord(value)) return false
  if (value.ok === true) {
    return hasOnlyKeys(value, ['ok', 'data']) && isData(value.data)
  }
  if (value.ok !== false || !hasOnlyKeys(value, ['ok', 'error']) || !isRecord(value.error)) return false
  const { code, message } = value.error
  return hasOnlyKeys(value.error, ['code', 'message']) && isAntigravityIssueCode(code) && typeof message === 'string'
}

export function isAntigravityNull(value: unknown): value is null {
  return value === null
}

export function isAntigravityLoginOutputEvent(value: unknown): value is AntigravityLoginOutputEvent {
  if (!isRecord(value) || !hasOnlyKeys(value, ['sessionId', 'line', 'authUrl'])) return false
  return typeof value.sessionId === 'string'
    && value.sessionId.length > 0
    && typeof value.line === 'string'
    && (value.authUrl === null || (typeof value.authUrl === 'string' && value.authUrl.length <= ANTIGRAVITY_MAX_URL_CHARS))
}

export function isAntigravityLoginDoneEvent(value: unknown): value is AntigravityLoginDoneEvent {
  if (!isRecord(value) || !hasOnlyKeys(value, ['sessionId', 'outcome', 'message'])) return false
  return typeof value.sessionId === 'string'
    && value.sessionId.length > 0
    && (value.outcome === 'signed-in' || value.outcome === 'failed' || value.outcome === 'cancelled')
    && typeof value.message === 'string'
}

function isWorkspaceProposal(value: unknown): value is AntigravityWorkspaceChangeProposal {
  if (!isRecord(value) || !hasOnlyKeys(value, ['relativePath', 'operation', 'content'])) return false
  if (typeof value.relativePath !== 'string' || value.relativePath.trim() === '') return false
  if (value.operation !== 'create' && value.operation !== 'modify' && value.operation !== 'delete') return false
  return value.content === undefined || typeof value.content === 'string'
}

export function isAntigravityWorkspacePreviewRequest(value: unknown): value is AntigravityWorkspacePreviewRequest {
  if (!isRecord(value) || !hasOnlyKeys(value, ['runId', 'runtimeId', 'proposals'])) return false
  return typeof value.runId === 'number' && Number.isSafeInteger(value.runId) && value.runId > 0
    && typeof value.runtimeId === 'number' && Number.isSafeInteger(value.runtimeId) && value.runtimeId > 0
    && Array.isArray(value.proposals) && value.proposals.length > 0 && value.proposals.length <= 32
    && value.proposals.every(isWorkspaceProposal)
}

export function isAntigravityWorkspaceApplyRequest(value: unknown): value is AntigravityWorkspaceApplyRequest {
  if (!isRecord(value) || !hasOnlyKeys(value, ['runId', 'runtimeId', 'previewId'])) return false
  return typeof value.runId === 'number' && Number.isSafeInteger(value.runId) && value.runId > 0
    && typeof value.runtimeId === 'number' && Number.isSafeInteger(value.runtimeId) && value.runtimeId > 0
    && typeof value.previewId === 'string' && value.previewId.trim() !== '' && value.previewId.length <= 128
}

function isWorkspaceDiffEntry(value: unknown): value is AntigravityWorkspaceDiffEntry {
  if (!isRecord(value) || !hasOnlyKeys(value, [
    'relativePath', 'operation', 'beforeSha256', 'afterSha256',
    'beforeContent', 'afterContent', 'addedLines', 'removedLines'
  ])) return false
  return typeof value.relativePath === 'string'
    && (value.operation === 'create' || value.operation === 'modify' || value.operation === 'delete')
    && isNullableString(value.beforeSha256)
    && isNullableString(value.afterSha256)
    && isNullableString(value.beforeContent)
    && isNullableString(value.afterContent)
    && typeof value.addedLines === 'number' && Number.isInteger(value.addedLines) && value.addedLines >= 0
    && typeof value.removedLines === 'number' && Number.isInteger(value.removedLines) && value.removedLines >= 0
}

export function isAntigravityWorkspaceDiffPreview(value: unknown): value is AntigravityWorkspaceDiffPreview {
  if (!isRecord(value) || !hasOnlyKeys(value, ['previewId', 'projectPath', 'createdAt', 'entries'])) return false
  return typeof value.previewId === 'string' && value.previewId !== ''
    && typeof value.projectPath === 'string' && value.projectPath !== ''
    && typeof value.createdAt === 'string'
    && Array.isArray(value.entries) && value.entries.every(isWorkspaceDiffEntry)
}

export function isAntigravityWorkspaceWritebackResult(value: unknown): value is AntigravityWorkspaceWritebackResult {
  if (!isRecord(value) || !hasOnlyKeys(value, ['appliedPaths'])) return false
  return Array.isArray(value.appliedPaths) && value.appliedPaths.every(item => typeof item === 'string')
}
