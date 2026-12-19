/**
 * 渲染端占用信息服务：封装 window.desktop.getProcessUsage 桥接调用，收敛未就绪与调用异常。
 */
import type { DesktopError } from '../../../../shared/desktop-api'
import type { ProcessUsageResult } from '../../../../shared/process-usage-api'

function unavailable(): { readonly ok: false; readonly error: DesktopError } {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

function callFailed(error: unknown): { readonly ok: false; readonly error: DesktopError } {
  const detail = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: { code: 'BRIDGE_CALL_FAILED', message: `读取占用信息失败：${detail}` }
  }
}

export async function getProcessUsage(): Promise<ProcessUsageResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getProcessUsage !== 'function') return unavailable()
  try {
    return await bridge.getProcessUsage()
  } catch (error) {
    return callFailed(error)
  }
}
