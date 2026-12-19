/**
 * 外部子进程占用登记表：唯一写入方，只登记由本应用启动、且不在 Electron 进程指标内的子进程。
 * 调用方在拿到 pid 后登记、在退出或连接收拢时注销；不扫描系统进程，也不猜测未登记 pid 的角色。
 */
import type { ProcessUsageRole } from '../../shared/process-usage-api'

export interface RegisteredProcess {
  readonly pid: number
  readonly role: ProcessUsageRole
  readonly owner: string | null
}

const registry = new Map<number, RegisteredProcess>()

export function registerProcess(pid: number | undefined, role: ProcessUsageRole, owner: string | null = null): void {
  if (pid === undefined || !Number.isSafeInteger(pid) || pid <= 0) return
  registry.set(pid, { pid, role, owner })
}

export function unregisterProcess(pid: number | undefined): void {
  if (pid === undefined) return
  registry.delete(pid)
}

export function registeredProcesses(): readonly RegisteredProcess[] {
  return [...registry.values()]
}
