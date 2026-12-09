/**
 * 一次性清理：专家与专家团模块已移除，旧的专家定义、团队定义、成员会话目录与默认能力基线
 * 不再被任何代码读取，留在产品 agent 目录里只会被误认成仍生效的配置。
 *
 * 只把实际存在的那几项移入系统废纸篓（可恢复），不做硬删除；单项失败只记日志，
 * 不影响启动，也不阻断其余项。重复调用幂等：目录不在了就什么都不做。
 */
import { shell } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { getPiAgentDir } from '../shared/pi-paths'

/** 专家模块独占的旧目录与文件；迁移前的写入面全部落在这几处。 */
const LEGACY_ENTRIES = ['experts', 'teams', 'team-sessions', 'capability-defaults.json'] as const

export async function cleanupLegacyExpertData(): Promise<{ removed: number; failed: number }> {
  const agentDir = getPiAgentDir()
  let removed = 0
  let failed = 0
  for (const entry of LEGACY_ENTRIES) {
    const path = join(agentDir, entry)
    if (!existsSync(path)) continue
    try {
      await shell.trashItem(path)
      removed += 1
    } catch (error) {
      failed += 1
      console.warn(`[legacy-expert-cleanup] 旧专家数据移入废纸篓失败：${path}`, error)
    }
  }
  return { removed, failed }
}
