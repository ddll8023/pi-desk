/** 便携出包钩子：Windows 构建 AppContainer 启动器，macOS 委托现有独立签名钩子。 */
const { execFileSync } = require('node:child_process')
const { copyFileSync, existsSync, mkdirSync, readFileSync } = require('node:fs')
const { isAbsolute, join } = require('node:path')
const { Arch } = require('builder-util')

const helperName = 'AntigravitySandboxHelper.exe'
const source = join(__dirname, '..', 'src', 'main', 'providers', 'antigravity', 'native', 'windows', 'main.cpp')
const targets = {
  [Arch.x64]: { toolArch: 'x64', machine: 0x8664, vcComponent: 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64' },
  [Arch.arm64]: { toolArch: 'arm64', machine: 0xaa64, vcComponent: 'Microsoft.VisualStudio.Component.VC.Tools.ARM64' }
}
const hostDirectories = { x64: 'Hostx64', arm64: 'Hostarm64', x86: 'Hostx86' }

function readCompilerFromEnv(env, target) {
  const { VCToolsInstallDir, VSCMD_ARG_HOST_ARCH, VSCMD_ARG_TGT_ARCH, INCLUDE, LIB } = env
  const host = hostDirectories[VSCMD_ARG_HOST_ARCH]
  if (!VCToolsInstallDir || !isAbsolute(VCToolsInstallDir) || !host ||
      VSCMD_ARG_TGT_ARCH !== target.toolArch || !INCLUDE || !LIB) {
    return null
  }
  const cl = join(VCToolsInstallDir, 'bin', host, target.toolArch, 'cl.exe')
  return existsSync(cl) ? { cl, env } : null
}

function findVisualStudioInstall(target) {
  const programFilesX86 = process.env['ProgramFiles(x86)'] || process.env.ProgramFiles || 'C:\\Program Files (x86)'
  const vswhere = join(programFilesX86, 'Microsoft Visual Studio', 'Installer', 'vswhere.exe')
  if (!existsSync(vswhere)) return null
  try {
    const output = execFileSync(vswhere, [
      '-latest', '-products', '*', '-requires', target.vcComponent, '-property', 'installationPath'
    ], { encoding: 'utf8', windowsHide: true })
    const installPath = output.trim().split(/\r?\n/)[0]?.trim()
    return installPath || null
  } catch {
    return null
  }
}

function loadVcvarsEnv(installPath, target) {
  const vcvars = join(installPath, 'VC', 'Auxiliary', 'Build', 'vcvarsall.bat')
  if (!existsSync(vcvars)) return null
  const hostArch = process.arch === 'arm64' ? 'arm64' : 'x64'
  const vcvarsArch = hostArch === target.toolArch ? target.toolArch : `${hostArch}_${target.toolArch}`
  const output = execFileSync('cmd.exe', [
    '/d', '/s', '/c', `""${vcvars}" ${vcvarsArch} >nul && set"`
  ], { encoding: 'utf8', windowsHide: true, windowsVerbatimArguments: true, maxBuffer: 10 * 1024 * 1024 })
  const parsed = {}
  for (const line of output.split(/\r?\n/)) {
    const separator = line.indexOf('=')
    if (separator <= 0) continue
    parsed[line.slice(0, separator)] = line.slice(separator + 1)
  }
  return parsed
}

/** 优先使用已初始化的 MSVC 与 Windows SDK，未初始化时自动探测本机 Visual Studio / Build Tools 并加载对应架构环境；不自动安装或下载工具链。 */
function resolveWindowsCompiler(target) {
  const active = readCompilerFromEnv(process.env, target)
  if (active) return active

  const installPath = findVisualStudioInstall(target)
  if (installPath) {
    try {
      const loadedEnv = loadVcvarsEnv(installPath, target)
      const resolved = loadedEnv ? readCompilerFromEnv(loadedEnv, target) : null
      if (resolved) return resolved
    } catch {
      // 回落到统一报错，提示安装或手动使用开发者命令行
    }
  }

  throw new Error(
    `Antigravity 启动器需要目标为 ${target.toolArch} 的 MSVC 和 Windows SDK。` +
    '未探测到可用工具链，请安装 Visual Studio / Build Tools（“使用 C++ 的桌面开发”及对应架构组件）' +
    '或从对应的 Visual Studio Developer Command Prompt 运行 Windows 出包入口。'
  )
}

/** 归档前确认 PE 的机器类型，拒绝把另一架构的启动器装入便携包。 */
function assertMachine(file, machine) {
  const image = readFileSync(file)
  const header = image.length >= 64 && image.readUInt16LE(0) === 0x5a4d ? image.readUInt32LE(0x3c) : 0
  if (header < 64 || header + 6 > image.length ||
      image.readUInt32LE(header) !== 0x4550 || image.readUInt16LE(header + 4) !== machine) {
    throw new Error('Antigravity Windows 启动器的可执行文件或架构与便携包不符。')
  }
}

async function afterPackWindows(context) {
  if (process.platform !== 'win32') throw new Error('Antigravity Windows 启动器必须在 Windows 主机编译。')
  const target = targets[context.arch]
  if (!target) throw new Error('Antigravity Windows 启动器只支持 x64 或 arm64。')
  const { cl, env: compilerEnv } = resolveWindowsCompiler(target)
  // getTempDir 只返回路径、不落盘（只有 createTempDir 会 ensureDir）；编译前必须显式建目录，
  // 否则 execFileSync 的 cwd 不存在，Node 会把启动失败报成 cl.exe 的 ENOENT。
  const staging = await context.packager.info.tempDirManager.getTempDir({ prefix: 'antigravity-windows' })
  mkdirSync(staging, { recursive: true })
  const executable = join(staging, helperName)
  // 静态链接 C/C++ 运行库，目标机无需为启动器另装运行库。
  const env = { ...compilerEnv }
  for (const name of Object.keys(env)) {
    if (['CL', '_CL_', 'LINK', '_LINK_'].includes(name.toUpperCase())) delete env[name]
  }
  try {
    execFileSync(cl, [
      '/nologo', '/std:c++17', '/EHsc', '/utf-8', '/O2', '/MT', '/D_WIN32_WINNT=0x0A00',
      `/Fo${join(staging, 'launcher.obj')}`, `/Fe${executable}`, source,
      'userenv.lib', 'advapi32.lib', 'ole32.lib', 'user32.lib', '/link', '/INCREMENTAL:NO'
    ], { cwd: staging, env, stdio: 'inherit', windowsHide: true })
  } catch (error) {
    throw new Error(`Antigravity Windows 启动器编译失败：${error.message}`, { cause: error })
  }
  assertMachine(executable, target.machine)
  const resources = join(context.appOutDir, 'resources')
  mkdirSync(resources, { recursive: true })
  copyFileSync(executable, join(resources, helperName))
}

exports.afterPack = async function afterPack(context) {
  if (context.electronPlatformName === 'darwin') {
    await require('./package-antigravity-macos.cjs').afterPack(context)
  } else if (context.electronPlatformName === 'win32') {
    await afterPackWindows(context)
  }
}
