/**
 * 会话内后台任务的展示状态：按运行实例分片保存宿主推送的快照，只把当前实例的条目交给界面。
 *
 * 快照只在启动、停止与退出时到达，不随输出行刷屏；停止与输出读取都走桥接命令，
 * 失败原因如实保留而不是把条目改成别的状态。子代理条目不属于这份快照，
 * 由运行时的工具投影提供，组件层把两者合成一份清单。
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  BackgroundOutputView,
  BackgroundTaskView,
  BackgroundTasksSnapshot,
  RuntimeTarget
} from '../../../../shared/runtime-api'
import {
  getBackgroundTasks,
  readBackgroundOutput as readOutputBridge,
  stopBackgroundTask as stopBridge,
  subscribeBackgroundTasks
} from '../services/background-tasks'

export interface BackgroundTasksSlice {
  readonly runtimeId: number
  readonly tasks: readonly BackgroundTaskView[]
}

export const useBackgroundTasksStore = defineStore('background-tasks', () => {
  /** 按 runId 分片：不同会话各自保留最新快照，切回时不必等下一次推送。 */
  const slices = ref<ReadonlyMap<number, BackgroundTasksSlice>>(new Map())
  const stopping = ref<readonly string[]>([])
  /** 最近一次停止失败的原因；只在条目附近提示，不改变条目阶段。 */
  const lastError = ref<string | null>(null)
  let subscription: (() => void) | null = null
  /** 请求代际：较慢的旧响应不能覆盖更新的快照。 */
  let refreshSeq = 0

  /** 先订阅、再取基准，避免初始化期间漏掉一次推送。 */
  function initialize(): void {
    if (subscription === null) {
      subscription = subscribeBackgroundTasks(applySnapshot)
    }
  }

  function dispose(): void {
    subscription?.()
    subscription = null
  }

  /** 快照按来源实例写入自己的分片；未带 runId 的快照无法归属，丢弃。 */
  function applySnapshot(snapshot: BackgroundTasksSnapshot): void {
    if (typeof snapshot.runId !== 'number') return
    // 推送比在途请求新：作废那次请求，避免旧结果回退一整格。
    refreshSeq += 1
    const next = new Map(slices.value)
    next.set(snapshot.runId, { runtimeId: snapshot.runtimeId, tasks: snapshot.tasks })
    slices.value = next
  }

  /**
   * 取某个运行实例的当前条目；实例没有快照时为空，不回退到别的实例。
   * 同一 runId 换绑后会得到新代际，旧代际的条目按空处理，避免显示已经不存在的进程。
   */
  function tasksOf(runId: number | null, runtimeId: number | null): readonly BackgroundTaskView[] {
    if (runId === null) return []
    const slice = slices.value.get(runId)
    if (slice === undefined) return []
    if (runtimeId !== null && slice.runtimeId !== runtimeId) return []
    return slice.tasks
  }

  /** 正在运行的条目：已结束的不再占用输入区，退出码由工具卡片与输出表达。 */
  function liveTasksOf(runId: number | null, runtimeId: number | null): readonly BackgroundTaskView[] {
    return tasksOf(runId, runtimeId).filter(task => (
      task.phase === 'starting' || task.phase === 'running' || task.phase === 'stopping'
    ))
  }

  /** 初始化或切换实例时补一次基准；失败不抛给界面，订阅仍会带来后续变化。 */
  async function refresh(target: RuntimeTarget): Promise<void> {
    const seq = ++refreshSeq
    const result = await getBackgroundTasks(target)
    // 期间已有更新的推送或请求：丢弃这份旧基准，不用它覆盖新事实。
    if (seq !== refreshSeq || !result.ok) return
    const snapshot = { ...result.data, runId: result.data.runId ?? target.runId }
    if (typeof snapshot.runId !== 'number') return
    const next = new Map(slices.value)
    next.set(snapshot.runId, { runtimeId: snapshot.runtimeId, tasks: snapshot.tasks })
    slices.value = next
  }

  /** 停止一个任务；成功返回 null，失败返回可展示原因。 */
  async function stop(target: RuntimeTarget, taskId: string): Promise<string | null> {
    // 重复点击不重复发请求，也不当成功处理：调用方据返回值决定是否关闭确认框。
    if (stopping.value.includes(taskId)) return '停止请求已发出，等待进程收敛。'
    stopping.value = [...stopping.value, taskId]
    lastError.value = null
    try {
      const result = await stopBridge({ target, taskId })
      if (!result.ok) {
        lastError.value = result.error.message
        return result.error.message
      }
      applySnapshot({ ...result.data, runId: result.data.runId ?? target.runId })
      return null
    } finally {
      stopping.value = stopping.value.filter(item => item !== taskId)
    }
  }

  /** 读取输出尾部；失败返回 null，原因由调用方按需展示。 */
  async function readOutput(target: RuntimeTarget, taskId: string, lines: number): Promise<BackgroundOutputView | null> {
    const result = await readOutputBridge({ target, taskId, lines })
    if (!result.ok) {
      lastError.value = result.error.message
      return null
    }
    return result.data
  }

  function isStopping(taskId: string): boolean {
    return stopping.value.includes(taskId)
  }

  function clearError(): void {
    lastError.value = null
  }

  return {
    slices,
    lastError,
    initialize,
    dispose,
    applySnapshot,
    tasksOf,
    liveTasksOf,
    refresh,
    stop,
    readOutput,
    isStopping,
    clearError
  }
})
