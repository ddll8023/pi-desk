# Qoder

返回 [开源项目参考](README.md)。本文是外部项目的参考记录，不是本项目的模块文档。

Qoder 无公开源码，本文只依据官方文档记录产品形态与机制边界，不涉及实现质量判断，也不把其内部实现当作可复用代码。

## 基本信息

| 项 | 值 |
| --- | --- |
| 仓库 | 闭源 / 无公开仓库 |
| 官网 | [qoder.com](https://qoder.com/)；国内站 [qoder.com.cn](https://qoder.com.cn/) |
| 文档 | [docs.qoder.com](https://docs.qoder.com/) |
| 定位 | 面向真实软件开发的 agentic coding 产品族：理解任务与上下文、计划、调工具执行、验证并迭代到交付 |
| 主语言 / 默认分支 | 不适用（无公开仓库） |
| 最新 Release | 不适用（版本按产品线与安装包发布，见官方 Changelog） |
| Star / Fork / Issue | 不适用 |
| 分发形态 | 桌面应用安装包（macOS、Windows、Linux、HarmonyOS）、JetBrains 插件、命令行 `qodercli`、Agent SDK（TypeScript/Python/Java）、Cloud Agents HTTP 与多语言 SDK、QoderWake 软件与云电脑、手机 App 与 Web |

核实日期 2026-11-27。本机直连 `qoder.com` 时 TLS 握手失败，官网定位与产品线以可访问的 `docs.qoder.com` 文档与 `qoder.com.cn` 页面为依据；归属公司、客户端技术栈（是否 Electron 等）官方概览页未明示，均标注未核实。

## 许可证

无公开许可。Qoder 是商业闭源产品，按订阅与 Credits 计费，企业与团队档另售。本文不讨论许可条款，也不建议复用其代码。

## 技术栈

官方文档只披露到运行时职责层面：

| 层 | 组成 |
| --- | --- |
| Agent 运行时 | 同一套 Harness 对外以三种形态暴露：桌面/IDE 内的 Agent 任务、`qodercli`、以及 Agent SDK（官方表述为「把 Qoder 产品族背后的 Harness 以 SDK 形式开放」） |
| 模型接入 | 内置模型分档（tier）与具体模型可选，桌面与 CLI 支持自定义模型（BYOK）；图像与视频生成当前不支持 BYOK |
| 计费 | Credits 计量，按模型档位倍率与订阅档结算；Cloud Agents 与企业空间各自结算 |
| 桌面外壳 | 四平台安装包（含 HarmonyOS）；内部框架未核实 |
| 云侧 | Cloud Agents 托管沙箱（容器、网络策略、预装包）、SSE 事件流、Vaults 密钥注入 |

## 能力清单

按官方文档分组，不合并其分组。

| 分组 | 能力 |
| --- | --- |
| Qoder（桌面任务工作区） | Coding/General 两种模式、工作区与文件夹分组、任务管理、My Attention、Plan（先出可评审计划）、Goal（可验证目标 + 最大轮次）、Task monitor 与 recap、上下文占用与压缩、内置浏览器、文件浏览与 Markdown 源码/预览、Review & commit、Canvas、Terminal 与 Access permissions、Computer Use（AppShot、桌面控制、录制回放）、本地工作区与 Worktree、SSH 工作区、WSL 工作区、连接同局域网/同账号的另一台电脑、Remote control（手机、浏览器、另一台电脑）、Automations（定时 + Run history）、Sites、Office 插件（Word/Excel/PPT）、Repo Wiki、Knowledge Cards、Knowledge Base、Memory（全局与项目）、Code security 渐进扫描、Better Harness、Qoder Assistant、语音输入、App snapshots、Data import |
| 扩展与协作（桌面） | Skills（市场与本地）、Commands、Plugins、Connectors（市场集成与自定义 MCP）、Hooks、Agent（自定义 instructions、模型、权限、扩展；本地或云端）、Agent Team（团长 + 1–4 名成员，协作指令，成员权限请求在团长会话内审批）、Projects 与 Discussions（团队与企业档，按 Issue 组织工作） |
| Qoder IDE | Ask/Agent 模式、NEXT 代码建议、Inline Chat、Experts Mode、Goal、Spec 驱动开发、Review & commit、Terminal 与沙箱、执行环境、对话管理、Quest 任务视图、Supabase 集成、Rules 与代码索引 |
| JetBrains 插件 | 代码建议、Ask、Agent、MCP、项目规则 |
| Qoder CLI | 交互、Plan、Goal、定时任务、`/loop`、Headless 与 CI、Worktree 并行、后台 Agent 与 Subagent、跨会话消息、动态 workflows、会话管理与回滚、用量查询、Insights、内置 slash 命令/Subagent/Skill/Workflow、Memory（`AGENTS.md` 静态记忆与 Auto-Memory）、Knowledge Base、MCP、Skills、Plugins、Hooks、Commands、权限、安全扫描、输出风格、Vim 与语音、ACP、Cloud mode、Qoder Action（GitHub） |
| Agent SDK | 把会话、工具、上下文、权限、记忆嵌入自有应用；流式输出、审批与用户输入、会话控制、外部会话存储、文件检查点与回退、系统提示替换、MCP/Subagent/Skills/Plugins、权限策略、安全扫描、Hooks、模型策略、成本与用量 |
| Cloud Agents | 托管 Agent 定义（版本化）、Environments（容器/网络/依赖、挂载自有 OSS）、Sessions 与 SSE 事件、Outcomes 验收评估、Vaults、多 Agent 编排（coordinator + 子 Agent + Advisor）、Memory Stores、Dreams、GitHub 仓库挂载、Webhook 与 A2A、Forward 渠道消息集成、Python/TypeScript/Go/Java SDK |
| QoderWake | 数字员工（Waker）与 Group、任务板、@Waker 接入 IM、Autonomous Work（定时/事件/API）、WakerFlow 多阶段编排、知识库、Memory、录制学习转 Skill、个人头像、云电脑、CLI |
| Mobile & Web | 手机 App 与 Web 的远程控制、云任务；另有 AI 眼镜端入口 |
| Enterprise | 初创与企业档开通、成员与角色、用户组与计费组、安全、采购与账单、OpenAPI |

## 与本项目的对照

总体：实质重合集中在「桌面 Agent 工作区 + 编码工具链 + 扩展体系」，部分重合集中在执行位置、移动端与回滚；对方独有集中在云端托管执行、SDK 化、计划/目标驱动、自动化与知识层。闭源产品只做到官方文档可证实的机制粒度，未读取实现的能力不参与「谁更好」的判断。

### 实质重合

| 本项目能力 | 对方对应 | 关键差异 |
| --- | --- | --- |
| 会话与聊天（SDK 宿主执行、有界投影、历史由 SDK 管理） | 桌面 Coding/General 任务 | 本项目会话由独立 SDK 宿主进程承载，历史落在产品 agent 目录；Qoder 任务按工作区或文件夹分组，创建时先选执行位置与访问模式，任务概览另带 recap 与 My Attention |
| 终端（独立终端守护进程持 PTY、画面恢复与流控、快捷命令） | Terminal 与 Access permissions | 本项目终端与 Agent 会话解耦，可常驻、可继续接收输出并由页面确认恢复；Qoder 终端挂在任务内，命令是否直跑由权限模式决定，需审批的操作另行列出 |
| 文件树、编辑与预览（CodeMirror/Tiptap、Markdown、表格、PDF/DOCX） | 文件浏览与编辑、Markdown 源码/预览 | 本项目文件与编辑是独立标签域，写入经主进程复核项目、工作区、相对路径与磁盘基线；Qoder 文件面板服务于当前任务，编辑与保存状态在页面内展示 |
| 内置浏览器（元素与标注复制） | 内置浏览器与 Browser Agent | 本项目浏览器由受限 webview 承载，可分别复制元素摘要和带说明的标注图片；Qoder 浏览器为任务旁的标签页，用于导航、提取与保留视觉证据 |
| Skills（随包/产品/共享/项目四来源 + 门禁登记与加载证据） | Skills（市场、本地、创建与上传） | 本项目在技能清单之外多一层门禁：登记选择与正文加载证据，未登记不放行；Qoder 是市场分发与本地发现，无等价的证据门禁说明 |
| MCP | Connectors（市场集成与自定义 MCP 服务器） | 本项目 MCP 由设置页配置与探测，连接动作显式；Qoder 把市场集成与自定义 MCP 服务器收在同一入口 |
| 用户级全局记忆（跨项目库、约定与近况注入、画像与风格、写入闸门） | Memory（设备级全局与项目两类目录，可分别开关） | 本项目记忆是独立 SQLite 库，跨项目共用，写入有闸门、读取有预算与降级说明；Qoder 记忆是设备上的文件目录，用户可以查看、清空，没有公开的写入审批或检索机制说明 |
| 专家与专家团（定义双来源合并、会话绑定与角色段注入、团长 + 成员、任务账本、派活验收） | Agent 与 Agent Team | 本项目团队有成员会话、任务账本与验收/打回上限，成员会话按根会话派生；Qoder 团队是团长 + 1–4 名成员的协作配置，成员权限请求回到团长会话里审批，公开文档未描述任务账本与打回机制（未核实） |
| 子代理委派（独立子进程、四类入口、批内并行、写入范围强制） | CLI 侧 Subagent、后台 Agent、并行任务 | 本项目子代理固定四类入口，能力由 `--tools` 白名单收窄，写入范围在子进程内强制；Qoder 的并行靠 Worktree 隔离与后台任务，桌面侧未公开同等的写入范围约束 |
| 用量统计（会话用量、跨会话 Token、账户额度） | Credits 计费、CLI 用量查询、Cloud Agents 账单 | 本项目统计 Token 与账户额度，供本地查看；Qoder 以 Credits 结算，模型档位有倍率，桌面与云端分别计费 |

### 部分重合

| 本项目能力 | 对方对应 | 差异 |
| --- | --- | --- |
| 手机访问（局域网 HTTP + 二维码 + Cookie 设备身份，手机页不提供文件/终端/设置） | Remote control（手机 App、Web、另一台电脑）与移动端云任务 | 本项目在同一局域网内自动定位地址端口，扫码即登记设备，无需账号或中继；Qoder 走账号体系与设备连接，任务留在原执行设备上 |
| 任务工作区隔离（物理工作树 + 临时分支 + 依赖软链与清理） | Worktree、SSH 工作区、WSL 工作区、Cloud 执行位置 | 本项目隔离只覆盖本地仓库；Qoder 把执行位置扩到远程服务器、WSL 与云端沙箱，本地隔离规则未公开同等细节 |
| 提交式轮次快照服务 | CLI 的 Undo 与 Restore、SDK 的文件检查点与回退 | 本项目以提交式快照记录轮次；Qoder 的回退按文件检查点粒度，桌面与 SDK 两端都有入口，具体一致性保证未核实 |
| 自定义供应商与模型接入（供应商条目、认证、默认模型） | 模型分档与自定义模型（BYOK） | 本项目以供应商条目自由接入；Qoder 以内置分档为主，BYOK 覆盖范围按产品与能力受限（图像与视频生成不支持 BYOK） |
| 执行模式（标准／快速，按模式裁剪技能与记忆工具） | Plan 与 Goal 两种工作方式 | 本项目执行模式是能力裁剪档位；Qoder 的 Plan 产出可评审计划、Goal 以可验证结果与轮次上限迭代，是任务编排状态机 |

### 无对应

| 本项目能力 | 说明 |
| --- | --- |
| Skill 门禁（登记清单、必读引用核对、系统提示注入、失效条件） | 对方文档只提供技能市场与本地发现，无等价的登记与加载证据机制 |
| 会话内卡片（专家草案、团队草案、交付汇总、记忆候选） | 对方以设置页与对话指令完成同类配置，没有对话内可编辑并一次落地的结构化卡片 |
| 记忆写入闸门、画像与语气风格取样、月度回顾 | 对方记忆是可查看的目录与开关，未公开写入审批、画像或风格资产机制 |
| 随包资源指纹校验、Pi 运行时安装与指针修复、扩展更新 | 对方为云端分发的商业产品，不涉及本地运行时装配与资源一致性校验 |
| 局域网免配置扫码直连（无账号、无中继） | 对方远程访问依赖账号与设备连接 |

### 对方独有

| 类别 | 能力 |
| --- | --- |
| 任务编排 | Plan（可评审计划）、Goal（可验证目标 + 最大轮次）、Task recap、Automations（定时 + Run history，本地与云端）、Context 占用分解与压缩 |
| 云端与 SDK | Cloud Agents（托管沙箱、Outcomes 验收、Vaults、多 Agent 编排、Memory Stores、Webhook/A2A、多语言 SDK）、Agent SDK（把运行时嵌入自有应用，含文件检查点与系统提示替换）、CLI headless 与 CI、ACP、Qoder Action |
| 数字员工 | QoderWake（Waker 与 Group、任务板、@Waker 接 IM、Autonomous Work、WakerFlow、录制学习转 Skill、云电脑） |
| 知识层 | Repo Wiki、Knowledge Cards、Knowledge Base、代码索引、Rules |
| 桌面工具面 | Canvas（可视化面板与批注分享）、Computer Use（AppShot、桌面控制、录制回放）、Sites（建站与托管）、Office 插件（Word/Excel/PPT）、语音输入、Desktop Pet、Code security 扫描、Data import |
| 执行位置 | SSH 工作区、WSL 工作区、云端执行、连接局域网或同账号的另一台电脑 |
| 协作与治理 | Projects 与 Discussions（按 Issue 组织、可指派 Agent）、企业档成员角色与计费组、审计与策略、OpenAPI |
| 多形态 | Qoder IDE、JetBrains 插件（NEXT 编辑建议、Inline Chat、Experts Mode）、AI 眼镜端 |

对方做得不理想、不宜照搬的部分：

- 同一厂商的多条产品线各自保存会话历史与记忆：官方说明 Qoder 与 Qoder IDE 的「对话历史与记忆分别存储、互不替换」，需要靠 Data import 人工搬运；这不是可借鉴的形态。
- 成本可预期性弱：模型档位、倍率与档位下线在同一文档站内反复调整（多条 release note），对使用者是持续的成本波动来源。

## 可借鉴方向

借鉴只指功能方向与产品形态；对方闭源，不参考其实现。

| 方向 | 可行性 | 说明 |
| --- | --- | --- |
| 报告型产出（Canvas 式面板：把检查结论渲染成分区块、可批注、可分享的视图） | 中 | 本项目已有 Markdown/表格/HTML 预览与浏览器标签，但缺一层「结构化结论 → 面板」的渲染契约；需新增渲染模板与写入路径，不涉及新依赖 |
| Plan 与 Goal 的状态机（可评审计划、可验证结束条件、轮次上限） | 低 | 需要任务编排与多轮自动续跑，与当前「一次请求一次运行」的会话模型差异大，属独立产品级设计 |
| Automations 的准入约束（只有「无需人工澄清即可完成」的任务才允许定时）与 Run history | 低 | 需定时调度、运行记录与失败处置；本项目 2026-11-27 已整体删除工作流模块，不宜以外部形态重新引入 |
| Agent Team 的成员权限请求回到团长会话审批 | 中 | 本项目团队已有任务账本与验收，缺的是成员侧审批请求的统一呈现；复用现有团队面板与事件通道即可，不新增进程 |
| 移动端「任务留在原执行设备、只做接入」的定位 | 高 | 与本项目手机访问的既有边界一致，可作为边界说明的对照依据，不需要新增能力 |

## 信息来源

- 文档索引与分组：`https://docs.qoder.com/llms.txt`（2026-11-27 读取）
- 产品族与定位：`https://docs.qoder.com/product-series/what-is-qoder.md`、`https://docs.qoder.com/qoder/overview.md`
- 桌面能力：`qoder/new-task.md`、`qoder/task-monitor.md`、`qoder/plan-driven.md`、`qoder/goal-driven.md`、`qoder/terminal-and-sandbox.md`、`qoder/browser.md`、`qoder/computer-use.md`、`qoder/execution-environments.md`、`qoder/remote-control.md`、`qoder/automations.md`、`qoder/repo-wiki.md`、`qoder/knowledge-cards.md`、`qoder/memory.md`、`qoder/skills.md`、`qoder/better-harness.md`（同一路径前缀 `https://docs.qoder.com/`）
- 扩展与协作：`qoder/custom-agents.md`、`qoder/custom-agent-teams.md`、`qoder/projects.md`
- CLI：`cli/overview.md`、`cli/built-ins.md`、`cli/memory.md`、`cli/parallel-tasks.md`
- SDK 与云：`cli/sdk/overview.md`、`cloud-agents/overview.md`
- 国内站可达性：`https://qoder.com.cn/`（HTTP 200，2026-11-27）
- 本项目侧事实：`docs/项目结构文档.md`（业务模块索引、状态与存储边界）、`docs/modules/preferences.md`（偏好与插件分节）、`docs/modules/sessions-chat.md`（输入坞与图片标注）、`docs/modules/memory.md`
