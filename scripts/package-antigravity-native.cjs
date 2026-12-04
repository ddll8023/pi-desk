/** 便携出包钩子：Windows 构建 AppContainer 启动器，macOS 委托现有独立签名钩子。 */
const { execFileSync } = require('node:child_process')
const { copyFileSync, mkdirSync, readFileSync } = require('node:fs')
const { isAbsolute, join } = require('node:path')
const { Arch } = require('builder-util')

const helperName = 'AntigravitySandboxHelper.exe'
const source = join(__dirname, '..', 'src', 'main', 'providers', 'antigravity', 'native', 'windows', 'main.cpp')
const targets = {
  [Arch.x64]: { toolArch: 'x64', machine: 0x8664 },
  [Arch.arm64]: { toolArch: 'arm64', machine: 0xaa64 }
}
const hostDirectories = { x64: 'Hostx64', arm64: 'Hostarm64', x86: 'Hostx86' }

/** 只使用已初始化的 MSVC 与 Windows SDK；出包脚本不安装或下载工具链。 */
function resolveWindowsCompiler(target) {
  const { VCToolsInstallDir, VSCMD_ARG_HOST_ARCH, VSCMD_ARG_TGT_ARCH, INCLUDE, LIB } = process.env
  const host = hostDirectories[VSCMD_ARG_HOST_ARCH]
  if (!VCToolsInstallDir || !isAbsolute(VCToolsInstallDir) || !host ||
      VSCMD_ARG_TGT_ARCH !== target.toolArch || !INCLUDE || !LIB) {
    throw new Error(`Antigravity 启动器需要目标为 ${target.toolArch} 的 MSVC 和 Windows SDK。请从对应的 Visual Studio Developer Command Prompt 运行 Windows 出包入口。`)
  }
  return join(VCToolsInstallDir, 'bin', host, target.toolArch, 'cl.exe')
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
  const cl = resolveWindowsCompiler(target)
  const staging = await context.packager.info.tempDirManager.getTempDir({ prefix: 'antigravity-windows' })
  const executable = join(staging, helperName)
  // 静态链接 C/C++ 运行库，目标机无需为启动器另装运行库。
  const env = { ...process.env }
  for (const name of Object.keys(env)) {
    if (['CL', '_CL_', 'LINK', '_LINK_'].includes(name.toUpperCase())) delete env[name]
  }
  try {
    execFileSync(cl, [
      '/nologo', '/std:c++17', '/EHsc', '/utf-8', '/O2', '/MT', '/D_WIN32_WINNT=0x0A00',
      `/Fo${join(staging, 'launcher.obj')}`, `/Fe${executable}`, source,
      'userenv.lib', 'advapi32.lib', 'ole32.lib', '/link', '/INCREMENTAL:NO'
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
