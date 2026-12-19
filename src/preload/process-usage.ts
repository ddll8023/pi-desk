/**
 * 进程占用：preload 的 process-usage 域，只经固定 channel 与主进程通信，响应在此校验。
 */
import { ipcRenderer } from 'electron'
import { PROCESS_USAGE_SNAPSHOT_CHANNEL, isProcessUsageResult } from '../shared/process-usage-api'
import type { ProcessUsageApi, ProcessUsageResult } from '../shared/process-usage-api'

const INVALID_RESPONSE_MESSAGE = '桌面接口返回了无法识别的占用信息结果。'

export const processUsageApi: ProcessUsageApi = {
  async getProcessUsage(): Promise<ProcessUsageResult> {
    const response: unknown = await ipcRenderer.invoke(PROCESS_USAGE_SNAPSHOT_CHANNEL)
    return isProcessUsageResult(response)
      ? response
      : { ok: false, error: { code: 'INVALID_RESPONSE', message: INVALID_RESPONSE_MESSAGE } }
  }
}
