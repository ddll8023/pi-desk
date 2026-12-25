/**
 * 随包内置 Pi 扩展预检与暂存：按目标平台与架构在独立目录安装
 * `resources/builtin-extensions/package.json` 声明的 3 个配套扩展，
 * 缓存到 `build/builtin-extensions/<platform>-<arch>/`，再同步到 `out/builtin-extensions/` 供打包使用。
 *
 * 独立于根 `package.json` 安装的原因：
 * 1. `pi-web-access` 依赖 `undici ^8.x`，与主应用 `undici 7.x` 主版本冲突；
 * 2. `@ff-labs/pi-fff` 强依赖平台原生二进制（`fff-bin-*` 与 `ffi-rs-*`），不能混入纯文本指纹的 `resources/agent/`；
 * 3. 支持跨平台出包时通过 `--os` / `--cpu` 拉取目标平台（如 `win32-x64`）原生可选依赖。
 */
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifestSource = resolve(projectRoot, 'resources', 'builtin-extensions', 'package.json')
const cacheRoot = resolve(projectRoot, 'build', 'builtin-extensions')
const outputDir = resolve(projectRoot, 'out', 'builtin-extensions')

/** 需要存在性校验的 3 个内置扩展入口（相对 node_modules/）。 */
const REQUIRED_ENTRIES = [
  'pi-web-access/dist/index.js',
  '@juicesharp/rpiv-ask-user-question/index.ts',
  '@ff-labs/pi-fff/src/index.ts'
]

/** 各目标平台对应的 fff 与 ffi-rs 原生可选依赖包名，用于防止跨平台误装本机二进制。 */
const NATIVE_PACKAGES = {
  'darwin-arm64': [
    '@ff-labs/fff-bin-darwin-arm64',
    '@yuuang/ffi-rs-darwin-arm64'
  ],
  'darwin-x64': [
    '@ff-labs/fff-bin-darwin-x64',
    '@yuuang/ffi-rs-darwin-x64'
  ],
  'win32-x64': [
    '@ff-labs/fff-bin-win32-x64',
    '@yuuang/ffi-rs-win32-x64-msvc'
  ],
  'win32-arm64': [
    '@ff-labs/fff-bin-win32-arm64',
    '@yuuang/ffi-rs-win32-arm64-msvc'
  ]
}

function isOffline() {
  const value = process.env.PI_OFFLINE?.trim().toLowerCase()
  return value === '1' || value === 'true' || value === 'yes'
}

function sha256Text(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

function targetKey(targetPlatform, targetArch) {
  const platform = targetPlatform ?? process.platform
  const arch = targetArch ?? process.arch
  return { platform, arch, key: `${platform}-${arch}` }
}

function checkInstalled(dir, key) {
  const modulesDir = join(dir, 'node_modules')
  const missing = []
  for (const rel of REQUIRED_ENTRIES) {
    if (!existsSync(join(modulesDir, rel))) missing.push(rel)
  }
  const nativeList = NATIVE_PACKAGES[key] ?? []
  for (const pkg of nativeList) {
    if (!existsSync(join(modulesDir, pkg))) missing.push(pkg)
  }
  return missing
}

function readStamp(stampPath) {
  try {
    return JSON.parse(readFileSync(stampPath, 'utf8'))
  } catch {
    return null
  }
}

/** 随包缓存结构版本；变更安装策略（如 --legacy-peer-deps）时递增以使旧缓存自动失效。 */
const CACHE_SCHEMA_VERSION = 2

/** 在同步后的 node_modules 中剔除非运行文件，减少碎文件数量以加快 Windows 解压。 */
function isPrunableNodeModulesFile(fileName) {
  const lower = fileName.toLowerCase()
  if (lower.endsWith('.map') || lower.endsWith('.d.ts') || lower.endsWith('.d.mts') || lower.endsWith('.d.cts')) {
    return true
  }
  return lower.startsWith('readme')
    || lower.startsWith('changelog')
    || lower.startsWith('history')
    || lower.startsWith('contributing')
}

function pruneOutputNodeModules(directory) {
  let removed = 0
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name)
    if (entry.isDirectory()) {
      removed += pruneOutputNodeModules(fullPath)
      continue
    }
    if (entry.isFile() && isPrunableNodeModulesFile(entry.name)) {
      rmSync(fullPath, { force: true })
      removed += 1
    }
  }
  return removed
}

function isCacheReady(cacheDir, key, manifestHash) {
  const stamp = readStamp(join(cacheDir, '.builtin-stamp.json'))
  if (!stamp || stamp.schemaVersion !== CACHE_SCHEMA_VERSION || stamp.key !== key || stamp.manifestHash !== manifestHash) {
    return false
  }
  return checkInstalled(cacheDir, key).length === 0
}

function npmCommand() {
  return process.platform === 'win32' ? 'npm.cmd' : 'npm'
}

/**
 * 为目标平台安装并缓存 3 个内置扩展，再同步到 `out/builtin-extensions/`。
 * 缺省目标为当前主机平台与架构；跨平台出包时显式传入 `('win32', 'x64')`。
 */
export function ensureBuiltinExtensions(targetPlatform, targetArch) {
  const { platform, arch, key } = targetKey(targetPlatform, targetArch)
  if (!existsSync(manifestSource)) {
    throw new Error(`缺少随包内置扩展清单：${manifestSource}`)
  }
  const manifestContent = readFileSync(manifestSource, 'utf8')
  const manifestHash = sha256Text(manifestContent)
  const cacheDir = join(cacheRoot, key)
  const stampPath = join(cacheDir, '.builtin-stamp.json')

  if (!isCacheReady(cacheDir, key, manifestHash)) {
    if (isOffline()) {
      throw new Error(
        `离线模式（PI_OFFLINE）下缺少已就绪的随包内置扩展缓存（${key}）：${cacheDir}`
      )
    }
    mkdirSync(cacheDir, { recursive: true })
    writeFileSync(join(cacheDir, 'package.json'), manifestContent, 'utf8')

    console.log(`[环境] 正在准备随包内置扩展（${key}）…`)
    const env = { ...process.env }
    // 跨平台时强制 npm 按目标 OS/CPU 拉取 optionalDependencies 原生二进制；
    // --legacy-peer-deps 避免重复安装宿主 app/node_modules 已自带的 pi-coding-agent / pi-ai 等 peerDependencies。
    const args = [
      'install',
      '--omit=dev',
      '--legacy-peer-deps',
      '--no-audit',
      '--no-fund',
      `--os=${platform}`,
      `--cpu=${arch}`
    ]
    const result = spawnSync(npmCommand(), args, {
      cwd: cacheDir,
      env,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    })
    if (result.error) throw result.error
    if (result.status !== 0) {
      throw new Error(`安装随包内置扩展失败（${key}，退出码 ${result.status ?? '未知'}）。`)
    }
    const missing = checkInstalled(cacheDir, key)
    if (missing.length > 0) {
      throw new Error(
        `随包内置扩展安装后仍缺少必要条目（${key}）：${missing.join('、')}`
      )
    }
    writeFileSync(
      stampPath,
      `${JSON.stringify({ schemaVersion: CACHE_SCHEMA_VERSION, key, manifestHash }, null, 2)}\n`,
      'utf8'
    )
  }

  // 同步到 out/builtin-extensions/：先清空旧产物，避免不同平台或旧版本残留混包。
  rmSync(outputDir, { recursive: true, force: true })
  mkdirSync(outputDir, { recursive: true })
  cpSync(join(cacheDir, 'package.json'), join(outputDir, 'package.json'))
  cpSync(join(cacheDir, 'node_modules'), join(outputDir, 'node_modules'), {
    recursive: true,
    dereference: true
  })
  const pruned = pruneOutputNodeModules(join(outputDir, 'node_modules'))
  if (pruned > 0) {
    console.log(`[环境] 已裁剪随包内置扩展非运行文件 ${pruned} 个（.map / .d.ts / 文档）`)
  }

  const syncedMissing = checkInstalled(outputDir, key)
  if (syncedMissing.length > 0) {
    throw new Error(
      `同步随包内置扩展后缺少必要条目（${key}）：${syncedMissing.join('、')}`
    )
  }
  return outputDir
}

const invokedDirectly =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  try {
    const [, , platformArg, archArg] = process.argv
    const dir = ensureBuiltinExtensions(platformArg || undefined, archArg || undefined)
    console.log(`[环境] 随包内置扩展已就绪：${dir}`)
  } catch (error) {
    console.error(`[环境] ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
