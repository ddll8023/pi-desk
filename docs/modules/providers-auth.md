# 供应商与认证

模块 ID：`providers-auth`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责设置页模型模块的供应商凭据、API Key／OAuth 登录退出、自定义 `models.json` 条目、模型参数覆盖与对话页可见性；页面以供应商导航、完整模型目录和单模型检视组织操作，供应商连接与自定义定义在同一工作区的设置面板中管理。子代理的默认模型、默认思考程度及各任务类型的覆盖项也从模型页配置；实际写入由偏好模块持有，SDK 会话按授权目标使用策略。默认模型与压缩预算仍由 Pi 设置管理。另负责 Codex 账户额度与 OpenCode Go 订阅额度查询，以及设置页“插件 → Google Antigravity”的本机 `agy` CLI 状态探测、手动 ACP 连接诊断、登录引导与订阅额度查询（独立于 `auth-helper`，不读写 `auth.json`）；Antigravity 订阅额度同时出现在“用量与额度”弹窗，仅当当前会话模型为 `antigravity-acp` 且 Antigravity 插件未停用时展示。入口为设置页“模型”、设置页“插件 → Google Antigravity”、认证弹窗、聊天输入区模型选择器与“用量与额度”弹窗。密钥、验证码、设备授权与认证结果由独立认证流程承载。

凭据、供应商定义、模型参数覆盖、Pi 默认模型与压缩预算、对话页展示偏好及子代理模型策略分别由各自数据所有者读写；页面聚合入口不代表它们共享存储。SDK 会话执行及资源重载由会话模块处理，SDK 安装由更新模块处理。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/main/providers/auth-manager.ts` | 认证状态、登录流程、提示回应、取消、退出、受控授权地址、云端模型目录刷新与 Codex、OpenCode Go 额度查询编排 |
| `src/main/providers/auth-helper-process.ts` | 认证辅助进程启动、JSONL 通信与关闭 |
| `src/auth-helper/index.ts` | 官方 ModelRuntime 认证适配、提示、敏感信息脱敏、受控云端模型目录刷新与 Codex、OpenCode Go 额度请求分派 |
| `src/auth-helper/codex-usage.ts` | Codex 账户额度查询、响应解析、按凭据隔离的短期缓存与在途请求合并 |
| `src/auth-helper/opencode-usage.ts` | OpenCode Go 订阅额度查询、响应解析、按 API Key 指纹隔离的短期缓存与在途请求合并 |
| `src/auth-helper/protocol.ts` | 辅助进程请求、响应和事件帧 |
| `src/main/providers/models-config-manager.ts` | `models.json` 快照（供应商条目与只含 `modelOverrides` 的覆盖层）、脱敏、单条保存／删除、上下文窗口覆盖写入与并发基线 |
| `src/main/providers/pi-settings-manager.ts` | Pi 默认模型、逐模型默认思考档位与压缩预留的读取、定点写入 |
| `src/shared/auth-api.ts` | 页面认证状态、登录方法、提示、流程、Codex 与 OpenCode Go 额度及错误契约与跨进程校验 |
| `src/shared/models-config-api.ts` | `models.json` 条目、参数覆盖与覆盖条目原文的请求、快照与校验 |
| `src/shared/pi-settings-api.ts` | 默认模型、逐模型默认思考档位与压缩预算的读取／写入契约 |
| `src/renderer/src/providers/stores/auth.ts` | 认证状态、流程副本及临时输入 |
| `src/renderer/src/providers/stores/models-config.ts` | 供应商条目与覆盖层快照、条目编辑与窗口覆盖动作 |
| `src/renderer/src/providers/stores/model-tuning.ts` | 逐模型默认思考档位与压缩预算的读取和写入、生效预留值解析 |
| `src/renderer/src/providers/services/auth.ts` | 认证与 Codex、OpenCode Go 额度桥接、登录事件与错误细节 |
| `src/renderer/src/providers/services/models-config.ts` | 供应商条目与窗口覆盖桥接 |
| `src/renderer/src/providers/services/pi-settings.ts` | 默认模型、逐模型默认思考档位与压缩预算桥接 |
| `src/renderer/src/providers/provider-status.ts` | 供应商配置／认证状态文案 |
| `src/renderer/src/providers/components/ModelSettingsView.vue` | 模型工作区编排：供应商导航、模型目录、筛选与显示状态、单模型检视、供应商设置抽屉和子代理模型策略；认证、复杂定义编辑与确认流程交给专用组件 |
| `src/renderer/src/providers/components/AuthFlowDialog.vue` | 密钥与验证码输入、设备授权、认证结果与重试；关闭 API Key 弹窗时先取消活跃流程，OAuth 可收起后继续 |
| `src/renderer/src/providers/components/ProviderListItem.vue` | 供应商导航项：展示身份、配置状态与模型数量，并把配置入口交回工作区 |
| `src/renderer/src/providers/components/ProviderEntrySummary.vue` | 自定义条目摘要与从云端刷新模型入口 |
| `src/renderer/src/providers/components/ProviderCredentialSection.vue` | 凭据摘要、发起／继续认证与删除已保存凭据入口 |
| `src/renderer/src/providers/components/ProviderDefinitionSection.vue` | 连接、模型定义与高级 JSON 共用条目草稿，支持按模型 ID 或显示名筛选及从端点拉取模型 |
| `src/renderer/src/providers/components/ProviderContextWindowSection.vue` | 单模型检视中的上下文窗口与压缩触发比例编辑，含来源标记、生效值说明与恢复默认；按参数区可用宽度排版，窄栏改为单列 |
| `src/renderer/src/providers/components/ProviderEditorDialog.vue` | 自定义供应商新增／编辑抽屉，保存期间禁止关闭，放弃未保存改动在抽屉内确认 |
| `src/renderer/src/providers/components/ModelInspector.vue` | 单模型目录信息、本地运行参数、默认思考档位与对话页显示状态的检视入口；思考选项直接显示 Pi 英文档位标识 |
| `src/renderer/src/providers/components/ProviderSettingsDrawer.vue` | 供应商凭据、端点摘要、自定义定义入口与只读扩展状态 |
| `src/renderer/src/providers/components/SubagentModelPolicySection.vue` | 子代理模型及思考程度的 Desktop 偏好设置，支持默认值和任务类型覆盖 |
| `src/renderer/src/providers/components/ProviderFirstModelPicker.vue` | 先选供应商再搜索模型的子代理模型选择器；扩展独有供应商显示为不可用 |
| `src/renderer/src/providers/components/RuntimeModelSelect.vue` | 聊天模型候选、会话/草稿模型切换与候选项独立设为默认（Antigravity 独立会话读取 ACP 会话模型，不设 Pi 默认） |
| `src/main/providers/antigravity/agy-cli.ts` | 本机 `agy` CLI 定位、版本检查与经隔离启动器执行的只读 `/usage` 查询 |
| `src/main/providers/antigravity/acp-client.ts` | 随包无网/联网隔离启动器交接、一次性 ACP 握手、能力协商、全双工 `AgyAcpConnection` 会话客户端与进程回收 |
| `src/main/providers/antigravity/session-store.ts` | `<userData>/antigravity/sessions/` 下的 Antigravity 独立会话列表、轮次历史与软删除存储 |
| `src/main/providers/antigravity/session-runtime.ts` | Antigravity 独立会话运行时：隔离启动 `agy acp`、ACP 通知投影、模型/思考切换、授权上下文打包与差异预览写回 |
| `src/main/providers/antigravity/quota.ts` | `/usage` JSON 归一化、60s 内存缓存与 `stale` 回退 |
| `src/main/providers/antigravity/login.ts` | 隔离内 `agy acp --login` 进程控制、输出与授权 URL 提取、OOB 授权码写入及轮询完成判定 |
| `src/main/providers/antigravity/workspace-bridge.ts` | Antigravity 授权工作区只读上下文打包、差异预览与写回前信任/边界/基线复核 |
| `src/main/providers/antigravity/manager.ts` | 编排 Antigravity CLI 状态、手动 ACP 诊断、登录（含授权码提交）与额度，合并在途诊断并在应用退出时取消 |
| `src/main/providers/antigravity/ipc.ts` | Antigravity 插件的可信主窗口 IPC 处理器（状态、诊断、登录、额度与工作区差异预览/写回） |
| `src/shared/antigravity-api.ts` | Antigravity 状态、ACP 诊断、登录、额度、工作区差异预览/写回与事件的跨进程契约及校验 |
| `src/renderer/src/providers/services/antigravity.ts` | Antigravity 渲染端桥接（含手动 ACP 诊断与授权码提交）与外链打开封装 |
| `src/renderer/src/providers/components/AntigravitySettingsSection.vue` | 设置页「插件 → Google Antigravity」状态、手动 ACP 诊断、隔离登录（含授权码输入）与额度面板 |
| `src/renderer/src/providers/components/AntigravityQuotaList.vue` | 设置页与会话「用量与额度」弹窗共用的 Antigravity 额度列表 |

认证 Store、模型页编排、服务及辅助入口已读；子组件和配置管理的关联按调用与契约定位。登录方法和供应商支持范围来自运行期 SDK，不在本文固定枚举。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：认证与 Codex、OpenCode Go 额度、自定义模型、模型参数覆盖、Pi 默认模型与压缩预算 IPC、事件投递及对应 preload 方法；以及 Antigravity 插件 IPC（`catalog.ts` 按停用快照装配）、登录事件广播（`window-channel.ts`）与 `preload/antigravity.ts`。
- [F-runtime-state](shared.md#f-runtime-state综合-runtime-状态混合)：`stores/runtime-models.ts` 的能力、模型切换、`loadPiDefaultModel`、`setPiDefaultModel`；`stores/runtime-model-display.ts` 的 `loadModelDisplay` 与可见性动作；`runtime.ts` 只做门面转发；`runtime-api.ts` 的模型身份与能力类型。
- [F-config](shared.md#f-configdesktop-配置混合)：模型隐藏项与安装级设备标识；不保存认证密钥。
- [F-platform](shared.md#f-platform文件锁外链与基础错误共享)：配置写锁、外链与基础错误。
- [F-process](shared.md#f-process受管进程与-sdk-公共设施共享)：固定 agent 目录、受管 SDK 加载与进程终止。
- [会话](sessions-chat.md)：切换当前模型、重新加载资源与 `UsageDetailDialog.vue` 的额度展示入口；登录成功不意味着已有会话自动加载新凭据。
- [偏好](preferences.md)：模型展示偏好的读写服务；[资源](resources-mcp.md)：启动前模型目录使用共享资源预读。

## 调用链与数据所有者

| 动作 | 路径 | 存储 |
| --- | --- | --- |
| 登录／退出 | 模型页／认证弹窗 → auth Store／服务 → IPC → AuthManager → 辅助进程 → 官方 SDK | agent 目录 `auth.json`；页面只接收状态与提示 |
| 查询 Codex 额度 | 用量与额度弹窗 → auth 服务 → IPC → AuthManager → 辅助进程 → 官方额度接口 | 展示快照仅在内存短期缓存；OAuth 续期仍由 SDK 管理 |
| 查询 OpenCode Go 额度 | 用量与额度弹窗 → auth 服务 → IPC → AuthManager → 辅助进程 → 官方额度接口 | 展示快照仅在内存短期缓存；API Key 只由辅助进程从 SDK 解析 |
| Antigravity 状态／登录／额度 | 插件面板／“用量与额度”弹窗（仅当前会话为 `antigravity-acp` 时）→ antigravity 服务 → IPC → AntigravityManager → 联网隔离启动器 → 本机 `agy` CLI（支持提交 OOB 授权码） | 凭据由隔离内 `agy` 持有，状态与额度仅内存 60s 缓存 |
| ACP 连接诊断 | 插件面板手动点击「诊断连接」→ 渲染端服务 → preload → IPC → AntigravityManager → 隔离启动器 → 本机 `agy` | 不缓存、不落盘；只回传诊断状态及适用的协议版本 |
| 定义供应商 | 条目编辑抽屉 → models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json`；按单个 provider 修改 |
| 探测端点模型 | 条目编辑抽屉 → models-config 服务 → IPC → ModelsConfigManager → 端点 `/models` 探测 | 仅在表单草稿填充，保存后写入 models.json |
| 删除供应商 | 供应商设置抽屉危险操作 → 确认对话框 → models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json`；只删该 provider 的条目 |
| 上下文窗口覆盖 | 单模型检视栏「本地运行参数」→ models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json` 的 `providers.<id>.modelOverrides`；只写目标模型的窗口值，空对象逐级清理 |
| 压缩触发比例 | 单模型检视栏「本地运行参数」→ model-tuning Store → pi-settings 服务 → IPC → PiSettingsManager | agent 目录 `settings.json` 的 `compaction.modelOverrides`；按 `provider/modelId` 定点写入预留值 |
| 默认模型 | 选择器 → Runtime Store → pi-settings 服务 → PiSettingsManager | agent 目录 `settings.json` 的默认模型字段 |
| 逐模型默认思考档位 | 单模型检视栏「默认思考设置」→ model-tuning Store → pi-settings 服务 → IPC → PiSettingsManager | agent 目录 `settings.json` 的 `modelThinkingLevels`；按 `provider/modelId` 保存，不写当前会话档位或子代理策略 |
| 当前模型 | 选择器 → Runtime 命令 → 主进程 → 已绑定 SDK 会话 | 当前会话状态，不等同于写默认模型 |
| 显示／隐藏 | 模型目录行开关 → Runtime Store → preferences 服务／管理器 | Desktop 配置的隐藏模型列表 |
| 子代理模型策略 | 模型页策略区 → preferences 服务／管理器；新建或重载会话时由 SessionManager 随 SDK 目标下发给委派扩展 | Desktop 配置分别保存模型和思考程度的默认值与任务覆盖；模型候选的可用档位来自模型目录 |
| 刷新模型目录 | 供应商设置抽屉 → auth Store／服务 → IPC → AuthManager → 辅助进程 → 官方 SDK | agent 目录 `models-store.json`；更新后清理主进程资源预读缓存 |
| Antigravity 独立会话与差异写回 | 输入坞（Antigravity 后端）→ session/runtime 服务 → IPC → `AntigravitySessionRuntime` → 联网隔离启动器 → `agy acp`；变更提案经 `workspace-bridge` 预览并复核写回 | `<userData>/antigravity/sessions/` 保存本地历史与远端 `acpSessionId`，不写入 Pi 会话与配置目录 |

## 生命周期与安全边界

模型设置页挂载时初始化认证、供应商快照、模型展示偏好和模型预读，卸载时释放认证订阅。自定义供应商保存或删除后，页面会刷新凭据状态与模型目录预览，并尝试重载当前会话；运行中的会话不自动中断。模型显示偏好在目录行就地写回 Desktop 配置；本地模型参数与压缩触发值仍由各自 Store 定点写入 Pi 配置。子代理模型策略由 Desktop 配置持久化，主进程在会话授权时将策略随 `SdkSessionTarget` 下发；当前 SDK 会话使用启动快照，修改后需新建或重新加载会话生效。模型和档位的继承顺序见[子代理执行与隔离](sub-agent.md#执行与隔离)。只声明 `modelOverrides` 的条目属覆盖层，不计入供应商清单与模型数。认证流程目标独立于供应商筛选状态；收起认证弹窗会清空未提交输入但不取消 OAuth 流程，只有明确取消才请求终止；API Key 模式取消会退出流程。密钥和验证码不作为 Provider 状态快照回传；自定义配置中的真实密钥使用哨兵显示，保存由主进程按位置还原。

认证完成不自动重载运行中的会话。弹窗内发起会话重载时，先关闭认证弹窗，再进入既有的会话重载与中断确认链，避免叠加焦点约束。

Codex 额度是已登录账户的统计，不是本会话 token／费用，也不要求当前会话选用 Codex 模型。辅助进程通过官方 SDK 解析已有 Codex OAuth 凭据并按需续期，只向固定官方地址查询；API Key 不支持该查询；没有可用账户凭据（未登录、仅 API Key 或凭据缺少账户信息）时上报 `AUTH_CODEX_NOT_LOGGED_IN`，用量弹窗据此不展示额度区，也不按故障提示。接口属于非公开接口，异常或字段失配如实报错，不推算额度或为 credits 添加币种。固定地址、缓存与超时参数以 `src/auth-helper/codex-usage.ts` 的定义为准，页面契约与校验以 `src/shared/auth-api.ts` 为准。

额度缓存按凭据指纹隔离，同一凭据的在途查询合并；手动刷新绕过有效缓存，Codex 登录开始、结束及退出使缓存和旧查询失效。响应返回后再次核对凭据，避免返回旧账户的数据。凭据不进入主进程或页面，额度快照不写入会话历史或 Desktop 配置；必要的凭据续期仍由 SDK 写入认证存储。

OpenCode Go 额度只在 Pi 中已配置 `opencode-go` 的 API Key 时展示，不读取 OpenCode CLI 自身的认证文件；没有可用 API Key 时上报 `AUTH_OPENCODE_NOT_CONFIGURED`，用量弹窗据此不展示该区、不按故障提示。上游接口只返回滚动 5 小时、每周与每月三个窗口的已用百分比和重置时间，不提供金额，页面也不推算金额；固定地址、浏览器 User-Agent、缓存与超时参数以 `src/auth-helper/opencode-usage.ts` 的定义为准，API Key 登录、退出同样使缓存与旧查询失效。

preload 与服务传递明确字段和普通对象，主进程决定辅助入口与授权地址。默认模型保存不修改当前会话；当前模型切换不隐式修改全局默认。选择器按当前对话的实际绑定状态决定操作目标：普通空标签与 `/new` 草稿记录首发模型选择，已绑定时切换当前会话模型；首发应用与重试见[会话关键调用链](sessions-chat.md#关键调用链)。另设全局默认只走候选项的次级动作；旧实例结束或新绑定尚在确认时禁用改选与手动刷新，当前模型切换反馈以实际运行状态为准。配置写入需要文件锁及已有基线，不通过第二个 Desktop 配置写入者绕过统一存储。
