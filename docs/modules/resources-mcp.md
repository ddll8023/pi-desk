# 资源与 MCP

模块 ID：`resources-mcp`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责技能、提示词模板和扩展命令的展示与补全，启动前资源／模型预读、会话启动诊断，MCP 配置管理、JSON 批量导入及运行中会话的 MCP 登录／退出／重连，以及 Pi 运行目录与首启导入的展示。

入口为设置页“资源”、“MCP 服务器”和输入坞补全；MCP 服务器不是本应用的后端模块。资源预读、文件配置与运行中会话状态是不同来源；连接状态只有运行中会话的 `/mcp` 一个来源，不另起进程探测。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/main/resources/resource-preview.ts` | 一次性 CLI RPC 预读资源、可用模型及默认模型（不加载扩展与 MCP），缓存结果与分项错误 |
| `src/main/resources/pi-response-projection.ts` | CLI `get_commands`、`get_available_models`、`get_state` 的字段投影 |
| `src/main/resources/mcp-config-reader.ts` | 全局／项目 MCP 配置的受限读取、覆盖与生效说明；覆盖型项目条目回读 `enabled` 与 `exposure`，`timeout` 非法值归一为 null |
| `src/main/resources/mcp-config-writer.ts` | 全局配置新增、移除、隔离生成与持锁合并编辑（含 `timeout` 校验与写回）、启停 |
| `src/shared/mcp-catalog.ts` | 内置 MCP 模板清单与分类；只描述启动方式与前置条件，不含凭据 |
| `src/entries/pi-cli/index.ts` | 用官方 SDK CLI 执行主进程固定参数的一次性入口 |
| `src/renderer/src/resources/stores/resource.ts` | 运行资源、预读技能、诊断、MCP 配置索引、批量写入、当前会话状态与行内连接操作 |
| `src/renderer/src/resources/services/resource.ts` | 资源、预读、诊断和 MCP 的受限桥接 |
| `src/renderer/src/resources/services/mcp-session-status.ts` | 解析 Pi 的会话 MCP 状态行与授权通知，供列表与诊断展示 |
| `src/renderer/src/resources/services/mcp-server-form.ts` | 预设与手动配置回填、命令参数拆分、校验及请求转换 |
| `src/renderer/src/resources/services/mcp-json-import.ts` | 解析 JSON，识别不支持的字段、无效配置与名称冲突 |
| `src/renderer/src/resources/services/mcp-server-display.ts` | 列表行与检视面板共用的显示模型：按配置生效、会话可用与 `/mcp` 报告判定状态标签、上下文主操作与菜单动作；构造可展示、可搜索字段、环境变量值形态与不含凭据的可复制 JSON |
| `src/renderer/src/resources/components/ResourceView.vue` | 资源页头、运行态指示与分段视图切换 |
| `src/renderer/src/resources/components/ResourceListPanel.vue` | 资源清单筛选、双栏列表与详情检视 |
| `src/renderer/src/resources/components/ResourceDiagnosticsPanel.vue` | Extension 错误与启动诊断展示 |
| `src/renderer/src/resources/components/McpServersSection.vue` | MCP 主从双栏工作区的编排层：持有搜索、状态筛选、选中项与写入互斥，执行添加、编辑、启停、工具使用方式切换、复制、移除与诊断动作；同次打开期间保留筛选、选中项与两栏滚动 |
| `src/renderer/src/resources/components/McpListPane.vue` | 左栏：标题与计数、添加入口、搜索、状态筛选胶囊、服务器列表与吸底会话状态条 |
| `src/renderer/src/resources/components/McpServerRow.vue` | 紧凑列表行：图标、名称、来源标签、次行状态与启停开关；主体与开关是同级按钮 |
| `src/renderer/src/resources/components/McpInspector.vue` | 右栏检视面板：吸顶重载横幅、身份头部（上下文主操作、编辑、更多菜单）、三格摘要与三张分区卡 |
| `src/renderer/src/resources/components/McpExposureControl.vue` | 工具使用方式直出切换与当前模式说明 |
| `src/renderer/src/resources/components/McpConnectionCard.vue` | 连接配置只读展示：已掩码的启动摘要、工作目录、超时与环境变量形态 |
| `src/renderer/src/resources/components/McpReceiptCard.vue` | 该服务器最近一条会话或授权回执与诊断入口 |
| `src/renderer/src/resources/components/McpDiagnosticsDialog.vue` | 当前会话 MCP 诊断弹窗：绑定项目、配置路径与信任、逐服务器 `/mcp` 回执、重载或打开会话 |
| `src/renderer/src/resources/components/McpAddDialog.vue` | 添加弹窗：常用预设、手动配置与 JSON 批量导入三标签 |
| `src/renderer/src/resources/components/McpServerEditor.vue` | 编辑抽屉：脏检查、放弃确认与保存；复用共享表单体与抽屉壳 |
| `src/renderer/src/resources/components/McpServerForm.vue` | 编辑与手动配置共享的表单体：传输方式卡片单选、单一启动命令与折叠参数拆分、环境变量、折叠高级配置 |
| `src/renderer/src/resources/components/McpJsonImport.vue` | JSON 导入预览：逐条选择、行内改名、字段警告、写入进度、停止和重试 |
| `src/renderer/src/resources/components/McpServerMenu.vue` | 锚定操作菜单（检视面板头部的更多操作），管理键盘导航与焦点归还 |
| `src/main/agent-home/shared-import.ts` | 首启从共享目录复制设置、供应商定义、MCP 配置、扩展包与会话；逐项幂等，不覆盖已有项 |
| `src/main/agent-home/ipc.ts` | 运行目录状态与手动导入的固定通道注册 |
| `src/shared/agent-home-api.ts` | 运行目录状态、导入结果与通道契约 |
| `src/renderer/src/resources/services/agent-home.ts` | 运行目录与导入状态的受限桥接 |
| `src/renderer/src/resources/components/AgentHomeSection.vue` | 产品目录、只读共享来源与导入状态展示 |

外部 MCP 配置内容与服务器实现不属于本仓库源码地图。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/resources/ipc.ts` 的 `registerResourceHandlers` 注册资源、预读、诊断和 MCP 固定通道及对应 preload 方法；`registerAgentHomeHandlers` 注册运行目录与导入通道，对应 `preload/agent-home.ts`。
- [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)：`src/shared/runtime-api.ts` 中 `PiResourcePreview`、资源、MCP 与诊断类型；Runtime Store 提供当前运行目标及模型预读消费者。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：`pi-cli-process.ts` 启动固定 CLI 入口；`pi-paths.ts` 与运行时加载固定 SDK 来源。
- [项目与信任](projects-trust.md)：项目级配置是否生效取决于真实信任决定；当前项目与运行目标的所属项目要分别理解。
- [会话](sessions-chat.md)：`src/shared-process/mcp-session-config.ts` 负责会话配置合并；运行中资源、诊断与 `/mcp` 命令通过 SDK 宿主获取；授权提示沿扩展 UI 链处理。
- [供应商](providers-auth.md)：模型选择器复用资源预读中的模型与默认身份，不另起一套模型来源。
- [局域网访问](lan-remote.md#状态与边界)：局域网网页输入坞复用项目资源预读与绑定会话资源，经受限接口取得不含资源路径的候选；阶段切换和命令交互由局域网访问模块维护。
- [F-ui](shared.md#f-ui前端共享展示共享)、[F-style](shared.md#f-style全局主题与业务样式混合)：复制、按钮、清单与资源展示样式。

## 来源与调用链

| 来源 | 数据与执行边界 |
| --- | --- |
| 运行中的 SDK 会话 | 目标实例当前绑定已加载的技能、模板、扩展命令、诊断与 MCP 命令结果 |
| 启动前预读 | 主进程按项目或中立目录调用一次性 CLI；技能来源与 sdk-host 会话同源（随包产品技能与全局、项目技能目录，且关掉 CLI 自身的目录发现），扩展发现同样关闭且不加载任何扩展，资源、模型及默认身份分别报告错误 |
| MCP 配置文件 | 只读列举全局与项目配置，读取不建立连接。设置页只写全局配置，项目配置只读 |

列表来自配置清单。当前会话状态来自匹配项目的前台绑定：宿主向会话发送固定的 `/mcp`，捕获其状态文本并解析为逐服务器的状态与工具数量；Pi 不报告工具名称，因此界面只展示数量。没有会话时唯一可做的是打开会话，连接状态在会话连接后由它报告。

新增与移除由官方 CLI 执行；新增传入合法 `timeout` 时会在 CLI 写回后持锁补写。编辑先在隔离目录生成目标条目，保留原配置中表单不管理的字段，并按请求处理 `timeout`（请求带数值即覆盖、显式 `null` 移除、未传才保留原值），持锁复核文件原文后再替换；无法安全合并时拒绝写入。启停仅定点修改 `enabled`。

JSON 导入先预览；其它客户端的条目常带桌面无法写回的字段，这些字段以警告呈现并在导入时剥离，`timeout` 因单位不一致仍是硬错误；重名条目可在预览里直接改名，解除冲突后恢复勾选，其它无效配置需修正后才能选中。按选中顺序仅新增，不覆盖已有服务器；单项失败后继续，停止只影响尚未提交的项，重试只处理选中的失败项。每批结束统一刷新配置并汇总结果。

工具使用方式可在检视面板直出切换：沿用编辑链（隔离生成 + 持锁合并），Pi 没有单独的 exposure 子命令。整条配置经表单回写，因此只对能无损往返的全局条目开放；项目级、被项目覆盖或认证无法安全回写的条目禁用并给出原因。配置里未写 exposure 时控件落到 Pi 当前默认档，不主动写文件。

## 状态与生命周期

资源与诊断跟随 Runtime 绑定，预读跟随项目与启动阶段，MCP 配置跟随项目；resource Store 的监听由 `src/renderer/src/shell/use-app-startup.ts` 初始化并释放。MCP 分节首次访问时挂载；同一次打开设置期间切换分节保留搜索、筛选、选中项与两栏滚动位置，切换项目时重建。

位置保持以正在操作的服务器为准：编辑、取消与启停不主动跳转；选中项被筛掉后回落到可见首项，删除后由相邻项接替（优先下方）；仅新增成功才主动定位新条目。

行内连接操作按需打开或重载会话，沿用项目信任与中断确认，浏览器授权由 Pi 处理。连接操作结束后重读会话状态。命令超时先标记为结果未知，刷新确认原命令结束后才开放重试。退出登录按 Pi 的通知区分已退出和没有已保存凭据，不能根据连接状态推断凭据是否删除。内置 GitHub 预设采用随包分发的本地 `github-mcp-server`（`stdio` 与浏览器 OAuth），凭据只保存在该进程内存中。

页面不直接写配置，不指定 CLI 入口或会话命令文本。保存、删除或启停某台服务器会清除它此前的命令回执（授权失败结论、已退出通知），登录入口随之恢复。保存不重新加载会话；启用新配置所需的会话重载由用户触发。
