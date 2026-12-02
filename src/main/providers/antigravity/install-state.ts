/**
 * 检测应用随包内置的 `pi-agy-acp` 扩展是否存在且入口可读。
 *
 * 扩展随 `package.json` 生产依赖打包进应用根目录 `node_modules/pi-agy-acp`，
 * 不再依赖用户运行目录下是否手动安装过外部包。
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const PACKAGE_NAME = 'pi-agy-acp'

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

function readExtensionEntry(packageDir: string): string | null {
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

/** 判定内置 `pi-agy-acp` 扩展包及入口文件是否就绪。 */
export function readAntigravityExtensionState(): 'installed' | 'missing' {
  const packageDir = resolveBundledPackageDir()
  if (packageDir === null) return 'missing'
  return readExtensionEntry(packageDir) !== null ? 'installed' : 'missing'
}
