/** 封装 Pi 设置（默认模型、思考档位、压缩预留）的读写桥接，重建普通载荷并保留桥接失败原因。 */
import type {
  PiCompactionResult,
  PiCompactionSetRequest,
  PiDefaultModelError,
  PiDefaultModelResult,
  PiModelThinkingRequest,
  PiModelThinkingResult
} from '../../../../shared/pi-settings-api'
import type { ModelIdentity } from '../../../../shared/runtime-api'

function unavailable(): { ok: false; error: PiDefaultModelError } {
  return {
    ok: false,
    error: { code: 'BRIDGE_UNAVAILABLE', message: '桌面桥接不可用，请通过 Electron 打开此页面。' }
  }
}

/** 桥接调用异常：保留原始错误文本，避免真实原因被固定文案盖掉。 */
function callFailed(error: unknown): { ok: false; error: PiDefaultModelError } {
  const detail = error instanceof Error ? error.message : String(error)
  return {
    ok: false,
    error: { code: 'BRIDGE_CALL_FAILED', message: `桌面桥接调用失败，可以重试：${detail}` }
  }
}

export async function getPiModelThinking(): Promise<PiModelThinkingResult> {
  const bridge = window.desktop
  if (typeof bridge?.getPiModelThinking !== 'function') return unavailable()
  try { return await bridge.getPiModelThinking() } catch (error) { return callFailed(error) }
}

export async function setPiModelThinking({ provider, modelId, level }: PiModelThinkingRequest): Promise<PiModelThinkingResult> {
  const bridge = window.desktop
  if (typeof bridge?.setPiModelThinking !== 'function') return unavailable()
  try { return await bridge.setPiModelThinking({ provider, modelId, level }) } catch (error) { return callFailed(error) }
}

/** 读取 Pi 的默认模型；null 表示 settings.json 未设置。 */
export async function getPiDefaultModel(): Promise<PiDefaultModelResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getPiDefaultModel !== 'function') return unavailable()
  try {
    return await bridge.getPiDefaultModel()
  } catch (error) {
    return callFailed(error)
  }
}

/** 服务层逐字段重建，响应式模型对象不能直接跨 contextBridge。 */
export async function setPiDefaultModel(model: ModelIdentity): Promise<PiDefaultModelResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setPiDefaultModel !== 'function') return unavailable()
  try {
    return await bridge.setPiDefaultModel({
      provider: model.provider,
      modelId: model.modelId
    })
  } catch (error) {
    return callFailed(error)
  }
}

/** 读取压缩预留：全局值与该模型的覆盖值。 */
export async function getPiCompaction(): Promise<PiCompactionResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.getPiCompaction !== 'function') return unavailable()
  try {
    return await bridge.getPiCompaction()
  } catch (error) {
    return callFailed(error)
  }
}

/** 写入或清除某个模型的压缩预留；`null` 表示回到全局值。 */
export async function setPiCompaction(
  provider: string,
  modelId: string,
  reserveTokens: number | null
): Promise<PiCompactionResult> {
  const bridge = window.desktop
  if (!bridge || typeof bridge.setPiCompaction !== 'function') return unavailable()
  const request: PiCompactionSetRequest = { provider, modelId, reserveTokens }
  try {
    return await bridge.setPiCompaction(request)
  } catch (error) {
    return callFailed(error)
  }
}
