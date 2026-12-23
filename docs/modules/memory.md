# 记忆

模块 ID：`memory`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责用户级全局记忆的开关、服务器连接配置与清除、状态探测、会话卡片上记忆候选的保存、按库内全部条目读取画像与语气风格并编辑已有条目，以及把这些状态推送给已就绪的 SDK 宿主。入口为「记忆」插件详情（设置页「插件」分节进入，旧 `memory` 分节标识仍可深链）。停用该插件与关闭用户开关是两层：插件停用后宿主不注册记忆工具与命令（看启动期快照，重启生效），用户开关则按偏好随时生效。

权威记忆库在服务器记忆 API（`http(s)://<服务器>:<端口>`，`Authorization: Bearer` 令牌）：检索、任务召回与全部写语义只在服务端执行（服务端内部走引擎 plan→commit），pi-desk 不实现记忆语义，也不读写本地库文件。桌面会话一律走服务器；连接未配置或不可达时记忆明确不可用（不回落本地库、不假称可用）。开关默认开启，用户可在设置页关闭；本地建库不再是桌面能力。

不自动重建词项、不强杀已启动的提交。服务器不可达时读写工具明确报错。设置页「服务器连接」只收地址与令牌：令牌以哨兵回传（留空表示沿用旧值），保存或清除连接成功即递增配置版本并推送宿主（清除只清空桌面配置地址，不删除共用令牌文件）。

## 专属文件

### 主进程、桥接与契约

| 文件 | 用途 |
| --- | --- |
| `src/main/memory/memory-manager.ts` | 开关、配置版本、服务器连接的读写、清除与哨兵脱敏、连接测试、状态探测（服务器健康，含体检项与未登记归属）、卡片候选与设置页画像/风格保存（经远程 API；画像保存提交前剔除失效来源，画像/风格保存成功后递增版本并推送宿主）、注册表变更后的服务器项目登记（先读 `/api/registry`，只登记缺失项目）、向宿主推送配置 |
| `src/main/memory/remote-api.ts` | 记忆服务器 API 客户端：统一信封解析、健康探测、记录/画像/风格读取、三类写端点调用、服务器项目注册表读取与项目登记（`/api/registry`、`/api/registry-entry`） |
| `src/main/memory/ipc.ts` | 状态、开关、连接配置读写/清除与测试、正文读取、画像/风格读取与列表、画像/风格保存、候选保存等固定通道的调用者与参数校验 |
| `src/shared/memory-api.ts` | 通道名、快照与结果契约、读取与写入入参校验、令牌哨兵 |
| `src/shared-process/memory-runtime.ts` | 桌面记忆宿主配置（含服务器连接）的校验与序列化，版本以该文件的 `MemoryHostConfiguration.version` 为准 |
| `src/shared-process/memory-token.ts` | 记忆服务器访问令牌的用户级位置与 `600` 写入（与 memory-manager 桥共用同一文件；配置只存地址，无删除入口） |
| `src/preload/memory.ts` | 固定通道调用与结果契约校验 |
| `src/renderer/src/memory/services/memory.ts` | 页面桥接定位与响应校验（含连接配置、清除与测试） |
| `src/renderer/src/memory/labels.ts` | 画像领域、依据、依据选项与作用范围的中文展示文案 |
| `src/renderer/src/memory/use-memory-assets.ts` | 画像与风格列表的读取、失败原因与刷新序列，以及概览读数需要的派生计数 |
| `src/renderer/src/memory/components/MemorySettingsSection.vue` | 概览带（开关与读数）、服务器连接折叠块（地址、令牌、测试、保存与清除）、记忆资产卡（唯一的刷新入口与错误出口）、运行与存储折叠块（记忆库连通态、库体检与未登记归属：只列非通过项，已忽略的不提示） |
| `src/renderer/src/memory/components/MemoryProfileSection.vue` | 按领域筛选后列出画像，整行打开只读查看弹窗，编辑转交编辑对话框 |
| `src/renderer/src/memory/components/MemoryAssetDetailDialog.vue` | 记忆资产只读查看弹窗：画像正文、风格要点与全部原句，不提供保存 |
| `src/renderer/src/memory/components/MemoryProfileEditorDialog.vue` | 画像编辑：作用域、依据、标题与正文；领域锁定，来源记录沿用 |
| `src/renderer/src/memory/components/MemoryStyleSection.vue` | 列出语气风格与原句总数，整行打开只读查看弹窗，编辑转交编辑对话框 |
| `src/renderer/src/memory/components/MemoryStyleEditorDialog.vue` | 风格编辑：名称、场景、要点与原句样本的删改与补录 |

### 宿主与产品资源

| 文件 | 用途 |
| --- | --- |
| `src/sdk-host/memory-configuration.ts` | 宿主内配置持有者：写进程环境并向已装配的记忆能力推送变更 |
| `src/sdk-host/memory/` | 记忆能力（内联扩展）：任务召回、工具注册、会话控制与写入闸门；`remote-engine.ts` 是唯一的记忆 API 客户端，`config.ts` 读宿主注入的连接配置 |
| `src/sdk-host/memory/style-source.ts` | 从宿主会话目录生成连续风格批次，按文件记录已读行与前缀指纹 |
| `src/sdk-host/memory/vendor/style-sampling.mjs` | 风格取样规则唯一源（memory-manager-web `server/style-sampling.mjs`）的构建期副本，首行带源 sha256 指纹，禁止手改 |
| `scripts/sync-style-sampling.mjs` | 同步并校验 vendor 指纹（`--check` 在 `sdk-host:build` 前执行；源仓库不可见时降级校验指纹头与关键导出） |
| `src/sdk-host/session-runtime.ts` | 按启动期插件停用快照装配记忆能力，停用时整组不注册 |
| `src/sdk-host/product-resources.ts` | 产品资源装配、从共享目录只读加载用户级 `AGENTS.md` 与 skills、扩展加载结果分级与必要组件核验，并核对配置是否已注入 |

工具契约见 `src/sdk-host/memory/tools.ts`，使用时机由 `src/sdk-host/product-tools-hint.ts` 提示，跨宿主工作流由 `memory-store` 技能说明。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/plugins/catalog.ts` 注册记忆通道（经 `src/main/app-lifecycle.ts` 调用 `registerBuiltinPlugins` 装配）；`src/main/services.ts` 建立唯一的记忆管理器并注入宿主创建参数，同时把项目注册表变更事件接线到镜像推送。
- [F-config](shared.md#f-configdesktop-配置混合)：开关与服务器连接经 `MemoryManager` 写入 `desktop-config.json`，只读降级时不假称已保存。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：`memory-runtime.ts` 的宿主配置校验与序列化；`pi-paths.ts` 的 agentDir 与宿主产物定位。
- [F-build](shared.md#f-build构建与发行上下文)：`sdk-host:build` 先执行 `scripts/sync-style-sampling.mjs --check` 校验 vendor 指纹与源一致，再暂存产品资源，随 `out/**` 进包。
- [会话](sessions-chat.md)：宿主初始化与配置推送走 `src/main/sessions/sdk-host-manager.ts` 的协议请求；会话创建时装配产品资源。会话内 `/memory off|on` 只控制当前分支，不能绕过桌面全局关闭。
- [资源与 MCP](resources-mcp.md)、[偏好](preferences.md)：技能与扩展命令的展示沿用资源模块；本模块只拥有记忆开关、服务器连接与配置推送，不接管偏好存储与资源预读。
- [项目](projects-trust.md)：项目注册表是记忆归属的权威来源；`src/main/projects/project-manager.ts` 在登记变更后发出通用通知，本模块订阅并把本地项目登记到服务器项目注册表（先 `GET /api/registry`，只登记缺失项目，同名冲突视为已登记）。

## 按任务主动检索

插件启用时提供静态工具指引，不预取画像、语气风格、规则或项目近况。新实质性任务默认先调用 `memory_recall`，同一任务依据充分时复用。用户纠正、任务转向或上下文不足时补查。

`remote-engine.ts` 访问 `GET /api/memory/recall` 并按记录、月摘要、画像分别校验返回字段。服务端返回最多五条摘要（月摘要保留 `pending_since`、`source_total` 与 `source_truncated`），项目参数只收窄记录，画像单独匹配。工具核对返回范围，失败不扩大范围，不把错误当成无命中。核对规则用 `memory_rules`，查历史用 `memory_search`，原文用 `memory_read`，截断的月摘要来源用 `memory_month_read` 指定 `position` 读取；画像和风格分别按领域、场景读取。设置页仅保留画像、风格列表及保存与连接管理通道，已移除废弃的记录、画像与风格单条读取通道。

`/memory status` 报告开关、连接与当前项目，`/memory status json` 提供详情。召回结果随工具请求展示，不写入独立的注入审计条目。

非规则记录的保存语义带状态生命周期：`progress`／`fact`／`preference_evidence` 支持 `active`／`archived`，`issue` 支持 `active`／`resolved`／`archived`；`resolved`／`archived` 不进入默认现行检索，仍可通过检索与原文读取访问历史。`progress` 保存时必须显式给 `status`（不接受缺省），正文含提交号、改动行数或括号内文件数的 `active progress` 由引擎拒绝——已完成流水不应作为活跃进度；`fact`／`issue` 仍可省略状态。规则记录仍用 `superseded` 替代链，不使用这两个状态。

## 数据流与边界

1. 插件详情读状态：主进程经服务器健康端点探测连通与令牌，返回开关、服务器地址与库状态；未配置连接时给出可操作的引导。
2. 用户切换开关或保存连接：主进程保存配置后递增配置版本，再把新配置推给所有已就绪宿主；未就绪宿主在下次初始化时读到最新值。
3. 服务器连接：`desktop-config.json` 只存服务器地址（`memoryApi.url`）；访问令牌存用户级文件 `~/.config/memory-manager/token`（`600`，与 memory-manager 桥共用），保存空令牌不覆盖该文件，页面只回传哨兵。保存与测试都不改变运行中的会话，推送后新配置在重新装配的会话生效；保存成功后本模块补推一次项目登记。
4. 会话使用：宿主在建立会话前把配置写入进程环境，记忆能力据此决定可用性；配置版本变化使旧会话租约整体作废。
5. 库内容本身（记录、画像、月摘要、词项、标注事件、风格资产）由服务端引擎维护，本模块不读写正文（画像与风格的列表/保存入口只做受控转发），也不把库状态当作内容质量结论。写入入口有两个：
   - 会话卡片：模型先用 `memory_save` 直接写入并拿到新记录 ID，再把这些记录连同替代目标发成卡片；用户在卡片上改过的条目经 `desktop:memory-save-candidates` 以「新增一条并替代原记录」提交到服务器写端点——服务端执行 plan→commit，会话身份由服务端生成，agent 固定 `pi-desk`；未改动的条目不进请求，与库内内容完全重复的候选被跳过、不在回执里单独列出，全部候选完全重复时服务端拒绝并就地显示，并发保存以写入互斥串行。
   - 设置页：`desktop:memory-profile-save` 把画像保存成「新增一条并替换旧 ID」，提交前剔除已不存在的来源记录并把条数随回执返回；`desktop:memory-style-save` 保存风格，名称不变时覆盖本条、改名时替换本条，被删掉的原句进入排除集合。两者与卡片候选共用同一把写入互斥，并在提交成功后递增配置版本推送宿主以更新配置。
6. 删除入口：会话内的 `memory_delete` 只接受 1..50 个真实记录 ID；工具先按 ID 取回原文，再用宿主原生确认框列出条数、类型、日期、主题与正文摘要，用户确认后才经服务器删除端点提交，拒绝或取消都不删除，宿主没有可写能力时连预览都不生成。服务器删除端点没有 dry-run，受影响关联与月摘要撤回只在删除回执里可见。

7. 没有「应查未查」检测：工具指引不强制调用，也不因此阻断任何写操作。只读的记忆工具（`memory_status`、`memory_recall`、`memory_search`、`memory_rules`、`memory_read`、`memory_profiles`）与风格只读工具（`style_sample`、`style_list`、`style_read`）、轻量标注工具 `memory_reinforce`（只写库内去重事件）不触发写入闸门；`style_sample` 传 `messages` 时只做手工挑样，不推进断点；省略时从宿主会话目录连续读取，返回可提交的 `batch_id`。两种取样都读取库内样本与已删除原句的排除集合，一项失败仍用另一项结果去重。`style_save` 仅在提交有效批次时与风格资产同事务推进该来源的断点。写工具（`memory_save`、`memory_profile_save`、`style_save`）经写入闸门后直接提交：准备前记录当前分支叶节点，发请求前复核，叶节点变化或取消时不发请求；请求发出后不撤销，以服务端回执为准。`memory_delete` 在闸门之后另有宿主确认。
8. 配置读取失败与用户主动关闭在会话内不可区分：两者都表现为 `disabled_by: "user"`，`/memory status` 不单独报告读取故障。
9. 记录的项目归属由宿主按项目注册表解析后随保存写入，写入的是记录级字段而非新的段标记。项目 id 由项目名派生：固定命名空间加归一化名称（NFKC、去首尾空白、小写）取 UUIDv5，同一名称在任意机器与任意 userData 下一致。注册表变更后本模块读服务器注册表并只登记缺失项目（`POST /api/registry-entry`，按项目名派生 ID，不传 id；同名冲突视为已登记，失败只留 stderr）；服务器没有归属改判端点，项目改名后服务器库里旧 ID 的归属保持原样——按项目收窄的检索对改名前的旧记录失配，属已知限制。无项目归属即通用记忆，承载跨项目的方法与写法约定，未登记项目同样留空，读取与召回仍覆盖全库。
10. `memory_reinforce` 仅在记忆实际影响任务时写入去重事件，同一记录每会话计一次。标注用于统计，不改变词法检索排序。
