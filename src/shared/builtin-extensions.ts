/**
 * 随包内置的配套 Pi 扩展清单与去重判定。
 *
 * 与已退役名单（`retired-extensions.ts`）同模式：桌面端通过随包运行时目录显式加载这 3 个扩展，
 * 因此遇到用户 agent 目录或项目配置里同名的 npm/git/local 声明时，跳过用户副本并从版本检查报告排除，
 * 避免双份加载引发工具名冲突致命错误；不改写用户 `settings.json`，也不删除用户已安装的副本。
 */

/** 内置扩展的单条元数据：包名与相对 `builtin-extensions/node_modules/` 的入口路径。 */
export interface BuiltinExtensionSpec {
  readonly packageName: string
  readonly entryRelativePath: string
}

/**
 * 随包内置的 3 个配套扩展；新增或调整入口只改这里，准备脚本、宿主装配、子代理定位与版本检查共用同一份定义。
 */
export const BUILTIN_EXTENSIONS: readonly BuiltinExtensionSpec[] = [
  { packageName: 'pi-web-access', entryRelativePath: 'pi-web-access/dist/index.js' },
  { packageName: '@juicesharp/rpiv-ask-user-question', entryRelativePath: '@juicesharp/rpiv-ask-user-question/index.ts' },
  { packageName: '@ff-labs/pi-fff', entryRelativePath: '@ff-labs/pi-fff/src/index.ts' }
]

/** 供子代理等场景按包名查询对应的相对入口路径。 */
export const BUILTIN_WEB_ACCESS_ENTRY = 'pi-web-access/dist/index.js'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 匹配包名或路径段中的独立标识，避免误伤名字包含相同前缀的其他扩展。 */
const BUILTIN_EXTENSION_PATTERN = new RegExp(
  `(?:^|[^0-9A-Za-z_@/-])(?:${BUILTIN_EXTENSIONS.map(item => escapeRegExp(item.packageName)).join('|')})(?:$|[^0-9A-Za-z_-])`,
  'i'
)

/**
 * 判定包声明原文或已安装路径是否命中随包内置的扩展；空值跳过，不当作命中。
 * 兼容 `npm:pkg`、`npm:@scope/pkg`、`.../node_modules/pkg/...` 等常见写法。
 */
export function isBuiltinExtension(...identifiers: readonly (string | null | undefined)[]): boolean {
  return identifiers.some(identifier => {
    if (typeof identifier !== 'string') return false
    const normalized = identifier.replaceAll('\\', '/')
    if (BUILTIN_EXTENSIONS.some(item => {
      const name = item.packageName.toLowerCase()
      const lower = normalized.toLowerCase()
      return lower === name
        || lower === `npm:${name}`
        || lower.startsWith(`npm:${name}@`)
        || lower.includes(`/node_modules/${name}/`)
        || lower.endsWith(`/node_modules/${name}`)
    })) return true
    return BUILTIN_EXTENSION_PATTERN.test(normalized)
  })
}
