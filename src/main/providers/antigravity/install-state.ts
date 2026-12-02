/**
 * 检测 Google Antigravity 扩展（`pi-agy-acp`）的就绪状态、来源与版本。
 *
 * 扩展有两个来源：Pi 声明的 `npm:pi-agy-acp`（由包管理器安装，可独立更新）与随应用打包的
 * `node_modules/pi-agy-acp` 副本（离线与安装失败时的兜底）。装配侧优先用声明副本，
 * 这里按同一优先级报告，避免面板结论与实际加载的副本不一致。
 *
 * 版本低于 `shared/antigravity-api.ts` 声明的下限时判为 `outdated`：应用按该版本以上的 ACP 行为实现，
 * 版本号解析不出来时不做这层判断，不把无法比较当成过低。
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  ANTIGRAVITY_MIN_EXTENSION_VERSION,
  type AntigravityExtensionView
} from '../../../shared/antigravity-api'
import { compareVersions } from '../../../shared/version-compare'

const PACKAGE_NAME = 'pi-agy-acp'

/** 随包副本目录：应用根 `node_modules`，与装配侧 `resolveBundledPiExtensionEntry` 同一布局。 */
function resolveBundledPackageDir(): string | null {
  const candidates = [
    resolve(__dirname, '..', '..', 'node_modules', PACKAGE_NAME),
    resolve(process.cwd(), 'node_modules', PACKAGE_NAME)
  ]
  for (const dir of candidates) {
    if (existsSync(join(dir, 'package.json'))) return dir
  }
  return null
}

/** 读包的 `pi.extensions` 入口路径；清单缺失或入口不存在时返回 null。 */
function readPackageEntry(packageDir: string): string | null {
  try {
    const manifest: unknown = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
    if (typeof manifest !== 'object' || manifest === null || Array.isArray(manifest)) return null
    const pi = (manifest as Record<string, unknown>).pi
    if (typeof pi !== 'object' || pi === null || Array.isArray(pi)) return null
    const extensions = (pi as Record<string, unknown>).extensions
    if (!Array.isArray(extensions) || typeof extensions[0] !== 'string') return null
    const entry = resolve(packageDir, extensions[0])
    return existsSync(entry) ? entry : null
  } catch {
    return null
  }
}

/** 读包的版本号；入口不可用时整个包同样按不可用处理。 */
function readPackage(packageDir: string): { readonly version: string | null } | null {
  if (readPackageEntry(packageDir) === null) return null
  try {
    const manifest: unknown = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
    if (typeof manifest !== 'object' || manifest === null || Array.isArray(manifest)) return null
    const version = (manifest as Record<string, unknown>).version
    return { version: typeof version === 'string' && version !== '' ? version : null }
  } catch {
    return null
  }
}

/**
 * 随包副本的扩展入口：预读用它显式加载（`-e`）以取得模型候选，
 * 不打开其他扩展发现，也不依赖 Pi 包里声明副本的安装位置。
 */
export function resolveAntigravityExtensionEntry(): string | null {
  const packageDir = resolveBundledPackageDir()
  return packageDir === null ? null : readPackageEntry(packageDir)
}

/**
 * 判定扩展就绪状态。`declaredVersion` 是 Pi 声明的 `npm:pi-agy-acp` 已安装版本：
 * 非空即说明声明副本可用且装配会优先用它；为空时退回随包副本。
 */
export function readAntigravityExtensionState(declaredVersion: string | null): AntigravityExtensionView {
  if (declaredVersion !== null) {
    const comparison = compareVersions(declaredVersion, ANTIGRAVITY_MIN_EXTENSION_VERSION)
    return { state: comparison !== null && comparison < 0 ? 'outdated' : 'installed', source: 'declared',
      version: declaredVersion }
  }
  const bundledDir = resolveBundledPackageDir()
  const bundled = bundledDir === null ? null : readPackage(bundledDir)
  if (bundled === null) return { state: 'missing', source: null, version: null }
  const comparison = bundled.version === null ? null : compareVersions(bundled.version, ANTIGRAVITY_MIN_EXTENSION_VERSION)
  return { state: comparison !== null && comparison < 0 ? 'outdated' : 'installed', source: 'bundled',
    version: bundled.version }
}
