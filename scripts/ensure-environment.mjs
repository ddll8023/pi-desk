/**
 * 环境预检与补齐：让开发启动与出包脚本在干净主机上直接可用，不需要先手工执行安装命令。
 *
 * 只处理三类可自动获取的前置资源：npm 依赖、Electron 二进制、随包分发的 `github-mcp-server` 二进制
 * （按主机平台缓存到 `build/mcp-binaries/` 并同步至 `out/mcp-bin/`）。
 * 均就绪时只做存在性与完整性检查后立即退出；缺哪一项才补哪一项，失败就非零退出并说明缺口，
 * 不做部分成功后的继续启动。Node.js 与 npm 自身无法由本脚本安装，只报告缺失。
 *
 * 不写应用编译产物、不改 git 状态。
 */
import { spawnSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureGithubMcp } from './ensure-github-mcp.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** 与其他脚本一致：未显式设置镜像时兜底到同一站点，不影响已有环境变量。 */
const mirrorDefaults = {
  ELECTRON_MIRROR: 'https://npmmirror.com/mirrors/electron/',
  ELECTRON_BUILDER_BINARIES_MIRROR: 'https://npmmirror.com/mirrors/electron-builder-binaries/'
}

function isFile(path) {
  try { return statSync(path).isFile() } catch { return false }
}

function isDirectory(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}

/**
 * Windows 上的 npm 是 .cmd 包装，必须经 cmd.exe 执行；node 可直接调用。
 * 不用 spawnSync 的 shell 选项：它只把参数拼成字符串并会触发弃用警告，这里自己拼固定命令。
 */
function spawnCommand(command, args, options) {
  if (process.platform !== 'win32') return spawnSync(command, args, options)
  // windowsHide：不另弹控制台；从资源管理器双击 .cmd 时预检不应额外闪窗。
  return spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', [command, ...args].join(' ')],
    { windowsHide: true, ...options })
}

/** 固定入口执行；工作目录固定在仓库根，输出直接透传，不被本脚本改写。 */
function run(command, args, label, viaShell = false) {
  console.log(`[环境] ${label}`)
  const env = { ...process.env }
  for (const [name, value] of Object.entries(mirrorDefaults)) {
    if (!env[name]) env[name] = value
  }
  const spawn = viaShell ? spawnCommand : spawnSync
  const result = spawn(command, args, { cwd: projectRoot, env, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${label}失败（退出码 ${result.status ?? '未知'}）。`)
}

function requireNode() {
  for (const [command, hint, viaShell] of [['node', 'Node.js', false], ['npm', 'npm', true]]) {
    const spawn = viaShell ? spawnCommand : spawnSync
    const probe = spawn(command, ['--version'], { stdio: 'ignore', windowsHide: true })
    if (probe.error || probe.status !== 0) {
      throw new Error(`未找到 ${command} 命令，请先安装 ${hint} 后再运行。`)
    }
  }
}

/** 依赖缺失或 Electron 包存在但二进制未下载时，分别补齐；两者都由 npm 生态提供。 */
function ensureDependencies() {
  // electron 用于开发运行，electron-builder 用于出包；任一缺失都说明依赖树不完整。
  const installed = ['electron', 'electron-builder'].every(name =>
    isFile(join(projectRoot, 'node_modules', name, 'package.json')))
  if (!installed) {
    run('npm', ['install', '--no-audit', '--no-fund'], '安装项目依赖', process.platform === 'win32')
  }
  if (isDirectory(join(projectRoot, 'node_modules', 'electron', 'dist'))) return
  const installer = join(projectRoot, 'node_modules', 'electron', 'install.js')
  if (!isFile(installer)) throw new Error('Electron 安装脚本缺失，node_modules 可能不完整；请删除后重新运行。')
  run(process.execPath, [installer], '下载 Electron 二进制')
}

try {
  requireNode()
  ensureDependencies()
  await ensureGithubMcp()
  console.log('[环境] 前置资源已就绪。')
} catch (error) {
  console.error(`[环境] ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
