/** 进程占用只读通道：仅唯一可信页面可调用，不接受任何参数，采集失败以 DesktopError 返回。 */
import type { DesktopError } from '../../shared/desktop-api'
import { PROCESS_USAGE_SNAPSHOT_CHANNEL } from '../../shared/process-usage-api'
import { handle, isTrustedCaller } from '../ipc/dispatch'
import { collectProcessUsageSample } from './collector'

type Failure = { readonly ok: false; readonly error: DesktopError }

function failure(code: DesktopError['code'], message: string): Failure {
  return { ok: false, error: { code, message } }
}

export function registerProcessUsageHandlers(pageUrl: string): void {
  handle(PROCESS_USAGE_SNAPSHOT_CHANNEL, async (event, ...args: unknown[]) => {
    if (!isTrustedCaller(event, pageUrl)) return failure('FORBIDDEN', '不允许此页面调用桌面接口。')
    if (args.length > 0) return failure('INVALID_REQUEST', '占用信息请求不接受参数。')
    try {
      return { ok: true, data: await collectProcessUsageSample() }
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      return failure('INTERNAL_ERROR', `读取进程占用失败：${detail}`)
    }
  })
}
