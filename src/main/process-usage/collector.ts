/**
 * 进程占用采集：
 * Electron 自带指标覆盖主进程与其直接子进程（渲染器、GPU、网络与 utilityProcess），
 * 已登记的外部 Node 子进程（终端守护、认证辅助）经平台命令补充。
 * 每次只返回当前快照，不保存历史；采集失败不抛出到界面：外部探测命令失败或超时以快照的 `probeFailed` 标记，整机内存读不到为 `null`，缺失条目直接省略。
 */
import { app } from 'electron'
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { freemem, totalmem } from 'node:os'
import type {
  MemoryAccounting,
  ProcessUsageEntry,
  ProcessUsageRole,
  ProcessUsageSample,
  SystemMemoryUsage
} from '../../shared/process-usage-api'
import { registeredProcesses } from './process-registry'

/** 平台命令的等待上限；超时按缺失处理，不拖慢下一次轮询。 */
const PROBE_TIMEOUT_MS = 2_000
const PROBE_MAX_BUFFER = 512 * 1024

interface ProbedProcess {
  readonly memoryBytes: number
  readonly cpuPercent: number
  readonly uptimeMs: number | null
}

/** 平台命令统一入口：超时、非零退出等失败返回 null；进程探测据此在快照中标记 `probeFailed`，不把失败当作 0 或空值。 */
function runProbe(file: string, args: readonly string[]): Promise<string | null> {
  return new Promise(resolve => {
    execFile(file, [...args], { timeout: PROBE_TIMEOUT_MS, windowsHide: true, maxBuffer: PROBE_MAX_BUFFER }, (error, stdout) => {
      resolve(error === null ? String(stdout) : null)
    })
  })
}

function memoryAccounting(): MemoryAccounting {
  return process.platform === 'win32' ? 'summed-working-set' : 'summed-rss'
}

/** Electron 指标中的进程类型映射；utility 进程名称可区分网络服务与 Pi SDK 宿主。 */
function roleFromMetric(type: string, serviceName?: string, name?: string): ProcessUsageRole {
  if (type === 'Browser') return 'main'
  if (type === 'Tab') return 'renderer'
  if (type === 'GPU') return 'gpu'
  const label = `${serviceName ?? ''} ${name ?? ''}`.toLowerCase()
  if (label.includes('pi sdk host')) return 'sdk-host'
  if (label.includes('network')) return 'network'
  return 'helper'
}

/** ps 的 etime 形如 `[[dd-]hh:]mm:ss`；无法解析时返回 null，由界面显示占位符而不是 0 秒。 */
function parseElapsed(text: string): number | null {
  const daySplit = text.split('-')
  if (daySplit.length > 2) return null
  let days = 0
  let clock = text
  if (daySplit.length === 2) {
    const dayText = Number(daySplit[0])
    if (!Number.isFinite(dayText)) return null
    days = dayText
    clock = daySplit[1] ?? ''
  }
  const parts = clock.split(':').map(Number)
  if (parts.some(value => !Number.isFinite(value) || value < 0)) return null
  const [first, second, third] = parts
  if (second === undefined || first === undefined) return null
  const seconds = third === undefined ? first * 60 + second : first * 3_600 + second * 60 + third
  return Math.max(0, (days * 86_400 + seconds) * 1_000)
}

/** macOS/Linux 经 ps 读取已登记 pid 的 RSS（KB）、单核 CPU 百分比与运行时长。 */
async function probePosix(pids: readonly number[]): Promise<Map<number, ProbedProcess> | null> {
  const output = await runProbe('ps', ['-o', 'pid=,rss=,%cpu=,etime=', '-p', pids.join(',')])
  if (output === null) return null
  const result = new Map<number, ProbedProcess>()
  for (const line of output.split('\n')) {
    const parts = line.trim().split(/\s+/)
    if (parts.length < 4) continue
    const [pidText, rssText, cpuText, etimeText] = parts
    if (pidText === undefined || rssText === undefined || cpuText === undefined || etimeText === undefined) continue
    const pid = Number(pidText)
    const rssKb = Number(rssText)
    const cpuPercent = Number(cpuText)
    if (!Number.isSafeInteger(pid) || !Number.isFinite(rssKb) || !Number.isFinite(cpuPercent)) continue
    result.set(pid, {
      memoryBytes: Math.max(0, Math.round(rssKb * 1024)),
      cpuPercent: Math.max(0, cpuPercent),
      uptimeMs: parseElapsed(etimeText)
    })
  }
  return result
}

/** Windows 的 Get-Process 只给累计 CPU 秒数；相邻两次采样差值换算单核百分比。 */
const windowsCpuBaseline = new Map<number, { readonly cpuSeconds: number; readonly at: number }>()

async function probeWindows(pids: readonly number[]): Promise<Map<number, ProbedProcess> | null> {
  const script = `Get-Process -Id ${pids.join(',')} -ErrorAction SilentlyContinue | ForEach-Object { '{0}|{1}|{2}|{3}' -f $_.Id, $_.WorkingSet64, $_.CPU, $_.StartTime.ToUniversalTime().Ticks }`
  const output = await runProbe('powershell', ['-NoProfile', '-NonInteractive', '-Command', script])
  if (output === null) return null
  const result = new Map<number, ProbedProcess>()
  const now = Date.now()
  // .NET Ticks 以公元 1 年为起点；换算到 Unix 毫秒后再算进程运行时长。
  const dotnetEpochMs = 62_135_596_800_000
  for (const line of output.split(/\r?\n/)) {
    const parts = line.trim().split('|')
    if (parts.length < 4) continue
    const [pidText, memoryText, cpuText, ticksText] = parts
    if (pidText === undefined || memoryText === undefined || cpuText === undefined || ticksText === undefined) continue
    const pid = Number(pidText)
    const memoryBytes = Number(memoryText)
    const cpuSeconds = Number(cpuText)
    const ticks = Number(ticksText)
    if (!Number.isSafeInteger(pid) || !Number.isFinite(memoryBytes)) continue
    const startedAt = Number.isFinite(ticks) && ticks > 0 ? ticks / 10_000 - dotnetEpochMs : NaN
    const uptimeMs = Number.isFinite(startedAt) ? Math.max(0, now - startedAt) : null
    let cpuPercent = 0
    if (Number.isFinite(cpuSeconds) && cpuSeconds >= 0) {
      const previous = windowsCpuBaseline.get(pid)
      if (previous !== undefined && now > previous.at) {
        const delta = Math.max(0, cpuSeconds - previous.cpuSeconds)
        cpuPercent = Math.max(0, (delta / ((now - previous.at) / 1_000)) * 100)
      }
      windowsCpuBaseline.set(pid, { cpuSeconds, at: now })
    }
    result.set(pid, { memoryBytes: Math.max(0, Math.round(memoryBytes)), cpuPercent, uptimeMs })
  }
  // 只保留本次探到的进程基线，避免历史 pid 累积和 pid 复用时的错误差值。
  for (const pid of [...windowsCpuBaseline.keys()]) {
    if (!result.has(pid)) windowsCpuBaseline.delete(pid)
  }
  return result
}

/** 空 pids 返回空表；命令失败或超时返回 null，与「进程已退出而未出现」区分。 */
async function probeRegisteredProcesses(pids: readonly number[]): Promise<Map<number, ProbedProcess> | null> {
  if (pids.length === 0) return new Map()
  return process.platform === 'win32' ? probeWindows(pids) : probePosix(pids)
}

function parseVmStat(text: string, label: string): number {
  const line = text.split('\n').find(item => item.startsWith(`${label}:`))
  const match = line?.match(/:\s+(\d+)\./)
  const value = match?.[1]
  return value === undefined ? 0 : Number(value)
}

/** 整机内存：macOS 已用按 active + wired + compressor 计，Linux 用 MemTotal - MemAvailable，Windows 用 total - free。 */
async function collectSystemMemory(): Promise<SystemMemoryUsage | null> {
  if (process.platform === 'win32') {
    const total = totalmem()
    return total > 0 ? { totalBytes: total, usedBytes: Math.max(0, total - freemem()) } : null
  }
  if (process.platform === 'linux') {
    try {
      const text = await readFile('/proc/meminfo', 'utf8')
      const totalMatch = text.match(/^MemTotal:\s+(\d+)\s+kB/m)
      const availableMatch = text.match(/^MemAvailable:\s+(\d+)\s+kB/m)
      const totalKb = Number(totalMatch?.[1])
      const availableKb = Number(availableMatch?.[1])
      if (!Number.isFinite(totalKb) || !Number.isFinite(availableKb) || totalKb <= 0) return null
      const totalBytes = totalKb * 1024
      return { totalBytes, usedBytes: Math.max(0, totalBytes - availableKb * 1024) }
    } catch {
      return null
    }
  }
  const [sizeText, statText] = await Promise.all([runProbe('sysctl', ['-n', 'hw.memsize']), runProbe('vm_stat', [])])
  if (statText === null) return null
  const size = sizeText === null ? NaN : Number(sizeText.trim())
  const totalBytes = Number.isFinite(size) && size > 0 ? size : totalmem()
  const pageMatch = statText.match(/page size of (\d+) bytes/)
  const pageSize = Number(pageMatch?.[1])
  if (!Number.isFinite(pageSize) || pageSize <= 0 || totalBytes <= 0) return null
  const active = parseVmStat(statText, 'Pages active')
  const wired = parseVmStat(statText, 'Pages wired down')
  const compressor = parseVmStat(statText, 'Pages occupied by compressor')
  const usedPages = active + wired + compressor
  if (usedPages <= 0) return null
  return { totalBytes, usedBytes: usedPages * pageSize }
}

/** 一次完整采样：Electron 指标优先，登记的外部 pid 不在指标内时才用系统查询补充。 */
export async function collectProcessUsageSample(): Promise<ProcessUsageSample> {
  const now = Date.now()
  const registered = registeredProcesses()
  const registeredByPid = new Map(registered.map(item => [item.pid, item]))
  const entries: ProcessUsageEntry[] = []
  const metricPids = new Set<number>()
  for (const metric of app.getAppMetrics()) {
    metricPids.add(metric.pid)
    const record = registeredByPid.get(metric.pid)
    entries.push({
      pid: metric.pid,
      role: record?.role ?? roleFromMetric(metric.type, metric.serviceName, metric.name),
      owner: record?.owner ?? null,
      memoryBytes: Math.max(0, Math.round(metric.memory.workingSetSize * 1024)),
      cpuPercent: Math.max(0, metric.cpu.percentCPUUsage),
      uptimeMs: metric.creationTime > 0 ? Math.max(0, now - metric.creationTime) : null
    })
  }
  const external = registered.filter(item => !metricPids.has(item.pid))
  let probeFailed = false
  if (external.length > 0) {
    const probed = await probeRegisteredProcesses(external.map(item => item.pid))
    if (probed === null) probeFailed = true
    for (const item of external) {
      const metric = probed?.get(item.pid)
      if (metric === undefined) continue
      entries.push({
        pid: item.pid,
        role: item.role,
        owner: item.owner,
        memoryBytes: metric.memoryBytes,
        cpuPercent: metric.cpuPercent,
        uptimeMs: metric.uptimeMs
      })
    }
  }
  const systemMemory = await collectSystemMemory()
  const processes = [...entries].sort((left, right) => right.memoryBytes - left.memoryBytes)
  return {
    capturedAt: now,
    memoryAccounting: memoryAccounting(),
    appMemoryBytes: processes.reduce((sum, item) => sum + item.memoryBytes, 0),
    appCpuPercent: processes.reduce((sum, item) => sum + item.cpuPercent, 0),
    processCount: processes.length,
    probeFailed,
    systemMemory,
    processes
  }
}
