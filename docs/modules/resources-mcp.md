# 资源与 MCP

模块 ID：`resources-mcp`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责技能、提示词模板和扩展命令的展示与补全，启动前资源／模型预读、会话启动诊断，MCP 配置管理、JSON 批量导入、全量与单台连接检查及运行中会话的 MCP 登录／退出／重连，以及 Pi 运行目录与首启导入的展示。

入口为设置页“资源”、“MCP 服务器”和输入坞补全；MCP 服务器不是本应用的后端模块。资源预读、文件配置、独立探测与运行中会话状态是不同来源，不能合并成一份无来源的“连接状态”。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/main/resources/resource-preview.ts` | 一次性 CLI RPC 预读资源、可用模型及默认模型（不加载扩展与 MCP），缓存结果与分项错误 |
| `src/main/resources/pi-response-projection.ts` | CLI `get_commands`、`get_available_models`、`get_state` 的字段投影 |
| `src/main/resources/mcp-config-reader.ts` | 全局／项目 MCP 配置的受限读取、覆盖与生效说明 |
| `src/main/resources/mcp-inspection.ts` | 共用的检查进程管理、全量结果投影、超时和取消 |
| `src/main/resources/mcp-draft-inspection.ts` | 将草稿或已保存条目写入临时目录，预检环境变量和工作目录，检查结束后清理 |
| `src/main/resources/mcp-sensitive.ts` | 识别凭据与环境变量引用，过滤工具名并对检查错误分类 |
| `src/main/resources/mcp-config-writer.ts` | 全局配置新增、移除、隔离生成与持锁合并编辑（含 `timeout` 校验与写回）、启停 |
| `src/shared/mcp-catalog.ts` | 内置 MCP 模板清单与分类；只描述启动方式与前置条件，不含凭据 |
| `src/entries/pi-cli/index.ts` | 用官方 SDK CLI 执行主进程固定参数的一次性入口 |
| `src/renderer/src/resources/stores/resource.ts` | 运行资源、预读技能、诊断、MCP 配置索引、批量写入与独立检查、当前会话状态与行内连接操作 |
| `src/renderer/src/resources/services/resource.ts` | 资源、预读、诊断和 MCP 的受限桥接 |
| `src/renderer/src/resources/services/mcp-session-status.ts` | 解析 Pi 的会话 MCP 状态行与授权通知，供列表与诊断展示 |
| `src/renderer/src/resources/services/mcp-server-form.ts` | 预设与手动配置回填、命令参数拆分、校验及请求转换 |
| `src/renderer/src/resources/services/mcp-json-import.ts` | 解析 JSON，识别不支持的字段、无效配置与名称冲突 |
| `src/renderer/src/resources/services/mcp-server-display.ts` | 按会话与配置判定状态和动作，构造可展示、可搜索的字段 |
| `src/renderer/src/resources/components/ResourceView.vue` | 资源页头、运行态指示与分段视图切换 |
| `src/renderer/src/resources/components/ResourceListPanel.vue` | 资源清单筛选、双栏列表与详情检视 |
| `src/renderer/src/resources/components/ResourceDiagnosticsPanel.vue` | Extension 错误与启动诊断展示 |
| `src/renderer/src/resources/components/McpServersSection.vue` | 独立 MCP 服务器分节、状态统计、筛选、滚动定位与保存反馈 |
| `src/renderer/src/resources/components/McpServerEditor.vue` | 统一预设、手动配置和 JSON 导入入口，管理表单草稿与保存前检查 |
| `src/renderer/src/resources/components/McpJsonImport.vue` | 逐条选择与修正配置，展示写入进度、停止和重试入口 |
| `src/renderer/src/resources/components/McpServerRow.vue` | 自适应列表行、启停与快捷操作 |
| `src/renderer/src/resources/components/McpServerDetail.vue` | 连接信息、独立检查结果、工具搜索与诊断 |
| `src/renderer/src/resources/components/McpServerMenu.vue` | 锚定行内操作菜单，管理键盘导航与焦点归还 |
| `src/main/agent-home/shared-import.ts` | 首启从共享目录复制设置、供应商定义、MCP 配置、扩展包与会话；逐项幂等，不覆盖已有项 |
| `src/main/agent-home/ipc.ts` | 运行目录状态与手动导入的固定通道注册 |
| `src/shared/agent-home-api.ts` | 运行目录状态、导入结果与通道契约 |
| `src/renderer/src/resources/services/agent-home.ts` | 运行目录与导入状态的受限桥接 |
| `src/renderer/src/resources/components/AgentHomeSection.vue` | 产品目录、只读共享来源与导入状态展示 |

外部 MCP 配置内容与服务器实现不属于本仓库源码地图。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/resources/ipc.ts` 的 `registerResourceHandlers` 注册资源、预读、诊断和 MCP 固定通道及对应 preload 方法；`registerAgentHomeHandlers` 注册运行目录与导入通道，对应 `preload/agent-home.ts`。
- [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)：`src/shared/runtime-api.ts` 中 `PiResourcePreview`、资源、MCP 与诊断类型；Runtime Store 提供当前运行目标及模型预读消费者。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：`pi-cli-process.ts` 启动固定 CLI 入口；`pi-paths.ts` 与运行时加载固定 SDK 来源；进程树终止用于探测取消。
- [项目与信任](projects-trust.md)：项目级配置是否生效取决于真实信任决定；当前项目与运行目标的所属项目要分别理解。
- [会话](sessions-chat.md)：`src/shared-process/mcp-session-config.ts` 负责会话配置合并；运行中资源、诊断与 `/mcp` 命令通过 SDK 宿主获取；授权提示沿扩展 UI 链处理。
- [供应商](providers-auth.md)：模型选择器复用资源预读中的模型与默认身份，不另起一套模型来源。
- [手机访问](lan-remote.md#状态与边界)：手机输入坞复用项目资源预读与绑定会话资源，经受限接口取得不含资源路径的候选；阶段切换和命令交互由手机模块维护。
- [F-ui](shared.md#f-ui前端共享展示共享)、[F-style](shared.md#f-style全局主题与业务样式混合)：复制、按钮、清单与资源展示样式。

## 来源与调用链

| 来源 | 数据与执行边界 |
| --- | --- |
| 运行中的 SDK 会话 | 目标实例当前绑定已加载的技能、模板、扩展命令、诊断与 MCP 命令结果 |
| 启动前预读 | 主进程按项目或中立目录调用一次性 CLI；技能来源与 sdk-host 会话同源（随包产品技能与全局、项目技能目录，且关掉 CLI 自身的目录发现），扩展发现同样关闭且不加载任何扩展，资源、模型及默认身份分别报告错误 |
| MCP 配置文件 | 只读列举全局与项目配置，读取不建立连接。设置页只写全局配置，项目配置只读 |
| 检查全部 | 正式 agent 目录下执行 `pi mcp list --json`，由 Pi 按信任记录决定是否加载项目配置。结果按服务器名和来源匹配，主进程清空传输摘要、过滤工具名并返回安全诊断 |
| 单台检查 | 表单与列表共用检查通道。主进程核对当前项目信任，将一条配置写到隔离目录，不复制正式登录凭据。检查会实际启动本地命令或连接远程服务 |

列表以配置清单为主，配置不可用时可展示探测记录。当前会话状态来自匹配项目的前台绑定，独立检查成功不等于会话已加载。工具搜索仅使用检查实际返回的可展示名称，会话报告的工具数量不用于推断名称。

新增与移除由官方 CLI 执行；新增传入合法 `timeout` 时会在 CLI 写回后持锁补写。编辑先在隔离目录生成目标条目，保留原配置中表单不管理的字段，并按请求处理 `timeout`（保留合法旧值、清理无效旧值，或按请求值覆盖／清除），持锁复核文件原文后再替换；无法安全合并时拒绝写入。启停仅定点修改 `enabled`。

JSON 导入先预览，重名或不支持的配置需修正后才能选中。按选中顺序仅新增，不覆盖已有服务器；单项失败后继续，停止只影响尚未提交的项，重试只处理选中的失败项。每批结束统一刷新配置并汇总结果。

## 状态与生命周期

资源与诊断跟随 Runtime 绑定，预读跟随项目与启动阶段，MCP 配置跟随项目；resource Store 的监听由 `src/renderer/src/shell/use-app-startup.ts` 初始化并释放。MCP 分节首次访问时挂载；同一次打开设置期间切换分节保留筛选、展开行和滚动位置，切换项目时重置。

全量与单台检查互斥。全量检查按请求代际处理结果与取消回执，单台检查按请求标识匹配，修改连接参数后旧结果失效。中止或超时时先请求终止进程树，宽限期后再请求强制终止；发送信号不代表已经退出。进程关闭后释放占用并清理临时配置。

行内连接操作按需打开或重载会话，沿用项目信任与中断确认，浏览器授权由 Pi 处理。连接操作结束后重读会话状态。命令超时先标记为结果未知，刷新确认原命令结束后才开放重试。退出登录按 Pi 的通知区分已退出和没有已保存凭据，不能根据连接状态推断凭据是否删除。内置 GitHub 预设采用随包分发的本地 `github-mcp-server`（`stdio` 与浏览器 OAuth）；检测到旧版远程端点与静态令牌配置时，详情页提供显式迁移入口以切换为内置本地服务。

页面不直接写配置，不指定 CLI 入口或会话命令文本。保存不自动检查连接或重新加载会话；启用新配置所需的会话重载由用户触发。
