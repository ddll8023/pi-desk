# Better Harness

返回 [开源项目参考](README.md)。本文是外部项目的参考记录，不是本项目的模块文档。

## 基本信息

| 项 | 值 |
| --- | --- |
| 仓库 | [`QoderAI/better-harness`](https://github.com/QoderAI/better-harness) |
| 官网 | [qoderai.github.io/better-harness](https://qoderai.github.io/better-harness/) |
| 文档 | [qoderai.github.io/better-harness/docs/introduction](https://qoderai.github.io/better-harness/docs/introduction) |
| 定位 | 跑在编码 Agent 宿主内的证据驱动审查工具：收集项目与会话证据，按五维 Agent Work Loop 评估，产出带证据边界的改进报告与最小修复方案 |
| 主语言（仓库统计） | JavaScript |
| 默认分支 | `main` |
| 最新 Release | 标签 `v0.7.0-alpha2`（预发布）；稳定标签 `v0.6.6`；npm `@qoder-ai/better-harness` 的 `latest` 为 `0.6.6`（2026-08-31 发布） |
| Star / Fork | 2486 / 211 |
| 未关闭 Issue | 14（GitHub `open_issues_count` 含未关闭 PR） |
| 分发形态 | npm 包 + 8 个宿主插件元数据根（Claude Code、Codex、Cursor、Qoder、Kimi、DSH、GitHub Copilot、Qwen）+ 仓库 `package.json` 内的 Pi 包清单；另有 Electron 桌面 Harness Studio |

以上数值核实于 2026-11-27，仅为快照。仓库创建 2026-07-21，最后推送 2026-11-11。Release 的具体发布日期因 GitHub API 限流未取到，标注未核实。

## 许可证

根目录 `LICENSE` 为 MIT（`Copyright (c) 2026 Qoder`），条款为标准 MIT：允许使用、复制、修改、合并、发布、再许可与销售，仅需保留版权与许可声明，无担保。

已核对各工作区子包的 `package.json`：`@qoder-ai/harness`、`@qoder-ai/harness-studio`、`@qoder-ai/better-harness-desktop` 均声明 `"license": "MIT"`，未发现根许可声明的例外目录，也未发现子目录独立专有许可。仓库 API 的 license 字段与根 `LICENSE` 一致（MIT），无冲突。

结论：包含桌面端与 npm 包在内，可按 MIT 复用，包括商用；引用实现时保留版权与许可声明。

## 技术栈

| 层 | 组成 |
| --- | --- |
| 核心运行时 | Node `>=22.20.0 <25.0.0`、npm workspaces 的 ESM monorepo；`@qoder-ai/harness` 提供 Harness as Code 的语法、IR、锁文件、执行、协议、`compare` 与 `experiment` 子路径，CLI 入口为 `scripts/better-harness.mjs`（薄门面，按 argv 数组分派到各能力目录） |
| 依赖 | 根包仅 `yaml`、`esbuild-wasm`、`@vscode/tree-sitter-wasm`；解析与高亮都用 WASM，不依赖本地编译 |
| 界面 | `@qoder-ai/harness-studio` 是 React 工作台（Radix、Shiki、`@pierre/diffs`、Phosphor 图标），以本地 server 形态运行；`harness-ui` 为共享视图层 |
| 桌面 | `@qoder-ai/better-harness-desktop` 用 Electron 44 + electron-builder 26 + Playwright；OXC、ACP、证据服务用 Rust，AgentReact linker 走 Go 的 esbuild 引擎（macOS 上另有 NSXPC 薄壳，Windows/Linux 保留 WASM linker） |
| 宿主适配 | 宿主差异集中在 `scripts/agent-customize/providers/`、`scripts/session-analysis/platforms/`、`scripts/host-support/profiles/` 与插件元数据根；README、安装步骤与证据能力按宿主分别声明 |

组件与能力的对应关系：`/better-harness` 技能只做编排，取证与渲染由 `scripts/` 下按能力命名的目录承担（`session-analysis`、`core-change-watch`、`harness-analysis`、`harness-component-snapshot`、`plugin-lifecycle`、`harness-doctor`），宿主外壳只负责暴露与打包。

## 能力清单

按官方分组呈现。

| 分组 | 能力 |
| --- | --- |
| Agent Work Loop 模型 | 五个维度：Task Understanding、Controlled Execution、Change Validation、Reliable Delivery、Learning Capture；每维三项检查，先给检查结果与有界证据引用，再给维度分 |
| 证据状态 | `Present`、`Wired`、`Exercised`、`Outcome-supported`、`Missing`、`Unobserved`、`Not applicable`；证据状态不是通过/失败，静态配置最多证明机制存在 |
| 评分边界 | 维度分上限由最高证据决定（`Missing/Unobserved/Not applicable` ≤59、`Present` ≤74、`Wired` ≤84、`Exercised` ≤94、`Outcome-supported` ≤100）；分数不代表通过标准，也不由发现数推导；Learning Capture 由 Agent 在 35–100 内自定 |
| 发现与修复 | 每条 finding 必须带已检查的缺口、有界影响、最小且对齐所有者的修复、验证路径；修复右侧有两条路由：Finding-bound Fix（锁定修复前报告后复评 `verified/partial/blocked`）与 Manual Direct Fix |
| 报告产出 | 自包含 HTML + 配对 Markdown + `findings.json`；Qoder 与 Cursor 走宿主原生 Canvas；报告含五维概览、优先级 findings、检测到的 Agent 资产与证据摘要；报告历史展示五维趋势 |
| 证据查看 | Harness Inspector：只读工作区内按 prompt、工具调用、commit 对齐的时间线，逐条给 Evidence Drawer 说明证据强度与局限 |
| 宿主适配 | Host Adapter Matrix 覆盖 Claude Code、Augment、Codex、Qoder、Cursor、Qwen Code、GitHub Copilot、Pi、Kimi Code、WorkBuddy、Grok 与 DeepSeek Harness；Pi 侧通过 `pi install <source>` 或 `pi -e <source>` 安装，`PI_CODING_AGENT_DIR` 指向 OMP 目录时读 OMP 会话 |
| 插件生命周期 | 只读检查：`better-harness plugin status --host all`、`plugin plan install|update|remove`、`plugin verify`、`doctor --platform all`；计划以类型化 argv 保存，工具本身不执行宿主变更 |
| Harness as Code | `harness-compare`、`harness-session-executor` 两个 bin，以及 `compare/verdict`、`experiment/evidence` 等子路径；`harness-component-snapshot` 提供版本化的只读项目组件快照与有界 diff |
| 工作流编排 | `/better-harness` 技能固定三步：收集每次授权 provider 的版本化证据包 → 三个独立只读证据代理并行（会话、项目、Agent 资产）→ 主代理统一分析出 findings；证据代理不得再委派，硬上限三个 |

## 与本项目的对照

总体：两者不在同一层。本项目是桌面 Agent 宿主（会话、终端、文件、Git、浏览器、专家与记忆），对方是装在宿主里的审查技能 + 证据工具链，因此只有三处部分重合，其余是「对方独有」或「本项目独有」。对照基准是本项目当前内置能力。

### 部分重合

| 本项目能力 | 对方对应 | 差异 |
| --- | --- | --- |
| 技能供给（随包、产品 agent 目录、共享目录与项目技能四个来源，清单由 `src/shared-process/skill-sources.ts` 统一计算） | Pi 包形式的 Skill（仓库 `package.json` 的 `pi.skills`/`pi.prompts` 清单） | 对方以单个 pi 包提供技能与提示词，装到哪里由宿主包管理器决定；本项目自持四个来源与随包资源清单，安装外部 pi 包还涉及资源清单与指纹校验，能否直接装入未核实 |
| 子代理委派（独立子进程、查询/调研/审查/文档四类入口、批内并行、`--tools` 白名单与写入范围强制） | 三个独立只读证据代理 + 主代理统一分析 | 对方的三代理是「取证隔离」：各代理只拿一个证据域，不互相可见，不得再委派，硬上限三个；本项目子代理是任务分派，能力与写入范围由白名单收窄，两者约束方向不同 |
| 会话历史与证据读取（历史由 SDK 管理，主进程持有投影与占用登记） | `scripts/session-analysis/platforms/*` 读取各宿主 transcript 生成 facts 信封 | 对方按宿主分别实现读取，并明确哪些证据取不到（Cursor 只到会话级、WorkBuddy 无托管生命周期、Copilot 无逐响应 token）；本项目只读自家 SDK 会话文件，无需跨宿主适配 |

### 无对应

| 本项目能力 | 说明 |
| --- | --- |
| 五维评估模型与证据状态机 | 本项目没有对自身工作回路做结构化评分或证据分级的机制 |
| 报告渲染与历史趋势 | 本项目没有把审查结论渲染成自包含 HTML/Canvas 报告或留存历史对比的路径 |
| Harness Inspector | 本项目没有跨 prompt、工具调用与 commit 的对齐时间线与证据抽屉 |
| Host Adapter Matrix | 本项目只驱动自家 SDK 运行时，不做多宿主能力矩阵 |
| Harness as Code（IR、锁文件、compare、experiment） | 本项目没有把 harness 配置抽象成可解析、可锁定、可对比的语言与执行器 |
| 插件生命周期只读检查（status/plan/verify/doctor） | 本项目有扩展更新与运行时安装，但没有「只读盘点 + 计划 + 校验」三段的插件生命周期协议 |
| 组件快照与有界 diff | 本项目没有版本化的项目组件快照与回滚引用契约 |

### 本项目独有

| 类别 | 能力 |
| --- | --- |
| 桌面宿主 | 窗口外壳、按项目分组的对话/终端/文件/浏览器标签、多标签并行任务 |
| 编码工具面 | 常驻终端守护与恢复流控、内置浏览器与悬浮批注、Git 工作树隔离与提交式轮次快照、表格与文档预览 |
| 多端与隔离 | 局域网免配置扫码的手机访问、按项目接管的只读池宿主与空闲回收 |
| 角色与记忆 | 专家与专家团的会话绑定、任务账本与派活验收；用户级全局记忆库、画像与风格资产、写入闸门 |
| 装配与安全 | 随包资源指纹校验、Pi 运行时安装与指针修复、Skill 登记门禁、能力插件启停与启动快照 |

不存在可直接判定的「谁更好」：对方评的是「工作回路是否成立」，本项目提供的是「回路运行所在的宿主」。若要比，唯一可比的维度是审查能力的深度，而本项目在该维度没有对应实现。

### 形态对比

| 维度 | 本项目 | 对方 |
| --- | --- | --- |
| 形态 | Electron 桌面应用 + 独立 SDK 宿主进程 + 终端守护进程 | npm CLI + 宿主插件（技能/提示词）+ Electron 桌面 Harness Studio |
| 运行前置 | 需要有项目与 Pi 运行时 | 需要有受支持的编码 Agent 宿主；桌面端另需 Node 22.20+ 与 Rust/Go 工具链 |
| 数据位置 | 产品 agent 目录 + `desktop-config.json` + 用户级记忆库 | 报告落在目标仓库的宿主目录（如 `.claude/better-harness`），证据来自会话与项目只读读取 |

## 可借鉴方向

借鉴只指功能方向与产品形态；对方为 MIT，实现可以读，但其构建链与本项目差异大，不宜整体移植。

| 方向 | 可行性 | 说明 |
| --- | --- | --- |
| 证据分级与分数上限（`Present → Wired → Exercised → Outcome-supported`，配置存在最多证明机制存在） | 高 | 纯契约与文档层，无需新依赖；可直接约束本项目审查类专家与子代理的结论口径，避免把「配置了」写成「生效了」 |
| Finding 四要素（影响、预期输出、最小且对齐所有者的修复、验证路径） | 高 | 与本项目现有的「问题清单」形态兼容，可作为审查类子代理与专家的输出契约，不新增运行能力 |
| 报告三件套落盘（自包含 HTML + 配对 Markdown + `findings.json`） | 中 | 本项目已有 Markdown/HTML 预览与文件写入复核链，缺的是渲染模板与「报告目录」约定；需新增模板与一个写入路径，不引入新依赖 |
| 宿主差异集中一处（provider / adapter / matrix 分层，能力按「配置资产、会话证据、输出模式」分别声明） | 中 | 与本项目 `skill-sources.ts`、MCP 连接动作的既有分层同构，可用来把「哪些能力在各来源可用」写成一份清单；需新增声明文件与校验 |
| 计划与校验分离（只读 status、类型化 plan、apply 由宿主自己执行） | 中高 | 与本项目「先讨论方案、再执行清单」的既有边界一致；可用于扩展更新与运行时安装前的只读盘点，不新增权限 |

对方做得不理想、不宜照搬的部分：

- 构建链重：仓库要 Node 22.20+ 与 npm workspaces，桌面端还要 Rust 与 Go 工具链；把它的桌面形态当参考会直接抬高本项目的构建成本。
- 能力受宿主证据限制：会话证据的覆盖是按宿主声明的（Cursor 仅会话级、WorkBuddy 无托管生命周期、Copilot 无逐响应 token），报告结论强度随宿主下降，不是普适能力。
- 版本口径不一致：npm `latest` 停在 `0.6.6`，仓库 `package.json` 已是 `0.7.0-alpha2`，两者相差一个次版本；依赖方按 npm 安装拿不到仓库里的新能力。

## 信息来源

- 仓库与统计：`https://github.com/QoderAI/better-harness`；统计与 `open_issues_count` 取 `https://api.github.com/search/repositories?q=repo:QoderAI/better-harness`（核实 2026-11-27）
- 许可证：`https://raw.githubusercontent.com/QoderAI/better-harness/main/LICENSE`；子包许可读 `packages/harness/package.json`、`packages/harness-studio/package.json`、`packages/better-harness-desktop/package.json`
- 版本：npm `https://registry.npmjs.org/@qoder-ai/better-harness`（`latest` 0.6.6 于 2026-08-31 发布）；标签列表 `https://github.com/QoderAI/better-harness/tags`
- 能力与机制：仓库 `README.md`、`docs/ARCHITECTURE.md`、`skills/better-harness/SKILL.md`、`models/agent-work-loop.md`、`references/README.md`、`docs/adapters/README.md`、根 `package.json`
- 官网与文档：`https://qoderai.github.io/better-harness/`、`https://qoderai.github.io/better-harness/docs/introduction`、`https://qoderai.github.io/better-harness/inspector`
- 本项目侧事实：`docs/项目结构文档.md`（模块索引、状态与存储边界）、`src/shared-process/skill-sources.ts`（技能来源清单）、`docs/modules/sub-agent.md`（子代理入口与能力收窄）
