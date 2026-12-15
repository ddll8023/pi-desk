/**
 * 网络代理设置的 IPC：读取、保存偏好与连接测试，只接受受信任页面与通过契约校验的载荷。
 * 存储失败与连接失败分别映射为独立错误码，页面能区分保存问题与链路不可达。
 */
import type { IpcMainInvokeEvent } from 'electron'
import {
  NETWORK_PROXY_GET_CHANNEL,
  NETWORK_PROXY_SET_CHANNEL,
  NETWORK_PROXY_TEST_CHANNEL,
  isNetworkProxyPreference,
  isNetworkProxyTestRequest
} from '../../shared/network-api'
import type { NetworkProxyPreference, NetworkProxyResult, NetworkProxyTestResult } from '../../shared/network-api'
import { handle, isTrustedCaller } from '../ipc/dispatch'
import { networkProxyManager } from '../services'

function denied(): NetworkProxyResult {
  return { ok: false, error: { code: 'FORBIDDEN', message: '不允许此页面调用桌面接口。' } }
}

function invalid(message: string): NetworkProxyResult {
  return { ok: false, error: { code: 'INVALID_REQUEST', message } }
}

function failureMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message !== '' ? error.message : fallback
}

export function registerNetworkProxyHandlers(pageUrl: string): void {
  handle(NETWORK_PROXY_GET_CHANNEL, async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<NetworkProxyResult> => {
    if (!isTrustedCaller(event, pageUrl)) return denied()
    if (args.length !== 0) return invalid('网络代理读取接口不接受参数。')
    try {
      return { ok: true, data: await networkProxyManager.read() }
    } catch (error) {
      return {
        ok: false,
        error: { code: 'STORAGE_FAILED', message: failureMessage(error, '读取网络代理设置失败。') }
      }
    }
  })

  handle(
    NETWORK_PROXY_SET_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<NetworkProxyResult> => {
      if (!isTrustedCaller(event, pageUrl)) return denied()
      if (args.length !== 1 || !isNetworkProxyPreference(args[0])) {
        return invalid('网络代理设置包含非法模式、代理地址或不走代理列表。')
      }
      try {
        return { ok: true, data: await networkProxyManager.save(args[0]) }
      } catch (error) {
        return {
          ok: false,
          error: { code: 'STORAGE_FAILED', message: failureMessage(error, '保存网络代理设置失败。') }
        }
      }
    }
  )

  handle(
    NETWORK_PROXY_TEST_CHANNEL,
    async (event: IpcMainInvokeEvent, ...args: unknown[]): Promise<NetworkProxyTestResult> => {
      if (!isTrustedCaller(event, pageUrl)) {
        return { ok: false, error: { code: 'FORBIDDEN', message: '不允许此页面调用桌面接口。' } }
      }
      if (args.length !== 1 || !isNetworkProxyTestRequest(args[0])) {
        return { ok: false, error: { code: 'INVALID_REQUEST', message: '连接测试需要有效的代理设置与 http(s) 测试地址。' } }
      }
      const request = args[0]
      const preference: NetworkProxyPreference = request.preference
      try {
        return { ok: true, data: await networkProxyManager.test(preference, request.targetUrl) }
      } catch (error) {
        return {
          ok: false,
          error: { code: 'CONNECTION_FAILED', message: failureMessage(error, '连接测试失败。') }
        }
      }
    }
  )
}
