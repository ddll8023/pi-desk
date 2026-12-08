/**
 * Antigravity 插件 IPC 注册：只在插件未停用时由内置插件清单装配。
 *
 * 所有处理器统一复核可信主 frame 与参数边界，具体探测与进程生命周期交给 `antigravityManager`。
 */
import type { IpcMainInvokeEvent } from 'electron'
import {
  ANTIGRAVITY_ACP_DIAGNOSTIC_CHANNEL,
  ANTIGRAVITY_LOGIN_CANCEL_CHANNEL,
  ANTIGRAVITY_LOGIN_START_CHANNEL,
  ANTIGRAVITY_LOGIN_SUBMIT_CODE_CHANNEL,
  ANTIGRAVITY_QUOTA_CHANNEL,
  ANTIGRAVITY_STATUS_CHANNEL,
  ANTIGRAVITY_WORKSPACE_APPLY_CHANNEL,
  ANTIGRAVITY_WORKSPACE_PREVIEW_CHANNEL,
  isAntigravityLoginCancelRequest,
  isAntigravityLoginSubmitCodeRequest,
  isAntigravityQuotaRequest,
  isAntigravityWorkspaceApplyRequest,
  isAntigravityWorkspacePreviewRequest
} from '../../../shared/antigravity-api'
import type {
  AntigravityAcpDiagnosticView,
  AntigravityIssueCode,
  AntigravityLoginStartPayload,
  AntigravityQuotaView,
  AntigravityResult,
  AntigravityStatusView,
  AntigravityWorkspaceDiffPreview,
  AntigravityWorkspaceWritebackResult
} from '../../../shared/antigravity-api'
import { handle, isTrustedCaller } from '../../ipc/dispatch'
import { antigravityManager, antigravitySessionRuntime } from '../../services'

function fail<T>(code: AntigravityIssueCode, message: string): AntigravityResult<T> {
  return { ok: false, error: { code, message } }
}

export function registerAntigravityHandlers(pageUrl: string): void {
  handle(
    ANTIGRAVITY_ACP_DIAGNOSTIC_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<AntigravityResult<AntigravityAcpDiagnosticView>> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 0) {
        return fail('INVALID_REQUEST', 'ACP 连接诊断不接受参数。')
      }
      return antigravityManager.diagnoseAcp()
    }
  )

  handle(
    ANTIGRAVITY_STATUS_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<AntigravityResult<AntigravityStatusView>> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 0) {
        return fail('INVALID_REQUEST', 'Antigravity 状态接口不接受参数。')
      }
      return antigravityManager.getStatus()
    }
  )

  handle(
    ANTIGRAVITY_QUOTA_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<AntigravityResult<AntigravityQuotaView>> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 1 || !isAntigravityQuotaRequest(args[0])) {
        return fail('INVALID_REQUEST', 'Antigravity 额度查询只接受 `{ force: boolean }`。')
      }
      return antigravityManager.getQuota(args[0].force)
    }
  )

  handle(
    ANTIGRAVITY_LOGIN_START_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<AntigravityResult<AntigravityLoginStartPayload>> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 0) {
        return fail('INVALID_REQUEST', '发起 Antigravity 登录不接受参数。')
      }
      return antigravityManager.startLogin()
    }
  )

  handle(
    ANTIGRAVITY_LOGIN_SUBMIT_CODE_CHANNEL,
    (event: IpcMainInvokeEvent, ...args: unknown[]): AntigravityResult<null> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 1 || !isAntigravityLoginSubmitCodeRequest(args[0])) {
        return fail('INVALID_REQUEST', '提交授权码需要合法的 sessionId 与单行授权码或回调链接。')
      }
      return antigravityManager.submitLoginCode(args[0].sessionId, args[0].codeOrUrl)
    }
  )

  handle(
    ANTIGRAVITY_LOGIN_CANCEL_CHANNEL,
    (event: IpcMainInvokeEvent, ...args: unknown[]): AntigravityResult<null> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 1 || !isAntigravityLoginCancelRequest(args[0])) {
        return fail('INVALID_REQUEST', '取消 Antigravity 登录必须传入合法 sessionId。')
      }
      return antigravityManager.cancelLogin(args[0].sessionId)
    }
  )

  handle(
    ANTIGRAVITY_WORKSPACE_PREVIEW_CHANNEL,
    (event: IpcMainInvokeEvent, ...args: unknown[]): AntigravityResult<AntigravityWorkspaceDiffPreview> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 1 || !isAntigravityWorkspacePreviewRequest(args[0])) {
        return fail('INVALID_REQUEST', '差异预览请求必须包含合法的运行实例与变更提案。')
      }
      return antigravitySessionRuntime.previewWorkspaceChanges(args[0])
    }
  )

  handle(
    ANTIGRAVITY_WORKSPACE_APPLY_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<AntigravityResult<AntigravityWorkspaceWritebackResult>> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return fail('FORBIDDEN', '不允许此页面调用桌面接口。')
      }
      if (args.length !== 1 || !isAntigravityWorkspaceApplyRequest(args[0])) {
        return fail('INVALID_REQUEST', '写回请求必须包含合法的运行实例与预览标识。')
      }
      return antigravitySessionRuntime.applyWorkspaceChanges(args[0])
    }
  )
}
