/** 构建 Windows 便携包专用隔离启动器，不安装工具链或分发 agy。 */
const { execFileSync } = require('node:child_process')
const { existsSync, mkdirSync, readFileSync } = require('node:fs')
const { isAbsolute, join, resolve } = require('node:path')

if (process.platform === 'win32') {
  const target = process.arch
  if (target !== 'x64' && target !== 'arm64') throw new Error(`不支持的 Windows 架构：${target}`)
  const root = resolve(__dirname, '..')
  const staging = join(root, 'out', 'antigravity-windows')
  const source = join(root, 'src', 'main', 'providers', 'antigravity', 'native', 'windows', 'main.cpp')
  const executable = join(staging, 'AntigravitySandboxHelper.exe')

  function activeCompiler(env) {
    const host = { x86: 'Hostx86', x64: 'Hostx64', arm64: 'Hostarm64' }[env.VSCMD_ARG_HOST_ARCH]
    if (!host || env.VSCMD_ARG_TGT_ARCH !== target || !env.VCToolsInstallDir ||
        !isAbsolute(env.VCToolsInstallDir) || !env.INCLUDE || !env.LIB) return null
    const path = join(env.VCToolsInstallDir, 'bin', host, target, 'cl.exe')
    return existsSync(path) ? { path, env } : null
  }

  function resolveCompiler() {
    const active = activeCompiler(process.env)
    if (active) return active
    const programFiles = process.env['ProgramFiles(x86)'] || process.env.ProgramFiles
    const systemRoot = process.env.SystemRoot
    if (!programFiles || !systemRoot || !isAbsolute(programFiles) || !isAbsolute(systemRoot)) return null
    const locator = join(programFiles, 'Microsoft Visual Studio', 'Installer', 'vswhere.exe')
    if (!existsSync(locator)) return null
    const component = target === 'arm64' ? 'ARM64' : 'x86.x64'
    const home = execFileSync(locator, ['-latest', '-products', '*', '-requires',
      `Microsoft.VisualStudio.Component.VC.Tools.${component}`, '-property', 'installationPath'],
    { encoding: 'utf8', windowsHide: true }).trim()
    const script = join(home, 'VC', 'Auxiliary', 'Build', 'vcvarsall.bat')
    if (!isAbsolute(home) || /["%\r\n]/.test(script) || !existsSync(script)) return null
    const output = execFileSync(join(systemRoot, 'System32', 'cmd.exe'),
      ['/d', '/v:off', '/s', '/c', `""${script}" ${target} >nul && set"`],
      { encoding: 'utf8', windowsHide: true, windowsVerbatimArguments: true })
    const env = Object.create(null)
    for (const line of output.split(/\r?\n/)) {
      const index = line.indexOf('=')
      if (index > 0) env[line.slice(0, index)] = line.slice(index + 1)
    }
    return activeCompiler(env)
  }

  const compiler = resolveCompiler()
  if (!compiler) throw new Error(`Antigravity 隔离启动器需要 Windows ${target} MSVC 与 Windows SDK。`)
  const env = { ...compiler.env }
  for (const name of Object.keys(env)) {
    if (['CL', '_CL_', 'LINK', '_LINK_'].includes(name.toUpperCase())) delete env[name]
  }
  mkdirSync(staging, { recursive: true })
  execFileSync(compiler.path, ['/nologo', '/std:c++17', '/EHsc', '/utf-8', '/O2', '/MT', '/D_WIN32_WINNT=0x0A00',
    `/Fo${join(staging, 'launcher.obj')}`, `/Fe${executable}`, source,
    'userenv.lib', 'advapi32.lib', 'ole32.lib', 'user32.lib', '/link', '/INCREMENTAL:NO'],
  { cwd: staging, env, stdio: 'inherit', windowsHide: true })
  const image = readFileSync(executable)
  const header = image.length >= 64 && image.readUInt16LE(0) === 0x5a4d ? image.readUInt32LE(0x3c) : 0
  if (header < 64 || header + 6 > image.length || image.readUInt32LE(header) !== 0x4550 ||
      image.readUInt16LE(header + 4) !== (target === 'x64' ? 0x8664 : 0xaa64)) {
    throw new Error(`启动器产物不是目标架构 ${target} 的 PE 可执行文件。`)
  }
}
