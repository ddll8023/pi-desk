/**
 * Google Antigravity 扩展的包化安装编排：把 `pi-agy-acp` 以 Pi 包（`npm:pi-agy-acp`）安装一次，
 * 之后它与其他 Pi 包一样出现在版本与更新的扩展清单里，可检查更新、可单独更新。
 *
 * 边界：
 * - 只在启动时尝试一次，且只在插件未停用、桌面配置里没有完成标记时执行；
 * - 已经声明并安装过时只补标记，不重复安装；离线或检查失败时直接放弃，不置标记，下次启动再试；
 * - 不修改 Pi 的其他配置键，声明与安装位置由 SDK 的包管理器决定；
 * - 安装失败只记日志：装配仍会回退随包副本，功能不因此不可用。
 */
import { executeManagedEntry } from '../../shared/managed-entry-runner'
import { spawnPackageInstall } from '../../shared/pi-cli-process'
import type { DesktopConfigStore } from '../../config/desktop-config-store'
import type { UpdateChecker } from '../../updates/update-checker'

/** 声明原文：不带版本范围，安装与更新都取 npm 上的最新版；低于下限由面板提示，不在这里拦。 */
const PACKAGE_SOURCE = 'npm:pi-agy-acp'
/** 判断「已声明」用的来源匹配：容许声明里带版本范围。 */
const PACKAGE_SOURCE_PATTERN = /^npm:pi-agy-acp(?:@|$)/
/** 安装可能拉取依赖，等待上限高于版本检查；依赖命令自身没有超时。 */
const INSTALL_TIMEOUT_MS = 5 * 60_000

/** 安装脚本的结论结构；与 `src/entries/package-install/index.ts` 的 `PackageInstallReport` 同源。 */
interface PackageInstallReport {
  readonly ok: boolean
  readonly offline: boolean
  readonly source: string
  readonly error: string | null
}

function isPackageInstallReport(value: unknown): value is PackageInstallReport {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.ok === 'boolean'
    && typeof record.offline === 'boolean'
    && typeof record.source === 'string'
    && (record.error === null || typeof record.error === 'string')
}

export interface EnsureAntigravityPackageOptions {
  /** 本次启动是否装配了 Antigravity 插件；停用时装包没有意义。 */
  readonly isEnabled: boolean
  readonly configStore: DesktopConfigStore
  readonly updateChecker: UpdateChecker
}

/**
 * 确保 `pi-agy-acp` 已作为 Pi 包装好；返回实际做了什么，供调用方写日志。
 * 失败不抛出：启动链不因为一次可重试的安装而中断。
 */
export async function ensureAntigravityPackageInstalled(
  options: EnsureAntigravityPackageOptions
): Promise<'disabled' | 'done' | 'declared' | 'installed' | 'failed'> {
  if (!options.isEnabled) return 'disabled'
  const flag = await options.configStore.readAntigravityPackageInstalled()
  if (flag.installed) return 'done'

  // 先用一次检查确认现有的包声明：已经声明并安装过时只补标记，避免重复安装。
  const checked = await options.updateChecker.check()
  const snapshot = checked.ok ? checked.data : options.updateChecker.getSnapshot()
  if (snapshot.offline || snapshot.error !== null) return 'failed'
  const declared = snapshot.extensions.find(entry => PACKAGE_SOURCE_PATTERN.test(entry.source))
  if (declared !== undefined && declared.installedVersion !== null) {
    await options.configStore.markAntigravityPackageInstalled()
    return 'declared'
  }

  let report: PackageInstallReport | null = null
  try {
    const outcome = await executeManagedEntry<PackageInstallReport>({
      label: '扩展安装',
      timeoutMs: INSTALL_TIMEOUT_MS,
      // 用户级安装：项目路径留空，脚本按 agent 目录选择工作目录，不读项目级声明。
      spawn: () => spawnPackageInstall(['', PACKAGE_SOURCE], { cwd: process.cwd(), stdin: false }),
      onLine: (line) => {
        const trimmed = line.trim()
        if (trimmed === '') return
        let parsed: unknown
        try {
          parsed = JSON.parse(trimmed)
        } catch {
          return
        }
        if (isPackageInstallReport(parsed)) report = parsed
      },
      readResult: () => report
    })
    if (!outcome.ok || outcome.offline) {
      console.error(`扩展安装未完成：${outcome.error ?? (outcome.offline ? '离线状态，未执行安装。' : '未知原因')}`)
      return 'failed'
    }
  } catch (error) {
    console.error(`扩展安装失败：${error instanceof Error ? error.message : String(error)}`)
    return 'failed'
  }

  await options.configStore.markAntigravityPackageInstalled()
  // 重新检查一次，让扩展管理立刻看到新条目而不是等下次手动检查。
  await options.updateChecker.check()
  return 'installed'
}
