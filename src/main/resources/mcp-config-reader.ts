/**
 * Pi 的 mcp.json 的浅层只读列举：读取 `<agent-dir>/mcp.json` 与 `<项目>/.pi/mcp.json`，
 * 说明配置了哪些服务器、各自在哪个文件里、是否启用、启动摘要与项目级覆盖关系。
 *
 * 只做键级读取：不解析 `${VAR}`、不推断 exposure 默认值、不重算 Pi 的校验与合并结果，
 * 也不连接任何服务器、不写任何文件。文件不存在按「没有配置」处理，解析或格式错误如实进入 `errors`；
 * 项目级配置是否会被 Pi 读取取决于信任决定，由调用方传入，这里只如实回传。
 * 另提供一份同步的全局服务器名单，供会话装配列举可用服务器。
 */
import { readFile, stat } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'
import type { McpConfigListing, McpConfigServer } from '../../shared/runtime-api'
import { isMcpHttpAuth, isMcpOAuth } from '../../shared/runtime/resources'
import { getPiAgentDir } from '../shared/pi-paths'

/** 与 Pi 一致：项目级配置固定放在 `<项目>/.pi/mcp.json`。 */
const PROJECT_CONFIG_DIR = '.pi'
const CONFIG_FILE_NAME = 'mcp.json'
/** 启动摘要长度上限；超长截断，不伪装成完整命令。 */
const MAX_TRANSPORT_CHARS = 300
/** 单个配置文件的读取上限；与仓库其他有界读取一致，超限不读入内存，按错误文本如实报告。 */
const MAX_CONFIG_BYTES = 512 * 1024

interface ConfigFile {
  readonly entries: readonly (readonly [string, Record<string, unknown>])[]
  readonly errors: readonly string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMissingPath(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const code = (error as NodeJS.ErrnoException).code
  return code === 'ENOENT' || code === 'ENOTDIR'
}

/**
 * 把一个 mcp.json 的文本解析成条目；键层结构不合法的内容进 errors，不影响其他条目。
 * 异步读取与同步枚举共用这一份解析，避免两条路径对同一份文件给出不同结论。
 */
function parseConfigText(text: string, filePath: string): ConfigFile {
  const errors: string[] = []
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    errors.push(`${filePath}：无法解析 JSON（${error instanceof Error ? error.message : String(error)}）`)
    return { entries: [], errors }
  }

  if (!isRecord(parsed)) {
    errors.push(`${filePath}：顶层必须是对象`)
    return { entries: [], errors }
  }
  const servers = parsed.mcpServers
  if (servers === undefined) return { entries: [], errors: [] }
  if (!isRecord(servers)) {
    errors.push(`${filePath}：mcpServers 必须是对象`)
    return { entries: [], errors }
  }

  const entries: (readonly [string, Record<string, unknown>])[] = []
  for (const [name, value] of Object.entries(servers)) {
    if (!isRecord(value)) {
      errors.push(`${filePath}：服务器 "${name}" 的配置必须是对象`)
      continue
    }
    entries.push([name, value])
  }
  return { entries, errors }
}

/** 读取一个 mcp.json；文件缺失不算错误。先看文件大小，超限不读入内存。 */
async function readConfigFile(filePath: string): Promise<ConfigFile> {
  let text: string
  try {
    const info = await stat(filePath)
    if (info.size > MAX_CONFIG_BYTES) {
      return { entries: [], errors: [`${filePath}：文件超过 ${MAX_CONFIG_BYTES} 字节上限，未读取`] }
    }
    text = await readFile(filePath, 'utf8')
  } catch (error) {
    if (isMissingPath(error)) return { entries: [], errors: [] }
    return { entries: [], errors: [`${filePath}：无法读取（${error instanceof Error ? error.message : String(error)}）`] }
  }
  return parseConfigText(text, filePath)
}

/** Pi 的覆盖判定：项目级条目没有 command、url 与 type 时，它只覆盖同名全局条目。 */
function isOverride(value: Record<string, unknown>): boolean {
  return value.command === undefined && value.url === undefined && value.type === undefined
}

/** 未声明 `enabled` 时按启用处理，与 Pi 的默认值一致。 */
function readEnabled(value: Record<string, unknown>): boolean | null {
  return typeof value.enabled === 'boolean' ? value.enabled : null
}

/** 与写侧同一合法域；手改配置里的 0、负数或非数字一律按未设置回传，不让非法值进入渲染层。 */
function readTimeout(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 3600 ? value : null
}

/** 只回传配置里显式写出的非空文本，不从模板补默认值。 */
function readText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
}

/** 工作目录中的首尾空格属于实际路径。 */
function readCwd(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null
}

/** 浅层提取字符串参数数组，供表单回填使用。 */
function readArgs(value: unknown): readonly string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

/** 浅层提取字符串环境变量映射，不展开 `${VAR}`。 */
function readEnv(value: unknown): Readonly<Record<string, string>> {
  if (!isRecord(value)) return {}
  const result: Record<string, string> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string') result[key] = item
  }
  return result
}

/** 从显式 `bearerTokenEnvVar` 或 `headers.Authorization` 中提取 `Bearer ${VAR}` 的变量名。 */
function readBearerEnvVar(value: Record<string, unknown>, headers: Readonly<Record<string, string>>): string | null {
  const explicit = readText(value.bearerTokenEnvVar)
  if (explicit !== null) return explicit
  const authHeader = Object.entries(headers).find(([key]) => key.toLowerCase() === 'authorization')?.[1]
  if (authHeader === undefined) return null
  const match = /^Bearer\s+\$\{([A-Za-z_][A-Za-z0-9_]*)\}$/i.exec(authHeader.trim())
  return match?.[1] ?? null
}

/** 不能安全回填的认证只标记为只读，不将原始 OAuth 对象交给渲染层。 */
export function readMcpAuth(value: Record<string, unknown>): Pick<McpConfigServer, 'oauth' | 'authReadOnly'> {
  const authReadOnly = 'auth' in value || !isMcpHttpAuth(value.headers ?? {}, value.bearerTokenEnvVar ?? null, value.oauth ?? null)
  return { authReadOnly, oauth: !authReadOnly && isMcpOAuth(value.oauth) ? value.oauth : null }
}

function truncate(text: string): string {
  return text.length > MAX_TRANSPORT_CHARS ? `${text.slice(0, MAX_TRANSPORT_CHARS)}…` : text
}

/**
 * 启动摘要：HTTP 配置取 url，stdio 配置取 command 与字符串形式的 args。
 * 只拼接配置文本，不展开变量、不校验可执行文件是否存在。
 */
function readTransport(value: Record<string, unknown>): string | null {
  if (typeof value.url === 'string' && value.url.trim() !== '') return truncate(value.url.trim())
  if (typeof value.command === 'string' && value.command.trim() !== '') {
    const args = Array.isArray(value.args) ? value.args.filter((arg) => typeof arg === 'string') : []
    // 飞书预设将密钥作为 -s 参数传给 CLI，列表摘要不能展示原值。
    const visible = args.includes('@larksuiteoapi/lark-mcp')
      ? args.map((arg, i) => args[i - 1] === '-s' ? '••••••' : arg)
      : args
    return truncate([value.command.trim(), ...visible].join(' '))
  }
  return null
}

/**
 * 列举全局与项目两处 mcp.json 的服务器。
 * `projectPath` 为 null 或不是绝对路径时只读全局配置；`projectConfigTrusted` 由调用方按信任决定给出，
 * 未信任时项目级条目仍会列出，但不会生效，页面据此如实标注。
 */
export async function readMcpConfigListing(
  projectPath: string | null,
  projectConfigTrusted: boolean
): Promise<McpConfigListing> {
  const globalConfigPath = join(getPiAgentDir(), CONFIG_FILE_NAME)
  const absoluteProjectPath = projectPath !== null && isAbsolute(projectPath) ? projectPath : null
  const projectConfigPath = absoluteProjectPath === null
    ? null
    : join(absoluteProjectPath, PROJECT_CONFIG_DIR, CONFIG_FILE_NAME)
  const servers = new Map<string, McpConfigServer>()
  const errors: string[] = []

  const globalFile = await readConfigFile(globalConfigPath)
  errors.push(...globalFile.errors)
  for (const [name, value] of globalFile.entries) {
    const headers = readEnv(value.headers)
    servers.set(name, {
      name,
      scope: 'global',
      source: globalConfigPath,
      enabled: readEnabled(value) ?? true,
      transport: readTransport(value),
      command: readText(value.command),
      args: readArgs(value.args),
      cwd: readCwd(value.cwd),
      env: readEnv(value.env),
      url: readText(value.url),
      headers,
      ...readMcpAuth(value),
      bearerTokenEnvVar: readBearerEnvVar(value, headers),
      description: readText(value.description),
      exposure: readText(value.exposure),
      timeout: readTimeout(value.timeout),
      override: null
    })
  }

  if (projectConfigPath !== null) {
    const projectFile = await readConfigFile(projectConfigPath)
    errors.push(...projectFile.errors)
    for (const [name, value] of projectFile.entries) {
      const base = servers.get(name)
      if (isOverride(value)) {
        if (base === undefined) {
          errors.push(`${projectConfigPath}：服务器 "${name}" 既没有 command 或 url，也没有可覆盖的同名全局条目`)
          continue
        }
        // 覆盖型项目条目可改 enabled / exposure / toolExposure（与 Pi 一致）；启动方式仍来自被覆盖的全局条目。
        // 这里只回读前两项用于展示，toolExposure 不进渲染层；仍不写项目配置。
        servers.set(name, {
          ...base,
          enabled: readEnabled(value) ?? base.enabled,
          exposure: readText(value.exposure) ?? base.exposure,
          override: projectConfigPath
        })
        continue
      }
      const headers = readEnv(value.headers)
      servers.set(name, {
        name,
        scope: 'project',
        source: projectConfigPath,
        enabled: readEnabled(value) ?? true,
        transport: readTransport(value),
        command: readText(value.command),
        args: readArgs(value.args),
        cwd: readCwd(value.cwd),
        env: readEnv(value.env),
        url: readText(value.url),
        headers,
        ...readMcpAuth(value),
        bearerTokenEnvVar: readBearerEnvVar(value, headers),
        description: readText(value.description),
        exposure: readText(value.exposure),
        timeout: readTimeout(value.timeout),
        override: null
      })
    }
  }

  return {
    servers: [...servers.values()],
    errors,
    globalConfigPath,
    projectConfigPath,
    projectConfigTrusted
  }
}
