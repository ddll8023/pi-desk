/**
 * 内置 MCP 服务器模板：只描述启动方式与需要用户补的前置条件，不预置凭据、不代表已安装。
 * 只收录有官方 MCP 入口的两项：GitHub 使用随包分发的官方本地 `github-mcp-server`（stdio + 内置浏览器 OAuth），
 * 飞书用开放平台官方包 `@larksuiteoapi/lark-mcp`。
 * 企业微信不在其中：官方只提供 CLI（`@wecom/cli`）与 Skill，没有官方 MCP server，
 * 第三方 webhook 包不宜作为内置推荐。界面据 `category` 分组、据 `requires` 提示前置条件；
 * 写入仍由主进程经 `pi mcp add` 完成。
 */
import type { McpCatalogEntry } from './runtime/resources'

/** 旧版内置 GitHub 远程端点；仅用于识别并引导用户迁移到内置浏览器 OAuth。 */
export const LEGACY_GITHUB_MCP_URL = 'https://api.githubcopilot.com/mcp/'

/** 内置 GitHub stdio 首次工具调用需等待用户在浏览器完成 OAuth/2FA，适当放宽单次请求超时（秒）。 */
export const GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS = 180

/** 按界面分组顺序排列：目前两项都属于平台类。 */
export const MCP_CATALOG: readonly McpCatalogEntry[] = [
  {
    id: 'github',
    name: 'github',
    category: 'platform',
    description: '官方本地服务：浏览器 OAuth 授权访问仓库、议题与 PR',
    transport: 'stdio',
    command: 'github-mcp-server',
    args: ['stdio'],
    url: null,
    envKeys: [],
    bearerTokenEnvVar: null,
    timeout: GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS,
    requires: '无需令牌，首次调用 GitHub 工具时自动打开浏览器完成 OAuth 授权（凭据仅保存在进程内存中）。'
  },
  {
    id: 'feishu',
    name: 'feishu',
    category: 'platform',
    description: '飞书开放平台：消息、多维表格、文档、日历与通讯录',
    transport: 'stdio',
    command: 'npx',
    args: ['-y', '@larksuiteoapi/lark-mcp', 'mcp', '-a', 'FEISHU_APP_ID', '-s', 'FEISHU_APP_SECRET', '-m', 'stdio'],
    url: null,
    envKeys: [],
    bearerTokenEnvVar: null,
    requires: 'App ID 和 App Secret 将明文写入全局 mcp.json。'
  }
]

/** 按 id 取模板；模板清单增删后调用方据此判断某个条目是否仍是内置项。 */
export function findMcpCatalogEntry(id: string): McpCatalogEntry | null {
  return MCP_CATALOG.find((entry) => entry.id === id) ?? null
}
