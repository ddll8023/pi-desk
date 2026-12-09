/**
 * 已退役的扩展标识名单：桌面端不再加载它们，也不在版本检查、更新入口与启动自动更新里出现。
 * 除用户安装的 Pi 扩展包外，也包括已从产品移除的随包扩展，用于拦截目标机上的遗留副本。
 *
 * 边界：只约束桌面端自己的加载、检查与更新路径；不改写用户 `settings.json` 的包声明，
 * 不删除已安装的包，也不影响用户在命令行直接用 Pi 使用这些包。
 * 判定同时接受包声明原文与已安装路径（含扩展副本目录）：git、local 声明里包名出现在路径中，
 * 只看 `npm:` 前缀会漏掉这些写法。
 */

/** 已退役的扩展标识；新增条目只需加在这里，加载、检查与更新三处共用同一条判定。 */
const RETIRED_EXTENSION_IDS: readonly string[] = ['pi-agy-acp', 'skill-guard']

/** 标识前后允许的边界字符：标识本身含 `-`，因此边界排除字母、数字、下划线与连字符。 */
const RETIRED_EXTENSION_PATTERN = new RegExp(
  `(?:^|[^0-9A-Za-z_-])(?:${RETIRED_EXTENSION_IDS.map(id => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?:$|[^0-9A-Za-z_-])`,
  'i'
)

/** 任一标识（包声明原文或已安装路径）命中退役名单即为 true；空值跳过，不当作命中。 */
export function isRetiredExtension(...identifiers: readonly (string | null | undefined)[]): boolean {
  return identifiers.some(identifier => typeof identifier === 'string' && RETIRED_EXTENSION_PATTERN.test(identifier))
}
