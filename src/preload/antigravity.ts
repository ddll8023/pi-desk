/**
 * Antigravity 插件的预加载桥接：暴露状态、ACP 诊断、额度、登录控制与事件订阅。
 *
 * 所有跨进程返回与事件载荷均按共享契约运行时重建校验，通道未注册或异常统一映射为契约错误码。
 */
import { ipcRenderer } from 'electron'
import type { IpcRendererEvent } from 'electron'
import {
  ANTIGRAVITY_ACP_DIAGNOSTIC_CHANNEL,
  ANTIGRAVITY_LOGIN_CANCEL_CHANNEL,
  ANTIGRAVITY_LOGIN_DONE_EVENT,
  ANTIGRAVITY_LOGIN_OUTPUT_EVENT,
  ANTIGRAVITY_LOGIN_START_CHANNEL,
  ANTIGRAVITY_LOGIN_SUBMIT_CODE_CHANNEL,
  ANTIGRAVITY_QUOTA_CHANNEL,
  ANTIGRAVITY_STATUS_CHANNEL,
  ANTIGRAVITY_WORKSPACE_APPLY_CHANNEL,
  ANTIGRAVITY_WORKSPACE_PREVIEW_CHANNEL,
  isAntigravityAcpDiagnosticView,
  isAntigravityLoginCancelRequest,
  isAntigravityLoginDoneEvent,
  isAntigravityLoginOutputEvent,
  isAntigravityLoginStartPayload,
  isAntigravityLoginSubmitCodeRequest,
  isAntigravityNull,
  isAntigravityQuotaView,
  isAntigravityResult,
  isAntigravityStatusView,
  isAntigravityWorkspaceApplyRequest,
  isAntigravityWorkspaceDiffPreview,
  isAntigravityWorkspacePreviewRequest,
  isAntigravityWorkspaceWritebackResult
} from '../shared/antigravity-api'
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
} from '../shared/antigravity-api'

async function invokeChecked<T>(
  channel: string,
  payload: unknown,
  isData: (value: unknown) => value is T,
  invalidMessage: string
): Promise<AntigravityResult<T>> {
  try {
    const response: unknown = payload === undefined
      ? await ipcRenderer.invoke(channel)
      : await ipcRenderer.invoke(channel, payload)
    if (!isAntigravityResult(response, isData)) {
      return { ok: false, error: { code: 'INVALID_RESPONSE', message: invalidMessage } }
    }
    return response
  } catch (error) {
    return {
      ok: false,
      error: {
        code: 'BRIDGE_CALL_FAILED',
        message: error instanceof Error ? error.message : 'Antigravity 桌面接口调用失败。'
      }
    }
  }
}

export const antigravityApi: AntigravityApi = {
  getAntigravityStatus(): Promise<AntigravityResult<AntigravityStatusView>> {
    return invokeChecked(
      ANTIGRAVITY_STATUS_CHANNEL,
      undefined,
      isAntigravityStatusView,
      '桌面接口返回了无法识别的 Antigravity 状态。'
    )
  },

  diagnoseAntigravityAcp(): Promise<AntigravityResult<AntigravityAcpDiagnosticView>> {
    return invokeChecked(
      ANTIGRAVITY_ACP_DIAGNOSTIC_CHANNEL,
      undefined,
      isAntigravityAcpDiagnosticView,
      '桌面接口返回了无法识别的 ACP 诊断结果。'
    )
  },

  async getAntigravityQuota(force: boolean): Promise<AntigravityResult<AntigravityQuotaView>> {
    if (typeof force !== 'boolean') {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '额度刷新参数必须是布尔值。' } }
    }
    return invokeChecked(
      ANTIGRAVITY_QUOTA_CHANNEL,
      { force },
      isAntigravityQuotaView,
      '桌面接口返回了无法识别的 Antigravity 额度。'
    )
  },

  startAntigravityLogin(): Promise<AntigravityResult<AntigravityLoginStartPayload>> {
    return invokeChecked(
      ANTIGRAVITY_LOGIN_START_CHANNEL,
      undefined,
      isAntigravityLoginStartPayload,
      '桌面接口返回了无法识别的 Antigravity 登录会话。'
    )
  },

  async submitAntigravityLoginCode(sessionId: string, codeOrUrl: string): Promise<AntigravityResult<null>> {
    const payload = { sessionId, codeOrUrl }
    if (!isAntigravityLoginSubmitCodeRequest(payload)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '请输入有效的单行授权码或回调链接。' } }
    }
    return invokeChecked(
      ANTIGRAVITY_LOGIN_SUBMIT_CODE_CHANNEL,
      payload,
      isAntigravityNull,
      '桌面接口返回了无法识别的提交结果。'
    )
  },

  async cancelAntigravityLogin(sessionId: string): Promise<AntigravityResult<null>> {
    const request = { sessionId }
    if (!isAntigravityLoginCancelRequest(request)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '登录会话标识不合法。' } }
    }
    return invokeChecked(
      ANTIGRAVITY_LOGIN_CANCEL_CHANNEL,
      request,
      isAntigravityNull,
      '桌面接口返回了无法识别的 Antigravity 取消结果。'
    )
  },

  async previewAntigravityWorkspaceChanges(
    request: AntigravityWorkspacePreviewRequest
  ): Promise<AntigravityResult<AntigravityWorkspaceDiffPreview>> {
    if (!isAntigravityWorkspacePreviewRequest(request)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '差异预览请求参数不合法。' } }
    }
    return invokeChecked(
      ANTIGRAVITY_WORKSPACE_PREVIEW_CHANNEL,
      request,
      isAntigravityWorkspaceDiffPreview,
      '桌面接口返回了无法识别的差异预览结果。'
    )
  },

  async applyAntigravityWorkspaceWriteback(
    request: AntigravityWorkspaceApplyRequest
  ): Promise<AntigravityResult<AntigravityWorkspaceWritebackResult>> {
    if (!isAntigravityWorkspaceApplyRequest(request)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '写回请求参数不合法。' } }
    }
    return invokeChecked(
      ANTIGRAVITY_WORKSPACE_APPLY_CHANNEL,
      request,
      isAntigravityWorkspaceWritebackResult,
      '桌面接口返回了无法识别的写回结果。'
    )
  },

  onAntigravityLoginOutput(listener: (event: AntigravityLoginOutputEvent) => void): () => void {
    const handler = (_event: IpcRendererEvent, payload: unknown): void => {
      if (isAntigravityLoginOutputEvent(payload)) {
        listener(payload)
      }
    }
    ipcRenderer.on(ANTIGRAVITY_LOGIN_OUTPUT_EVENT, handler)
    return () => {
      ipcRenderer.removeListener(ANTIGRAVITY_LOGIN_OUTPUT_EVENT, handler)
    }
  },

  onAntigravityLoginDone(listener: (event: AntigravityLoginDoneEvent) => void): () => void {
    const handler = (_event: IpcRendererEvent, payload: unknown): void => {
      if (isAntigravityLoginDoneEvent(payload)) {
        listener(payload)
      }
    }
    ipcRenderer.on(ANTIGRAVITY_LOGIN_DONE_EVENT, handler)
    return () => {
      ipcRenderer.removeListener(ANTIGRAVITY_LOGIN_DONE_EVENT, handler)
    }
  }
}
