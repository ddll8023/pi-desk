/**
 * Antigravity 插件渲染端服务：封装状态、ACP 诊断、登录及额度的桌面桥接与异常兜底。
 *
 * 只向组件返回受校验的 `AntigravityResult`，桥接缺失或通道异常统一转化为可展示的契约错误。
 */
import type {
  AntigravityAcpDiagnosticView,
  AntigravityApi,
  AntigravityLoginDoneEvent,
  AntigravityLoginOutputEvent,
  AntigravityLoginStartPayload,
  AntigravityQuotaView,
  AntigravityResult,
  AntigravityStatusView,
  AntigravityWorkspaceApplyRequest,
  AntigravityWorkspaceDiffPreview,
  AntigravityWorkspacePreviewRequest,
  AntigravityWorkspaceWritebackResult
} from '../../../../shared/antigravity-api'

function unavailable<T>(): AntigravityResult<T> {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

function callFailed<T>(error: unknown): AntigravityResult<T> {
  return {
    ok: false,
    error: {
      code: 'BRIDGE_CALL_FAILED',
      message: error instanceof Error ? error.message : '桌面接口调用失败，请重试。'
    }
  }
}

function antigravityBridge(): AntigravityApi | null {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getAntigravityStatus !== 'function') return null
  return bridge
}

export async function getAntigravityStatus(): Promise<AntigravityResult<AntigravityStatusView>> {
  const bridge = antigravityBridge()
  if (bridge === null) return unavailable()
  try {
    return await bridge.getAntigravityStatus()
  } catch (error) {
    return callFailed(error)
  }
}

export async function diagnoseAntigravityAcp(): Promise<AntigravityResult<AntigravityAcpDiagnosticView>> {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.diagnoseAntigravityAcp !== 'function') return unavailable()
  try {
    return await bridge.diagnoseAntigravityAcp()
  } catch (error) {
    return callFailed(error)
  }
}

export async function getAntigravityQuota(force = false): Promise<AntigravityResult<AntigravityQuotaView>> {
  const bridge = antigravityBridge()
  if (bridge === null) return unavailable()
  try {
    return await bridge.getAntigravityQuota(force)
  } catch (error) {
    return callFailed(error)
  }
}

export async function startAntigravityLogin(): Promise<AntigravityResult<AntigravityLoginStartPayload>> {
  const bridge = antigravityBridge()
  if (bridge === null) return unavailable()
  try {
    return await bridge.startAntigravityLogin()
  } catch (error) {
    return callFailed(error)
  }
}

export async function submitAntigravityLoginCode(
  sessionId: string,
  codeOrUrl: string
): Promise<AntigravityResult<null>> {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.submitAntigravityLoginCode !== 'function') return unavailable()
  try {
    return await bridge.submitAntigravityLoginCode(sessionId, codeOrUrl)
  } catch (error) {
    return callFailed(error)
  }
}

export async function cancelAntigravityLogin(sessionId: string): Promise<AntigravityResult<null>> {
  const bridge = antigravityBridge()
  if (bridge === null) return unavailable()
  try {
    return await bridge.cancelAntigravityLogin(sessionId)
  } catch (error) {
    return callFailed(error)
  }
}

export async function previewAntigravityWorkspaceChanges(
  request: AntigravityWorkspacePreviewRequest
): Promise<AntigravityResult<AntigravityWorkspaceDiffPreview>> {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.previewAntigravityWorkspaceChanges !== 'function') return unavailable()
  try {
    return await bridge.previewAntigravityWorkspaceChanges(request)
  } catch (error) {
    return callFailed(error)
  }
}

export async function applyAntigravityWorkspaceWriteback(
  request: AntigravityWorkspaceApplyRequest
): Promise<AntigravityResult<AntigravityWorkspaceWritebackResult>> {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.applyAntigravityWorkspaceWriteback !== 'function') return unavailable()
  try {
    return await bridge.applyAntigravityWorkspaceWriteback(request)
  } catch (error) {
    return callFailed(error)
  }
}

export function subscribeAntigravityLoginOutput(
  listener: (event: AntigravityLoginOutputEvent) => void
): () => void {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.onAntigravityLoginOutput !== 'function') return () => {}
  return bridge.onAntigravityLoginOutput(listener)
}

export function subscribeAntigravityLoginDone(
  listener: (event: AntigravityLoginDoneEvent) => void
): () => void {
  const bridge = antigravityBridge()
  if (bridge === null || typeof bridge.onAntigravityLoginDone !== 'function') return () => {}
  return bridge.onAntigravityLoginDone(listener)
}

/** 经受控外链通道在系统浏览器中打开授权 URL；不直接使用页面导航。 */
export async function openAntigravityAuthUrl(url: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly message: string }> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.openExternalUrl !== 'function') {
    return { ok: false, message: '桌面外链接口不可用。' }
  }
  try {
    const result = await bridge.openExternalUrl({ url })
    return result.ok ? { ok: true } : { ok: false, message: result.error.message }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : '无法打开授权链接。' }
  }
}
