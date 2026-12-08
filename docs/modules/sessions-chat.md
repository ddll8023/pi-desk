# 会话与聊天

模块 ID：`sessions-chat`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责按项目读取会话列表、打开／新建／重载／删除会话、按会话读取历史（页、轮次与原文续段），监督 SDK 宿主、维护运行身份与占用，发送与中止、回退、压缩，投影聊天／工具／历史／活动与用量，管理会话内独立图片资料与编号标注，以及 SDK 扩展对话框、通知和 widget。会话快照面板按「整个会话」聚合状态与回顾、计划、产物、执行活动与来源，嵌在画布右侧留白，与右侧文件树面板互斥：右侧面板占列时整块让位，不并存掠画布宽度；开合按会话键各记一份，不做覆盖式浮层；分组为空不渲染，分组与摘要全空时整块不渲染。

入口为侧栏、顶部栏的对话跳转入口、输入坞（含图片附件与标注）、聊天消息动作与资源重载。文件编辑器、终端、MCP 配置与供应商持久化属于其他模块；会话内 Agent 自己读写项目文件也不等于桌面文件编辑接口。

## 专属文件

### 主进程与宿主

| 文件 | 用途 |
| --- | --- |
| `src/main/sessions/session-manager.ts` | 列表、前后台新建／打开、重载、删除与 SDK 目标授权编排；合并 Pi 与 Antigravity 会话列表并按后端分流；解析会话专家绑定并随目标下发，新会话在打开成功时落盘绑定，回显与落盘共用同一次解析 |
| `src/main/sessions/session-experts.ts` | 会话专家绑定解析：已有会话以持久绑定为准，新会话才用打开请求里的值；持久绑定与打开请求各用一个键查找 |
| `src/main/sessions/expert-catalog.ts` | 合并随包与自定义专家目录（同标识的自定义定义覆盖内置，视图带`overridesBuiltin`），产出选择器视图（含派生来源、是否超长截断与能力范围）与加载诊断（含 MCP 服务器引用）；另提供能力候选（随包、产品目录与共享目录三类技能，全局 MCP 服务器，随包清单声明的工具，默认基线）与主会话可见技能／子代理专用技能上下文（项目技能不进候选）；不启动宿主 |
| `src/shared-process/skill-sources.ts` | 技能来源目录清单：全局来源（产品 agent 目录与共享目录）与项目来源（`<cwd>/.pi/skills`、逐级 `.agents/skills` 到仓库根）由这里统一计算，装配、预读与设置页候选共用同一口径 |
| `src/main/sessions/expert-files.ts` | 专家定义的写操作：把内置专家派生为自定义副本（写 `derivedFrom`）、读取与保存专家定义（自定义优先、没有时回落到同标识的内置定义回填）、删除自定义专家与覆盖定义；保存内置标识时以随包声明段起稿、在 `<agentDir>/experts/<同标识>/` 写一份覆盖定义，随包文件不动；保存改写身份、能力范围、写入范围与正文，保留其余声明行，写入范围按三态写回（不写行＝不限制、空列表＝只读），先写临时文件再改名；写入面只到 `<agentDir>/experts/` |
| `src/main/sessions/expert-ipc.ts` | 派生、读取、保存、删除、快速模式剔除清单、能力候选与默认基线保存七条通道；清单与诊断仍走 `desktop:session-experts` |
| `src/shared-process/expert-capability-defaults.ts` | 默认能力基线的读取与原子写：文件缺失或损坏按不限制回退，技能、MCP 与工具三个维度各自独立归一 |
| `src/shared-process/mcp-session-config.ts` | 会话级 MCP 配置合并（全局 + 受信项目、覆盖语义）与按技能／服务器许可集标停用 |
| `src/sdk-host/expert-capability.ts` | 由专家定义与默认基线算出本次会话的技能、MCP 与工具许可集；未召专家时不限制；受保护工具始终在可用集内。同一口径另产出 `present_card` 的能力候选段（技能带描述、MCP 与工具名）与专家候选段（标识、显示名、简介、内置／自定义／覆盖内置标记，供团队引用与更新定位），不按许可集裁剪 |
| `src/main/sessions/session-store.ts` | 项目会话目录、受限列表窗口与摘要缓存、文件定位与删除 |
| `src/main/sessions/team-catalog.ts` | 团队清单读取：随包与用户目录双来源合并、团长与成员可用性诊断；会话打开时按团队标识取定义 |
| `src/main/sessions/session-teams.ts` | 会话团队绑定的解析：已持久化绑定优先于请求值，只对新会话生效 |
| `src/main/sessions/team-sessions.ts` | 成员会话的登记、只读读取与目录清理：开团物化登记、头部与近期正文读取、删除根会话时目录移废纸篦、启动后核清孤儿目录 |
| `src/main/sessions/team-files.ts` | 自定义团队的写操作：读取与保存团队定义、删除自定义团队；标识 `team-<序号>` 自动分配，字段口径复用 `team-definitions` 的生成与草稿校验（含剔除成员里的团长），写入面只到 `<agentDir>/teams/`，先写临时文件再改名 |
| `src/main/sessions/team-ipc.ts` | 团队清单三条只读通道与团队读取／保存／删除三条写通道注册；写通道只到自定义团队，均校验已添加项目，不提供派活与停止入口 |
| `src/main/sessions/session-run-registry.ts` | 运行 ID、绑定代际、前台顺序及会话占用的唯一登记 |
| `src/main/sessions/log-host-pool.ts` | 只读解析宿主池：按项目保活查看历史用的宿主进程，不登记运行实例、不占用会话，可被绑定或新建会话接管 |
| `src/main/sessions/sdk-runtime-bridge.ts` | 多实例运行选择、请求分发、状态与宿主生命周期适配（按注册表跳过独立后端实例）；按实例查询与订阅完整状态 |
| `src/main/sessions/sdk-host-manager.ts` | utilityProcess 启动、协议请求、超时、身份和退出监督 |
| `src/main/sessions/extension-ui-manager.ts` | 扩展 UI 投影、等待与回应管理 |
| `src/main/sessions/prompt-input.ts` | Prompt、图片及绑定标注的校验与受限载荷重建 |
| `src/main/sessions/ipc.ts` | 会话列表、打开、重载、删除、按会话读取历史，以及运行清单查询、释放与结束的通道注册（按 `runId` 合并或分流至 Antigravity 运行时） |
| `src/main/sessions/runtime-ipc.ts` | 执行主链通道注册：状态、中止、回退、模型、思考程度、压缩、Prompt（含运行中排队方式）、队列查询与重排、投影快照与确认，按 `runId` 路由至 Pi SDK 宿主或 Antigravity 独立会话运行时 |
| `src/main/sessions/extension-ui-ipc.ts` | 扩展交互通道注册：对话、通知与 widget 快照读取及应答提交 |
| `src/main/usage/usage-stats-service.ts` | 跨项目遍历会话目录，并另扫 `<agentDir>/team-sessions/` 下成员会话目录；按文件 stamp 增量扫描后完成项目名映射与团队归属标记，输出「会话明细数组 + 扫描时间」的单一数据源，自身不做视图聚合 |
| `src/main/usage/usage-stats-index.ts` | 会话用量索引缓存与原子落盘，按文件 stamp 增量复用 |
| `src/main/usage/usage-stats-scan.ts` | 单个会话 JSONL 文件流式解析器：提取助手消息用量、计价消息与费用、模型变更与首条消息标题，按「按日 / 模型×日 / 子代理×日」就地累加 |
| `src/main/usage/ipc.ts` | 会话用量统计查询 IPC 通道注册与校验 |
| `src/sdk-host/index.ts` | 宿主入口、初始化、授权回应与控制／生命周期分派 |
| `src/sdk-host/protocol.ts` | 主进程和 SDK 宿主的版本化消息、请求与目标校验 |
| `src/sdk-host/session-runtime.ts` | 官方 SDK 会话、运行请求与排队重排、订阅、回退／压缩、产品资源装配与内置扩展装配（含按专家范围收窄 MCP，与仅在专家声明写入范围时装载的写入守卫）、资源装配诊断与绑定阶段分类 |
| `src/sdk-host/expert-role.ts` | 按会话目标读取选中的专家定义，把正文按上限裁剪后装配成 `expert-role` 系统提示分段，并在段尾说明本次的技能／MCP 范围与写入范围；未选中时不读资源清单；快速模式下专家引用的被剔除规范同样在段尾说明 |
| `src/sdk-host/expert-write-guard.ts` | 专家写入守卫：仅在专家声明写入范围时装配，拦 `write` 与 `edit` 的目标路径，按真实路径与目录边界判定，越界拒绝并说明专家名与允许范围；`bash` 的重定向不经过这层 |
| `src/sdk-host/team-role.ts` | 读取选中团队并产出 `team-role` 系统提示分段（身份、团长职责与边界、成员名册、派活与验收规则）；同时给出团长在装配期移出的工具清单 |
| `src/sdk-host/team-board.ts` | 团队任务账本：`team_board` 状态型工具、从分支重建账本、`before_agent_start` 轮首隐藏摘要与 `turn_end` 按工具结果节流的回述条目；提交时剔除非本团队成员与悬空依赖 |
| `src/sdk-host/team-dispatch.ts` | 派活与停止工具：派活前校验条目、验收项、依赖、成员与打回上限，中途可停；终态由宿主观测后写入根会话自定义条目 |
| `src/sdk-host/team-runner.ts` | 成员轮的子进程载体：精确会话 id 新建或复用、专家角色段与写入守卫参数、JSONL 事件收敛成轮次记录、超时与取消收尾 |
| `src/sdk-host/write-scope.ts` | 写入路径判定的共享实现：真实路径解析（取最近存在祖先）、目录前缀边界比较与绝对范围解析；子代理写入守卫与专家写入守卫共用，不各写一份 |
| `src/sdk-host/present-card-extension.ts` | 会话内卡片工具 `present_card`：只接受枚举内的卡片类型与动作 ID，载荷经共享契约校验后随工具结果 `details.card` 下发；装配时把能力候选段与专家候选段随工具注册给模型；更新模式只带目标标识（`expert_id`／`team_id`），缺省的简介与正文由页面回填；只给模型一句结论，不写盘、不改清单；记忆候选是本轮已写入记录的展示面（先 `memory_save` 再按 `new_record_ids` 发卡片，缺替代目标的候选被拒），快速模式下该类型被拒绝（其余三类卡片不受影响） |
| `src/sdk-host/product-resources.ts` | 产品资源解析、用户级 `AGENTS.md` 与 skills 的只读挂载、技能覆盖与同名技能诊断（含按专家许可集过滤可见技能，项目技能不受该许可集裁剪）、扩展加载结果分级与必要组件及配置注入的核验 |
| `src/sdk-host/conflicts.ts` | 扩展加载结果的冲突分级：按工具名与路径归属区分致命项与仅诊断项，不解析 SDK 错误文案 |
| `src/sdk-host/memory-configuration.ts` | 宿主内记忆配置的唯一持有者；写进程环境并向已加载扩展推送变更 |
| `src/sdk-host/image-annotations.ts` | 按提交的异步作用域附带本轮独立图片说明消息，不改写提示词或预先排入下一轮 |
| `src/sdk-host/codex-instructions-cache.ts` | 在 `before_provider_request` 将 `openai-codex-responses` 载荷的顶层非占位 `instructions` 迁入 `input` 首项（按模型能力取 `developer`／`system`），顶层保留默认占位串，适配提示缓存且不破坏 WebSocket 增量差分 |
| `src/sdk-host/log-reader.ts` | 日志读取：把已授权的会话文件按查询解析成历史页、轮次页或原文续段，不建会话、不加载扩展与 MCP；按文件版本有界复用多个会话的解析结果，并把最新首页写入检查点 |
| `src/sdk-host/extension-ui-bridge.ts` | SDK UI 回调到宿主消息的适配及取消 |

### 会话投影与契约

| 文件 | 用途 |
| --- | --- |
| `src/sdk-host/projection/message-projection.ts` | 有界消息／工具聚合、序号、批次与确认，将图片标注附属资料关联回原用户消息 |
| `src/sdk-host/projection/tool-projection.ts` | 工具生命周期、有界原文，从完整参数和结果生成语义摘要 |
| `src/sdk-host/projection/tool-presentation.ts` | 请求、范围、结果计数与命中来源的有界提取；识别已知结构和文本格式，不重跑工具、不猜总匹配数 |
| `src/sdk-host/projection/history-projection.ts` | 当前分支按轮历史与原文续段，从原始条目重建工具摘要，关联图片与标注 |
| `src/sdk-host/projection/activity-projection.ts` | 从官方分支累计稳定活动事实，以实时工具状态补充展示，支持检查点恢复与连续追加复用 |
| `src/sdk-host/projection/identity.ts` | 用户消息规范化摘要身份；不替代官方回退条目 ID |
| `src/sdk-host/projection/output-rate.ts` | 模型输出速率计算 |
| `src/sdk-host/projection/checkpoint.ts` | 首页与稳定活动的独立内存检查点：绑定时分别核对恢复条件，命中不替代 SDK 打开会话文件 |
| `src/shared/session-api.ts` | 会话列表、打开、重载、删除、按会话读取历史，以及专家清单的页面契约；专家绑定由主进程写入，不并页面通道 |
| `src/shared/experts-api.ts` | 专家派生、读取与保存、删除、快速模式剔除清单、能力候选与默认基线保存七条通道及请求／结果契约校验；专家视图与诊断类型复用会话域，不重复定义 |
| `src/shared/present-card-view.ts` | 会话内卡片载荷契约：卡片类型枚举（含 team.draft）、动作白名单（含 team.save）、更新目标与团队引用段、字段长度上限与共享解析器，宿主投影与渲染层共用同一份判定 |
| `src/shared/session-run-api.ts` | 应用级运行清单、释放／结束与事件契约 |
| `src/shared/usage-stats-api.ts` | 会话用量明细（按日、模型×日、子代理×日）的 IPC 契约与类型校验 |
| `src/shared/teams-api.ts` | 团队清单、团队读取／保存／删除四条通道与视图、可编辑定义、诊断类型；成员数量、名称长度与诊断码的边界在同一定义处 |
| `src/shared/team-session-api.ts` | 成员会话的清单、头部与近期正文三条只读通道契约与响应校验；成员会话 id 与会话目录的唯一拼法在 `team-session-path` |
| `src/shared/team-session-path.ts` | 成员会话目录与「根会话 + 成员」确定性会话 id 的唯一定义，主进程与 SDK 宿主共用 |
| `src/shared/team-board-api.ts` | 任务账本结构、条目状态机、依赖与验收项的上限与解析器 |
| `src/shared/team-run-api.ts` | 成员轮次记录契约：状态、结论、写入文件、待决项、用量与打回计数口径 |
| `src/shared/extension-ui-api.ts` | 扩展对话、通知、widget 与回应形态 |
| `src/shared/tool-operation.ts` | 宿主与页面共用的工具身份、操作分类及分组顺序；未知工具保留真实名称 |
| `src/shared/user-message-text.ts` | 用户消息里的技能块与图片标记处理，供摘要和展示共用 |
| `src/shared/image-annotation.ts` | 图片标注的编号、归一化位置、说明与整图意见契约，以及附属资料识别和校验 |

### 前端状态与服务

| 文件 | 用途 |
| --- | --- |
| `src/renderer/src/sessions/stores/session.ts` | 按项目的列表窗口与读取调度、串行打开／重载、按标签意图提交打开、删除与待确认目标；本会话专家选择与回显（绑定由主进程打开链落盘，页面不写）、当前专家显示名与失效判定 |
| `src/renderer/src/sessions/stores/session-runs.ts` | 运行清单、副本状态、释放与结束 |
| `src/renderer/src/sessions/stores/session-view.ts` | 会话输入、阅读与展开状态，按标签保存待发送快照（含显式首发选择）、核对同步并保留未确认输入，原位新草稿的独立留底、浏览器批注交付目标身份核对及图片与绑定标注的移交、还原与回收 |
| `src/renderer/src/sessions/stores/session-branch.ts` | 会话多分支历史归档、按轮分支状态与索引切换 |
| `src/renderer/src/sessions/stores/chat-navigation.ts` | 对话内跳转登记：按会话键发布轮次入口与当前轮，转交顶部栏消息定位意图 |
| `src/renderer/src/sessions/stores/extension-ui.ts` | 运行目标的扩展对话、通知、widget 展示副本 |
| `src/renderer/src/sessions/services/session.ts` | 会话与专家请求桥接 |
| `src/renderer/src/sessions/services/session-runs.ts` | 运行清单与生命周期桥接 |
| `src/renderer/src/sessions/services/runtime.ts` | Runtime 状态、Prompt、回退、压缩、模型与思考程度命令、投影桥接 |
| `src/renderer/src/sessions/services/extension-ui.ts` | 扩展快照订阅与对话回应桥接 |
| `src/renderer/src/sessions/chat-view.ts` | 将消息与工具投影组织为聊天展示模型，保留图片与标注关系并还原可重发输入 |
| `src/renderer/src/sessions/clock.ts` | 聊天生成／工具计时与显示时钟 |
| `src/renderer/src/sessions/usage-format.ts` | token、费用及用量展示格式 |
| `src/renderer/src/sessions/usage-stats-view.ts` | 用量报表的窗口派生库：自然日窗口与窗口内聚合、趋势柱与轴线刻度、按日明细行、模型/项目/团队/子代理分布行、会话列表与下钻过滤、日度热力图格子与分位分级、构成段与占比计算；团队分布只收成员会话并按根会话归组 |
| `src/renderer/src/sessions/services/usage-stats.ts` | 用量统计桌面桥接服务 |
| `src/renderer/src/sessions/services/team-sessions.ts` | 成员会话三条只读通道的桥接；桥接缺失、抛错与响应不合契约统一收敛为固定失败结果 |
| `src/renderer/src/sessions/stores/team-panel.ts` | 团队面板状态：成员登记清单与单个成员的头部、近期正文；按「项目 + 根会话」定位，切换会话后丢弃过期响应 |
| `src/renderer/src/sessions/tool-summary.ts` | 参数降级、宿主语义摘要文案、操作与状态汇总、路径相对化、Diff 片段计数及原文预览 |
| `src/renderer/src/sessions/extension-dialog-presentation.ts` | 扩展提示、选择及对话展示转换 |

### 界面

| 文件 | 用途 |
| --- | --- |
| `src/renderer/src/sessions/components/UsageStatsSection.vue` | 「用量」插件详情编排：页面级时间范围统一结算概览、趋势、按日明细、模型/项目/团队分布与会话明细（Top 与下钻共用），全年活跃度热力图固定近一年窗口；分节可见时静默轮询刷新；团队分布无成员会话时整块不出现 |
| `src/renderer/src/sessions/components/UsageTrendChart.vue` | 用量趋势图：自然日补零堆叠柱、固定顶部读数行、三档刻度与网格线；有值柱点击下钻当日会话明细 |
| `src/renderer/src/sessions/components/UsageDailyTable.vue` | 按日用量明细表：窗口内自然日精确读数、最新在前；有记录日期为按钮，键盘可进入当日会话明细 |
| `src/renderer/src/sessions/components/UsageDistributionList.vue` | 模型／项目／团队／子代理分布行列表：读数与构成条，整行按钮下钻到该维度会话明细 |
| `src/renderer/src/sessions/components/UsageSessionList.vue` | 用量会话明细列表：范围内消耗 Top 与五种下钻共用，普通会话行点击打开对应会话；成员会话行带「团队」标记，保留可读可聚焦但不跳转 |
| `src/renderer/src/sessions/components/UsageHeatmap.vue` | 近 53 周按日 Token 热力图：7 行日历格、月份与星期标签、四级强度配色、悬停读数与整图无障碍描述；有记录格子可点击下钻当日 |
| `src/renderer/src/sessions/components/UsageCompositionBar.vue` | 用量构成条：四段堆叠、段间 1px 分隔与非零段 2px 保底，供概览与模型／项目／团队分布行复用 |
| `src/renderer/src/sessions/components/TeamPanel.vue` | 输入坞上方的团队面板：账本条目与状态、成员会话状态与最近一轮、写区重叠提示、成员数与累计用量；只读，不派活、不改账本 |
| `src/renderer/src/sessions/components/TeamMemberDialog.vue` | 成员只读弹窗：最近一轮结论、写入文件、待决项、用量与近期对话；无输入入口 |
| `src/renderer/src/sessions/components/PromptComposer.vue` | 提示词与独立图片资料编排、视窗全局粘贴与剪贴板截图提取、对话期间草稿与标注编辑、文件树拖入引用、命令与补全；模型与思考程度胶囊位于输入行右侧、发送键之前，不在 ＋ 菜单里；＋ 菜单为一级分类行 + 二级面板的双级结构（执行模式、专家 / 团队、技能、常用消息常驻面板内，专家与团队共用一个面板、选中团队即把专家改成团长；技能取与斜杠补全同源的清单，点击在光标处插入 `/skill:<名称>` 命令胶囊而不发送；同一消息可插多条，宿主只展开开头那条；输入行是富文本，`@` 文件引用与 `/` 命令以胶囊包裹，提交内容仍是纯文本；专家绑定失效时给出提示）；坞内身份徽标只渲染一个，团队优先、否则显示当前专家，失效时转警示色）；浏览器批注草稿合并；固定提示词、图片及标注快照、后台提交与失败恢复；运行中排队条目按宿主回传逐条展示并可插队、编辑、删除或整队撤回；显式同步及确认结束原运行后的输入恢复；团队会话下在输入坞上方额外挂团队面板与成员只读弹窗 |
| `src/renderer/src/sessions/components/PromptRichEditor.vue` | 输入坞的富文本输入：纯文本与引用胶囊混排、序列化与草稿恢复、`@` 与 `/` 的光标上下文、输入法组合态与纯文本粘贴 |
| `src/renderer/src/sessions/components/RuntimeThinkingSelect.vue` | 输入行右侧的思考程度胶囊：普通空标签与 `/new` 草稿均显示，候选来自模型目录预读，直接显示 Pi 英文档位标识；草稿未手选时，显示已保存且仍可用的逐模型默认档位（见[供应商与认证](providers-auth.md)）；能力未知或没有可调档位时禁用并说明。绑定后候选取会话能力清单，有多个候选或仍有待应用的首发档位时显示；切换不写全局默认，实际生效值以会话回报为准 |
| `src/renderer/src/sessions/components/PromptImageMaterials.vue` | 输入坞内图片附件行：导入、移除、缩略图与独立标注按钮双入口、标注数量展示 |
| `src/renderer/src/sessions/components/ImageAnnotationPanel.vue` | 左图右说明的独立标注面板、编号双向定位、同步删除与键盘调整入口 |
| `src/renderer/src/sessions/components/ImageAnnotationCanvas.vue` | 共用原图坐标系的编号与点框叠加层，支持编辑及桌面／手机只读展示，不修改图片像素 |
| `src/renderer/src/sessions/components/ChatMessageList.vue` | 本地待发送／结果未确认状态及绑定图片标注展示、权威消息交接、历史加载、滚动与布局观察（运行中或刚完成窗口内贴底亦在右下角常驻磨砂状态胶囊，离底时附带「回到最新／回到底部」入口；已有过程消息时不重复显示底部静态运行横幅）；发布对话跳转入口并消费顶部栏定位意图；承接工作树隔离任务横幅挂载 |
| `src/renderer/src/sessions/components/TaskRunningBorder.vue` | 原版 Lancer SVG 流动运行边框的 Vue 挂载层：在会话处理当前请求、未等待扩展提问时提供非侵入视觉反馈，离屏与减少动态效果时停用 |
| `src/renderer/src/sessions/components/ChatTurnItem.vue` | 按轮摘要、展开与原文内容、多分支切换，同轮连续的纯过程消息统一收纳为单行工作过程摘要，运行中折叠头实时透出当前阶段与意图／工具摘要并接入 SVG 运行边框，结束后默认收起以突出最终回答正文；含交付卡片的响应不算纯过程，不进过程抽屉，直接按正文行展示 |
| `src/renderer/src/sessions/components/TurnBranchSwitcher.vue` | 轮次多分支微型切换器（`‹ 1 / 2 ›`） |
| `src/renderer/src/sessions/components/WorktreeTaskBanner.vue` | 任务工作区状态底栏、固定目标与审阅合并（支持 Squash 与自动清理）、运行终端关闭确认与放弃删除流程 |
| `src/renderer/src/sessions/components/ChatMessageItem.vue` | 单消息、图片编号及说明、思考抽屉（含折叠头本地意图摘要）、过程抽屉内省略独立表头行的时间线节点与同行右端用量微标、流式打字光标与工具归组面板；交付卡片的调用单列为卡片行（不进面板、不计入面板统计）；Antigravity 会话消息含变更提案时提供「预览差异并写回」入口 |
| `src/renderer/src/sessions/components/AntigravityWritebackDialog.vue` | Antigravity 工作区差异预览与写回确认弹窗：展示逐文件增删行数与内容对比，用户确认后经宿主复核基线原子写回或软删除 |
| `src/renderer/src/sessions/components/HistoryLoadSentinel.vue` | 历史加载触发哨兵 |
| `src/renderer/src/sessions/components/ToolCard.vue` | 单行紧凑展示操作分类徽章、真实工具名、语境化参数、可选同行用量微标与状态耗时胶囊；展开区展示结构化结果卡片、Diff 与调试抽屉，原文按需展开 |
| `src/renderer/src/sessions/components/PresentCard.vue` | 会话内卡片：按固定外壳展示标题（头部带）、字段网格、能力勾选区（浅底面板）与写入范围编辑框（与专家保存契约同一上限，非法项与超限就地报错，留空即只读；更新模式按定义三态回填，靠单选区分不限制／只读／指定路径）、团队草案段（团长单选与成员多选，候选与设置页同一份专家清单，清单外的模型引用按「当前不可用」列出，换团长自动移出成员，引用失效阻止保存）、更新模式编辑面（带目标标识时先读定义回填名称、简介、正文与勾选，字段可直接修改，定义读不到锁定保存）、交付汇总的文件清单（三组相对路径，行内「定位」复用 `desktop:project-entry-reveal`，工作区目标由当前项目与运行实例推导，失败原因就地显示）、记忆候选（条目已落库：默认全选、可编辑类型／标题／正文／规则键与非规则状态，未改动的条目不进保存请求，替代链引用不展示，形式不完整就地标错，保存后锁定编辑）、可折叠正文与主次按钮带；占满消息列做独立展示行，不限宽居中、不套执行面板；技能、MCP 与工具用能力选择器列出候选（候选与基线取自能力候选通道），选受保护工具保持勾选且不可取消，勾选按与编辑对话框同一套规则换算成保存字段；按钮按动作 ID 转发到既有通道（`expert.save` → 专家保存或更新并刷新清单，`team.save` → 团队保存通道并刷新团队面板同源清单，`memory.save` → 候选修订通道 `desktop:memory-save-candidates`（新增并替代原记录），未关联项目按全局记忆落库并就地提示，`copy.text` → 剪贴板），终态与失败原因就地展示；窄容器下字段转纵向堆叠 |
| `src/renderer/src/sessions/components/ToolResultPreview.vue` | 工具结果的计数口径、命中内容、来源、历史状态与省略提示；只展示投影，不发起额外查询 |
| `src/renderer/src/sessions/components/UsageDetailDialog.vue` | 会话用量明细与独立的 Codex、OpenCode Go、Antigravity 账户额度展示、按需读取与手动刷新；Antigravity 段按当前会话模型为 `antigravity-acp` 且插件未停用门控 |
| `src/renderer/src/sessions/components/MemoryInjectionDialog.vue` | 记忆注入卡片：四个分段（适用偏好、语气风格、常驻约定、当前项目近况）以 tab 切换，点击条目展开摘要，被截断时记录条目按 ID、画像条目按领域、风格条目按 ID 只读取全文 |
| `src/renderer/src/sessions/components/SessionArtifactsRail.vue` | 会话快照面板：按整个会话聚合状态与回顾（运行态、最后一条回答首段、结束时刻）、计划（宿主会话级 `plan`，标出提交轮次）、产物（`activity.files` 按最近写入轮次降序）、执行活动（分节：技能、扩展工具、子智能体、MCP）与来源（宿主聚合的网页与检索）；不列 shell 命令与环境信息；每条可跳的条目向左侧对应轮发 `requestJump`，产物开编辑器、网页开内置浏览器；分组为空就不渲染该组，分组与摘要全空时整块不渲染；分组标题整行可折叠（箭头 + `aria-expanded`，右侧显示条目数），折叠状态不持久化；面板高度锁在画布内（相对画布容器的 100% 减上下外边距，按视口算会让底边被裁），头部固定、摘要与分组在内部滚动；与右侧文件树面板互斥，右侧面板占列时不渲染，面板收起后开合按会话键存进界面偏好（`artifactsPanelOpenBySession`，上限 50 个会话），收起态只留 34px 竖向入口；画布窄于 1280px（对账列下限 + 面板宽）时整块不渲染，由 WorkspaceView 实测画布宽度决定 |
| `src/renderer/src/sessions/session-artifacts.ts` | 会话级快照的纯函数派生：输入宿主累计的 `SessionActivity`（含跨轮计划、来源与文件最近写入轮）、全量工具执行、chat-view 轮视图与环境事实；只做排序、映射跳转锚点与拼接展示文本，不重新推导宿主已聚合的事实 |
| `src/renderer/src/sessions/live-status.ts` | 纯展示层实时阶段与 Thinking 意图摘要派生：基于当前轮消息块、`runtimeStore.tools`（按 `toolCallId` 关联运行中工具，含委派工具的子任务活动计数与最近事件时刻）、压缩状态、扩展弹窗等待态与末次活动时间映射分阶段状态及停滞提醒，以 `turn?.startedAt` 为计时基准并在 `conversationKey` 切换时隔离状态，并在本地零 Token 提取英文 Thinking 末段中文意图摘要 |
| `src/renderer/src/sessions/components/ExtensionDialog.vue` | SDK 扩展交互队列的当前对话 |
| `src/renderer/src/sessions/components/ExtensionNotificationBar.vue` | 扩展通知展示 |
| `src/renderer/src/experts/components/ExpertSettingsSection.vue` | 「专家与专家团」插件详情：类型分段筛选与计数（只裁剪列表，不改变页面骨架）、专家与专家团共用一份行模板（类型与内置／自定义／覆盖内置来源由行内徽标表达；专家带能力范围与写入范围摘要、不可用技能与截断警示；专家团带可开团状态、团长与成员显示名）、创建动作跟随筛选（「全部」时并列、「专家」或「专家团」时只留主创建动作）、空态带主按钮、按来源合并的提示条（错误优先于提示）、加载诊断收在展开的折叠分组里且不随筛选裁剪、派生副本、内置专家的编辑（保存为覆盖定义）与「恢复默认」、新建与编辑入口、页尾折叠的默认能力分组、删除确认（删专家时列出引用它的团队） |
| `src/renderer/src/experts/components/TeamEditorDialog.vue` | 团队编辑对话框：显示名称、一句话简介（进团长段）、团长单选与成员多选（都从专家清单勾选，团长在成员里禁用并自动移除）、协作约定正文（标注不进系统提示）；保存中禁用重复提交，失败就地展示原因，关闭归还焦点 |
| `src/renderer/src/experts/components/ExpertEditorDialog.vue` | 专家编辑对话框：显示名称、一句话简介、技能、MCP 与工具三个能力段（复用能力选择器，均为 3 列勾选格；技能右槽在无状态时标出来源，状态优先；工具段的受保护项锁定为「必需」不可取消）+ 已选计数与全选；引用数量不设上限；写入范围三态单选（不限制／只读／指定路径）与路径输入，非法项就地报错、不阻断合法项，超出上限的合法项单独提示并阻止保存、不静默截断；正文；新建与编辑两态；保存中禁用重复提交，失败就地展示原因，关闭归还焦点 |
| `src/renderer/src/experts/components/ExpertCapabilityPicker.vue` | 能力选择器：3 列勾选格（格内右槽优先显示状态，状态为空时退回来源标签，标识与来源经 `aria-describedby` 关联给读屏）+ 已选计数 + 可选筛选 + 可选全选 + 可选折叠（收起时保留标题与计数）；传 `mode` 时才出现口径分段；行可传 `locked`，已勾选后不再响应取消；自绘勾选控件（`role="checkbox"` 的按钮、方块与内联对勾、键盘焦点环）；供默认能力卡片、编辑对话框与会话内卡片复用 |
| `src/renderer/src/experts/capability-selection.ts` | 能力勾选换算的单一实现：基线展开、按定义还原勾选、勾选 → `skillIds`/`Add`/`Remove` 换算（技能、MCP 与工具三个维度同一套）、行尾状态文案（含受保护项的「必需」）；纯函数，不读配置也不写盘，编辑对话框与会话内卡片共用 |
| `src/renderer/src/experts/components/ExpertCapabilityDefaultsCard.vue` | 默认能力分组（折叠，只作用于专家）：summary 报技能、MCP 与工具三项的已选／总数，有未保存改动时另作提示；展开后三个维度各一份勾选集合（3 列网格、可折叠，勾满等于不限制），勾选即改；技能至少保留一个；工具的受保护项始终保留且不可取消；保存后统一影响继承型专家，仅在有未保存改动时启用保存 |

核心打开链、Store、宿主入口及投影职责已由源码读取；投影辅助实现与界面文件结合导入、模板和接口调用映射，不将本表视作逐函数质量结论。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/sessions/ipc.ts` 的 `registerSessionHandlers`、`src/main/sessions/runtime-ipc.ts` 的 `registerRuntimeHandlers`、`src/main/sessions/extension-ui-ipc.ts` 的 `registerExtensionUiHandlers`、广播，`src/main/app-lifecycle.ts` 的生命周期及 `src/renderer/src/shell/components/AppDialogHost.vue` 的确认弹层。
- [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)：`src/renderer/src/sessions/stores/runtime-core.ts` 持有展示状态与投影分片，`src/renderer/src/sessions/stores/runtime-history.ts` 持有历史缓存，`src/renderer/src/sessions/stores/runtime.ts` 为装配门面；`src/shared/runtime-api.ts` 提供综合契约。
- [F-sidebar](shared.md#f-sidebar项目会话树混合)：项目树中的会话与运行状态。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：SDK 定位、固定环境、产品资源清单与进程终止。SDK 动态加载不代表宿主可自行选择任意授权目录。
- [记忆](memory.md)：宿主初始化时携带受管记忆配置并在资源加载前写入，会话按插件启用状态装配内联记忆能力（`src/sdk-host/memory/`）。
- [F-ui](shared.md#f-ui前端共享展示共享)、[F-style](shared.md#f-style全局主题与业务样式混合)：Markdown、数学、复制、浮层和聊天样式。
- [项目与信任](projects-trust.md)：登记项目与目标授权；[工作区](workspace-tabs.md)：原标签绑定、选择与关闭，以及浏览器批注的来源固定和目标切换编排。输入坞的 `mergeBrowserAnnotation` 在目标就绪后复核身份并合并草稿，两模块不拥有 SDK 分配权。
- [供应商](providers-auth.md)：`RuntimeModelSelect.vue` 提供输入行内的模型胶囊，持久默认模型不等于当前会话模型；`UsageDetailDialog.vue` 经认证服务读取 Codex 与 OpenCode Go 账户额度、经 antigravity 服务读取 Antigravity 订阅额度，查询机制与凭据边界由供应商模块维护。
- [文件](files-editor.md)：`project-file` Store 提供 `@` 文件候选；[资源](resources-mcp.md) 提供技能和命令补全；[偏好](preferences.md) 提供快捷输入。

## 关键调用链

输入坞的用量指标打开“用量与额度”弹窗，保留本会话统计并按需读取 Codex、OpenCode Go 与 Antigravity 账户额度，支持手动刷新。三段额度各自独立：未登录或没有可用账户凭据、没有 OpenCode Go API Key、Antigravity 未登录时对应区块整块不展示，加载中同样不占位；Antigravity 段另按当前会话模型为 `antigravity-acp` 且插件未停用门控，并与另两段不同源；接口失败和缺失窗口分别展示，不把账户额度计入会话用量；关闭或卸载后忽略迟到响应，重新打开时读取当前账户快照。查询链路见[供应商与认证](providers-auth.md#调用链与数据所有者)，不经过会话 SDK 宿主。

输入坞提交 `/memory status` 时由 Desktop 拦下并打开“记忆注入”卡片：数据来自宿主内会话分支上最近一条注入审计（只读请求，不跑命令、不读库），卡片把适用偏好、语气风格、常驻约定与当前项目近况四个分段做成 tab 切换，点击条目展开摘要，被截断时记录条目经只读记录接口取全文、画像条目经只读画像接口按领域取全文、风格条目经只读风格接口按 ID 取要点与全部原句；带参数形式（如 `status json`）仍交给扩展命令输出文本，两者不并行展示。

1. 页面表达打开意图：标签 Store 计算 `ChatOpenIntent`，`session` Store 固定项目与标签并串行提交；选择本身立即落到标签，不等打开动作整体收尾。打开已有会话前先按会话读取首页历史并显示出来，未绑定时可继续翻页、展开轮次与续段；历史读取不排队，失败即降级。页面只给项目与会话，由主进程判定该会话当前走绑定路径还是日志解析；主进程按会话持久绑定解析对应工作区并在响应中回传，标签据此同步工作区环境。
2. 主进程校验登记项目与信任，注册表管理占用，Runtime 桥决定复用、切前台或建立宿主；前台选择按主进程分配的序号收敛，先提交后完成的旧选择不会把前台改回旧目标。项目成为当前项目时预热只读池中的一个解析宿主，供查看历史与随后的绑定共用。
3. 宿主请求会话目标准备，主进程按来源实例的归属项目复核目标，再返回绑定代际与目录；宿主不能自行编号授权。目标同时带上本次会话的专家标识，宿主装载对应定义后按轮注入角色段；定义失效时只跳过注入，不影响会话可用性。
4. 输入坞点击发送即固定本次提示词、图片、绑定标注及显式首发选择，清空本次输入，并按原标签显示本地待发送消息。目标未就绪时先走会话打开链；就绪且投影同步后，若有手选首发配置，先在原绑定应用所选模型，再应用并读回所选思考档位，确认后才经 Runtime 服务提交固定目标与输入快照。预读默认值只用于展示，未手选思考档位时沿用 Pi 的实际档位。普通提示词进入命令、输入处理器与模板管线。图片说明在实际启动用户轮次时作为 SDK 独立附属消息提供。SDK 事件转换成消息、工具与活动投影，图片标注关联回原用户消息；主进程广播到可信页面。本地待发送展示与 SDK 受理、正式投影到达是不同阶段。
5. 运行中提交按队列处理：宿主收到 `prompt` 帧时，若会话已处于官方流式态，则按排队方式交给官方队列——缺省 `followUp`（等当前 run 结束再作为下一轮），带 Ctrl/⌘+Enter 的提交为 `steer`（当前助手回合与其工具调用结束后插队），受理回执为 `queued`；非流式忙碌（独立 Bash、等待交互）与压缩进行中仍直接拒绝，压缩阶段官方不接受排队，队列派发空档则先等窗口打开再判定。排队条数取自状态快照的 `pendingMessages`，明细由 `queue` 帧的 `snapshot` 动作按需读取，输入坞上方逐条展示并支持插队、编辑、删除与整队撤回：插队与删除以「清空后按原顺序重入」实现（官方只提供全量清空），因此队列里的图片会随重排丢弃，页面在检测到图片入队时禁用这两个动作；编辑等于删除后把原文交回输入框。停止键经宿主中止当前 run 时一并清空队列，因此页面在停止前先把队列文本撤回并回填草稿。队列条数变化会推进 `activityVersion`，因此运行中的中断确认需重新按键确认。
6. 页面校验代际／序号并应用增量；切回已缓存的实例时直接复用分片与模型清单，仅在换代、缺基准、序号断档或宿主失效时取快照；同一绑定的快照水位不倒退；早期历史和超长正文按会话读取当前分支，不接受任意文件路径，分支已变时按权威基准重建一次。
7. 回退基于官方条目身份建立新分支，并在执行前将当前分支的回复归档至多分支历史栈；压缩由 SDK 处理。当前渲染端回退未贯通代码硬重置，Rewind 仅执行会话消息回退；处于任务工作区时的代码恢复留在独立检查点阶段实现。成功请求和最终展示收敛不是同一个时点。
8. 删除会话先按登记占用结束或释放实例，再删除受限会话文件并刷新列表。关闭标签保留历史，与删除不同。

## 状态与边界

工具卡、相邻工具组与执行抽屉使用同一操作分类。宿主从完整参数与结果提取有界语义摘要，实时与历史路径共用提取规则，摘要不依赖已经截断的 JSON 原文。卡片折叠时以单行三段式呈现操作分类徽章、真实工具名首要身份、语境化参数及改动量；展开先看命中内容与来源、文件 Diff，原始参数和结果在底部抽屉按需展开、续读。返回数、工具报告的总匹配数、文本预览中的可见条目数分别表达，缺失统计保持未知；部分报告、失败、无返回条目和截断不混同。Diff 标明结果或参数推断来源，可见片段计数不冒充完整文件改动量；页面不读项目文件或重跑工具补造展示事实。摘要类型、边界与载荷校验见 [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)。

运行注册表是运行身份、绑定代际、工作区授权和占用真源；SDK 持有会话及历史；renderer 保存展示副本、后台投影留底与有限历史缓存。后台新建与接入已有会话复用同一条授权与打开链，按目标项目复核信任，不参与桌面前台选择，也不清扫或占用桌面空白会话；手机首次发送创建与结果未知保护见[手机访问](lan-remote.md#状态与边界)。会话列表按项目取有界窗口，不能当作完整运行清单；列表由项目切换、删除、回退与新增会话落盘后的补读维护，打开与重载不回传列表，切换链不等目录扫描，列表读取失败也不回退已完成的切换。

列表每次仍扫描目录与文件元数据，保持文件 mtime 排序；窗口内的摘要按文件版本有界缓存，同版本的在途读取共用任务，读取前后复核文件身份，瞬时读取失败不缓存为无效摘要。页面按项目合并读取：强制刷新安排后置补读，旧响应不覆盖更晚的刷新或删除结果，删除回传的窄窗口不收起已展开列表，而是补读所需窗口。

已有会话的聊天面板在活动标签与前台身份一致时显示，或在该标签有该会话的日志历史时显示：身份已匹配就先展示缓存内容，输入、回退与压缩另按交互状态门禁，不拿打开动作的收尾当可见条件。本地待发送消息也能独立保持面板可见，身份未匹配时仍隐藏原会话内容，不退回整页占位。原位新草稿使用独立空态与输入身份，提交后由待发送展示接替空态，不以旧 Runtime 的就绪状态决定展示或发送目标；新建流程见[工作区标签](workspace-tabs.md#关键流程)。

本地待发送状态固定原项目、标签与本次输入，独立于权威投影，不生成历史身份，也不提供回退操作；后续编辑属于下一份草稿，不混入当前提交。同一标签有待发送消息时不重复提交，界面命令也先保留草稿并拒绝穿插。正式用户消息到达后交还展示位；请求受理不等于正式投影已同步，待发送气泡也不代表 SDK 已执行或历史已落盘。

请求受理后安排一次有限的同步核对；仅在原标签仍展示原绑定时补读权威投影。原目标未连接、绑定变化、同步未完成或未发现正式用户消息时，保留为「结果未确认」，不据此判定输入未执行。输入坞的「重新同步」只核对投影，不再次提交输入；等待边界以 `src/renderer/src/sessions/stores/session-view.ts` 为准。

「结束原运行并恢复输入」须显式确认，先重新核对消息，再按原目标结束运行；原槽位已确认释放且标签仍为空白时可直接恢复。结束未确认或目标变化时保留原输入，后续草稿仍按原归属交回。恢复保留文字、附件及后续草稿，不自动发送；关闭期间已观察到正式消息时只交回后续草稿，不重复恢复原输入。切走或卸载后的恢复快照留在原标签，重新进入时才交回输入，不转投其他标签。

首发设置应用失败时不发送，保留显式选择并按原归属恢复输入；已绑定后的重试仍先核对首发设置。启动或提交失败时，输入按原归属合并恢复，保留后续草稿和新附件；已观察到正式用户消息时，不再把同一输入恢复成可重复发送的草稿。启动等待期间切换项目、标签或卸载输入组件会取消自动发送，将快照连同后续草稿保留在原标签，重新进入后恢复输入而不自动重发；标签关闭时回收附件。请求已经发出后切换展示不撤销执行，迟到结果只收敛原请求与输入归属。

历史读取按会话寻址：页面只给项目与会话，已由运行实例接管时由绑定路径读权威分支，未接管时由日志解析作答；两条路径返回同一套条目身份，缓存合并规则不区分来源。日志路径是展示副本，覆盖历史页、轮次页与原文续段，因此未绑定的会话也能查看与翻页；但在会话真正绑定前不向 SDK 提交输入，也不能回退或压缩。绑定到同一个会话时日志展示不提前清空：先取一次权威基准，应用成功后才交还展示位，交接中间不出现空白。日志读取失败、结果不属于请求目标或被更晚的选择取代时一律不写入，界面退回原来的等待呈现；文件戳在读取前后各复核一次，读取期间被改写按目标失效处理。

两条路径的「这一页已经过期」（绑定代际变化、日志文件被改写或游标不再属于当前分支）在会话编排层统一归成 `HISTORY_STALE`，页面据此按权威基准重建一次，而不是当成项目未登记或宿主未就绪报错；其余失败仍按原分类上报。

查看历史仍要有一个宿主进程承担解析。只读宿主池按项目保活这样的进程：它不承载会话、不登记运行实例、不进入页面运行清单，也不参与项目移除的活动判定。日志读取优先复用该会话仍可用的原服务宿主，再借同项目执行宿主，没有才用池中宿主；只有宿主失效才重选一次，文件版本、游标与解析错误不盲目重试。池中宿主在打开已有会话时按原对象接管，接上运行身份与授权回路，进程内缓存无需搬运；读取不新增执行占用，也不因此改为共享多会话执行宿主或默认常驻。

新建会话没有会话标识，按会话寻址根本命中不到池宿主，因此它也按项目接管同项目已预热的那个进程：启动时预热或读取列表后建立的解析宿主直接成为执行宿主，首个新对话不必重付一次进程冷启动。接管路径统一经 `prepareHost` 补上授权回路，接管后的会话与新建宿主行为一致，不因来源不同而缺工具。

历史读取由池租约或管理器读取计数保护，在途读取不被自动回收；读取结束后按宿主当前归属重新安排回收。池内空闲计时从最后一次读取结束起算，确认回收后才移出登记，关闭未确认时保留监督并禁止借用或接管。显式关闭与应用退出不受读取保护阻挡。

日志解析结果在宿主内按项目、会话、规范文件与文件版本有界复用，同版本并发共用解析，不保留原始日志文本。首页与稳定活动检查点彼此独立，也不落盘或跨进程传递：首页按文件戳与分支尾匹配；稳定活动从官方分支累计，与实时工具状态分开，恢复时核对完整前缀及投影版本，绑定时再核对实际 SDK 分支。同一 manager 的连续追加只累计新增条目，无事实变化时复用视图；分支不匹配则重建。检查点命中不能省去 SDK 打开会话文件，也不能把旧绑定的实时状态当作恢复基准。

桌面图片通过输入坞导入、文本框与活动视窗全局快捷粘贴（兼容系统截图 items 提取）或拖入，在输入框上方以附件 Chip 展示；在 Agent 运行与流式响应期间，图片附件与标注编辑保持可用；附件 Chip 支持缩略图与独立标注按钮进入标注面板。点标记或矩形区域与各自的编号、说明绑定，支持整图说明；图上编号与说明双向定位，删除时一起删除，不重新排列其他编号。画面只叠加标记，不改写原图像素；存在未填写说明的标记时不提交，类型和内容边界见 `src/shared/image-annotation.ts` 与 `src/main/sessions/prompt-input.ts`。

发送时图片及标注与提示词一起固定，但说明不拼入提示词，也不作为命令或模板的文字参数。模型接收图片本体及独立的编号、比例坐标和说明；结构化资料随 SDK 会话历史保存，实时与历史投影按原用户消息中的图片顺序还原，不另建用户轮次或回退身份。失败恢复及修改重试保留可还原图片与绑定说明，提示词回到输入框，图片资料回到独立区域；处理器消费输入但未走常规提交时保留图片资料，不自动重发。

浏览器批注交付只在指定项目、标签内容与输入身份匹配且输入坞可编辑时合并；模型图片能力与附件限制仍由输入坞核对，拒绝时不改动原草稿。成功时追加批注文字与图片，不自动提交给 SDK；浏览器采集、悬浮编辑与关闭边界见[工作区批注](workspace-tabs.md#浏览器批注)。

未提交的提示词、图片及标注草稿和阅读状态只保留页面内；空闲回收后的会话可在发送时恢复，不意味着应用重启后恢复所有运行任务。应用退出关闭 SDK 宿主，终端常驻是另一条生命周期。独立宿主不隔离项目文件，多会话不承诺自动解决并行文件修改。
