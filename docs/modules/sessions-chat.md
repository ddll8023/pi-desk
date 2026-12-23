# 会话与聊天

模块 ID：`sessions-chat`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责按项目读取会话列表、打开／新建／重载／删除会话、按会话读取历史（页、轮次与原文续段），监督 SDK 宿主、维护运行身份与占用，发送与中止、回退、压缩，投影聊天／工具／历史／活动与用量，管理会话内独立图片资料与编号标注，以及 SDK 扩展对话框、输入坞停靠确认卡（含批准、带意见退回、拒绝与取消）、通知和 widget。会话快照面板展示当前执行状态与动作，按整个会话汇总执行计划、文件变更、读取文件、执行活动与参考来源。面板嵌在画布右侧，开合按会话键记忆，未记录的会话默认收起；右侧文件树占列或画布宽度不足时让位给对话区。空组隐藏；没有会话轮次、没有进行中的任务且各组均为空时隐藏整个快照。

输入坞上方另有后台运行条：把本会话仍在跑的常驻命令（由宿主登记的真实进程，含端口、阶段与退出码）与仍在执行的委派中排队、运行或正在中止的子任务合成一行入口。展开后可查看命令最近输出或子任务执行过程。停止命令与中止子任务都先确认，处理中禁用重复操作，失败时就地说明原因。会话关闭或换代时宿主尽力终止这些进程，未能确认退出的留给下次启动清理，不让旧会话的服务长期占用端口。

入口为侧栏、顶部栏的对话跳转入口、输入坞（含图片附件与标注）、聊天消息动作与资源重载。文件编辑器、终端、MCP 配置与供应商持久化属于其他模块；会话内 Agent 自己读写项目文件也不等于桌面文件编辑接口。

## 专属文件

### 主进程与宿主

| 文件 | 用途 |
| --- | --- |
| `src/main/sessions/session-manager.ts` | 列表、前后台新建／打开、重载、删除与 SDK 目标授权编排；合并 Pi 与新旧 Antigravity 会话列表；Antigravity 历史回看不创建运行实例，未运行的记录可手动软删除 |
| `src/shared-process/skill-sources.ts` | 技能来源目录清单：全局来源（产品 agent 目录与共享目录）与项目来源（`<cwd>/.pi/skills`、逐级 `.agents/skills` 到仓库根）由这里统一计算，装配、预读与设置页候选共用同一口径 |
| `src/shared-process/mcp-session-config.ts` | 会话级 MCP 配置合并（全局 + 受信项目、覆盖语义与生效说明） |
| `src/main/sessions/session-store.ts` | 项目会话目录、受限列表窗口与摘要缓存、文件定位与删除 |
| `src/main/sessions/session-run-registry.ts` | 运行 ID、绑定代际、前台顺序及会话占用的唯一登记 |
| `src/main/sessions/log-host-pool.ts` | 只读解析宿主池：按项目保活查看历史用的宿主进程，不登记运行实例、不占用会话，可被绑定或新建会话接管 |
| `src/main/sessions/sdk-runtime-bridge.ts` | 多实例运行选择、请求分发、状态与宿主生命周期适配（按注册表跳过独立后端实例）；按实例查询与订阅完整状态 |
| `src/main/sessions/sdk-host-manager.ts` | utilityProcess 启动、协议请求、超时、身份和退出监督 |
| `src/main/sessions/extension-ui-manager.ts` | 扩展 UI 投影、等待与回应管理 |
| `src/main/sessions/prompt-input.ts` | Prompt、图片及绑定标注的校验与受限载荷重建 |
| `src/main/sessions/ipc.ts` | 会话列表、打开、重载、删除、按会话读取历史，以及运行清单查询、释放与结束的通道注册 |
| `src/main/sessions/runtime-ipc.ts` | 执行主链通道注册：状态、中止、回退、模型、思考程度、压缩、Prompt（含运行中排队方式）、队列查询与重排、投影快照与确认、后台任务快照与停止及输出读取，按 `runId` 路由至 Pi SDK 宿主 |
| `src/main/sessions/extension-ui-ipc.ts` | 扩展交互通道注册：对话、通知与 widget 快照读取及应答提交 |
| `src/main/usage/usage-stats-service.ts` | 跨项目遍历会话目录；按文件 stamp 增量扫描后完成项目名映射，输出「会话明细数组 + 扫描时间」的单一数据源，自身不做视图聚合 |
| `src/main/usage/usage-stats-index.ts` | 会话用量索引缓存与原子落盘，按文件 stamp 增量复用 |
| `src/main/usage/usage-stats-scan.ts` | 单个会话 JSONL 文件流式解析器：提取助手消息用量、计价消息与费用、模型变更与首条消息标题，按「按日 / 模型×日 / 子代理×日」就地累加 |
| `src/main/usage/ipc.ts` | 会话用量统计查询 IPC 通道注册与校验 |
| `src/sdk-host/background-tasks/registry.ts` | 会话内后台进程登记表：spawn 常驻命令、输出尾部环形缓冲、pid 与退出码事实、进程树终止（POSIX 进程组 / Windows `taskkill /T /F`）、台账按宿主分文件落盘与启动期孤儿清理（owner 与条目均按创建时刻校验，无法确认时只删记录不误杀） |
| `src/sdk-host/background-tasks/extension.ts` | 内联扩展：`run_background`／`read_background_output`／`stop_background` 三个工具，启动只返回任务标识、不起停语义、不让模型凭返回值宣告就绪；起停串行执行避免同批竞态 |
| `src/sdk-host/index.ts` | 宿主入口、初始化、授权回应与控制／生命周期分派；启动时按登记文件清理上一次残留的后台进程 |
| `src/sdk-host/protocol.ts` | 主进程和 SDK 宿主的版本化消息、请求与目标校验 |
| `src/sdk-host/session-runtime.ts` | 官方 SDK 会话、运行请求与排队重排、订阅、回退／压缩、产品资源装配与内置扩展装配、资源装配诊断与绑定阶段分类 |
| `src/sdk-host/write-scope.ts` | 写入路径判定的共享实现：真实路径解析（取最近存在祖先）、目录前缀边界比较与绝对范围解析 |
| `src/sdk-host/present-card-extension.ts` | 会话内卡片工具 `present_card`：只接受枚举内的卡片类型与动作 ID，载荷经共享契约校验后随工具结果 `details.card` 下发；只给模型一句结论，不写盘、不改清单；交付汇总与记忆候选两类卡片；记忆候选是本轮已写入记录的展示面（先 `memory_save` 再按 `new_record_ids` 发卡片，缺替代目标的候选被拒），记忆插件停用时该类型被拒绝 |
| `src/sdk-host/confirm-extension.ts` | 流程门禁确认工具 `request_confirmation`：将方案确认、执行清单批准与运行／高影响操作授权交给输入坞上方停靠卡，支持批准、带意见退回、拒绝与取消；同时生成完整纯文本 `message` 供非桌面宿主与手机端回退，无交互界面时明确不放行 |
| `src/sdk-host/tool-call-guard.ts` | 未知工具调用守卫：首次报错附可用工具清单，同一未知工具本轮重复出现时移除该调用并收敛本轮 |
| `src/sdk-host/product-resources.ts` | 产品资源解析、用户级 `AGENTS.md` 与 skills 的只读挂载，技能覆盖与同名技能诊断、扩展加载结果分级与必要组件及配置注入的核验 |
| `src/sdk-host/conflicts.ts` | 扩展加载结果的冲突分级：按工具名与路径归属区分致命项与仅诊断项，不解析 SDK 错误文案 |
| `src/sdk-host/memory-configuration.ts` | 宿主内记忆配置的唯一持有者；写进程环境并向已加载扩展推送变更 |
| `src/sdk-host/image-annotations.ts` | 按提交的异步作用域附带本轮独立图片说明消息，不改写提示词或预先排入下一轮 |
| `src/sdk-host/codex-instructions-cache.ts` | 在 `before_provider_request` 将 `openai-codex-responses` 载荷的顶层非占位 `instructions` 迁入 `input` 首项（按模型能力取 `developer`／`system`），顶层保留默认占位串，适配提示缓存且不破坏 WebSocket 增量差分 |
| `src/sdk-host/log-reader.ts` | 日志读取：把已授权的会话文件按查询解析成历史页、轮次页或原文续段，不建会话、不加载扩展与 MCP；按文件版本有界复用多个会话的只读当前分支解析结果，并把最新首页写入检查点 |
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
| `src/shared/session-api.ts` | 会话列表、打开、重载、删除与按会话读取历史的页面契约 |
| `src/shared/present-card-view.ts` | 会话内卡片载荷契约：卡片类型枚举（交付汇总、记忆候选）、动作白名单、文件段与候选段、字段长度上限与共享解析器，宿主投影与渲染层共用同一份判定 |
| `src/shared/session-run-api.ts` | 应用级运行清单、释放／结束与事件契约 |
| `src/shared/usage-stats-api.ts` | 会话用量明细（按日、模型×日、子代理×日）的 IPC 契约与类型校验 |
| `src/shared/extension-ui-api.ts` | 扩展对话、停靠确认卡（`approval` 结构化载荷与 `revise` 带意见退回）、通知、widget、确认正文上限与共享校验 |
| `src/shared/tool-operation.ts` | 宿主与页面共用的工具身份、操作分类及分组顺序；未知工具保留真实名称 |
| `src/shared/user-message-text.ts` | 用户消息里的技能块与图片标记处理，供摘要和展示共用 |
| `src/shared/image-annotation.ts` | 图片标注的编号、归一化位置、说明与整图意见契约，以及附属资料识别和校验 |

### 前端状态与服务

| 文件 | 用途 |
| --- | --- |
| `src/renderer/src/sessions/stores/session.ts` | 按项目的列表窗口与读取调度、按目标隔离的打开队列（新建、跨项目、重载与确认仍串行）、纯历史阅读与按需续聊、按标签意图提交打开、删除与待确认目标 |
| `src/renderer/src/sessions/stores/session-runs.ts` | 运行清单、副本状态、释放与结束 |
| `src/renderer/src/sessions/stores/session-view.ts` | 会话输入、阅读与展开状态，按标签保存待发送快照（含显式首发选择）、核对同步并保留未确认输入，原位新草稿的独立留底、以及图片与绑定标注的移交、还原与回收 |
| `src/renderer/src/sessions/stores/session-branch.ts` | 会话多分支历史归档、按轮分支状态与索引切换 |
| `src/renderer/src/sessions/stores/chat-navigation.ts` | 对话内跳转登记：按会话键发布轮次入口与当前轮，转交顶部栏消息定位意图 |
| `src/renderer/src/sessions/stores/extension-ui.ts` | 运行目标的扩展对话、通知、widget 展示副本；通知条由渲染层管理展示生命周期：info/warning 延时自动关闭，已关闭与跨会话同签名通知不重复展示，error 保留到手动关闭 |
| `src/renderer/src/sessions/stores/background-tasks.ts` | 后台任务按运行实例分片的展示副本：订阅宿主快照、只交当前实例的条目、停止与输出读取，失败原因如实保留 |
| `src/renderer/src/sessions/services/session.ts` | 会话请求桥接 |
| `src/renderer/src/sessions/services/session-runs.ts` | 运行清单与生命周期桥接 |
| `src/renderer/src/sessions/services/runtime.ts` | Runtime 状态、Prompt、回退、压缩、模型与思考程度命令、投影桥接 |
| `src/renderer/src/sessions/services/extension-ui.ts` | 扩展快照订阅与对话回应桥接 |
| `src/renderer/src/sessions/services/background-tasks.ts` | 后台任务快照订阅、停止与输出读取桥接 |
| `src/renderer/src/sessions/chat-view.ts` | 将消息与工具投影组织为聊天展示模型，保留图片与标注关系并还原可重发输入 |
| `src/renderer/src/sessions/clock.ts` | 聊天生成／工具计时与显示时钟 |
| `src/renderer/src/sessions/usage-format.ts` | token、费用及用量展示格式 |
| `src/renderer/src/sessions/usage-stats-view.ts` | 用量报表的窗口派生库：自然日窗口与窗口内聚合、趋势柱与轴线刻度、按日明细行、模型/项目/子代理分布行、会话列表与下钻过滤、日度热力图格子与分位分级、构成段与占比计算 |
| `src/renderer/src/sessions/services/usage-stats.ts` | 用量统计桌面桥接服务 |
| `src/renderer/src/sessions/tool-summary.ts` | 参数降级、宿主语义摘要文案、操作与状态汇总、路径相对化、Diff 片段计数及原文预览 |
| `src/renderer/src/sessions/extension-dialog-presentation.ts` | 扩展提示、选择及对话展示转换 |

### 界面

| 文件 | 用途 |
| --- | --- |
| `src/renderer/src/sessions/components/UsageStatsSection.vue` | 「用量」插件详情编排：页面级时间范围统一结算概览、趋势、按日明细、模型/项目分布与会话明细（Top 与下钻共用），全年活跃度热力图固定近一年窗口；分节可见时静默轮询刷新 |
| `src/renderer/src/sessions/components/UsageTrendChart.vue` | 用量趋势图：自然日补零堆叠柱、固定顶部读数行、三档刻度与网格线；有值柱点击下钻当日会话明细 |
| `src/renderer/src/sessions/components/UsageDailyTable.vue` | 按日用量明细表：窗口内自然日精确读数、最新在前；有记录日期为按钮，键盘可进入当日会话明细 |
| `src/renderer/src/sessions/components/UsageDistributionList.vue` | 模型／项目／子代理分布行列表：读数与构成条，整行按钮下钻到该维度会话明细 |
| `src/renderer/src/sessions/components/UsageSessionList.vue` | 用量会话明细列表：范围内消耗 Top 与各类下钻共用，行点击打开对应会话 |
| `src/renderer/src/sessions/components/UsageHeatmap.vue` | 近 53 周按日 Token 热力图：7 行日历格、月份与星期标签、四级强度配色、悬停读数与整图无障碍描述；有记录格子可点击下钻当日 |
| `src/renderer/src/sessions/components/UsageCompositionBar.vue` | 用量构成条：四段堆叠、段间 1px 分隔与非零段 2px 保底，供概览与模型／项目分布行复用 |
| `src/renderer/src/sessions/components/PromptComposer.vue` | 提示词与独立图片资料编排、视窗全局粘贴与剪贴板截图提取、对话期间草稿与标注编辑、文件树拖入相对路径引用与系统外部拖入分流（图片进附件区，其它文件以磁盘绝对路径引用进入草稿）、命令与补全；模型与思考程度胶囊位于输入行右侧、发送键之前，不在 ＋ 菜单里；＋ 菜单为一级分类行 + 二级面板的双级结构（技能与常用消息常驻面板内；技能取与斜杠补全同源的清单，点击在光标处插入 `/skill:<名称>` 命令胶囊而不发送，同一消息可插多条，宿主只展开开头那条；输入行是富文本，`@` 文件与目录引用与 `/` 命令以胶囊包裹，提交内容仍是纯文本）；固定提示词、图片及标注快照、后台提交与失败恢复；运行中排队条目按宿主回传逐条展示 followUp 条目并可插队（中止当前轮次并立即发送该条）、编辑、删除或整队撤回；显式同步及确认结束原运行后的输入恢复 |
| `src/renderer/src/sessions/components/PromptRichEditor.vue` | 输入坞的富文本输入：纯文本与引用胶囊混排、序列化与草稿恢复、`@` 与 `/` 的光标上下文、输入法组合态与纯文本粘贴 |
| `src/renderer/src/sessions/components/RuntimeThinkingSelect.vue` | 输入行右侧的思考程度胶囊：普通空标签与 `/new` 草稿均显示，候选来自模型目录预读，直接显示 Pi 英文档位标识；草稿未手选时，显示已保存且仍可用的逐模型默认档位（见[供应商与认证](providers-auth.md)）；能力未知或没有可调档位时禁用并说明。绑定后候选取会话能力清单，有多个候选或仍有待应用的首发档位时显示；切换不写全局默认，实际生效值以会话回报为准 |
| `src/renderer/src/sessions/components/PromptImageMaterials.vue` | 输入坞内图片附件行：导入、移除、缩略图与独立标注按钮双入口、标注数量展示 |
| `src/renderer/src/sessions/components/ImageAnnotationPanel.vue` | 左图右说明的独立标注面板、编号双向定位、同步删除与键盘调整入口 |
| `src/renderer/src/sessions/components/ImageAnnotationCanvas.vue` | 共用原图坐标系的编号与点框叠加层，支持编辑及桌面／局域网网页只读展示，不修改图片像素 |
| `src/renderer/src/sessions/components/ChatMessageList.vue` | 本地待发送／结果未确认状态及绑定图片标注展示、权威消息交接、历史加载、滚动与布局观察（运行中或刚完成窗口内贴底亦在右下角常驻磨砂状态胶囊，离底时附带「回到最新／回到底部」入口；已有过程消息时不重复显示底部静态运行横幅）；发布对话跳转入口并消费顶部栏定位意图；承接工作树隔离任务横幅挂载 |
| `src/renderer/src/sessions/components/TaskRunningBorder.vue` | 原版 Lancer SVG 流动运行边框的 Vue 挂载层：在会话处理当前请求、未等待扩展提问时提供非侵入视觉反馈，离屏与减少动态效果时停用 |
| `src/renderer/src/sessions/components/ChatTurnItem.vue` | 按轮摘要、展开与原文内容、多分支切换，同轮连续的纯过程消息统一收纳为无框画布流工作过程入口：运行中展示呼吸星芒、高对比标题呼吸与头部扫光、动词滚入、折叠态实时思考渐隐预览窗与展开态能量光束导轨（含无框左竖线流式思考正文），无实时摘要时仅由右侧胶囊显示耗时或统计，未手动切换时遵循设置中的执行过程默认展开状态（默认收起以突出最终回答正文）；含交付卡片的响应不算纯过程，不进过程抽屉，直接按正文行展示 |
| `src/renderer/src/sessions/components/TurnBranchSwitcher.vue` | 轮次多分支微型切换器（`‹ 1 / 2 ›`） |
| `src/renderer/src/sessions/components/WorktreeTaskBanner.vue` | 任务工作区状态底栏、固定目标与审阅合并（支持 Squash 与自动清理）、运行终端关闭确认与放弃删除流程 |
| `src/renderer/src/sessions/components/ChatMessageItem.vue` | 单消息、图片编号及说明、思考抽屉（含折叠头本地意图摘要）、过程抽屉内省略独立表头行的时间线节点（按思考／运行中／成功／失败／未确认五态区分，仅全部显式成功标完成态，未确认保持中性）与同行右端用量微标、流式打字光标与工具归组面板；交付卡片的调用单列为卡片行（不进面板、不计入面板统计） |
| `src/renderer/src/sessions/components/HistoryLoadSentinel.vue` | 历史加载触发哨兵 |
| `src/renderer/src/sessions/components/BackgroundTasksBar.vue` | 输入坞上方的后台运行条：合并运行中的常驻命令与子任务，收起一行显示条数、端口摘要与计时；展开按「命令／子任务」分组，命令可读最近输出（按需拉取尾部，不做实时推送）与停止，子任务可打开执行弹窗，也可在运行条确认后单项中止；无后台项时隐藏运行条，已打开的弹层仍可显示 |
| `src/renderer/src/sessions/components/ToolCard.vue` | 独立渲染时单行紧凑展示操作分类徽章、真实工具名、语境化参数、可选同行用量微标与状态耗时胶囊；在 `.turn-process-body` 过程流内退为无框步骤行（失败态使用危险色语义底色），主动展开后浮出单层轻浮纸片展示结构化结果卡片、Diff 与调试抽屉，原文按需展开 |
| `src/renderer/src/sessions/components/PresentCard.vue` | 会话内卡片：按固定外壳展示标题（头部带）、字段网格、交付汇总的文件清单（三组相对路径，行内「定位」复用 `desktop:project-entry-reveal`，工作区目标由当前项目与运行实例推导，失败原因就地显示）、记忆候选（条目已落库：默认全选、可编辑类型／标题／正文／规则键与非规则状态，未改动的条目不进保存请求，替代链引用不展示，形式不完整就地标错，保存后锁定编辑）、可折叠正文与主次按钮带；占满消息列做独立展示行，不限宽居中、不套执行面板；按钮按动作 ID 转发到既有通道（`memory.save` → 候选修订通道 `desktop:memory-save-candidates`，未关联项目按全局记忆落库并就地提示；`copy.text` → 剪贴板），终态与失败原因就地展示；窄容器下字段转纵向堆叠 |
| `src/renderer/src/sessions/components/ToolResultPreview.vue` | 工具结果的计数口径、命中内容、来源、历史状态与省略提示；只展示投影，不发起额外查询 |
| `src/renderer/src/sessions/components/UsageDetailDialog.vue` | 会话用量明细与独立的 Codex、OpenCode Go、Antigravity 账户额度展示、按需读取与手动刷新 |
| `src/renderer/src/sessions/components/AntigravitySessionPane.vue` | 按项目挂载的独立 Antigravity ACP 会话面板，不写入 Pi 会话状态 |
| `src/renderer/src/sessions/components/SessionArtifactsRail.vue` | 会话快照面板：头部固定，区分进行中、已完成、已停止与已失败，运行时显示当前动作。分组在画布内滚动，整行标题可折叠，读取文件默认收起，分组开合不持久化。执行计划标注可定位的提交轮次，以完成数和分段进度条展示进度，高亮当前轮正在执行的任务。文件只作索引，悬浮或聚焦查看路径与读写次数。执行活动按技能、扩展工具、子智能体和 MCP 分节，不列 shell 命令及环境信息；子智能体、MCP 和检索记录有锚点时通过 `requestJump` 定位原轮，网页在内置浏览器打开 |
| `src/renderer/src/sessions/session-artifacts.ts` | 会话快照的纯函数派生：根据流式与压缩状态、最新轮的助手消息和工具执行判断当前状态；从宿主累计的 `SessionActivity` 和全量工具执行整理会话索引并映射跳转锚点。写入过的文件只列入文件变更，按最近写入轮次倒序、同轮按写入次数降序；仅读取的文件单列。默认展示文件名，同名时补充可区分的最短目录后缀 |
| `src/renderer/src/sessions/live-status.ts` | 纯展示层实时阶段与 Thinking 意图摘要派生：基于当前轮消息块、`runtimeStore.tools`（按 `toolCallId` 关联运行中工具，含委派工具的子任务活动计数与最近事件时刻）、压缩状态、扩展弹窗等待态与末次活动时间映射分阶段状态及停滞提醒，以 `turn?.startedAt` 为计时基准并在 `conversationKey` 切换时隔离状态，并在本地零 Token 提取英文 Thinking 末段中文意图摘要 |
| `src/renderer/src/sessions/components/ExtensionDialog.vue` | SDK 扩展交互队列的当前模态对话（`approval === null`）；`confirm` 形态顶部锚定，点遮罩拦截并轻抖提示，不静默取消 |
| `src/renderer/src/sessions/components/ApprovalDockCard.vue` | 输入坞上方停靠确认卡：渲染带 `approval` 的队首确认请求（原位新草稿不渲染，新请求经 `aria-live` 播报），不压暗上方正文；支持带意见退回（`Alt+R` 展开、`Ctrl/⌘+Enter` 提交）、拒绝、取消（意见框展开时 `Esc` 优先收起意见输入，否则取消）与收起至输入坞下方胶囊；收到输入坞发送拦截脉冲时轻抖并提示 |
| `src/renderer/src/sessions/components/ExtensionNotificationBar.vue` | 扩展通知展示 |

核心打开链、Store、宿主入口及投影职责已由源码读取；投影辅助实现与界面文件结合导入、模板和接口调用映射，不将本表视作逐函数质量结论。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/sessions/ipc.ts` 的 `registerSessionHandlers`、`src/main/sessions/runtime-ipc.ts` 的 `registerRuntimeHandlers`、`src/main/sessions/extension-ui-ipc.ts` 的 `registerExtensionUiHandlers`、广播，`src/main/app-lifecycle.ts` 的生命周期及 `src/renderer/src/shell/components/AppDialogHost.vue` 的确认弹层。
- [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)：`src/renderer/src/sessions/stores/runtime-core.ts` 持有展示状态与投影分片，`src/renderer/src/sessions/stores/runtime-history.ts` 持有历史缓存，`src/renderer/src/sessions/stores/runtime.ts` 为装配门面；`src/shared/runtime-api.ts` 提供综合契约。
- [F-sidebar](shared.md#f-sidebar项目会话树混合)：项目树中的会话与运行状态。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：SDK 定位、固定环境、产品资源清单与进程终止。SDK 动态加载不代表宿主可自行选择任意授权目录。
- [记忆](memory.md)：宿主初始化时携带受管记忆配置并在资源加载前写入，会话按插件启用状态装配内联记忆能力（`src/sdk-host/memory/`）。
- [F-ui](shared.md#f-ui前端共享展示共享)、[F-style](shared.md#f-style全局主题与业务样式混合)：Markdown、数学、复制、浮层和聊天样式。
- [项目与信任](projects-trust.md)：登记项目与目标授权；[工作区](workspace-tabs.md)：原标签绑定、选择与关闭。两模块不拥有 SDK 分配权。
- [供应商](providers-auth.md)：`RuntimeModelSelect.vue` 提供输入行内的模型胶囊，持久默认模型不等于当前会话模型；`UsageDetailDialog.vue` 经认证服务读取 Codex 与 OpenCode Go 账户额度，经供应商模块的 Antigravity 服务读取本机 CLI 账户额度；查询机制与凭据边界分别由对应模块维护。
- [文件](files-editor.md)：`project-file` Store 提供 `@` 文件与目录候选；[资源](resources-mcp.md) 提供技能和命令补全；[偏好](preferences.md) 提供快捷输入。

## 关键调用链

输入坞的用量指标打开“用量与额度”弹窗，保留本会话统计并按需读取 Codex、OpenCode Go 与 Antigravity 账户额度，支持手动刷新。两段独立：缺少可用凭据或本机 Antigravity CLI 不可用时不展示对应区块，加载中不占位；接口失败和缺失窗口分别展示，不把账户额度计入会话用量；关闭或卸载后忽略迟到响应，重新打开时读取当前账户快照。查询链路见[供应商与认证](providers-auth.md#调用链与数据所有者)，不经过会话 SDK 宿主。

输入坞将 `/memory` 和 `/memory status` 交给记忆扩展，以文本返回启停、连接和项目状态。`/memory status json` 返回结构化详情。任务召回的关键词与摘要随工具调用展示。

1. 页面表达打开意图：标签 Store 计算 `ChatOpenIntent`，`session` Store 固定项目与标签（同项目按会话分队列，新建、跨项目、确认与重载经全局屏障串行）；选择本身立即落到标签，不等打开动作整体收尾。查看普通历史会话默认只读取首页历史并显示（命中已同步后台投影时跳过日志预览与快照重读），不提前创建运行环境，直到发送新消息或显式继续时才按需绑定；未绑定时可继续翻页、展开轮次与续段，并发同目标首页请求共用在途读取，失败即降级。页面只给项目与会话，由主进程判定该会话当前走绑定路径还是日志解析；主进程按会话持久绑定解析对应工作区并在响应中回传，标签据此同步工作区环境。
2. 主进程校验登记项目与信任，注册表管理占用，Runtime 桥决定复用、切前台或建立宿主；前台选择按主进程分配的序号收敛，过期选择在切换前台与复用之前直接拦截并拒绝，避免慢请求把前台切回旧目标。项目成为当前项目时预热只读池中的一个解析宿主，供查看历史与随后的绑定共用。
3. 宿主请求会话目标准备，主进程按来源实例的归属项目复核目标，再返回绑定代际与目录；宿主不能自行编号授权。
4. 输入坞点击发送即固定本次提示词、图片、绑定标注及显式首发选择，清空本次输入，并按原标签显示本地待发送消息。目标未就绪时先走会话打开链；就绪且投影同步后，若有手选首发配置，先在原绑定应用所选模型，再应用并读回所选思考档位，确认后才经 Runtime 服务提交固定目标与输入快照。预读默认值只用于展示，未手选思考档位时沿用 Pi 的实际档位。普通提示词进入命令、输入处理器与模板管线。图片说明在实际启动用户轮次时作为 SDK 独立附属消息提供。SDK 事件转换成消息、工具与活动投影，图片标注关联回原用户消息；主进程广播到可信页面。宿主在连续输出期间合并发送进度通知，消息结束时随会话状态立即报告当前绑定已发出的最高投影序号。即使其他状态不变，主进程也会转发序号变化。本地待发送展示与 SDK 受理、正式投影到达是不同阶段。
5. 运行中提交按提交方式处理：宿主收到 `prompt` 帧时，若会话已处于官方流式态，缺省 `followUp` 交给官方队列（等当前 run 结束再作为下一轮，受理回执 `queued`）；带 Ctrl/⌘+Enter 的 `steer` 则取消挂起交互、中止当前 run 与独立 Bash，等待空闲后以不带排队方式的新 prompt 启动新一轮（受理回执 `started`），等待沿用停止的超时与恢复判定，旧轮次未收敛时不启动新轮次，期间拒绝并发提交、队列操作与生命周期写操作。其余 `followUp` 排队项保留在新一轮之后执行；失败、冲突或被停止取消时不启动新轮次，按冲突或恢复受阻收敛。非流式忙碌（独立 Bash、等待交互）与压缩进行中仍直接拒绝，压缩阶段官方不接受排队，队列派发空档则先等窗口打开再判定。排队条数取自状态快照的 `pendingMessages`，明细由 `queue` 帧的 `snapshot` 动作按需读取，输入坞上方只列 `followUp` 条目（宿主索引保留 steering 偏移）：`promote` 先中止当前 run，空闲后清空并按原行为重入其余条目，再把目标作为新一轮发送，任一步失败或取消时恢复完整原队列；`remove` 清空后重入剩余条目；两者都不重入图片，含图片的 `followUp` 提交会使页面禁用这两个动作；编辑等于删除后把原文交回输入框。停止键先等在途队列操作落定，再收集队列文本并调用宿主中止；收集未确认时暂缓停止并保留队列文本。宿主中止会取消待启动插队、中止当前 run 与独立 Bash 并清空队列，页面因此先把队列文本回填草稿。队列条数变化会推进 `activityVersion`，因此运行中的中断确认需重新按键确认。
6. 页面校验代际／序号并应用增量；切回实例时可复用模型清单，绑定匹配且本地已同步的投影分片仍须核对宿主进度。若宿主报告的序号领先于本地已应用的序号，页面主动补读快照，无需等待下一批增量。换会话、日志预览交接、缺少有效基准或序号断档时也会重取快照。同一绑定的快照水位不倒退，读取失败或未覆盖状态与增量共同指示的最高序号时，按有限次数退避补读。主进程对过期或绑定不符的批次、页面对投影同步异常分别限频记录原因、身份与序号，不记录消息正文或工具参数。早期历史和超长正文按会话读取当前分支，不接受任意文件路径，分支已变时按权威基准重建一次。
7. 回退基于官方条目身份建立新分支，并在执行前将当前分支的回复归档至多分支历史栈；压缩由 SDK 处理。当前渲染端回退未贯通代码硬重置，Rewind 仅执行会话消息回退；处于任务工作区时的代码恢复留在独立检查点阶段实现。成功请求和最终展示收敛不是同一个时点。
8. 删除会话先按登记占用结束或释放实例，再删除受限会话文件并刷新列表。关闭标签保留历史，与删除不同。
9. 流程门禁确认由内联工具 `request_confirmation` 发起：宿主 `ExtensionUiBridge.piDeskRequestApproval` 发出带 `approval` 载荷与完整纯文本 `message`（含风险级别）的 `confirm` 交互，经 `ui-request` 进入主进程镜像与 `extension-ui` Store；队首带 `approval` 时由输入坞上方 `ApprovalDockCard.vue` 渲染（模态 `ExtensionDialog.vue` 只消费 `approval === null` 的对话，避免双弹），支持批准、带意见退回（`revise`）、拒绝与取消（`cancelled`），收起后从输入坞下方胶囊恢复；停靠卡未收起时输入坞拦截新消息发送并轻抖提示，模态 `confirm` 点击遮罩同样拦截并轻抖。非桌面宿主与局域网网页端按完整纯文本 `message` 回退为确认／拒绝，无交互界面时明确拒绝放行。

## 状态与边界

工具卡、相邻工具组与执行抽屉使用同一操作分类。宿主从完整参数与结果提取有界语义摘要，实时与历史路径共用提取规则，摘要不依赖已经截断的 JSON 原文。卡片折叠时以单行三段式呈现操作分类徽章、真实工具名首要身份、语境化参数及改动量；展开先看命中内容与来源、文件 Diff，原始参数和结果在底部抽屉按需展开、续读。返回数、工具报告的总匹配数、文本预览中的可见条目数分别表达，缺失统计保持未知；部分报告、失败、无返回条目和截断不混同。Diff 标明结果或参数推断来源，可见片段计数不冒充完整文件改动量；页面不读项目文件或重跑工具补造展示事实。摘要类型、边界与载荷校验见 [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)。

运行注册表是运行身份、绑定代际、工作区授权和占用真源；SDK 持有会话及历史；renderer 保存展示副本、后台投影留底与有限历史缓存。后台新建与接入已有会话复用同一条授权与打开链，按目标项目复核信任，不参与桌面前台选择，也不清扫或占用桌面空白会话；远程首次发送创建与结果未知保护见[局域网访问](lan-remote.md#状态与边界)。会话列表按项目取有界窗口，不能当作完整运行清单；列表由项目切换、删除、回退与新增会话落盘后的补读维护，打开与重载不回传列表，切换链不等目录扫描，列表读取失败也不回退已完成的切换。

列表每次仍扫描目录与文件元数据，保持文件 mtime 排序；窗口内的摘要按文件版本有界缓存，同版本的在途读取共用任务，读取前后复核文件身份，瞬时读取失败不缓存为无效摘要。页面按项目合并读取：强制刷新安排后置补读，旧响应不覆盖更晚的刷新或删除结果，删除回传的窄窗口不收起已展开列表，而是补读所需窗口。

已有会话的聊天面板在活动标签与前台身份一致时显示，或在该标签有该会话的日志历史时显示：身份已匹配就先展示缓存内容，普通 Pi 历史在日志展示态允许编辑与发送（发送时按需绑定运行实例），未绑定前仍禁用回退、压缩与对旧运行实例的操作，不拿打开动作的收尾当可见条件。本地待发送消息也能独立保持面板可见，身份未匹配时仍隐藏原会话内容，不退回整页占位。原位新草稿使用独立空态与输入身份，提交后由待发送展示接替空态，不以旧 Runtime 的就绪状态决定展示或发送目标；新建流程见[工作区标签](workspace-tabs.md#关键流程)。

本地待发送状态固定原项目、标签与本次输入，独立于权威投影，不生成历史身份，也不提供回退操作；后续编辑属于下一份草稿，不混入当前提交。同一标签有待发送消息时不重复提交，界面命令也先保留草稿并拒绝穿插。正式用户消息到达后交还展示位；请求受理不等于正式投影已同步，待发送气泡也不代表 SDK 已执行或历史已落盘。

请求受理后安排一次有限的同步核对；仅在原标签仍展示原绑定时补读权威投影。原目标未连接、绑定变化、同步未完成或未发现正式用户消息时，保留为「结果未确认」，不据此判定输入未执行。输入坞的「重新同步」只核对投影，不再次提交输入；等待边界以 `src/renderer/src/sessions/stores/session-view.ts` 为准。

「结束原运行并恢复输入」须显式确认，先重新核对消息，再按原目标结束运行；原槽位已确认释放且标签仍为空白时可直接恢复。结束未确认或目标变化时保留原输入，后续草稿仍按原归属交回。恢复保留文字、附件及后续草稿，不自动发送；关闭期间已观察到正式消息时只交回后续草稿，不重复恢复原输入。切走或卸载后的恢复快照留在原标签，重新进入时才交回输入，不转投其他标签。

首发设置应用失败时不发送，保留显式选择并按原归属恢复输入；已绑定后的重试仍先核对首发设置。启动或提交失败时，输入按原归属合并恢复，保留后续草稿和新附件；已观察到正式用户消息时，不再把同一输入恢复成可重复发送的草稿。启动等待期间切换项目、标签或卸载输入组件会取消自动发送，将快照连同后续草稿保留在原标签，重新进入后恢复输入而不自动重发；标签关闭时回收附件。请求已经发出后切换展示不撤销执行，迟到结果只收敛原请求与输入归属。

历史读取按会话寻址：页面只给项目与会话，已由运行实例接管时由绑定路径读权威分支，未接管时由日志解析作答；两条路径返回同一套条目身份，缓存合并规则不区分来源。日志路径是展示副本，覆盖历史页、轮次页与原文续段，因此未绑定的会话也能查看与翻页；但在会话真正绑定前不向 SDK 提交输入，也不能回退或压缩。绑定到同一个会话时日志展示不提前清空：先取一次权威基准，应用成功后才交还展示位，交接中间不出现空白。日志读取失败、结果不属于请求目标或被更晚的选择取代时一律不写入，界面退回原来的等待呈现；文件戳在读取前后各复核一次，读取期间被改写按目标失效处理。

两条路径的「这一页已经过期」（绑定代际变化、日志文件被改写或游标不再属于当前分支）在会话编排层统一归成 `HISTORY_STALE`，页面据此按权威基准重建一次，而不是当成项目未登记或宿主未就绪报错；其余失败仍按原分类上报。

Pi 日志由 SDK 宿主解析；新旧 Antigravity 历史由主进程直接读取，不经 SDK 宿主，回看不启动执行会话。只读宿主池按项目保活用于解析 Pi 日志的进程：它不承载会话、不登记运行实例、不进入页面运行清单，也不参与项目移除的活动判定。日志读取优先复用该会话仍可用的原服务宿主，再借同项目执行宿主，没有才用池中宿主；只有宿主失效才重选一次，文件版本、游标与解析错误不盲目重试。池中宿主在打开已有会话时按原对象接管，接上运行身份与授权回路，进程内缓存无需搬运；读取不新增执行占用，也不因此改为共享多会话执行宿主或默认常驻。

新建会话没有会话标识，按会话寻址根本命中不到池宿主，因此它也按项目接管同项目已预热的那个进程：启动时预热或读取列表后建立的解析宿主直接成为执行宿主，首个新对话不必重付一次进程冷启动。接管路径统一经 `prepareHost` 补上授权回路，接管后的会话与新建宿主行为一致，不因来源不同而缺工具。

历史读取由池租约或管理器读取计数保护，在途读取不被自动回收；读取结束后按宿主当前归属重新安排回收。池内空闲计时从最后一次读取结束起算，确认回收后才移出登记，关闭未确认时保留监督并禁止借用或接管。显式关闭与应用退出不受读取保护阻挡。

日志解析结果在宿主内按项目、会话、规范文件与文件版本有界复用，同版本并发共用解析，不保留原始日志文本。首页与稳定活动检查点彼此独立，也不落盘或跨进程传递：首页按文件戳与分支尾匹配；稳定活动从官方分支累计，与实时工具状态分开，恢复时核对完整前缀及投影版本，绑定时再核对实际 SDK 分支。同一 manager 的连续追加只累计新增条目，无事实变化时复用视图；分支不匹配则重建。检查点命中不能省去 SDK 打开会话文件，也不能把旧绑定的实时状态当作恢复基准。

桌面图片通过输入坞导入、文本框与活动视窗全局快捷粘贴（兼容系统截图 items 提取）或拖入，在输入框上方以附件 Chip 展示；在 Agent 运行与流式响应期间，图片附件与标注编辑保持可用；附件 Chip 支持缩略图与独立标注按钮进入标注面板。点标记或矩形区域与各自的编号、说明绑定，支持整图说明；图上编号与说明双向定位，删除时一起删除，不重新排列其他编号。画面只叠加标记，不改写原图像素；存在未填写说明的标记时不提交，类型和内容边界见 `src/shared/image-annotation.ts` 与 `src/main/sessions/prompt-input.ts`。

发送时图片及标注与提示词一起固定，但说明不拼入提示词，也不作为命令或模板的文字参数。模型接收图片本体及独立的编号、比例坐标和说明；结构化资料随 SDK 会话历史保存，实时与历史投影按原用户消息中的图片顺序还原，不另建用户轮次或回退身份。失败恢复及修改重试保留可还原图片与绑定说明，提示词回到输入框，图片资料回到独立区域；处理器消费输入但未走常规提交时保留图片资料，不自动重发。


未提交的提示词、图片及标注草稿和阅读状态只保留页面内；空闲回收后的会话可在发送时恢复，不意味着应用重启后恢复所有运行任务。应用退出关闭 SDK 宿主，终端常驻是另一条生命周期。独立宿主不隔离项目文件，多会话不承诺自动解决并行文件修改。
