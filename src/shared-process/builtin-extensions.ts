/**
 * 随包内置 Pi 扩展目录定位：与 `agent-resources.ts` 对称，运行于 Node/SDK 宿主侧。
 *
 * 打包态下 `electron-builder` 将 `out/builtin-extensions/` 映射至 `<resources>/builtin-extensions/`
 * （位于 `resources/app/` 之外，避免被 `asar` 或应用目录重整影响）；
 * 开发态下位于 `<repo>/out/builtin-extensions/`，即 `productResourcesDir`（`out/sdk-host/agent-resources`）上溯两层。
 */
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { BUILTIN_EXTENSIONS, BUILTIN_WEB_ACCESS_ENTRY } from '../shared/builtin-extensions'

/**
 * 从 `productResourcesDir` 定位随包内置扩展根目录；按打包态与开发态的固定相邻布局依次探测。
 * 找不到时返回打包态或开发态的预期目录路径，由调用方按实际存在性决定诊断或回退。
 */
export function resolveBuiltinExtensionsDirectory(productResourcesDir: string): string {
  // 打包态：resources/app/out/sdk-host/agent-resources -> resources/builtin-extensions
  const packagedCandidate = resolve(productResourcesDir, '..', '..', '..', '..', 'builtin-extensions')
  if (existsSync(packagedCandidate)) return packagedCandidate
  // 开发态：out/sdk-host/agent-resources -> out/builtin-extensions
  const devCandidate = resolve(productResourcesDir, '..', '..', 'builtin-extensions')
  if (existsSync(devCandidate)) return devCandidate
  return packagedCandidate
}

/** 返回全部已存在的随包内置扩展入口绝对路径，供宿主装配显式挂载。 */
export function resolveBuiltinExtensionEntries(productResourcesDir: string): string[] {
  const root = resolveBuiltinExtensionsDirectory(productResourcesDir)
  const modulesDir = join(root, 'node_modules')
  return BUILTIN_EXTENSIONS
    .map(item => join(modulesDir, item.entryRelativePath))
    .filter(entryPath => existsSync(entryPath))
}

/**
 * 定位 `pi-web-access` 入口：优先随包内置目录，缺失时回退产品 `agentDir/npm`。
 * 让调研子代理在全新解压的便携包上开箱可用，同时兼容开发态未运行内置扩展准备脚本的过渡情形。
 */
export function resolveWebAccessExtensionPath(
  agentDir: string,
  productResourcesDir?: string
): { readonly path: string; readonly source: 'builtin' | 'agent-dir' } {
  if (productResourcesDir !== undefined && productResourcesDir.trim() !== '') {
    const builtinPath = join(
      resolveBuiltinExtensionsDirectory(productResourcesDir),
      'node_modules',
      BUILTIN_WEB_ACCESS_ENTRY
    )
    if (existsSync(builtinPath)) return { path: builtinPath, source: 'builtin' }
  }
  return {
    path: resolve(agentDir, 'npm', 'node_modules', 'pi-web-access', 'dist', 'index.js'),
    source: 'agent-dir'
  }
}
