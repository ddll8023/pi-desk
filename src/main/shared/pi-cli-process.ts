/**
 * 受管一次性入口的定位与启动：`out/sdk-host/pi-cli.mjs`（用 Electron 自带的 Node 加载官方 SDK 的 CLI 入口，
 * 因此不需要单独的 Pi 可执行文件）、`out/sdk-host/update-check.mjs`（一次性版本检查脚本）、
 * `out/sdk-host/package-update.mjs`（一次性扩展更新脚本）、`out/sdk-host/package-install.mjs`（一次性扩展安装脚本）与
 * `out/sdk-host/runtime-install.mjs`（一次性内置 Pi agent 安装脚本）。
 * 命令行参数由调用点固定给出，页面不能指定入口、可执行文件或参数。
 * 这里只启动进程并交回句柄，不读写管道、不判定成败；失败分类与超时终止由调用方负责。
 */
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { resolve } from 'node:path'
import { getPiProcessEnvironment } from './pi-paths'

/** 运行器入口的固定文件名与所在产物目录；页面不能指定路径。 */
const CLI_ENTRY_NAME = 'pi-cli.mjs'
const UPDATE_CHECK_ENTRY_NAME = 'update-check.mjs'
const PACKAGE_UPDATE_ENTRY_NAME = 'package-update.mjs'
const PACKAGE_INSTALL_ENTRY_NAME = 'package-install.mjs'
const RUNTIME_INSTALL_ENTRY_NAME = 'runtime-install.mjs'
const CLI_OUTPUT_DIRECTORY = 'sdk-host'

/** 入口与主进程产物保持固定相邻布局：开发态与打包态读取同一相对子路径，页面不能指定路径。 */
function managedEntryPath(entryName: string): string {
  return resolve(__dirname, '..', CLI_OUTPUT_DIRECTORY, entryName)
}

export function getPiCliEntryPath(): string {
  return managedEntryPath(CLI_ENTRY_NAME)
}

/** SDK 宿主产物目录；产品 Agent 资源与宿主入口保持固定相邻布局，与一次性入口同一套解析。 */
export function getSdkHostDirectory(): string {
  return resolve(__dirname, '..', CLI_OUTPUT_DIRECTORY)
}

/** 版本检查脚本入口；与 CLI 运行器同一个产物目录与解析方式。 */
export function getUpdateCheckEntryPath(): string {
  return managedEntryPath(UPDATE_CHECK_ENTRY_NAME)
}

/** 扩展更新脚本入口；与版本检查同一个产物目录与解析方式。 */
export function getPackageUpdateEntryPath(): string {
  return managedEntryPath(PACKAGE_UPDATE_ENTRY_NAME)
}

/** 扩展安装脚本入口；与扩展更新同一个产物目录与解析方式。 */
export function getPackageInstallEntryPath(): string {
  return managedEntryPath(PACKAGE_INSTALL_ENTRY_NAME)
}

/** 内置 Pi agent 安装脚本入口；与版本检查同一个产物目录与解析方式。 */
export function getRuntimeInstallEntryPath(): string {
  return managedEntryPath(RUNTIME_INSTALL_ENTRY_NAME)
}

export interface PiCliSpawnOptions {
  readonly cwd: string
  /** RPC 预读需要向运行器写请求；CLI 子命令与版本检查不需要标准输入。 */
  readonly stdin: boolean
  /** 调用点的普通环境覆盖不能指定 agent 目录；隔离目录由主进程单独传入。 */
  readonly env?: NodeJS.ProcessEnv
}

/**
 * 用 Electron 自带的 Node 启动受管入口。默认沿用应用的 agent 目录；
 * 单台 MCP 检查与编辑生成在组装环境后改用各自的临时目录。
 * 独立进程组使超时终止能连同入口启动的子进程（例如 stdio MCP 服务器、git）一起收敛。
 */
function spawnManagedEntry(
  entryPath: string,
  args: readonly string[],
  options: PiCliSpawnOptions,
  isolatedAgentDir?: string
): ChildProcess {
  const env = getPiProcessEnvironment({ ELECTRON_RUN_AS_NODE: '1', ...options.env })
  // 仅草稿检查可在统一环境组装完成后替换目录，不能通过普通 env 覆盖。
  if (isolatedAgentDir) env.PI_CODING_AGENT_DIR = isolatedAgentDir
  return spawn(process.execPath, [entryPath, ...args], {
    cwd: options.cwd,
    env,
    stdio: [options.stdin ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
    windowsHide: true
  })
}

/** 单条草稿不读取正式 agent 目录的配置、信任记录或 OAuth 凭据。 */
export function spawnMcpDraftCli(cwd: string, agentDir: string): ChildProcess {
  if (!agentDir) throw new Error('缺少隔离目录')
  return spawnManagedEntry(getPiCliEntryPath(), ['mcp', 'list', '--json'], { cwd, stdin: false }, agentDir)
}

/** 仅供编辑时生成临时配置，不允许将其他 CLI 操作转入临时目录。 */
export function spawnMcpEditCli(args: readonly string[], cwd: string, agentDir: string): ChildProcess {
  if (!agentDir || args[0] !== 'mcp' || args[1] !== 'add') throw new Error('无效的 MCP 编辑请求')
  return spawnManagedEntry(getPiCliEntryPath(), args, { cwd, stdin: false }, agentDir)
}

export function spawnPiCli(args: readonly string[], options: PiCliSpawnOptions): ChildProcess {
  return spawnManagedEntry(getPiCliEntryPath(), args, options)
}

/** 启动一次性版本检查脚本；参数由调用点固定给出（当前项目路径）。 */
export function spawnUpdateCheck(args: readonly string[], options: PiCliSpawnOptions): ChildProcess {
  return spawnManagedEntry(getUpdateCheckEntryPath(), args, options)
}

/** 启动一次性扩展更新脚本；参数由调用点固定给出（当前项目路径与可选来源）。 */
export function spawnPackageUpdate(args: readonly string[], options: PiCliSpawnOptions): ChildProcess {
  return spawnManagedEntry(getPackageUpdateEntryPath(), args, options)
}

/** 启动一次性扩展安装脚本；参数由调用点固定给出（当前项目路径与来源）。 */
export function spawnPackageInstall(args: readonly string[], options: PiCliSpawnOptions): ChildProcess {
  return spawnManagedEntry(getPackageInstallEntryPath(), args, options)
}

/** 启动一次性内置 Pi agent 安装脚本；参数由调用点固定给出（运行时根目录与可选版本）。 */
export function spawnRuntimeInstall(args: readonly string[], options: PiCliSpawnOptions): ChildProcess {
  return spawnManagedEntry(getRuntimeInstallEntryPath(), args, options)
}
