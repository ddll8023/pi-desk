/**
 * 一次性扩展安装脚本：按主进程给定的项目路径与来源，把 Pi 包（扩展）安装到用户级或项目级并写入声明。
 *
 * 边界：只安装调用点指定的那一个来源，不批量安装、不建立会话、不写其它配置文件。
 * 声明与安装位置的判定交给 SDK 的 `DefaultPackageManager`，这里不重建 Pi 的目录约定。
 * `PI_OFFLINE` 生效时完全不访问网络，只报告离线结论，由调用方下次再试。
 *
 * 失败语义：安装或写声明失败时把原因写进结论的 `error`；只有脚本自身崩溃才以非零退出码结束，
 * 由主进程转换为调用方可处置的失败。
 *
 * 参数：argv[2] 是当前项目路径（可为空）；argv[3] 是要安装的包声明原文（必填）。
 */
import { DefaultPackageManager, SettingsManager, getAgentDir } from '@earendil-works/pi-coding-agent'

/** 项目路径与来源在 argv 里的位置；主进程固定给出，页面无法参与。 */
const PROJECT_ARG_INDEX = 2
const SOURCE_ARG_INDEX = 3

/** 安装结论：`installed` 表示声明已写入且包已就位。 */
interface PackageInstallReport {
  readonly ok: boolean
  readonly offline: boolean
  readonly source: string
  readonly error: string | null
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 与 Pi 的离线判定保持一致：`1`/`true`/`yes` 视为离线，空值不算。 */
function isOffline(): boolean {
  const value = process.env.PI_OFFLINE
  if (!value) return false
  return value === '1' || value.toLowerCase() === 'true' || value.toLowerCase() === 'yes'
}

function writeReport(report: PackageInstallReport): void {
  process.stdout.write(`${JSON.stringify(report)}\n`)
}

async function main(): Promise<void> {
  const agentDir = getAgentDir()
  const projectPath = (process.argv[PROJECT_ARG_INDEX] ?? '').trim()
  const source = (process.argv[SOURCE_ARG_INDEX] ?? '').trim()
  // 项目路径为空时不读项目级声明：把 agent 目录当工作目录，避免把无关目录当成项目。
  const cwd = projectPath === '' ? agentDir : projectPath

  if (source === '') {
    writeReport({ ok: false, offline: false, source, error: '安装来源为空，未执行安装。' })
    return
  }
  if (isOffline()) {
    writeReport({ ok: false, offline: true, source, error: null })
    return
  }

  try {
    const settingsManager = SettingsManager.create(cwd, agentDir)
    const packageManager = new DefaultPackageManager({ cwd, agentDir, settingsManager, commandOutput: 'capture' })
    // 安装与声明是同一步：只装不声明会让扩展管理看不到这个包，只声明不装会让装配落空。
    await packageManager.installAndPersist(source)
    writeReport({ ok: true, offline: false, source, error: null })
  } catch (error) {
    writeReport({ ok: false, offline: false, source, error: describeError(error) })
  }
}

void main().catch((error: unknown) => {
  console.error(`扩展安装失败：${describeError(error)}`)
  process.exitCode = 1
})
