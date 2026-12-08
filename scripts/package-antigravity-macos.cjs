/** macOS 便携包专用：在外层签名前装配无网与联网两套独立沙盒启动器，归档前检查签名与权限。 */
const { execFileSync } = require('node:child_process')
const { copyFileSync, mkdirSync } = require('node:fs')
const { join } = require('node:path')
const { Arch, isEnvTrue, isPullRequest } = require('builder-util')

const sourceDir = join(__dirname, '..', 'src', 'main', 'providers', 'antigravity', 'native', 'macos')
const sandboxEntitlement = 'com.apple.security.app-sandbox'
const networkClientEntitlement = 'com.apple.security.network.client'

const HELPERS = [
  {
    name: 'AntigravitySandboxHelper',
    plist: 'Info.plist',
    entitlements: 'Helper.entitlements',
    expectedKeys: [sandboxEntitlement]
  },
  {
    name: 'AntigravityNetworkSandboxHelper',
    plist: 'NetworkInfo.plist',
    entitlements: 'NetworkHelper.entitlements',
    expectedKeys: [sandboxEntitlement, networkClientEntitlement]
  }
]

function helperBundlePath(context, helperName) {
  const app = join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`)
  const helper = join(app, 'Contents', 'Helpers', `${helperName}.app`)
  return { app, helper }
}

function run(tool, args, input) {
  try {
    return execFileSync(tool, args, { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] })
  } catch (error) {
    const detail = error.stderr?.trim() || error.message
    throw new Error(`Antigravity macOS 启动器：${tool} ${args[0]} 失败。\n${detail}`, { cause: error })
  }
}

/** 在 electron-builder 签外层应用前编译并签署两套独立启动器。 */
exports.afterPack = function afterPack(context) {
  if (context.electronPlatformName !== 'darwin') return
  // 打包器会在这类 PR 构建跳过外层签名，afterSign 不可作为唯一防线。
  if (isPullRequest() && !isEnvTrue(process.env.CSC_FOR_PULL_REQUEST)) {
    throw new Error('Antigravity macOS 启动器要求签署外层应用，不能在跳过签名的构建中归档。')
  }
  const arch = context.arch === Arch.arm64 ? 'arm64' : context.arch === Arch.x64 ? 'x86_64' : null
  if (arch === null) throw new Error('Antigravity macOS 启动器只支持单架构 arm64 或 x64 打包。')

  for (const spec of HELPERS) {
    const { helper } = helperBundlePath(context, spec.name)
    const executableDir = join(helper, 'Contents', 'MacOS')
    mkdirSync(executableDir, { recursive: true })
    copyFileSync(join(sourceDir, spec.plist), join(helper, 'Contents', 'Info.plist'))
    run('/usr/bin/xcrun', [
      '--sdk', 'macosx', 'swiftc', '-target', `${arch}-apple-macos12.0`, '-O',
      '-framework', 'Security', join(sourceDir, 'main.swift'), '-o', join(executableDir, spec.name)
    ])
    run('/usr/bin/codesign', [
      '--sign', '-', '--force', '--entitlements', join(sourceDir, spec.entitlements), helper
    ])
  }
}

/** 归档前检查整个签名链，防止启动器权限被外层默认签名覆盖或扩大。 */
exports.afterSign = function afterSign(context) {
  if (context.electronPlatformName !== 'darwin') return
  const app = join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`)
  run('/usr/bin/codesign', ['--verify', '--deep', '--strict', app])
  for (const spec of HELPERS) {
    const { helper } = helperBundlePath(context, spec.name)
    run('/usr/bin/codesign', ['--verify', '--strict', helper])
    // 不带 --xml 时 codesign 输出的是人类可读清单（[Dict]/[Key]/…），不是属性列表，plutil 无法解析。
    const signedEntitlements = run('/usr/bin/codesign', ['--display', '--entitlements', '-', '--xml', helper])
    const entitlements = JSON.parse(run('/usr/bin/plutil', ['-convert', 'json', '-o', '-', '--', '-'], signedEntitlements))
    const keys = Object.keys(entitlements)
    const exactMatch = keys.length === spec.expectedKeys.length
      && spec.expectedKeys.every(key => entitlements[key] === true)
    if (!exactMatch) {
      throw new Error(`Antigravity macOS 启动器 ${spec.name} 的签名权限与预期不符。`)
    }
  }
}
