/** 渲染端后台任务桥接入口：快照订阅、停止与输出读取都只经固定通道，异常转换为可展示的结果。 */
import type {
  BackgroundOutputRequest,
  BackgroundOutputResult,
  BackgroundStopRequest,
  BackgroundTasksResult,
  BackgroundTasksSnapshot,
  RuntimeError,
  RuntimeTarget
} from '../../../../shared/runtime-api'

function unavailable(): { ok: false; error: RuntimeError } {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

function callFailed(error: unknown): { ok: false; error: RuntimeError } {
  const detail = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: { code: 'BRIDGE_CALL_FAILED', message: `桌面桥接调用失败，可以重试：${detail}` }
  }
}

/** 读取当前绑定的后台任务快照；用于订阅建立前取基准。 */
export async function getBackgroundTasks(target: RuntimeTarget): Promise<BackgroundTasksResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getRuntimeBackgroundTasks !== 'function') return unavailable()
  try {
    return await bridge.getRuntimeBackgroundTasks({ runId: target.runId, runtimeId: target.runtimeId })
  } catch (error) {
    return callFailed(error)
  }
}

/** 停止一个后台任务；结果回传刷新后的完整清单。 */
export async function stopBackgroundTask(request: BackgroundStopRequest): Promise<BackgroundTasksResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.stopRuntimeBackgroundTask !== 'function') return unavailable()
  try {
    return await bridge.stopRuntimeBackgroundTask(request)
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取后台输出尾部；展开条目时才调用。 */
export async function readBackgroundOutput(request: BackgroundOutputRequest): Promise<BackgroundOutputResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.readRuntimeBackgroundOutput !== 'function') {
    return unavailable()
  }
  try {
    return await bridge.readRuntimeBackgroundOutput(request)
  } catch (error) {
    return callFailed(error)
  }
}

/** 订阅后台任务快照；返回释放函数，页面卸载时必须调用。 */
export function subscribeBackgroundTasks(listener: (snapshot: BackgroundTasksSnapshot) => void): () => void {
  const bridge = window.desktop
  if (!bridge || typeof bridge.onRuntimeBackgroundChanged !== 'function') return () => {}
  try {
    return bridge.onRuntimeBackgroundChanged(listener)
  } catch {
    return () => {}
  }
}
