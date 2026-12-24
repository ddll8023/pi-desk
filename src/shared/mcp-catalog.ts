/**
 * 内置 MCP 服务器模板：只描述启动方式与需要用户补的前置条件，不预置凭据、不代表已安装。
 * 只收录有官方 MCP 入口的三项：GitHub 使用随包分发的官方本地 `github-mcp-server`（stdio + 内置浏览器 OAuth），
 * 飞书用开放平台官方包 `@larksuiteoapi/lark-mcp`，
 * MiniSkydive 用其仓库内 venv 提供的 `skydive-agent-mcp` 入口（经 uv 指向用户克隆的仓库目录）。
 * 企业微信不在其中：官方只提供 CLI（`@wecom/cli`）与 Skill，没有官方 MCP server，
 * 第三方 webhook 包不宜作为内置推荐。界面据 `category` 分组、据 `requires` 提示前置条件；
 * 写入仍由主进程经 `pi mcp add` 完成。
 */
import type { McpCatalogEntry } from './runtime/resources'

/** 内置 GitHub stdio 首次工具调用需等待用户在浏览器完成 OAuth/2FA，适当放宽单次请求超时（秒）。 */
export const GITHUB_MCP_DEFAULT_TIMEOUT_SECONDS = 180

/** 按界面分组顺序排列：前两项属于平台类，MiniSkydive 属桌面操控类。 */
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
  },
  {
    id: 'miniskydive',
    name: 'miniskydive',
    category: 'desktop',
    description: 'MiniSkydive 桌面操控：屏幕截图、键鼠与触控动作、打开应用/网址、Android（ADB）控制',
    transport: 'stdio',
    command: 'uv',
    args: ['run', '--directory', '<MiniSkydive 仓库目录>', 'skydive-agent-mcp'],
    url: null,
    envKeys: [],
    bearerTokenEnvVar: null,
    timeout: 600,
    requires: '需先克隆上游仓库并在其目录内执行 install.sh 安装（Python ≥3.11；适配上游 v0.2.1，核实于 2026-12-24），添加时把命令中的 <MiniSkydive 仓库目录> 替换为实际路径。macOS 需授予屏幕录制与辅助功能权限，Windows/Linux 为预览质量，Android 需开启 USB 调试。桌面键鼠输入不可回滚，破坏性动作依赖模型先经确认再执行；局域网远程会话同样可能触发这些工具。'
  }
]

/** 按 id 取模板；模板清单增删后调用方据此判断某个条目是否仍是内置项。 */
export function findMcpCatalogEntry(id: string): McpCatalogEntry | null {
  return MCP_CATALOG.find((entry) => entry.id === id) ?? null
}
