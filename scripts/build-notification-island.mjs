/** 用本机 Swift 工具链生成与 Electron 目标架构一致的 macOS 刘海面板。 */
import { dirname, join, resolve } from 'node:path'
import { existsSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

if (process.platform === 'darwin') {
  const arch = process.arch === 'arm64' ? 'arm64' : 'x86_64'
  mkdirSync('out/notification-island', { recursive: true })
  const headers = [resolve(dirname(process.execPath), '../include/node'), '/opt/homebrew/include/node', '/usr/local/include/node']
    .find(dir => existsSync(join(dir, 'node_api.h')))
  if (!headers) throw new Error('找不到 node_api.h，请安装带开发头文件的 Node.js。')
  execFileSync('/usr/bin/xcrun', ['clang++', '-arch', arch, '-mmacosx-version-min=12.0', '-fobjc-arc',
    '-std=c++17', '-bundle', '-undefined', 'dynamic_lookup', '-DNAPI_VERSION=8', '-I', headers,
    '-framework', 'Foundation', '-framework', 'UserNotifications', '-framework', 'Intents',
    'native/notification-island/permissions.mm', '-o', 'out/notification-island/permissions.node'], { stdio: 'inherit' })
  execFileSync('/usr/bin/xcrun', ['swiftc', '-swift-version', '5', '-O', '-target', arch + '-apple-macosx12.0',
    'native/notification-island/main.swift', '-o', 'out/notification-island/pi-island'], { stdio: 'inherit' })
}
