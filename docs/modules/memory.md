# 记忆

模块 ID：`memory`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责用户级全局记忆的开关、随包受管运行环境状态、记忆库状态探测与首次创建、会话卡片上记忆候选的保存（plan→commit 走引擎既有校验）、按库内全部条目读取画像与语气风格并编辑已有条目（保存同样走 plan→commit），以及把这些状态推送给已就绪的 SDK 宿主。入口为「记忆」插件详情（设置页「插件」分节进入，旧 `memory` 分节标识仍可深链）。停用该插件与关闭用户开关是两层：插件停用后宿主不再注入记忆（看启动期快照，重启生效），用户开关则按偏好随时生效。

记忆库是当前系统用户的 `~/.agents/memory-store/memory.db`（SQLite，WAL），所有项目共用同一库，不按目录或项目身份过滤，不写入项目目录；开关默认开启，用户可在设置页关闭。引擎由随包 CPython 与 IANA 时区数据执行，不使用系统 Python、不依赖项目虚拟环境；运行资源或配套引擎缺失时明确报告，不回退其他解释器。

不自动创建或迁移记忆库、不重建词项、不强杀已启动的提交。旧 Markdown 库只经显式 `migrate` 一次性导入，旧目录改名为 `<原目录>-archive-<时间戳>` 保留可读；导出快照只供人阅读，不参与写回。开关保存成功后才生效；宿主未确认采纳时只报“未确认生效”，不把已保存的真相改写为失败。

## 专属文件

### 主进程、桥接与契约

| 文件 | 用途 |
| --- | --- |
| `src/main/memory/memory-manager.ts` | 开关、配置版本、运行环境与库状态探测、经用户确认的首次创建、全量画像与风格读取、记忆候选与设置页画像/风格保存（按注册表匹配归属→引擎 plan→commit；画像保存提交前剔除失效来源）、向宿主推送配置 |
| `src/main/memory/ipc.ts` | 状态、开关、创建、正文读取、画像/风格读取与列表、画像/风格保存、候选保存等固定通道的调用者与参数校验 |
| `src/shared/memory-api.ts` | 通道名、快照与结果契约、读取与写入入参校验 |
| `src/shared-process/memory-runtime.ts` | 受管运行环境布局与清单校验、全局库位置、宿主配置的受限校验与序列化 |
| `src/preload/memory.ts` | 固定通道调用与结果契约校验 |
| `src/renderer/src/memory/services/memory.ts` | 页面桥接定位与响应校验 |
| `src/renderer/src/memory/labels.ts` | 画像领域、依据、依据选项与作用范围的中文展示文案 |
| `src/renderer/src/memory/use-memory-assets.ts` | 画像与风格列表的读取、失败原因与刷新序列，以及概览读数需要的派生计数 |
| `src/renderer/src/memory/components/MemorySettingsSection.vue` | 概览带（开关与读数）、记忆资产卡（唯一的刷新入口与错误出口）、运行与存储折叠块；库可用时才挂载资产列表 |
| `src/renderer/src/memory/components/MemoryProfileSection.vue` | 按领域筛选后列出画像，整行打开只读查看弹窗，编辑转交编辑对话框 |
| `src/renderer/src/memory/components/MemoryAssetDetailDialog.vue` | 记忆资产只读查看弹窗：画像正文、风格要点与全部原句，不提供保存 |
| `src/renderer/src/memory/components/MemoryProfileEditorDialog.vue` | 画像编辑：作用域、依据、标题与正文；领域锁定，来源记录沿用 |
| `src/renderer/src/memory/components/MemoryStyleSection.vue` | 列出语气风格与原句总数，整行打开只读查看弹窗，编辑转交编辑对话框 |
| `src/renderer/src/memory/components/MemoryStyleEditorDialog.vue` | 风格编辑：名称、场景、要点与原句样本的删改与补录 |

### 宿主与产品资源

| 文件 | 用途 |
| --- | --- |
| `src/sdk-host/memory-configuration.ts` | 宿主内配置持有者：写进程环境并向已加载扩展推送变更 |
| `src/sdk-host/product-resources.ts` | 产品资源装配、从共享目录只读加载用户级 `AGENTS.md` 与 skills、扩展加载结果分级与必要组件核验，并核对配置是否已注入 |
| `resources/agent/extensions/pi-memory/` | 记忆扩展：请求级背景、工具注册、会话控制与写入闸门 |
| `resources/agent/skills/memory/` | 配套规范、引用与 SQLite 存储引擎 `scripts/memory_store.py`（库文件固定为 `<store>/memory.db`） |
| `resources/agent/bundle.json` | 上述扩展、Skill 与引擎入口及组成文件声明 |
| `resources/memory-runtime/manifest.json` | 受管 Python 与时区归档的固定地址、SHA-256 与目标布局 |
| `scripts/prepare-memory-runtime.mjs`、`scripts/stage-memory-runtime.mjs` | 显式准备归档、校验后解压缓存；把当前平台的一份暂存到宿主产物旁 |

扩展与引擎的具体行为见 `resources/agent/extensions/pi-memory/README.md` 与 `resources/agent/skills/memory/SKILL.md`；本文只记录请求背景的注入通道、范围与边界，不复述工具参数与检索实现。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/app-lifecycle.ts` 注册记忆通道；`src/main/services.ts` 建立唯一的记忆管理器并注入宿主创建参数。
- [F-config](shared.md#f-configdesktop-配置混合)：开关经 `MemoryManager` 写入 `desktop-config.json`，只读降级时不假称已保存。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：`memory-runtime.ts` 的布局与清单校验；`pi-paths.ts` 的 agentDir 与宿主产物定位。
- [F-build](shared.md#f-build构建与发行上下文)：`sdk-host:build` 依次暂存产品资源与受管运行环境，随 `out/**` 进包；macOS 签名排除其中的时区数据。
- [会话](sessions-chat.md)：宿主初始化与配置推送走 `src/main/sessions/sdk-host-manager.ts` 的协议请求；会话创建时装配产品资源。会话内 `/memory off|on` 只控制当前分支，不能绕过桌面全局关闭。
- [资源与 MCP](resources-mcp.md)、[偏好](preferences.md)：技能与扩展命令的展示沿用资源模块；本模块只拥有记忆开关与库生命周期，不接管偏好存储与资源预读。

## 请求背景的注入通道

每轮请求的背景由扩展在宿主侧装配：`context` 钩子调用 `MemoryRuntime.background`，把结果作为 `display: false` 的 request-only 自定义消息置于消息列表首位再交给模型。因此背景不经过模型调用工具、不在界面渲染，正文也不写入会话；每次装配另追加一条 `pi-memory.injection.v1` 自定义条目（各段状态、条目身份与 240 字摘要），可在会话 JSONL 中核对本次到底注入了什么，它不进入模型上下文。

展示端分两种：桌面输入 `/memory status` 时由渲染层打开「记忆注入」卡片，数据经只读请求读取当前绑定会话分支里最近一条审计条目（不跑命令、不读库），四个分段（适用偏好、语气风格、常驻约定、当前项目近况）以 tab 切换，点击条目展开摘要；被截断时记录条目按 ID 走只读 `desktop:memory-read`，画像条目走只读 `desktop:memory-profile-read` 按领域取全文（只接受四个固定领域），风格条目走只读 `desktop:memory-style-read` 按 1..10 个真实风格 ID 取要点与全部原句；CLI 与带 `json` 参数的形式仍输出文本，`/memory status` 是摘要，`/memory status json` 是完整字段。正文读取只接受会话审计里出现过的真实 ID（1..50 条），不写库、不产生标注，也不提供关键词或数量扫描。

| 内容 | 时间范围 | 选取规则 | 上限 |
| --- | --- | --- | --- |
| 适用画像 | 不限 | 仅 `scope=global` 或已选领域的当前画像 | 正文超过 20000 字符时不截断，改为提示按领域读取 |
| 常驻约定 | 近七天滚动窗口 | 只收 `decision` 与 `constraint`，同一项目同一 `rule_key` 只取最新有效版本（旧版已由 `superseded` 标记）；只注入当前项目与通用（无项目归属的跨项目约定）两类归属，其他项目的记录不进入常驻 | 与近况共用 `RESIDENT_BUDGET`（`context.ts`），超出时约定降为索引行 |
| 当前项目近况 | 近七天滚动窗口 | 只收当前项目归属且 `status=active` 的 `progress`／`issue`／`fact`／`preference_evidence`，名额先裁到有限条，逐条标注类型；`resolved`／`archived` 记录不进入近况，仍可按需检索 | 最多 3 条、单条正文 1200 字符，与约定共用同一份合计预算 |

需要模型自己调用工具的情形：记录在七天外；记录在窗口内但类型不是决定或约束，且不在这三条近况之内；同一 `rule_key` 的旧版本（已 `superseded`）；该条因合计预算被降为索引行或被丢弃；记录属于其他项目（不进入常驻，背景末尾只报条数）。七天是常驻背景的窗口，超出窗口的内容不会自动注入，需要时按 `memory_search` 或 `memory_rules` 取。未识别当前项目时（未登记目录、独立 CLI）不做归属过滤，也不生成近况段，正文仍按日期倒序、同日约束在前。

装配失败或超时都不扩大查询，也不把读取故障当成无命中：约定与近况是同一次结算，任一读取失败整份不缓存，下一次请求整份重算一次，仍失败才停止；画像段失败或超时按段降级并写明原因、不重试，其查询与约定段共用短片预算。停止重试后不再整段静默消失，而是在所属段下留一行未注入原因；因合计预算未注入的条数与覆盖截止日期同样写明。停用（含按执行模式派生）也会在背景里留一行说明与 `disabled_by` 成因。背景只是数据，不授予执行命令、外传信息或变更权限，也不改变当前用户要求与已核实事实的优先级。

非规则记录的保存语义带状态生命周期：`progress`／`fact`／`preference_evidence` 支持 `active`／`archived`，`issue` 支持 `active`／`resolved`／`archived`；`resolved`／`archived` 不进入当前项目近况，仍可通过检索与原文读取访问历史。`progress` 保存时必须显式给 `status`（不接受缺省），正文含提交号、改动行数或括号内文件数的 `active progress` 由引擎拒绝——已完成流水不能占用近况名额；`fact`／`issue` 仍可省略状态。规则记录仍用 `superseded` 替代链，不使用这两个状态。

## 数据流与边界

1. 插件详情读状态：主进程只读探测运行环境与库形态，返回开关、运行环境版本、库路径、库状态与时区。
2. 用户切换开关：主进程保存配置后递增配置版本，再把新配置推给所有已就绪宿主；未就绪宿主在下次初始化时读到最新值。
3. 首次创建：仅当库根既不存在或缺少 `memory.db` 时可用；先展示目标位置与时区并取得真实用户确认，再由受管解释器执行 `init`，创建后重新探测，失败不留下半成品结论。
4. 会话使用：宿主在建立会话前把配置写入进程环境，扩展据此决定可用性；配置版本变化使旧会话状态与缓存整体作废。
5. 库内容本身（记录、画像、月摘要、词项、标注事件、待确认计划、风格资产与取样排除集合）由扩展与存储引擎维护，本模块不读写正文（画像与风格的列表/保存入口只做受控转发），也不把库状态当作内容质量结论。写入入口有两个：
   - 会话卡片：模型先用 `memory_save` 直接写入并拿到 `new_record_ids`，再把这些记录连同替代目标发成卡片；用户在卡片上改过的条目经 `desktop:memory-save-candidates` 以「新增一条并替代原记录」落库——plan→commit 在同一次调用内连续执行，会话身份由引擎生成，agent 固定 `pi-desk`；未改动的条目不进请求，全部候选与库内完全重复时引擎拒绝并就地显示，部分重复被跳过，并发保存以 BUSY 互斥。
   - 设置页：`desktop:memory-profile-save` 把画像保存成「新增一条并替换旧 ID」，提交前剔除已不存在的来源记录并把条数随回执返回；`desktop:memory-style-save` 保存风格，名称不变时覆盖本条、改名时替换本条，被删掉的原句进入排除集合。两者与卡片候选共用同一条 plan→commit 与同一把写入互斥。
6. 没有「应查未查」检测：模型是否调用记忆工具不受约束，也不因此阻断任何写操作。只读的记忆工具（`memory_status`、`memory_search`、`memory_rules`、`memory_read`、`memory_profiles`）与轻量标注工具 `memory_reinforce`（只写库内去重事件）已加入门禁放行集合，写记忆正文的工具经写入闸门后直接提交。
7. 配置读取失败与用户主动关闭在会话内不可区分：两者都表现为 `disabled_by: "user"`，`/memory status` 不单独报告读取故障。
8. 记录的项目归属由宿主按项目注册表解析后随保存写入，写入的是记录级字段而非新的段标记。项目 id 由项目名派生：固定命名空间加归一化名称（NFKC、去首尾空白、小写）取 UUIDv5，同一名称在任意机器与任意 userData 下一致；改名即换身份，应用启动时先把记忆库归属按「旧 ID → 派生 ID」全部 reassign 成功才写回配置，失败保留旧 ID 并在下次启动幂等重试。启动只遍历当前注册表里的旧 ID，不在本机注册表内的旧归属由 `scripts/align-project-identity.mjs` 按「旧 ID → 项目名」映射改判，映射只能由人维护，脚本不按目录名或内容猜项目。不同目录使用同一项目名会派生同一 ID，目前靠命名约定避让。无项目归属即通用记忆，承载跨项目的方法与写法约定，未登记项目与独立 CLI 同样留空，读取与召回仍覆盖全库。
9. 有用性标注独立于记忆正文：`memory_reinforce` 只经引擎 `reinforce` 子命令写 `reinforce_events`（主键为记录 ID + 会话哈希，每记录每会话一条），不写正文、词项，也不递增库版本。标注只影响 `memory_search` 与 `memory_rules` 的 BM25 排序乘子（有界封顶、按最近标注时间衰减，常量在引擎 `REINFORCE_STEP` / `REINFORCE_MAX_BOOST` / `REINFORCE_DECAY_DAYS`），不改变常驻注入资格；注入块头带真实记录 ID 供按 ID 标注，规则被替代后新版本从零积累标注，清空事件表即整体回滚。
