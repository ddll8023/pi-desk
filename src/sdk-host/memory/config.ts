/**
 * 记忆配置入口：连接与开关由宿主进程按启动快照提供，缺失即按不可用处理，不回退本地库。
 *
 * 类型、环境变量名与结构校验都复用 `shared-process/memory-runtime.ts`（主进程生成端的同一份契约），
 * 事件名复用 `protocol.ts`：三处手写副本一旦漂移，`readHostConfiguration` 会静默返回 undefined，
 * 表现为记忆整体不可用且配置推送被丢弃。
 */
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'
import { MEMORY_CONFIGURATION_ENV, isMemoryHostConfiguration } from '../../shared-process/memory-runtime'
import type { MemoryHostConfiguration } from '../../shared-process/memory-runtime'
import { MEMORY_CONFIGURATION_CHANGED } from '../protocol'

export type { MemoryHostConfiguration }

export const HOST_CHANGED = MEMORY_CONFIGURATION_CHANGED

/** 配置结构不合格时抛出：读取侧吞掉异常按无配置处理，推送侧保留原状态。 */
function parseHostConfiguration(value: unknown): MemoryHostConfiguration {
  if (!isMemoryHostConfiguration(value)) throw new Error('桌面记忆配置无效')
  return value
}

/** 只在进程环境中存在桌面配置时才被视为受管运行；解析失败按无配置处理，不阻塞会话。 */
export function readHostConfiguration(): MemoryHostConfiguration | undefined {
  const raw = process.env[MEMORY_CONFIGURATION_ENV]
  if (typeof raw !== 'string' || raw === '') return undefined
  try { return parseHostConfiguration(JSON.parse(raw)) } catch { return undefined }
}

/** 订阅读桌面配置推送；推送内容无效时保留当前配置，不把旧值当成新值。 */
export function subscribeHostConfiguration(pi: ExtensionAPI, listener: (config: MemoryHostConfiguration) => void): void {
  pi.events.on(HOST_CHANGED, (value: unknown) => {
    try { listener(parseHostConfiguration(value)) } catch { /* 非法推送不改变运行状态。 */ }
  })
}
