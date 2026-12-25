/**
 * 内置 github-mcp-server 二进制预检与暂存：按目标平台与架构准备官方发行版（缺省为当前主机；
 * 跨平台出包时由出包入口显式传入目标平台），校验归档 SHA-256 后缓存到
 * build/mcp-binaries/<platform>-<arch>/，再同步到 out/mcp-bin/ 供开发与打包使用。
 *
 * 只处理官方预构建的四个桌面目标（darwin-arm64、darwin-x64、win32-x64、win32-arm64），
 * 不污染源码目录或用户代理配置目录；离线时若缓存完整则复用，缺失则明确报错。
 */
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cacheRoot = resolve(projectRoot, 'build', 'mcp-binaries')
const outputDir = resolve(projectRoot, 'out', 'mcp-bin')

const GITHUB_MCP_VERSION = 'v2.4.1'
const RELEASE_BASE_URL = `https://github.com/github/github-mcp-server/releases/download/${GITHUB_MCP_VERSION}`
const DOWNLOAD_TIMEOUT_MS = 120_000

/** 与 github/github-mcp-server v2.4.1 发布资产的 SHA-256 校验值严格对应。 */
const TARGET_SPECS = {
  'darwin-arm64': {
    asset: 'github-mcp-server_Darwin_arm64.tar.gz',
    archiveSha256: '1828c3ceeca346ef8c27646b05266bb1a66748660b0c145203d38a7599812f70',
    archiveType: 'tar.gz',
    binaryName: 'github-mcp-server'
  },
  'darwin-x64': {
    asset: 'github-mcp-server_Darwin_x86_64.tar.gz',
    archiveSha256: '228ddc256e4f5b7093e194a2926f1980801bc1dc1e87c2f6118b8eaed55335f8',
    archiveType: 'tar.gz',
    binaryName: 'github-mcp-server'
  },
  'win32-x64': {
    asset: 'github-mcp-server_Windows_x86_64.zip',
    archiveSha256: 'afd67ae06e307298d63335ff9621d2294e50bcdd05acf96f2437686593c87c99',
    archiveType: 'zip',
    binaryName: 'github-mcp-server.exe'
  },
  'win32-arm64': {
    asset: 'github-mcp-server_Windows_arm64.zip',
    archiveSha256: '9f6a832917c337c781418643ff53ff4782dd2bc99e319c4d32c24d80f2cd5020',
    archiveType: 'zip',
    binaryName: 'github-mcp-server.exe'
  }
}

function currentTargetSpec(targetPlatform, targetArch) {
  const platform = targetPlatform ?? process.platform
  const arch = targetArch ?? process.arch
  const key = `${platform}-${arch}`
  const spec = TARGET_SPECS[key]
  if (!spec) {
    throw new Error(`平台架构 ${key} 暂未配置对应的 github-mcp-server 随包发行版。`)
  }
  return { key, ...spec }
}

function isOffline() {
  const value = process.env.PI_OFFLINE?.trim().toLowerCase()
  return value === '1' || value === 'true' || value === 'yes'
}

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

function sha256Bytes(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

function readCacheMarker(markerPath) {
  try {
    const parsed = JSON.parse(readFileSync(markerPath, 'utf8'))
    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      parsed.version === GITHUB_MCP_VERSION &&
      typeof parsed.archiveSha256 === 'string' &&
      typeof parsed.binarySha256 === 'string'
    ) {
      return parsed
    }
  } catch {
    // 损坏或缺失的标记按缓存失效处理。
  }
  return null
}

function isCacheValid(binaryPath, markerPath, expectedArchiveSha256) {
  if (!existsSync(binaryPath)) return false
  try {
    if (!statSync(binaryPath).isFile()) return false
  } catch {
    return false
  }
  const marker = readCacheMarker(markerPath)
  if (!marker || marker.archiveSha256 !== expectedArchiveSha256) return false
  return sha256File(binaryPath) === marker.binarySha256
}

/** 若运行环境声明了 HTTP(S) 代理，优先经 undici EnvHttpProxyAgent 发起请求。 */
async function fetchWithOptionalProxy(url) {
  const hasProxy = Boolean(
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    process.env.ALL_PROXY ||
    process.env.all_proxy
  )
  const options = {
    headers: { 'user-agent': 'pi-desk-ensure-github-mcp' },
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS)
  }
  if (hasProxy) {
    let agent = null
    try {
      const undici = await import('undici')
      if (typeof undici.EnvHttpProxyAgent === 'function') {
        agent = new undici.EnvHttpProxyAgent()
      }
    } catch (error) {
      throw new Error(
        `检测到代理环境变量，但加载 undici EnvHttpProxyAgent 失败：${error instanceof Error ? error.message : String(error)}`
      )
    }
    if (agent === null) {
      throw new Error('检测到代理环境变量，但当前 undici 缺少 EnvHttpProxyAgent，已中止直连下载。')
    }
    options.dispatcher = agent
  }
  return await fetch(url, options)
}

function findExtractedBinary(directory, binaryName) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name)
    if (entry.isDirectory()) {
      const nested = findExtractedBinary(fullPath, binaryName)
      if (nested !== null) return nested
    } else if (entry.isFile() && entry.name === binaryName) {
      return fullPath
    }
  }
  return null
}

function extractArchive(archivePath, extractDir, archiveType) {
  if (archiveType === 'tar.gz') {
    const result = spawnSync('tar', ['-xzf', archivePath, '-C', extractDir], {
      stdio: 'inherit',
      windowsHide: true
    })
    if (result.error) throw result.error
    if (result.status !== 0) throw new Error(`解压 ${archivePath} 失败（退出码 ${result.status ?? '未知'}）。`)
    return
  }

  // Windows 10/11 内置 tar 支持解压 zip；不可用时回退 PowerShell Expand-Archive。
  const tarResult = spawnSync('tar', ['-xf', archivePath, '-C', extractDir], {
    stdio: 'ignore',
    windowsHide: true
  })
  if (!tarResult.error && tarResult.status === 0) return

  const psScript = `Expand-Archive -LiteralPath '${archivePath.replaceAll("'", "''")}' -DestinationPath '${extractDir.replaceAll("'", "''")}' -Force`
  const psResult = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    stdio: 'inherit',
    windowsHide: true
  })
  if (psResult.error) throw psResult.error
  if (psResult.status !== 0) throw new Error(`解压 ${archivePath} 失败（退出码 ${psResult.status ?? '未知'}）。`)
}

async function downloadAndCache(spec) {
  const targetDir = join(cacheRoot, spec.key)
  const binaryPath = join(targetDir, spec.binaryName)
  const markerPath = join(targetDir, '.sha256.json')
  if (isCacheValid(binaryPath, markerPath, spec.archiveSha256)) {
    return binaryPath
  }

  const downloadUrl = `${RELEASE_BASE_URL}/${spec.asset}`
  if (isOffline()) {
    throw new Error(
      `离线模式（PI_OFFLINE）下缺少已校验的 github-mcp-server 缓存；`
      + `请联网准备或手动将 ${downloadUrl} 中的 ${spec.binaryName} 放入 ${targetDir}。`
    )
  }

  console.log(`[环境] 正在下载 github-mcp-server (${GITHUB_MCP_VERSION}, ${spec.key})…`)
  const response = await fetchWithOptionalProxy(downloadUrl)
  if (!response.ok) {
    throw new Error(`下载 ${spec.asset} 失败：HTTP ${response.status}`)
  }
  const bytes = Buffer.from(await response.arrayBuffer())
  const actualSha = sha256Bytes(bytes)
  if (actualSha !== spec.archiveSha256) {
    throw new Error(`归档校验失败（${spec.asset}）：期望 ${spec.archiveSha256}，实际 ${actualSha}。`)
  }

  mkdirSync(targetDir, { recursive: true })
  const stageDir = join(cacheRoot, `.tmp-${process.pid}-${Date.now()}`)
  mkdirSync(stageDir, { recursive: true })
  try {
    const archivePath = join(stageDir, spec.asset)
    const extractDir = join(stageDir, 'extract')
    mkdirSync(extractDir, { recursive: true })
    writeFileSync(archivePath, bytes)
    extractArchive(archivePath, extractDir, spec.archiveType)

    const extracted = findExtractedBinary(extractDir, spec.binaryName)
    if (extracted === null) {
      throw new Error(`归档 ${spec.asset} 中未找到 ${spec.binaryName}。`)
    }
    const binarySha256 = sha256File(extracted)
    const tempBinary = `${binaryPath}.tmp`
    copyFileSync(extracted, tempBinary)
    if (process.platform !== 'win32') chmodSync(tempBinary, 0o755)
    renameSync(tempBinary, binaryPath)
    writeFileSync(
      markerPath,
      `${JSON.stringify({ version: GITHUB_MCP_VERSION, archiveSha256: spec.archiveSha256, binarySha256 }, null, 2)}\n`,
      'utf8'
    )
    return binaryPath
  } finally {
    rmSync(stageDir, { recursive: true, force: true })
  }
}

/** 将目标平台对应的缓存二进制同步到 out/mcp-bin/ 并清除异平台残留文件。 */
function syncOutputBinary(cachedBinaryPath, binaryName) {
  mkdirSync(outputDir, { recursive: true })
  for (const entry of readdirSync(outputDir, { withFileTypes: true })) {
    if (entry.name === binaryName && entry.isFile()) continue
    rmSync(join(outputDir, entry.name), { recursive: true, force: true })
  }
  const targetPath = join(outputDir, binaryName)
  if (!existsSync(targetPath) || sha256File(targetPath) !== sha256File(cachedBinaryPath)) {
    copyFileSync(cachedBinaryPath, targetPath)
  }
  if (process.platform !== 'win32') chmodSync(targetPath, 0o755)
  return targetPath
}

/** 准备目标平台的 github-mcp-server 二进制到 out/mcp-bin/；缺省目标为当前主机平台。 */
export async function ensureGithubMcp(targetPlatform, targetArch) {
  const spec = currentTargetSpec(targetPlatform, targetArch)
  const cachedPath = await downloadAndCache(spec)
  return syncOutputBinary(cachedPath, spec.binaryName)
}

/** 确保 out/mcp-bin/ 已有目标平台与当前版本及缓存 SHA-256 校验一致的二进制，并具备可执行权限（不触发网络下载）。 */
export function ensureGithubMcpExecutable(targetPlatform, targetArch) {
  const spec = currentTargetSpec(targetPlatform, targetArch)
  const targetPath = join(outputDir, spec.binaryName)
  if (!existsSync(targetPath) || !statSync(targetPath).isFile()) {
    throw new Error(`缺少随包二进制 ${targetPath}；请先执行 npm run setup 或 node scripts/ensure-github-mcp.mjs。`)
  }
  const markerPath = join(cacheRoot, spec.key, '.sha256.json')
  const marker = readCacheMarker(markerPath)
  if (!marker || marker.archiveSha256 !== spec.archiveSha256 || sha256File(targetPath) !== marker.binarySha256) {
    throw new Error(
      `随包二进制 ${targetPath} 与声明版本 ${GITHUB_MCP_VERSION} 校验不一致；请先执行 npm run setup 或 node scripts/ensure-github-mcp.mjs 重新同步。`
    )
  }
  if (process.platform !== 'win32') chmodSync(targetPath, 0o755)
  return targetPath
}

const invokedDirectly =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  try {
    const target = await ensureGithubMcp()
    console.log(`[环境] github-mcp-server 已就绪：${target}`)
  } catch (error) {
    console.error(`[环境] ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
