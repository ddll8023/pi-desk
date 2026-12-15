/** 网络代理设置：preload network 域只经固定 channel 通信，重建普通载荷并校验主进程响应。 */
import { ipcRenderer } from 'electron'
import {
  NETWORK_PROXY_GET_CHANNEL,
  NETWORK_PROXY_SET_CHANNEL,
  NETWORK_PROXY_TEST_CHANNEL,
  isNetworkProxyResult,
  isNetworkProxyTestRequest,
  isNetworkProxyTestResult
} from '../shared/network-api'
import type {
  NetworkApi,
  NetworkProxyPreference,
  NetworkProxyResult,
  NetworkProxyTestRequest,
  NetworkProxyTestResult
} from '../shared/network-api'

const INVALID_PROXY_RESPONSE = '桌面接口返回了无法识别的网络代理设置。'
const INVALID_PROXY_TEST_RESPONSE = '桌面接口返回了无法识别的连接测试结果。'

function invalidProxyResponse(): NetworkProxyResult {
  return { ok: false, error: { code: 'INVALID_RESPONSE', message: INVALID_PROXY_RESPONSE } }
}

/** 只搬运已声明字段，重建普通对象与数组，避免响应式代理跨 contextBridge。 */
function rebuildPreference(preference: NetworkProxyPreference): NetworkProxyPreference {
  return {
    mode: preference.mode,
    proxyUrl: preference.proxyUrl,
    noProxy: [...preference.noProxy]
  }
}

export const networkApi = {
  async getNetworkProxy(): Promise<NetworkProxyResult> {
    const response: unknown = await ipcRenderer.invoke(NETWORK_PROXY_GET_CHANNEL)
    return isNetworkProxyResult(response) ? response : invalidProxyResponse()
  },

  async setNetworkProxy(preference: NetworkProxyPreference): Promise<NetworkProxyResult> {
    const response: unknown = await ipcRenderer.invoke(NETWORK_PROXY_SET_CHANNEL, rebuildPreference(preference))
    return isNetworkProxyResult(response) ? response : invalidProxyResponse()
  },

  async testNetworkProxy(request: NetworkProxyTestRequest): Promise<NetworkProxyTestResult> {
    const payload: NetworkProxyTestRequest = {
      preference: rebuildPreference(request.preference),
      targetUrl: request.targetUrl
    }
    // 载荷由 preload 重建后仍按共享契约复核，避免调用方传入不完整对象。
    if (!isNetworkProxyTestRequest(payload)) {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '连接测试载荷不符合契约。' } }
    }
    const response: unknown = await ipcRenderer.invoke(NETWORK_PROXY_TEST_CHANNEL, payload)
    return isNetworkProxyTestResult(response)
      ? response
      : { ok: false, error: { code: 'INVALID_RESPONSE', message: INVALID_PROXY_TEST_RESPONSE } }
  }
} satisfies NetworkApi
