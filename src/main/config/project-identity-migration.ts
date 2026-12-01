/**
 * 启动时一次性对齐项目身份：把旧的随机项目 ID 换成按项目名派生的稳定 ID。
 *
 * 记忆权威库在外部服务器，启动期仅对本地配置中的项目 ID 做幂等对齐；失败仅记录日志，不阻断启动。
 */
import type { DesktopConfigStore } from './desktop-config-store'

export async function alignProjectIdentities(store: DesktopConfigStore): Promise<void> {
  try {
    const changes = await store.identityChanges()
    if (changes.length === 0) return
    await store.applyIdentityChanges(changes)
  } catch (error) {
    console.error(`项目身份对齐失败，下次启动重试：${error instanceof Error ? error.message : String(error)}`)
  }
}
