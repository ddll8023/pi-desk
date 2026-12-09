# T3 Code

返回 [开源项目参考](README.md)。本文是外部产品的参考记录，不是本项目的模块文档。

## 基本信息

| 项 | 值 |
| --- | --- |
| 产品 | T3 Code——T3 Tools Inc. 的 coding agent 控制面，官方描述「The open-source control plane for coding agents.」 |
| 仓库 | [pingdotgg/t3code](https://github.com/pingdotgg/t3code)，MIT，TypeScript，pnpm monorepo（`apps/*` + `packages/*`） |
| 官网 | [t3.codes](https://t3.codes)；Web 端 [app.t3.codes](https://app.t3.codes) |
| 文档 | 仓库内 `docs/`（用户指南 `docs/user/`、内部设计 `docs/internals/`、运维 `docs/operations/`），由 `apps/docs` 发布到 `t3.codes/docs` |
| 定位 | 驱动机器上**已安装并登录**的 agent CLI（Claude Code、Codex、OpenCode、Grok Build、Antigravity、Kiro、Pi、Muse Code、fx、任意 ACP agent），用自己的订阅或 API Key；不转售 token |
| 形态 | Electron 桌面（macOS arm64/x64、Windows x64/arm64、Linux x64/arm64；dmg、zip、tar.gz、deb、AppImage、nsis）、`t3` CLI（`install.sh` / `install.ps1` / `npx t3@latest`）、iOS、Android、Web |
| 版本快照 | 稳定 `v0.1.15`（2026-12-08T03:12Z）；nightly `v0.1.16-nightly.20261208.5941`（同日 22:49Z）；`apps/server` 包名 `t3`，bin `t3` |
| 统计快照 | 93,551 Star / 16,001 Fork / 4,597 未关闭 Issue（含 PR）；主语言 TypeScript；默认分支 `main`；仓库建于 2026-02-08 |
| 工程链 | 根 `engines` Node 26.14.0、`packageManager` pnpm 12.26.0（服务端另声明 `^22.16 \|\| ^23.11 \|\| >=24.10`）、vite-plus、knip、oxlint、Effect TS |

形态、版本与统计核实于 2026-12-09，仅为快照。`open_issues_count` 含未关闭 Issue 与 PR。

## 许可与来源性质

- 根 `LICENSE` 为 MIT（实读文件），版权行 Copyright (c) 2026 T3 Tools Inc.，正文为标准 MIT，无附加条件、未声明按目录独立许可的例外。GitHub API `license` 字段同为 MIT，与根文件一致，**无冲突**。
- 商标与品牌不在源码许可内：README「Trademarks and forks」明确 MIT **只**适用于源码，不授予 T3 Code 名称、文字标识、logo、应用图标与商业外观；fork 或再分发须替换品牌，并明示非官方、无关联。`TRADEMARK.md` 存在（README 指向它），本记录未读取该文件正文。
- 子目录内的独立 `LICENSE` 属**随包第三方组件**，不是 T3 自有代码的许可例外（抽查实读）：`native/libghostty-vt/LICENSE`（MIT，Ghostty contributors）、`apps/web/src/components/files/office/LICENSE.opencode`（MIT，opencode）、`apps/mobile/modules/t3-highlights/Vendor/simde/LICENSE`（MIT，Evan Nemerson）、`apps/mobile/**/THIRD_PARTY_NOTICES.md` 与 `third-party-licenses/spdx/` 下的 SPDX 文本。
- 仓库内 `.repos/` 为两个外部参考仓库快照（`effect`、`alchemy-effect`，由 `sync:repos` 脚本同步），各带自身 `LICENSE`，不属于 T3 自有代码。
- 复用结论：第一方代码可按 MIT 使用、修改、再分发（保留版权与许可声明、替换品牌）；账号体系（T3 Connect、T3 Chat 额度）、App Store 与 Play 分发、官方商标不在许可授予范围。中继服务端代码在仓库内（`infra/relay`，含 Postgres 迁移），其自建部署文档未核实。

## 技术栈

| 层 | 组成 |
| --- | --- |
| 服务端（`apps/server`，包名 `t3`） | Effect 生态（`effect`、`@effect/platform-node`、`effect-acp`、`effect-codex-app-server`）；编排 `orchestration-v2`（Orchestrator 只决策事件、EventSink 单事务提交事件与投影、EffectWorker 提交后跑副作用）；`node-pty`、`playwright-core`、`transcribe-cpp`、`koffi`/`ffi-rs`、`zod`；各 agent SDK（`@anthropic-ai/claude-agent-sdk`、`@cursor/sdk`、`@muse-code/sdk`、`@opencode-ai/sdk`） |
| 契约与客户端运行时 | `packages/contracts`（版本化线协议，订阅只下发客户端需要的状态）、`packages/client-runtime`（连接管理与域状态，Web/桌面/移动共用）、`packages/provider-core`（`ProviderAdapter` 能力与权限边界） |
| Provider 与集成适配 | `packages/provider-{claude,codex,pi,opencode,cursor,kiro,muse,fx,acp,acp-registry}`；`source-control-{github,gitlab,forgejo,bitbucket,azure-devops,gitcafe,tanstack-source,cursor-origin}`；`issue-tracker-{linear,jira}`；`ssh`、`tailscale`、`secret-provider-onepassword` |
| 前端（`apps/web`） | React + TanStack Router + TipTap + Tailwind 4 + zustand + `@base-ui/react`；Clerk 登录；`pdfjs-dist`、`betteroffice` docx/pptx/xlsx 预览；`@pierre/diffs`、`@pierre/trees` |
| 桌面（`apps/desktop`） | Electron 44.10 + electron-builder/electron-updater；Clerk + WebAuthn；`@napi-rs/keyring`；`playwright-core`；Linux 走 `dbus-next` |
| 移动（`apps/mobile`） | Expo 58 + React Native 0.88 + Nitro Modules 自研原生模块（`t3-terminal`、`t3-highlights`、`t3-source-text`、`t3-review-diff`）；`expo-notifications`、`expo-widgets` |
| 基础设施 | `infra/relay`（中继服务）、`native/resource-monitor`（Rust）、`third-party-licenses` 许可流水线 |

组件与能力的对应关系：**会话执行不在客户端**。服务端持有 provider 进程、终端、Git、检查点、持久状态与项目文件，客户端只经认证 RPC 取订阅式投影；桌面虽内置 server，渲染层仍守同一条边界。浏览器与会话历史同样归 host（Web 与移动流式串流 host 的无头 Chromium），只有桌面本地环境的标签在本地渲染。

## 能力清单

按官方用户指南（`docs/user/README.md`）的分组记录，不自创分类。

| 分组 | 能力要点 |
| --- | --- |
| 入门与安装（Getting started） | 桌面/`t3` CLI/移动端安装与 provider 准备（各 agent 登录方式在 host 上完成）；Welcome 首启页可导入既有 Claude、Codex、Pi 会话；FAQ；V1→V2 数据库迁移与恢复备份 |
| 日常会话（Everyday workflow） | Threads（scratch 无项目线程、置顶、settle、snooze、归档、side chat）；Composer（附件、排队与 steer、`@` 线程与模型、`#` PR、`/goal`、stash、rewind）；权限四档 + push hook 逐次确认；Diffs（turn diff、未提交、分支比较、commits、内联审阅评论）；Source control（8 类托管 + Linear/Jira + PR 审阅指南 + stack + PR watch）；Activity log（Zen 模式、读屏播报）；子代理（T3 委派 + provider 原生）；portable handoffs（切 provider 时上下文迁移）；提问附件；终端 |
| 工作区工具与媒体 | 内置浏览器（preview tab、profile、viewport、元素选择器、批注、录屏、agent `preview_*` 工具、Take control）；浏览器登录态导入（Chrome/Safari/Firefox/Zen/Helium）；macOS 默认浏览器；Devices（iOS 模拟器、Android 模拟器、真机、SSH device host、Simlock 池）；HTML 视觉回复与 MCP Apps；SnapShots（窗口截取 + 无障碍文本进草稿）；语音输入（本机/环境/云端 STT + 转写清理）；prompt links |
| 项目、自动化与定制 | 设置与项目覆盖（作用域继承、worktree 清理、定时任务、webhook）；`t3.json` 仓库内配置与 setup/dev/settle 脚本；多仓库项目（外部目录、submodule、自定义 worktree 布局）；Workflows（Labs，durable TypeScript 多阶段）；文本生成模型（标题、提交信息、PR 描述、语音清理）；MCP 与技能隐藏；外观主题（内置 + 自定义调色板/CSS/背景图）；custom frontends；keybindings + 键盘焦点导航 |
| Providers | Codex（ChatGPT 登录、多账号 shadow-home、图像生成、异步提问）；Claude（多账号 `CLAUDE_CONFIG_DIR`、idle 压缩、技能、MCP OAuth、Claude in Chrome、OpenRouter）；Grok Build；Antigravity（托管运行时、Google/Vertex 登录）；OpenCode 1.x/2.x；Kiro；Pi（0.84.3+，模型/思考档/serviceTiers、原生会话、扩展对话框、技能）；Muse Code；fx；ACP（Registry 与本地命令，严格按 ACP 规范） |
| 远程、移动与集成 | 远程访问（T3 Connect 中继、LAN/Tailscale 配对、桌面托管 SSH、多路由自动择优、负载均衡、linked environments、「Continue on another machine」）；T3 Connect 排障；移动推送（iOS Live Activities/widgets、Android Live Updates）；guest links（无账号可读的实时线程）；外部 agent 经 MCP 接入 + `t3 thread` 宿主脚本；Secrets（1Password CLI 引用 / service account / Connect） |
| 运维与治理 | 后台服务（`service.env`、Linux OOM 保护、`t3 doctor`）；更新（Stable/Nightly、provider 更新、重启续跑）；用量与限额（token/成本/订阅配额池）；维护与诊断（`t3 trace`、诊断 UI、keep awake）；`t3` CLI 全量；遥测与 OTLP 导出；triage（让 agent 调查自身 bug）；托管策略（机器级 JSON、macOS profile、Windows GPO/注册表）；应用内第三方许可查看 |

## 与本项目的对照

总体结论：**7 项实质重合、8 项部分重合、本项目独有 7 类、对方独有 13 类**。对照基准是 pi-desk 当前内置产品能力；对方侧依据仓库 README 与官方文档 17 份（用户指南 13 份、内部设计 2 份、仓库与文档索引 2 份）、仓库文件与元数据，其中 `packages/provider-pi` 适配器只读了片段，`orchestration-v2`、Web UI、移动端源码未读，未运行产品，因此不写实现质量排名。

最根本的差异是一条，其余都是它的推论：**对方是「harness 聚合器 + 独立 server」，本项目是「单一 harness 的深度产品化外壳」**。对方把执行权交给一台独立的 server 进程，用 10 个 provider 适配器把各家 agent CLI 的原生协议统一成一个能力接口；本项目把 Pi SDK 装进 Electron 的 SDK 宿主 utilityProcess，全部产品能力（专家段、门禁、记忆、团队、子代理）都装配在同一个 SDK 会话里。

### 实质重合

| 本项目能力 | 对方对应 | 关键差异 |
| --- | --- | --- |
| 会话线程与 Agent 执行（SDK 宿主 utilityProcess、流式投影、工具卡片、压缩、排队） | Threads + 服务端编排 | 执行归属不同：本项目每个会话一个宿主进程跑 Pi SDK，事件经主进程投影为有界分片；对方在 server 内做事件化编排（Orchestrator 无 I/O 决策、EffectSink 单事务、EffectWorker 提交后跑副作用），provider 适配器以子进程驱动 agent 原生协议（Pi 走 RPC、Codex 走 app-server、Claude 走 agent SDK、其余走 ACP）。历史权威也不同：本项目走 SDK JSONL 双路径（绑定宿主/日志解析宿主，同一套条目身份）；对方是 provider 原生会话 + 有界重放窗口，投影**不能**从日志重建。本项目多专家角色段与图片编号标注，对方多会话中切 provider/模型、跨 agent 委派与 portable handoff |
| 终端（独立守护进程持 PTY、画面快照恢复、退出后常驻、历史落盘） | 集成 host 终端 | 都是 `node-pty`。差异在进程归属与重启语义：本项目终端是独立守护进程（版本化端点 + token + 独占锁），页面重载只撤投递不杀 PTY，守护进程重启只恢复历史、不复活旧 shell；对方终端由 server 托管，随 server 生命周期与客户端远程即流式 |
| Git 工作区操作与差异（porcelain v2 状态、暂存/提交/拉取/推送/丢弃、历史与提交差异） | Source control + Diff pane | 本项目只做本地仓库闭环：主进程固定 git 参数，写操作过项目信任，提交前检查暂存区边界防子目录项目连带提交。对方在本地闭环之上叠了托管平台闭环（8 类 forge + Linear/Jira、PR 创建/审阅/合并/stack/watch、turn diff 排除 pull/merge 带入的文件） |
| 任务工作区隔离（`.pi/worktrees/<uuid>` + `pi/task-<uuid>` 分支 + 依赖软链接 + 合入与清理保护） | 每 thread 独立 worktree | 目标一致、载体不同：本项目快照是任务分支上的提交，合入终点是固定目标分支（支持 Squash），清理前阻断在途操作并要求确认关闭终端；对方检查点用**隐藏 Git ref**、不向用户分支添加提交，合入终点是 push + PR，且「provider 无法回滚会话时先拒 revert 再碰文件系统」 |
| 内置浏览器（webview 沙箱、按项目分区、元素选择、截图批注「交给对话」） | Built-in browser + agent 浏览器工具 | 本项目的浏览器是人类工具：主进程持有的固定选择脚本在隔离世界运行，采集有限 HTML 与计算样式，批注合并进草稿且不自动发送，不暴露任意脚本执行。对方是人类与 agent 共用同一实例：host 侧无头 Chromium（首次 ~120MB）、`preview_*` 工具（开标签、导航、点击、输入、无障碍快照、截图）、Take control 移交控制权、录屏与登录态导入 |
| 子代理委派（`delegate_subagent`、`tasks[]` 批内并行、四类任务画像、独立子进程、`--tools` 白名单、写守卫、单项取消） | 子代理与委派 | 隔离单位不同：本项目每次委派是一个 `--mode json` 子进程，能力由进程参数强制（工具白名单、关闭扩展/技能/MCP、不落盘会话），结果是有界快照，不可继续对话、不可递归、不下发 `bash`；对方 `delegate_task` 生成**完整子线程**（可指定别的 provider/模型、独立 worktree、linked machine），子线程有自己的 composer 与审批，权限不得超过父线程。另有一类 provider 原生子代理只回父线程 |
| 用量统计（会话 JSONL 增量扫描 + 索引落盘 + 渲染层聚合 + 近 53 周热力图 + 下钻） | Usage and limits | 数据源范围不同：本项目只扫本产品的 Pi 会话（含成员会话与子代理维度），额度侧只有 Codex 与 OpenCode Go 账户查询。对方扫 7 类 agent 的本地历史（按 agent 授权 usage access、默认保留 92 天），并叠加订阅配额池（跨环境去重同一账号、重置额度）、CLIProxyAPI hub 与 HTTP 配额源 |

### 部分重合

| 本项目能力 | 对方对应 | 差异 |
| --- | --- | --- |
| 模型供应商接入（`models.json` 自定义条目、认证辅助进程 JSONL、密钥哨兵、`/models` 探测、Codex/OpenCode Go 额度） | Providers（十类 agent 接入 + 会话内切模型） | 名字相同、对象不同：本项目接的是**模型端点**，对方接的是**已装好并登录的 agent 进程**；对方的模型目录来自各 provider 自己，本项目来自 Pi 的 provider 定义与认证。两边都不转售 token |
| MCP 接入（只读列举全局/项目配置、一次性探测、运行中会话登录/退出/重连、按专家许可集标停用） | MCP servers and skills | 本项目产品面只读（配置编辑不在桌面内），价值在「探测与运行中会话的登录动作」与专家范围收窄；对方是完整配置面（`${NAME}` 变量、secret store、OAuth client、Labs 的 MCP gateway）并注入自有 `t3-code` MCP 服务器让 agent 回调宿主工具——但文档明示 Pi 与 Muse Code **尚不支持**这批注入服务器 |
| 技能（四来源、输入坞预读、skill-guard 门禁） | Skills（`disabledSkills`） | 对方只提供「按名隐藏」一项，且仅 Claude、Codex、OpenCode 生效；本项目有来源清单、预读、加载证据门禁与执行模式裁剪 |
| 手机与远程访问（局域网 HTTP 直连、扫码自动登记、HttpOnly Cookie、撤销即断连、默认关闭） | Remote access（T3 Connect/LAN/Tailscale/SSH） | 形态与安全取舍不同：本项目是网页控制面 + 局域网直连，明示无传输加密、无公网中继、每次启动需显式开启；对方是原生 App + 账号级中继 + 多路由自动择优 + scoped token + guest link + linked environments（可带未推送提交迁移线程） |
| 权限与审批（Pi 自身审批 + Project Trust 资源信任 + 委派/写入守卫） | Permission modes（四档） | 本项目没有档位抽象，信任回答的是「能否加载/执行该项目资源」，不是工具权限；对方四档按 provider 原生能力映射，明文禁止「在 T3 侧自动应答以伪造 provider 不支持的档位」，不支持则降级为 Supervised，且子代理不得越父。两者作用对象不同，不能互换 |
| 回退与检查点（按官方条目身份建新分支、多分支归档、轮次提交式快照） | Rewind + 检查点 + portable handoff | 本项目回退只回退会话消息，代码侧硬重置尚未贯通；对方把会话回退与工作区回退绑成一次操作、以隐藏 ref 存快照，并在 provider 无法回滚会话时先拒绝，切 provider 时用 portable handoff 迁移上下文 |
| 文件浏览与编辑（CodeMirror 源码编辑、Tiptap Markdown、表格读写、PDF/DOCX/DOC 预览、冲突检测原子写） | Workspace files + Diff pane | 本项目偏「可编辑的工作区」：完整源码与富文本编辑、表格排序筛选、按磁盘基线判冲突；对方偏「可读的审阅面」：代码/JSON 高亮、Markdown/HTML/CSV 渲染、PDF、ZIP 浏览、内联审阅评论，工作区外只读，远程写需 `filesystem:write` scope |
| 主题与外观（主题、界面字号 12–20px、布局） | Appearance and themes | 对方多自定义调色板/CSS/背景图、环境级主题与 LaTeX；本项目多界面字号与面板布局记忆 |

### 本项目独有

| 能力 | 说明 |
| --- | --- |
| 专家与专家团 | 会话级角色绑定 + 技能/MCP/工具三维能力范围（默认基线 + 收窄）+ 写入范围守卫；专家团为团长调度 + 成员独立会话 + 共享任务账本与派活验收。对方无会话角色层，最接近的是 provider 原生 agent 自定义与子线程，不构成「角色 + 能力收窄 + 账本」 |
| skill-guard 加载门禁 | 登记执行技能与必读引用，按真实上下文核对全文覆盖，修改类工具执行前阻断，沿用作废条件明确（版本、技术栈族、分支切换、压缩） |
| `present_card` 会话内卡片 | 宿主枚举卡片类型 + 动作白名单（专家/团队草案、记忆候选、复制），候选由用户勾改后经既有通道落地 |
| 服务端记忆库 | 四段常驻背景注入（适用画像、语气风格、常驻约定、项目近况）+ 注入审计条目 + 记忆候选卡片 + `memory_reinforce` 有用性标注（只影响检索排序） |
| 执行模式两档 | 标准/快速由偏好持久化并下发宿主，快速档裁剪用户级 Skill 与记忆工具组，属能力面收缩 |
| 图片编号标注与整图说明 | 编号与说明双向定位、说明不拼入提示词而走独立附属消息、历史投影按原图顺序还原 |
| 局域网扫码免确认直连 | 扫码自动登记设备（设备名由服务端识别，无需填写或确认），撤销即断连；对方即使只走局域网也要 pairing link / QR 与设备审批 |

### 对方独有

| 类别 | 能力 |
| --- | --- |
| 账号级远程与多机编排 | T3 Connect 中继（免费 3 台、Pro 10、Premier 100）+ 多路由自动择优与回退 + 桌面托管 SSH（下载运行时到 `~/.t3/runtime`）+ linked environments（单向/双向、30 天不活跃过期）+「Continue on another machine」（带未推送提交与未提交改动，>50MB 要求先 push） |
| 原生移动端 | iOS/Android App、推送、Live Activities/widgets、离线可读的 PR 缓存 |
| 托管平台闭环 | GitHub/GitLab/Forgejo/Gitea/Bitbucket/Azure DevOps/GitCafe/Cursor Origin/TanStack（beta）+ Linear/Jira + PR 创建/审阅/合并/stack/review guide/PR watch（2 分钟轮询唤醒）+ Issues 浏览与流转 |
| 工作流与定时 | Workflows（durable TypeScript 多阶段、步骤检查点、调度/webhook/issue-PR 触发、`ask` 人工审批、并发池、版本共存）+ scheduled tasks + webhook 去重与限流 + 跨机「Needs you」队列 |
| 设备与模拟器 | Devices：iOS Simulator、Android Emulator、真机、SSH device host、Simlock 池 |
| 桌面媒体能力 | SnapShots（窗口截取 + 无障碍文本进草稿）、语音输入（本机/环境/云端 STT + 转写清理）、HTML 视觉回复（沙箱渲染 + 无头 Chromium 预览）、MCP Apps 交互面板 |
| 外部 agent 接入口 | MCP server 端点（`https://<env>/mcp`，OAuth）+ `t3 thread` 宿主脚本（`start/send/show/list`）+ MCP Events webhook（租约与缓冲上限）；只读与「最高到授权档位」两档授权 |
| 秘密管理 | secret store + 1Password 三种接入（CLI 引用、service account、Connect）+ agent 在私有卡片里要 key |
| 企业治理 | 托管策略（机器级 JSON、macOS profile、Windows GPO/注册表）、权限档位封顶、webhook 禁用、遥测退出与 OTLP 导出 |
| 多形态与命令行 | `t3` CLI 全量（`up`/`serve`/`pair`/`auth`/`workflow`/`thread`/`browser`/`doctor`/`trace`）、后台服务（`service.env`、OOM 保护）、custom frontends（热重载工作树）、`keybindings.json` + 键盘焦点导航、i18n、macOS 默认浏览器 |
| 项目组织 | 多仓库项目（含外部目录、submodule、自定义 worktree 布局）、`t3.json` 仓库内配置与 setup/dev/settle 脚本、scratch thread（无项目线程） |
| 多 harness 混用 | 十类 provider、会话中切模型/切 provider、跨 agent 委派、portable handoffs、provider 实例按账号隔离（同 driver 双账号不共享可变状态）、内置 model manifest 支持离线启动 |
| 配额与用量源 | 订阅配额池（跨环境去重同一账号）、重置额度兑换、CLIProxyAPI hub、HTTP 配额源、自定义模型价格与模型映射 |

形态对比（两侧运行形态可比，故列出；不做优劣评分）：

| 维度 | 本项目 | 对方 |
| --- | --- | --- |
| 桌面外壳 | Electron 44 | Electron 44 |
| 前端 | Vue 3 + Pinia + Tailwind 4 | React + TanStack Router + Tailwind 4（`apps/web` 为主；桌面另打包渲染层，复用 `client-runtime` 与契约，组件复用范围未核实） |
| 执行宿主 | Electron 内 SDK 宿主 utilityProcess + Pi SDK | 独立 server 进程 + 10 个 provider 适配器（子进程驱动原生协议） |
| 移动端 | 局域网网页（`src/lan-mobile/`） | Expo 原生 App（iOS/Android） |
| 账号体系 | 无 | Clerk + T3 Connect / T3 Chat |
| 存储 | `desktop-config.json` + 产品 agent 目录 | `<t3-home>/userdata/settings.json` + 数据库 + provider 原生会话 |

## 可借鉴方向

借鉴范围只指功能方向与产品形态，不参考对方实现代码；技术方案回到依赖自身的文档。

| 方向 | 可行性 | 说明 |
| --- | --- | --- |
| 检查点改用隐藏 Git ref | 高 | 现有 `src/main/git/git-command.ts` 固定参数执行即可覆盖，需新增 ref 命名空间与「revert 前先确认会话能回退」的顺序约束；不引入新组件。前提是先补齐轮次快照的代码硬重置链路，否则只是多一份用不上的快照 |
| 能力声明驱动 UI 降级 | 高 | 本项目模型目录已有能力字段，缺的是把 fork/rollback/steer/子代理按 capability 声明、缺失即隐藏或降级，而不是按名称分支；纯前端与契约改动 |
| 浏览器批注改为输入坞内联上下文 chip | 高 | 现有批注契约与草稿合并链已具备（`src/shared/browser-api.ts`、`mergeBrowserAnnotation`），改交付形态与渲染即可，无新依赖 |
| 「提交后副作用」与轮次完成分离 | 中 | 需在运行注册表之外引入事件 + outbox + 恢复语义（对方口径：命令受理只意味着意图已提交，不等于检查点完成；恢复时 retire 而非重放）。影响主进程编排、存储与投影，属架构级改动 |
| agent 浏览器工具集与控制权移交 | 中 | 当前 webview 只有主进程固定选择脚本，需新增受控脚本白名单或引入 `playwright-core`/CDP，并定义 tab 归属与 Take control 语义；影响打包体积与跨平台行为验证 |
| SnapShots（窗口截取 + 无障碍文本） | 中 | Electron `desktopCapturer` + 平台无障碍 API；须按本项目既有约束放入隔离子进程，不进主进程顶层导入 |
| 语音输入（本机 STT） | 中 | 需模型与推理二进制（对方用 `transcribe-cpp`）、麦克风权限与首次下载流程，影响安装体积与首次体验 |
| 托管平台集成（先单一平台） | 中 | 需 forge 适配层 + 凭据面 + 失败降级；建议先做 GitHub 单一适配验证契约，再按 adapter 扩展，避免一次引入八类 |
| 多路由远程与账号中继 | 低 | 与「局域网直连、明示无加密无中继」的现有取舍冲突，需账号体系、中继服务、传输加密与分发，属独立产品级设计 |
| Durable workflows | 低 | 需调度器、步骤检查点、人工审批与恢复语义，与现有会话模型差异大 |

不建议照搬：T3 Connect「登录同一账号即自动接入全部环境」的默认行为（与本项目设备登记 + 显式开启的边界相反）；guest link（无账号即可读实时线程）；以 **Full access 为默认档**的默认值（本项目信任语义只覆盖项目资源，若引入档位需重新定义默认值）；十类 provider 适配层（本项目只有 Pi 一个 harness，照搬等于引入与 Pi 并行的第二套执行边界与状态源）。

## 信息来源

### 对方官方资料

- 仓库与 README（定位、安装、许可与商标声明）：[github.com/pingdotgg/t3code](https://github.com/pingdotgg/t3code)
- LICENSE：[raw …/main/LICENSE](https://raw.githubusercontent.com/pingdotgg/t3code/main/LICENSE)（实读）
- 许可抽查：`native/libghostty-vt/LICENSE`、`apps/web/src/components/files/office/LICENSE.opencode`、`apps/mobile/modules/t3-highlights/Vendor/simde/LICENSE`（实读）
- 仓库元数据与发布：[api.github.com/repos/pingdotgg/t3code](https://api.github.com/repos/pingdotgg/t3code)、[releases](https://github.com/pingdotgg/t3code/releases)（核实 2026-12-09）
- 包描述：根 `package.json`、`apps/{server,web,desktop,mobile}/package.json`、`packages/provider-pi/package.json`
- 文档页（实读，2026-12-09）：`docs/README.md`、`docs/user/README.md`、`docs/internals/01_architecture.md`、`docs/internals/03_providers.md`、`docs/user/{providers-pi,browser,subagents,permission-modes,workflows,usage,remote-access,source-control,tools,outside-agents,html-renders,diffs}.md`
- 实现片段：`packages/provider-pi/src/server/adapter.ts`（进程启动、会话重启、回滚与 MCP 注入相关片段）

### 本项目事实出处

- 会话、投影、用量、卡片：`docs/modules/sessions-chat.md`；实现见 `src/main/sessions/`、`src/sdk-host/`、`src/main/usage/`
- 子代理：`docs/modules/sub-agent.md`；实现见 `src/sdk-host/sub-agent/delegation-extension.ts`、`write-guard.ts`
- 专家与专家团：`docs/modules/experts.md`；实现见 `src/sdk-host/{expert-role,expert-capability,team-*}.ts`
- 门禁：`docs/modules/skill-guard.md`；实现见 `resources/agent/extensions/skill-guard/`
- 记忆：`docs/modules/memory.md`；实现见 `src/main/memory/`、`src/sdk-host/memory/`
- 内置浏览器与工作区：`docs/modules/workspace-tabs.md`；实现见 `src/main/browser/element-picker.ts`、`src/renderer/src/browser/`
- Git 与任务工作区：`docs/modules/git.md`；实现见 `src/main/git/worktree-service.ts`、`turn-snapshot-service.ts`
- 终端：`docs/modules/terminal-commands.md`；实现见 `src/terminal-daemon/`
- 手机访问：`docs/modules/lan-remote.md`；实现见 `src/main/lan-remote/`、`src/lan-mobile/`
- 供应商与认证：`docs/modules/providers-auth.md`；实现见 `src/main/providers/`、`src/auth-helper/`
- MCP：`docs/modules/resources-mcp.md`；实现见 `src/main/resources/mcp-*.ts`、`src/shared-process/mcp-session-config.ts`
- 执行模式与偏好：`docs/modules/preferences.md`；实现见 `src/shared/preferences-api.ts`、`src/main/config/desktop-config-store.ts`
- 项目与信任：`docs/modules/projects-trust.md`；实现见 `src/main/trust/trust-manager.ts`、`guards.ts`
