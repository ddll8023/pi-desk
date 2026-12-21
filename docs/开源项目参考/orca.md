# Orca

返回[开源项目参考](README.md)。本文记录 `stablyai/orca` 的公开产品能力，不是 pi-desk 的模块文档。

## 基本信息

| 项 | 值 |
| --- | --- |
| 仓库 | [stablyai/orca](https://github.com/stablyai/orca) |
| 官网 | [orca.dev](https://orca.dev)，README 的下载与文档入口为 [onorca.dev](https://www.onorca.dev/) |
| 文档 | [官方文档](https://www.onorca.dev/docs) |
| 定位 | 以任务工作树为中心，把多个编码 Agent、终端、编辑器、审阅与浏览器集中在同一桌面工作台 |
| 主语言（仓库统计） | TypeScript |
| 默认分支 | `main` |
| 最新 Release | `v1.4.240`，2026-10-25 04:02:08 UTC 发布 |
| Star / Fork | 105,356 / 6,658 |
| 未关闭事项（Issue/PR） | API `open_issues_count` 为 8,561；非纯 Issue 数 |
| 桌面产物 | 最新 Release 提供 macOS arm64/x64 DMG 与 ZIP、Windows 安装 EXE、Linux arm64/x64 AppImage／DEB／RPM |
| 移动与远程形态 | iOS / Android Companion；官方文档另列 SSH、自托管 Orca Server 和自有云账户的 VM 执行形态 |

以上版本、统计与产物核实于 **2026-10-25**，仅为快照，来源为[仓库 API][o-meta]和[Release API][o-release]。移动端和远程形态来源于[产品说明][o-intro]与[手机文档][o-mobile]，不表示它们都包含在该次桌面 Release 资产中。

## 界面截图

![Orca 桌面应用：协调者 Agent 并行运行多个工作区 Agent，右下角为 Orca 手机端](https://raw.githubusercontent.com/stablyai/orca/main/docs/assets/readme-hero.jpg)

*Orca 桌面应用：协调者 Agent 并行运行多个工作区 Agent，右下角为 Orca 手机端（官方 README alt 文本）。*

![新建工作树并为其分配独立 Agent，与其他运行中的工作树并列](https://raw.githubusercontent.com/stablyai/orca/main/docs/assets/readme-features/parallel-worktrees.poster.jpg)

*新建工作树并为其分配独立 Agent，与其他运行中的工作树并列（官方 README alt 文本）。*

## 许可证

[根 LICENSE][o-license] 为 MIT，版权方为 Lovecast Inc.。允许使用、修改、分发和商用，需保留版权与许可声明；不提供软件保证。仓库 API 的 MIT 识别与实际文本一致。

根许可未列产品目录例外，但本次没有逐项审计 vendored 内容与全部依赖，不把 MIT 扩展为代理订阅、远端模型服务、品牌或第三方资产的授权。

**与本项目已有复用的关系**：pi-desk 的 [`licenses/orca-MIT.txt`](../../licenses/orca-MIT.txt) 明确记录部分富 Markdown 编辑实现改编自 Orca，并保留 MIT 文本。这是已存在的代码来源声明，不表示本项目直接复用了 Orca 工作树或多 Agent 编排实现，也不表示本次复制了外部代码。

## 技术栈

| 运行层 | 组成与作用 |
| --- | --- |
| 桌面 | Electron、TypeScript、electron-vite / electron-builder，承担本地桌面和发行载体 |
| 前端与编辑 | React；Monaco 用于代码编辑，Tiptap 相关依赖用于富文本；Marked、KaTeX、Mermaid 等参与内容展示 |
| 终端 | 包清单包含 xterm、headless、序列化和 WebGL 扩展；官方将终端分屏与重启后回看作为产品能力 |
| Agent 接入 | 支持终端 CLI Agent，并对支持的 Agent 提供 Chat UI；包声明另包含 Claude Agent SDK。不能推定所有 Agent 使用同一种 SDK 或相同深度的集成 |
| 远程与移动 | 桌面持有工作区与 Agent；手机经配对接入，支持 LAN 或 Relay 等可达路径；SSH / Server 是独立运行形态 |

依据：[包声明][o-package]、[官方介绍][o-intro]、[README 功能入口][o-readme]、[移动端文档][o-mobile]。不将 README 的“Ghostty-class”描述当作已经核实其终端使用 Ghostty 引擎。

## 能力清单

按[官方文档导航分组][o-nav]组织，具体能力取自产品说明和相应功能文档。下表是已读取资料覆盖的能力，不宣称穷尽每日发布内容。

| 官方分组 | 已公开能力及边界 |
| --- | --- |
| Model | 每任务 Git worktree；项目分组、标签／面板／分屏、快速打开；可从分支或任务来源创建工作区 |
| Agents | 多 CLI Agent 并行；支持的 Agent 可使用 Chat UI；账号切换与用量／限流状态展示 |
| Review | Git 差异、提交和 PR 工作流；GitHub / Linear 等任务关联；Annotate AI Diff 把行级意见批量发回指定 Agent |
| Editing | 文件树、代码编辑、文件或图片拖入 Agent；Markdown、图片及 PDF 等仓库内容预览 |
| Browser | 浏览器面板与 Design Mode；点击页面元素，发送 HTML、计算样式、局部截图及可获得的源码位置 |
| Terminal | 终端分屏、滚动历史；并行运行 CLI Agent 与普通命令 |
| Remote & SSH | SSH 工作区、远程文件／Git／终端、端口转发；自托管 Server 和自有 VM 形态 |
| CLI & Automation | Orca CLI 操作工作树和界面；Computer Use 操作可见桌面界面。CLI 产品入口不等于任意 Agent 都有无限系统权限 |
| Mobile | 查看多个主机的工作区与 Agent；Chat UI 或终端、文件树、回复和附件、快捷命令、源代码管理、账号与用量；并非完整移动 IDE |
| Notifications & Inbox | 完成／待输入通知、未读状态、活动入口；手机可接收推送 |
| Settings / Privacy & Telemetry | 工作区与快捷键配置、遥测说明及退出选项；外观设置可启用状态栏 Resource Manager（状态栏项），显示 CPU／内存与会话，含 daemon 控制与工作区磁盘扫描。本次没有审计遥测实现或传输内容 |

### 工作树与手机的关键边界

- [工作树文档][o-worktrees]描述独立分支与文件目录，但依赖目录可以共享或符号链接，忽略文件可以复制；**Git 工作树不等于 OS 沙箱，也不保证共享路径与外部资源互不影响**。
- 工作树创建在后台执行并展示进度；归档、休眠、删除与删除后保留未合并分支是不同操作，不应合成一个“关闭”。
- [手机文档][o-mobile]区分 LAN 与 Relay 配对：Relay 需要登录，LAN 是另一条路径；桌面仍是会话与 Agent 的真源，不是手机新建一个云 Agent。
- 手机支持文件树和部分 Git 写操作，不是只有只读监控；其权限面明显不同于本项目的受限手机聊天网页。

## 与本项目的对照

基准为 pi-desk 内置能力。可在用户终端运行某个 CLI，不等于已实现该 Agent 的原生聊天、权限、账号或用量集成。外部侧为官方文档与包声明事实，不据此作性能或实现质量排名。

### 实质重合

| 能力 | Orca 对应 | 与 pi-desk 的关键差异 |
| --- | --- | --- |
| 本地文件浏览、源码与 Markdown 编辑 | 文件树、代码编辑、仓库内容预览 | pi-desk 源码用 CodeMirror，Markdown 用 Tiptap 与安全回写，文件树支持排除规则管理与显隐切换；Orca 声明 Monaco 与富文本依赖。编辑目标重合，不意味着编辑状态和保存策略相同。见[文件模块][p-files] |
| 项目终端与历史回看 | Terminal、滚动历史 | pi-desk 用独立 PTY 守护进程、快照和序号确认接回；Orca 将终端组织在工作树与分屏内。仅比较交互目标，不推定后台持久化协议相同。见[终端模块][p-terminal] |
| Git 状态、差异和提交 | Review / Source Control | pi-desk 通过系统 Git 和固定 IPC 操作状态、差异、暂存、提交、拉取和推送；Orca 把它们进一步关联工作树及 PR。见[Git 模块][p-git] |
| 终端链接路由与动作气泡 | Link actions / Link Routing | pi-desk 与 Orca 均提供点击气泡（选择内置浏览器、系统默认浏览器、复制链接），以及基于偏好设置和修饰键（Ctrl/Cmd）的快捷直达；Orca 还扩展到远程 SSH 与工作区任务句柄。见[终端模块][p-terminal]与[工作区标签][p-workspace] |
| 全局／项目快捷终端命令 | Quick Commands 的 Terminal Command | pi-desk 新建终端后写入用户配置命令；Orca 还支持 Agent Prompt 和移动端同步，不把这些额外入口计入相同能力 |

### 部分重合

| 能力 | 重叠环节 | 不可视作替代的原因 |
| --- | --- | --- |
| 多 Agent / 多会话 | 都能并行处理项目任务 | pi-desk 核心是 Pi SDK 多运行实例，主进程持久持有任务工作区及会话绑定；新对话继承当前工作区，对话标签菜单显式新建并行任务，文件、Git、资源预览和终端固定同一工作区身份。Orca 官方文档将 Agent、文件与终端组织在任务工作区内，并另有任务来源及远程入口 |
| 手机继续对话 | 远程查看进展并回复 | pi-desk 是局域网 HTTP 直连的网页，桌面开启后自动显示二维码，手机扫码自动连接并访问全部已登记项目，提供聊天及问题回应；Orca 是 iOS/Android Companion，包含多主机、终端、Git、账号和 Relay 路径 |
| 差异审阅 | 都能看到变更与行差异 | pi-desk 有 `GitDiffView`，但没有内置行级评论归集与批量发回 Agent 的闭环；Orca 的 Annotate AI Diff 还维护评论及处理状态 |
| 供应商与用量 | 模型、会话用量及账户额度展示部分重合 | pi-desk 管 Pi Provider 凭据、会话 token／费用，并可复用已有 Codex 登录查询账户额度；Orca 面向多种外部 Agent 的账号及订阅限流，账号覆盖面与认证集成边界不同 |
| 应用内资源管理器 | 状态栏 Resource Manager：CPU／内存／会话，含 daemon 控制与工作区磁盘扫描；内存口径为 macOS/Linux 求和 RSS、Windows 求和 working set | pi-desk 在设置页提供只读「占用」分节，展示本应用各进程的内存与 CPU 并附整机内存对照；不提供 daemon 控制、终端管理或磁盘扫描，也不常驻状态栏 |
| 浏览器与设计上下文 | 网页元素选取、结构与样式、截图反馈给 Agent | pi-desk 在固定网页画面上悬浮编辑点框意见，可选择附带有限 HTML 与计算样式，加入同项目指定对话草稿而不自动发送；不提供 Orca 文档所述的局部裁图与源码位置。见[工作区批注][p-workspace] |

### 对方独有

| 类别 | Orca 已公开能力 | pi-desk 当前边界 |
| --- | --- | --- |
| 工作树完整工作流 | 任务来源、归档／休眠及工作区内结果审阅 | 已有稳定工作区身份、会话绑定、统一文件/Git/终端执行上下文，以及合入清理时的在途占用、未保存编辑和终端关闭确认；仍缺任务来源集成、归档/休眠和完整累计差异审阅 |
| 跨主机执行 | SSH 工作树、Server、远程文件与终端 | 无等价内置执行后端；手机入口仍驱动当前电脑，不是远程项目宿主 |
| 第三方任务集成 | GitHub / Linear 等任务与工作树、PR 关联 | 内置任务提供商与 PR 工作台无；系统 Git 的 pull/push 不等于这些集成 |
| 产品自动化 CLI | 操作 Orca 工作树、浏览器和可见界面 | pi-desk 没有等价的对外工作台 CLI；Pi Agent 工具不等于桌面自动化协议 |

### 尚不能判定为“无对应”的项

pi-desk 曾提供声明式生成式界面（含文档版本、节点补丁与参数回填），该能力已于 2026-11-13 整族移除，因此不计入双方差异项。本次没有核实 Orca 是否存在完全等价的能力，**不因其公开功能页未列出而宣称没有**。浏览器设计上下文和富 Markdown 也不自动构成对应能力。

**判断边界**：工作树目录与多 Agent 覆盖面是官方公开机制；“因此安全性／产出质量／吞吐优于 pi-desk”并非已确认结论。没有运行双方产品或进行量化对比。

## 可借鉴方向

优先借鉴工作流，不整体搬入 Orca 的工作区模型。下列可行性是基于现有依赖与调用边界的设计判断。

| 方向 | 可行性 | 依据与依赖代价 |
| --- | --- | --- |
| 将差异评论批量组织成修改请求 | 低 | 已有差异展示和发送消息基础，但缺评论身份、变更后锚点、批次和处理状态，需独立审阅产品设计；不必为此更换 CodeMirror |
| 显示后台任务的创建中／失败／可取消状态 | 高 | 现有会话运行状态与 Vue 展示能覆盖状态表达，无须新增框架；这里只借鉴可见状态，不包含新增工作树创建能力 |
| 扩展任务级执行环境编排 | 中 | 现有系统 Git 与持久工作区身份已贯通文件树、编辑器、Markdown/HTML 资源、Git 和终端；执行根由主进程解析，失效任务不静默切回主目录。终端协议按版本隔离，旧进程不自动关闭或迁移；任务来源、归档和远程执行仍需独立设计，不整体搬入 Orca 的编排模型 |
| 浏览器元素到 Agent 上下文 | 高 | 现有受限 webview 支持复制元素摘要与标注图片，可作为人工提供上下文的来源；不将直接接入 Agent、源码定位或局部裁图视为已有能力 |
| 终端链接动作气泡与路由偏好 | 已落地 | 借鉴 Orca 动作气泡（内置浏览器 / 系统默认浏览器 / 复制链接）与偏好分流，依托现有 `openBrowserTab` 与 `openExternalUrl` 实现光标处菜单选择与修饰键快捷直达 |
| 文件树排除规则与设置管理 | 已落地 | 借鉴文件树条目排除与工作区配置管理，通过独立设置分节（`FileSettingsSection`）、右键快捷隐藏与顶部眼睛开关实现纯前端即时过滤响应 |
| 应用内资源管理器（进程与内存占用） | 已落地 | 借鉴信息架构与口径标注（按归属方区分本应用合计与整机内存）；用 Electron `app.getAppMetrics` 覆盖主进程与其直接子进程，已登记的外部 Node 子进程经平台命令补充，实现设置页「占用」分节；只读、仅在页面可见时轮询，不借 daemon 控制、磁盘扫描与插件面板 |
| 先明确手机能力白名单，再考虑扩大入口 | 高 | 现有设备身份校验与受限会话接口已提供边界，可在当前契约上说明支持范围，无新增依赖；当前为局域网扫码直连，内置公网 Relay、多主机和移动原生客户端不在该评级内 |

不照搬的结论：不把工作树说成沙箱，不把所有 CLI Agent 说成具有相同原生集成，不为“对齐 Orca”直接增加公网服务或第三方账号体系。

## 信息来源

### 对方官方资料

- [产品介绍][o-intro]、[README 功能入口][o-readme]、[官方导航][o-nav]：定位和能力分组。
- Resource Manager 设置说明与内存口径：官方[设置文档][o-settings-doc]、[PR #10821][o-resource-manager-accounting]、[PR #44345][o-resource-manager-owner]、[PR #1415][o-resource-manager-status]；核实于 2026-12-19，仅取得文字描述，未取得实机界面截图。
- [工作树][o-worktrees]：生命周期、共享路径、后台创建与任务关联。
- [移动端][o-mobile]：配对、Relay、终端、Git 和桌面真源。
- [Design Mode][o-design]、[Annotate AI Diff][o-annotate]：页面上下文与审阅闭环。
- [包声明][o-package]、[根 LICENSE][o-license]。
- 截图来源：[README 素材目录][o-shots]（raw 直链，核实于 2026-11-06）。
- [仓库 API][o-meta]、[最新 Release API][o-release]：2026-10-25 快照。

### 本项目事实出处

- [文件模块][p-files]、[`CodeMirrorEditor.vue`](../../src/renderer/src/editor/components/CodeMirrorEditor.vue)：编辑器和文件操作边界。
- [工作区批注][p-workspace]、[`src/main/browser/ipc.ts`](../../src/main/browser/ipc.ts)、[`BrowserAnnotationPanel.vue`](../../src/renderer/src/browser/components/BrowserAnnotationPanel.vue)：受限元素采集、固定画面悬浮批注与复制。
- [终端模块][p-terminal]：PTY 守护进程、历史和全局／项目快捷命令。
- [Git 模块][p-git]、[`src/main/git/git-command.ts`](../../src/main/git/git-command.ts)、[`src/shared/git-api.ts`](../../src/shared/git-api.ts)：`GitRunOptions`、固定 Git 通道和请求范围。
- [`workspace-manager.ts`](../../src/main/workspaces/workspace-manager.ts)、[`workspace-store.ts`](../../src/main/workspaces/workspace-store.ts)、[`workspace-api.ts`](../../src/shared/workspace-api.ts)、[`worktree-service.ts`](../../src/main/git/worktree-service.ts)及 [`projects/ipc.ts`](../../src/main/projects/ipc.ts)、[`git/ipc.ts`](../../src/main/git/ipc.ts)、[`terminal-manager.ts`](../../src/main/terminal/terminal-manager.ts)、[`workspace-tabs.ts`](../../src/renderer/src/workspace/stores/workspace-tabs.ts)：工作区身份、会话绑定、执行上下文与生命周期；`task-workspaces.json` 按需保存在应用数据目录，不导入未登记的外部工作树。
- [会话模块][p-session]、[`src/sdk-host/session-runtime.ts`](../../src/sdk-host/session-runtime.ts)：Pi SDK 会话及内置工厂装配；[子代理](../modules/sub-agent.md)记录独立子进程委派、批内并行、单项取消与受限文档写入。
- [局域网访问模块][p-mobile]、[`src/main/lan-remote/manager.ts`](../../src/main/lan-remote/manager.ts)、[`src/main/lan-remote/server.ts`](../../src/main/lan-remote/server.ts)、[`src/shared/lan-remote-api.ts`](../../src/shared/lan-remote-api.ts)：`LanRemoteManager`、`LanServer` 与共享契约中的局域网入口、链接配对及设备身份边界。
- [`package.json`](../../package.json)、[既有 Orca 许可声明](../../licenses/orca-MIT.txt)。

[o-intro]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/index.mdx
[o-readme]: https://github.com/stablyai/orca/blob/main/README.md
[o-nav]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/meta.json
[o-worktrees]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/model/worktrees.mdx
[o-mobile]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/mobile.mdx
[o-design]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/browser/design-mode.mdx
[o-annotate]: https://github.com/stablyai/orca/blob/main/docs/site/content/docs/review/annotate-ai-diff.mdx
[o-package]: https://github.com/stablyai/orca/blob/main/package.json
[o-license]: https://github.com/stablyai/orca/blob/main/LICENSE
[o-meta]: https://api.github.com/repos/stablyai/orca
[o-release]: https://api.github.com/repos/stablyai/orca/releases/latest
[o-shots]: https://github.com/stablyai/orca/tree/main/docs/assets
[o-settings-doc]: https://orca.dev/docs/settings
[o-resource-manager-accounting]: https://github.com/stablyai/orca/pull/10821
[o-resource-manager-owner]: https://github.com/stablyai/orca/pull/44345
[o-resource-manager-status]: https://github.com/stablyai/orca/pull/1415
[p-files]: ../modules/files-editor.md
[p-terminal]: ../modules/terminal-commands.md
[p-git]: ../modules/git.md
[p-session]: ../modules/sessions-chat.md
[p-mobile]: ../modules/lan-remote.md
[p-workspace]: ../modules/workspace-tabs.md#浏览器批注
