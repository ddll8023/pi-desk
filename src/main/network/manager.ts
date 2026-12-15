/**
 * 网络代理设置的业务所有者：读取/保存 Desktop 配置中的偏好，更新运行时快照并执行连接测试。
 *
 * 保存成功后先落盘再切换运行时；已在运行的受管进程不改写其环境，后续新建会话与主进程请求读取新结果。
 */
import type { DesktopConfigStore } from '../config/desktop-config-store'
import { sanitizeNetworkProxyPreference } from '../../shared/network-api'
import type { NetworkProxyPreference, NetworkProxyTestInfo } from '../../shared/network-api'
import { applyNetworkProxyPreference, initializeSystemProxy, testNetworkProxyConnection } from './system-proxy'

export class NetworkProxyManager {
  constructor(private readonly store: DesktopConfigStore) {}

  /** 启动时读取已保存偏好；读取失败按默认自动检测处理，不阻断启动。 */
  async initialize(): Promise<void> {
    let preference: NetworkProxyPreference = { mode: 'auto', proxyUrl: '', noProxy: [] }
    try {
      preference = await this.store.readNetworkProxy()
    } catch (error) {
      console.error(`[network-proxy] 读取网络代理设置失败，按自动检测处理：${error instanceof Error ? error.message : String(error)}`)
    }
    await initializeSystemProxy(preference)
  }

  /** 读取当前保存的偏好副本。 */
  read(): Promise<NetworkProxyPreference> {
    return this.store.readNetworkProxy()
  }

  /** 保存成功后才应用运行时；只读降级或磁盘冲突由配置存储抛错，不改运行时。 */
  async save(preference: NetworkProxyPreference): Promise<NetworkProxyPreference> {
    const saved = await this.store.saveNetworkProxy(sanitizeNetworkProxyPreference(preference))
    await applyNetworkProxyPreference(saved)
    return saved
  }

  /** 用请求给定偏好测试到目标地址的链路；不写入配置，也不改变当前运行时。 */
  test(preference: NetworkProxyPreference, targetUrl: string): Promise<NetworkProxyTestInfo> {
    return testNetworkProxyConnection(sanitizeNetworkProxyPreference(preference), targetUrl)
  }
}
