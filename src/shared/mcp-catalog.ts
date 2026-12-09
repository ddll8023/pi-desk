/**
 * 内置 MCP 服务器模板：只描述启动方式与需要用户补的前置条件，不预置凭据、不代表已安装。
 * 只收录有官方 MCP 入口的两项：GitHub 用官方远程端点，飞书用开放平台官方包 `@larksuiteoapi/lark-mcp`。
 * 企业微信不在其中：官方只提供 CLI（`@wecom/cli`）与 Skill，没有官方 MCP server，
 * 第三方 webhook 包不宜作为内置推荐。界面据 `category` 分组、据 `requires` 提示前置条件；
 * 写入仍由主进程经 `pi mcp add` 完成。
 */
import type { McpCatalogEntry } from './runtime/resources'

/** 按界面分组顺序排列：目前两项都属于平台类。 */
export const MCP_CATALOG: readonly McpCatalogEntry[] = [
  {
    id: 'github',
    name: 'github',
    category: 'platform',
    description: '官方远程端点：访问仓库、议题与 PR',
    transport: 'http',
    command: null,
    args: [],
    url: 'https://api.githubcopilot.com/mcp/',
    envKeys: [],
    bearerTokenEnvVar: 'GITHUB_TOKEN',
    requires: '需准备个人访问令牌（PAT）'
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
    requires: '把 -a/-s 换成创建应用后的 App ID 与 App Secret；args 里不展开变量，这两个值会明文写入 mcp.json，介意可改用 -c 指向自管配置'
  }
]

/** 按 id 取模板；模板清单增删后调用方据此判断某个条目是否仍是内置项。 */
export function findMcpCatalogEntry(id: string): McpCatalogEntry | null {
  return MCP_CATALOG.find((entry) => entry.id === id) ?? null
}
