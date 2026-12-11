/** 会话内后台任务契约：进程快照、停止与输出读取请求、输出尾部行数上限，以及跨进程校验；存活与退出全部取宿主登记的进程事实，不按输出或命令文本推断。 */

import { isRuntimeError, isRuntimeTarget } from './resources'
import type { RuntimeError, RuntimeTarget } from './status'

/** 输出尾部行数上限：与宿主环形缓冲的保留上限一致，超过保留量的行数读取没有意义。 */
export const BACKGROUND_OUTPUT_MAX_LINES = 800
/** 工具与界面缺省读取的行数：排错只看尾部，够确认端口与报错即可。 */
export const BACKGROUND_OUTPUT_DEFAULT_LINES = 60

/** 任务标识只接受固定字符集与长度；宿主用 `bg_` 加随机串生成，页面不能自造。 */
const TASK_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
/** 单帧快照的条目上限：与宿主协议帧一致，超出按越界整帧丢弃。 */
const SNAPSHOT_MAX_TASKS = 64
const TASK_VIEW_KEYS = ['taskId', 'label', 'command', 'pid', 'port', 'startedAt', 'endedAt', 'phase', 'exitCode']

export type BackgroundTaskPhase = 'starting' | 'running' | 'stopping' | 'exited' | 'failed' | 'killed'

/** 一条已登记后台进程的快照：pid、端口、阶段与退出码都是进程事实；`pid` 为 null 表示进程未给出可用编号。 */
export interface BackgroundTaskView {
  readonly taskId: string
  readonly label: string
  readonly command: string
  readonly pid: number | null
  readonly port: number | null
  readonly startedAt: number
  readonly endedAt: number | null
  readonly phase: BackgroundTaskPhase
  readonly exitCode: number | null
}

/** 快照：`runtimeId` 固定来源绑定代际；`runId` 由桥接层补上，缺失或为 null 时无法归属到运行实例。 */
export interface BackgroundTasksSnapshot {
  readonly runtimeId: number
  readonly tasks: readonly BackgroundTaskView[]
  readonly runId?: number | null
}

/** 查询与停止都回传当前绑定的完整清单，页面不自行合并。 */
export type BackgroundTasksResult =
  | { readonly ok: true; readonly data: BackgroundTasksSnapshot }
  | { readonly ok: false; readonly error: RuntimeError }

export interface BackgroundStopRequest {
  readonly target: RuntimeTarget
  readonly taskId: string
}

export interface BackgroundOutputRequest {
  readonly target: RuntimeTarget
  readonly taskId: string
  readonly lines: number
}

/** 输出尾部：`truncated` 表示前面还有被截断的内容，不等于进程已结束。 */
export interface BackgroundOutputView {
  readonly taskId: string
  readonly text: string
  readonly truncated: boolean
}

export type BackgroundOutputResult =
  | { readonly ok: true; readonly data: BackgroundOutputView }
  | { readonly ok: false; readonly error: RuntimeError }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 只接受声明过的字段：未知字段整帧拒绝，不把半份载荷当成本会话的事实。 */
function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every(key => keys.includes(key))
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isNullablePositiveInteger(value: unknown): value is number | null {
  return value === null || isPositiveInteger(value)
}

function isTaskPhase(value: unknown): value is BackgroundTaskPhase {
  return value === 'starting' || value === 'running' || value === 'stopping'
    || value === 'exited' || value === 'failed' || value === 'killed'
}

/** 退出码允许 Windows 的 32 位异常码与 POSIX 的负值；浮点与越界值一律拒绝。 */
function isExitCode(value: unknown): value is number | null {
  if (value === null) return true
  return typeof value === 'number' && Number.isInteger(value)
    && value >= -2_147_483_648 && value <= 4_294_967_295
}

export function isBackgroundTaskId(value: unknown): value is string {
  return typeof value === 'string' && TASK_ID_PATTERN.test(value)
}

export function isBackgroundTaskView(value: unknown): value is BackgroundTaskView {
  if (!isRecord(value)) return false
  if (!isBackgroundTaskId(value.taskId)) return false
  if (typeof value.label !== 'string' || value.label === '' || value.label.length > 40) return false
  if (typeof value.command !== 'string' || value.command === '' || value.command.length > 2000) return false
  if (!isNullablePositiveInteger(value.pid)) return false
  if (value.port !== null && !(isPositiveInteger(value.port) && value.port <= 65535)) return false
  if (!isPositiveInteger(value.startedAt)) return false
  if (!isNullablePositiveInteger(value.endedAt)) return false
  if (!isTaskPhase(value.phase)) return false
  if (!isExitCode(value.exitCode)) return false
  return hasOnlyKeys(value, TASK_VIEW_KEYS)
}

export function isBackgroundTasksSnapshot(value: unknown): value is BackgroundTasksSnapshot {
  if (!isRecord(value)) return false
  // 未绑定时来源用 0 占位，页面据此丢弃其他实例的快照，因此不要求正数。
  if (typeof value.runtimeId !== 'number' || !Number.isSafeInteger(value.runtimeId) || value.runtimeId < 0) return false
  if (!Array.isArray(value.tasks) || value.tasks.length > SNAPSHOT_MAX_TASKS) return false
  if (!value.tasks.every(isBackgroundTaskView)) return false
  const runId = value.runId
  if (runId !== undefined && runId !== null && !isPositiveInteger(runId)) return false
  return hasOnlyKeys(value, ['runtimeId', 'tasks', 'runId'])
}

export function isBackgroundTasksResult(value: unknown): value is BackgroundTasksResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isBackgroundTasksSnapshot(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return isRuntimeError(value.error)
}

export function isBackgroundStopRequest(value: unknown): value is BackgroundStopRequest {
  if (!isRecord(value)) return false
  return isRuntimeTarget(value.target) && isBackgroundTaskId(value.taskId)
    && hasOnlyKeys(value, ['target', 'taskId'])
}

export function isBackgroundOutputRequest(value: unknown): value is BackgroundOutputRequest {
  if (!isRecord(value)) return false
  const lines = value.lines
  return isRuntimeTarget(value.target) && isBackgroundTaskId(value.taskId)
    && typeof lines === 'number' && Number.isSafeInteger(lines)
    && lines >= 1 && lines <= BACKGROUND_OUTPUT_MAX_LINES
    && hasOnlyKeys(value, ['target', 'taskId', 'lines'])
}

export function isBackgroundOutputView(value: unknown): value is BackgroundOutputView {
  if (!isRecord(value)) return false
  return isBackgroundTaskId(value.taskId) && typeof value.text === 'string'
    && typeof value.truncated === 'boolean'
    && hasOnlyKeys(value, ['taskId', 'text', 'truncated'])
}

export function isBackgroundOutputResult(value: unknown): value is BackgroundOutputResult {
  if (!isRecord(value)) return false
  if (value.ok === true) return isBackgroundOutputView(value.data)
  if (value.ok !== false || !isRecord(value.error)) return false
  return isRuntimeError(value.error)
}
