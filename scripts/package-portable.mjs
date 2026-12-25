/**
 * 便携出包入口：按当前主机平台产出一份免安装包（Windows 为 zip，macOS 为含 .app 的 zip）。
 *
 * 只做参数解析、依赖与出包环境准备、进程转发，不改变打包内容。平台约束：macOS 包只能在
 * macOS 主机产出（签名与 notification-island 工具链）；Windows 包在 electron-builder 26+
 * 下改写 exe 图标与版本信息用的是纯 JS 的 resedit，不依赖 Windows 专属工具，因此允许在
 * macOS 主机跨平台产出（固定 x64：分发目标的主流架构，随包二进制与原生依赖预编译均已覆盖）。
 * 准备阶段包含修正 node-pty 预编译助手的执行权限（缺执行位时出包后的终端无法启动；跨平台出
 * Windows 包时 Windows 无执行位概念，跳过），以及随包 github-mcp-server 的版本、SHA-256 摘要
 * 与执行权限校验（跨平台时按目标平台 win32-x64 下载校验）。镜像只在同名环境变量为空时兜底，
 * 已显式设置的值（换镜像站或复用离线缓存）不被覆盖。不做安装器。
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureSpawnHelperExecutable } from './fix-node-pty-permissions.mjs'
import { ensureGithubMcp, ensureGithubMcpExecutable } from './ensure-github-mcp.mjs'
import { ensureBuiltinExtensions } from './ensure-builtin-extensions.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const mirrorDefaults = {
  ELECTRON_MIRROR: 'https://npmmirror.com/mirrors/electron/',
  ELECTRON_BUILDER_BINARIES_MIRROR: 'https://npmmirror.com/mirrors/electron-builder-binaries/'
}
/** 平台参数、主机平台与架构参数都是固定集合；只出当前主机平台，不在这里跨平台映射。 */
const platforms = {
  win32: { argument: '--win', name: 'Windows' },
  darwin: { argument: '--mac', name: 'macOS' }
}
const archArguments = { x64: '--x64', arm64: '--arm64' }

/** 入口由包自身声明，不假定 bin 目录结构与平台后缀。 */
function resolveBuilderEntry() {
  const manifestFile = resolve(projectRoot, 'node_modules', 'electron-builder', 'package.json')
  let manifest
  try {
    manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
  } catch {
    throw new Error('未安装 electron-builder；请先在项目根目录执行 npm install。')
  }
  const declared = typeof manifest.bin === 'string' ? manifest.bin : manifest.bin?.['electron-builder']
  if (typeof declared !== 'string') throw new Error('electron-builder 未声明可执行入口。')
  return resolve(projectRoot, 'node_modules', 'electron-builder', declared)
}

/** 平台参数缺省取当前主机；--mac 仍只能在 macOS 主机产出，--win 允许在 macOS 主机跨平台产出。 */
function resolvePlatform() {
  const requested = process.argv.slice(2).filter((value) => value === '--win' || value === '--mac')
  if (requested.length > 1) throw new Error('一次只能指定一个平台参数：--win 或 --mac。')
  const host = platforms[process.platform]
  if (!host) throw new Error(`当前平台 ${process.platform} 不在支持的出包平台内。`)
  if (requested.length === 0) return host
  const target = Object.values(platforms).find((platform) => platform.argument === requested[0])
  if (target.argument === '--mac' && host.argument !== '--mac') {
    throw new Error('macOS 包只能在 macOS 主机产出：请在 macOS 主机上执行 --mac。')
  }
  return target
}

const platform = resolvePlatform()
// 跨平台出 Windows 包固定 x64：分发目标的主流架构，随包二进制与原生依赖预编译均已覆盖。
const crossWin = platform.argument === '--win' && process.platform !== 'win32'
const archArgument = crossWin ? '--x64' : archArguments[process.arch]
if (!archArgument) throw new Error(`当前架构 ${process.arch} 不在支持的出包架构内。`)

// 出包直接复制 node_modules，权限必须在这里就已正确：安装期的准备步骤不保证执行（可能被 allow-scripts 拦截），
// 而 electron-builder 复制后再补权限已晚于签名。Windows 无执行位概念，跨平台出 Windows 包时跳过此修正。
if (!crossWin) {
  const helper = ensureSpawnHelperExecutable()
  if (helper !== null) console.log(`node-pty 预编译助手已可执行：${helper}`)
}
// 跨平台出 Windows 包时按目标平台下载、校验并暂存 github-mcp-server（electron-builder 不经手随包二进制）；
// 本机平台出包保持原有「只校验已暂存二进制、不触发网络」的行为。
const githubMcp = crossWin ? await ensureGithubMcp('win32', 'x64') : ensureGithubMcpExecutable()
console.log(`github-mcp-server 随包二进制已就绪：${githubMcp}`)
// 按目标平台准备 3 个随包内置 Pi 扩展（跨平台出 Windows 包时拉取 win32-x64 原生可选依赖）。
const builtinExtDir = crossWin
  ? ensureBuiltinExtensions('win32', 'x64')
  : ensureBuiltinExtensions(process.platform, process.arch)
console.log(`随包内置扩展已就绪：${builtinExtDir}`)

const env = { ...process.env }
for (const [name, value] of Object.entries(mirrorDefaults)) {
  if (!env[name]) env[name] = value
}

const result = spawnSync(
  process.execPath,
  [resolveBuilderEntry(), platform.argument, archArgument],
  { cwd: projectRoot, env, stdio: 'inherit' }
)
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)
console.log(`便携产物已生成：${resolve(projectRoot, 'release')}`)
