/**
 * 进程占用共享 API 契约：
 * 主进程回传一次采样得到的只读快照（本应用进程合计、整机内存与逐进程条目），
 * 页面不自行调用系统命令，也不推断未登记进程的身份。内存口径随平台不同，由快照字段显式携带。
 */
import type { DesktopError } from './desktop-api'

export const PROCESS_USAGE_SNAPSHOT_CHANNEL = 'desktop:process-usage-snapshot'

/** 进程角色：Electron 进程按类型归类，外部子进程按登记表归类，其余统一为辅助进程。 */
export type ProcessUsageRole =
  | 'main'
  | 'renderer'
  | 'gpu'
  | 'network'
  | 'sdk-host'
  | 'terminal-daemon'
  | 'auth-helper'
  | 'helper'

/** 内存口径：macOS/Linux 为求和 RSS，Windows 为求和 working set。 */
export type MemoryAccounting = 'summed-rss' | 'summed-working-set'

export interface ProcessUsageEntry {
  readonly pid: number
  readonly role: ProcessUsageRole
  /** 可读归属（如宿主编号）；取不到时为 null，界面显示占位符。 */
  readonly owner: string | null
  readonly memoryBytes: number
  /** 单核百分比；Electron 指标的数值为距上次调用的平均。 */
  readonly cpuPercent: number
  /** 运行时长毫秒；平台数值缺失或无法解析时为 null，不用 0 伪装。 */
  readonly uptimeMs: number | null
}

export interface SystemMemoryUsage {
  readonly totalBytes: number
  readonly usedBytes: number
}

export interface ProcessUsageSample {
  readonly capturedAt: number
  readonly memoryAccounting: MemoryAccounting
  readonly appMemoryBytes: number
  readonly appCpuPercent: number
  readonly processCount: number
  /** 外部子进程探测命令失败或超时；此时 processes 可能缺少已登记的外部进程。 */
  readonly probeFailed: boolean
  /** 整机内存读取失败时为 null，不用 0 伪装。 */
  readonly systemMemory: SystemMemoryUsage | null
  readonly processes: readonly ProcessUsageEntry[]
}

export type ProcessUsageResult =
  | { readonly ok: true; readonly data: ProcessUsageSample }
  | { readonly ok: false; readonly error: DesktopError }

export interface ProcessUsageApi {
  getProcessUsage: () => Promise<ProcessUsageResult>
}

const ROLES: readonly ProcessUsageRole[] = [
  'main', 'renderer', 'gpu', 'network', 'sdk-host', 'terminal-daemon', 'auth-helper', 'helper'
]
const ACCOUNTINGS: readonly MemoryAccounting[] = ['summed-rss', 'summed-working-set']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isRole(value: unknown): value is ProcessUsageRole {
  return typeof value === 'string' && ROLES.some(role => role === value)
}

function isEntry(value: unknown): value is ProcessUsageEntry {
  if (!isRecord(value)) return false
  return typeof value.pid === 'number' && Number.isSafeInteger(value.pid) && value.pid > 0
    && isRole(value.role)
    && (value.owner === null || typeof value.owner === 'string')
    && isNonNegativeNumber(value.memoryBytes)
    && isNonNegativeNumber(value.cpuPercent)
    && (value.uptimeMs === null || isNonNegativeNumber(value.uptimeMs))
}

function isSystemMemory(value: unknown): value is SystemMemoryUsage {
  if (!isRecord(value)) return false
  return typeof value.totalBytes === 'number' && Number.isFinite(value.totalBytes) && value.totalBytes > 0
    && isNonNegativeNumber(value.usedBytes)
}

function isSample(value: unknown): value is ProcessUsageSample {
  if (!isRecord(value)) return false
  return typeof value.capturedAt === 'number' && Number.isSafeInteger(value.capturedAt) && value.capturedAt >= 0
    && typeof value.memoryAccounting === 'string' && ACCOUNTINGS.some(item => item === value.memoryAccounting)
    && isNonNegativeNumber(value.appMemoryBytes)
    && isNonNegativeNumber(value.appCpuPercent)
    && typeof value.processCount === 'number' && Number.isSafeInteger(value.processCount) && value.processCount >= 0
    && typeof value.probeFailed === 'boolean'
    && (value.systemMemory === null || isSystemMemory(value.systemMemory))
    && Array.isArray(value.processes) && value.processes.every(isEntry)
}

function isFailure(value: Record<string, unknown>): boolean {
  const error = value.error
  return isRecord(error) && typeof error.code === 'string' && typeof error.message === 'string'
}

export function isProcessUsageResult(value: unknown): value is ProcessUsageResult {
  if (!isRecord(value)) return false
  if (value.ok === false) return isFailure(value)
  return value.ok === true && isSample(value.data)
}
