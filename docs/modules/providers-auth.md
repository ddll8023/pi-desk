# 供应商与认证

模块 ID：`providers-auth`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责模型设置页里的供应商凭据、API Key／OAuth 登录退出、自定义 `models.json` 条目、内置模型的上下文窗口与压缩触发覆盖，以及默认模型、当前会话模型选择、对话页模型可见性（含扩展注册 provider 的只读行）、Codex 账户额度与 OpenCode Go 订阅额度查询；另承载设置页“插件 → Google Antigravity”的本机 `agy` CLI 状态探测、手动 ACP 连接诊断、登录引导与订阅额度查询（独立于 `auth-helper`，不读写 `auth.json`）；订阅额度同时出现在“用量与额度”弹窗，仅当当前会话模型为 `antigravity-acp` 时展示。入口为设置页“模型”、设置页“插件 → Google Antigravity”、认证弹窗、聊天输入区模型选择器与“用量与额度”弹窗。密钥、验证码、设备授权、认证结果及会话重载由独立认证弹窗承载。

凭据、供应商定义、模型参数覆盖、默认模型与压缩预算、桌面展示偏好是五类数据，页面按供应商聚合展示不代表它们共享存储。SDK 会话执行及资源重载由会话模块处理，SDK 安装由更新模块处理。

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
| `src/main/providers/pi-settings-manager.ts` | Pi 默认模型与逐模型压缩预留的读取、定点写入 |
| `src/shared/auth-api.ts` | 页面认证状态、登录方法、提示、流程、Codex 与 OpenCode Go 额度及错误契约与跨进程校验 |
| `src/shared/models-config-api.ts` | `models.json` 条目、参数覆盖与覆盖条目原文的请求、快照与校验 |
| `src/shared/pi-settings-api.ts` | 默认模型与压缩预算的读取／写入契约 |
| `src/renderer/src/providers/stores/auth.ts` | 认证状态、流程副本及临时输入 |
| `src/renderer/src/providers/stores/models-config.ts` | 供应商条目与覆盖层快照、条目编辑与窗口覆盖动作 |
| `src/renderer/src/providers/stores/model-tuning.ts` | 压缩预算读取、生效预留值解析与串行写入 |
| `src/renderer/src/providers/services/auth.ts` | 认证与 Codex、OpenCode Go 额度桥接、登录事件与错误细节 |
| `src/renderer/src/providers/services/models-config.ts` | 供应商条目与窗口覆盖桥接 |
| `src/renderer/src/providers/services/pi-settings.ts` | 默认模型与压缩预算桥接 |
| `src/renderer/src/providers/provider-status.ts` | 供应商配置／认证状态文案 |
| `src/renderer/src/providers/components/ModelSettingsView.vue` | 按供应商聚合清单、搜索、定义、模型参数与可见性，编排认证弹窗、覆盖条目 JSON 编辑及会话重载；对扩展注册的 provider 补一行只读项（可开关对话页显示，无凭据与条目编辑） |
| `src/renderer/src/providers/components/AuthFlowDialog.vue` | 密钥与验证码输入、设备授权、认证结果、错误与重试及弹窗焦点管理 |
| `src/renderer/src/providers/components/ProviderListItem.vue` | 供应商清单行、快捷操作与展开区编排；扩展提供的行隐藏凭据与端点区块，内置 provider 的展开区含模型参数 |
| `src/renderer/src/providers/components/ProviderEntrySummary.vue` | 自定义条目摘要与从云端刷新模型入口 |
| `src/renderer/src/providers/components/ProviderCredentialSection.vue` | 凭据摘要、发起／继续认证与删除已保存凭据入口 |
| `src/renderer/src/providers/components/ProviderDefinitionSection.vue` | 供应商定义与模型条目编辑，支持从端点拉取模型 |
| `src/renderer/src/providers/components/ProviderContextWindowSection.vue` | 内置模型的上下文窗口与压缩触发比例编辑，含来源标记、生效值说明与恢复默认 |
| `src/renderer/src/providers/components/ProviderVisibilitySection.vue` | 对话页模型展示开关 |
| `src/renderer/src/providers/components/ProviderEditorDialog.vue` | 自定义供应商新增／编辑弹层 |
| `src/renderer/src/providers/components/RuntimeModelSelect.vue` | 聊天模型候选、会话/草稿模型切换与候选项独立设为默认（排除 `antigravity-acp`） |
| `src/main/providers/antigravity/agy-cli.ts` | 本机 `agy` CLI 定位、版本检查与只读命令执行 |
| `src/main/providers/antigravity/acp-client.ts` | 通过随包隔离启动器执行一次性 ACP 握手、能力协商与进程回收 |
| `src/main/providers/antigravity/install-state.ts` | `pi-agy-acp` 就绪判定：优先取 Pi 声明包的已装版本，没有声明时检测随包副本与入口，低于下限判 `outdated` |
| `src/main/providers/antigravity/package-install.ts` | 启动时将 `pi-agy-acp` 装为 Pi 包（`npm:pi-agy-acp`）的一次性编排与完成标记 |
| `src/main/providers/antigravity/quota.ts` | `/usage` JSON 归一化、60s 内存缓存与 `stale` 回退 |
| `src/main/providers/antigravity/login.ts` | `agy acp --login` 进程控制、输出与授权 URL 提取及轮询完成判定 |
| `src/main/providers/antigravity/manager.ts` | 编排 Antigravity 状态、手动 ACP 诊断、登录与额度，合并在途诊断并在应用退出时取消 |
| `src/main/providers/antigravity/ipc.ts` | Antigravity 插件的可信主窗口 IPC 处理器（随插件启用装配） |
| `src/shared/antigravity-api.ts` | Antigravity 状态、ACP 诊断、登录、额度与事件的跨进程契约及校验 |
| `src/renderer/src/providers/services/antigravity.ts` | Antigravity 渲染端桥接（含手动 ACP 诊断）与外链打开封装 |
| `src/renderer/src/providers/components/AntigravitySettingsSection.vue` | 设置页「插件 → Google Antigravity」状态、手动 ACP 诊断、登录与额度面板 |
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
| Antigravity 状态／登录／额度 | 插件面板／“用量与额度”弹窗（仅当前会话为 `antigravity-acp` 时）→ antigravity 服务 → IPC → AntigravityManager → 本机 `agy` CLI | 凭据由 `agy` 持有，状态与额度仅内存 60s 缓存 |
| ACP 连接诊断 | 插件面板手动点击「诊断连接」→ 渲染端服务 → preload → IPC → AntigravityManager → 隔离启动器 → 本机 `agy` | 不缓存、不落盘；只回传诊断状态及适用的协议版本 |
| 定义供应商 | 条目弹层 → models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json`；按单个 provider 修改 |
| 探测端点模型 | 条目编辑弹窗 → models-config 服务 → IPC → ModelsConfigManager → 端点 `/models` 探测 | 仅在表单草稿填充，保存后写入 models.json |
| 删除供应商 | 展开区危险操作 → 确认对话框 → models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json`；只删该 provider 的条目 |
| 上下文窗口覆盖 | 展开区「模型参数」→ models-config Store／服务 → IPC → ModelsConfigManager | agent 目录 `models.json` 的 `providers.<id>.modelOverrides`；只写目标模型的窗口值，空对象逐级清理 |
| 压缩触发比例 | 展开区「模型参数」→ model-tuning Store → pi-settings 服务 → IPC → PiSettingsManager | agent 目录 `settings.json` 的 `compaction.modelOverrides`；按 `provider/modelId` 定点写入预留值 |
| 默认模型 | 选择器 → Runtime Store → pi-settings 服务 → PiSettingsManager | agent 目录 `settings.json` 的默认模型字段 |
| 当前模型 | 选择器 → Runtime 命令 → 主进程 → 已绑定 SDK 会话 | 当前会话状态，不等同于写默认模型 |
| 显示／隐藏 | 供应商展开区 → Runtime Store → preferences 服务／管理器 | Desktop 配置的隐藏模型列表 |
| 刷新模型目录 | 供应商展开区 → auth Store／服务 → IPC → AuthManager → 辅助进程 → 官方 SDK | agent 目录 `models-store.json`；更新后清理主进程资源预读缓存 |
| 刷新扩展提供的模型目录 | 会话绑定后 sdk-host 对该 provider 做一次带网络刷新 → 能力清单 → 页面重读 | 宿主内存快照与 agent 目录 `models-store.json`；预读只读缓存，不再联网 |

## 生命周期与安全边界

模型设置页挂载时初始化认证与供应商快照，卸载时释放认证订阅。自定义供应商保存或删除后，页面会同步刷新凭据状态；模型参数或压缩触发保存后刷新模型预览并重载当前会话（运行中不打断）；辅助进程检测到 models.json 变更后自动重置并重建 ModelRuntime 实例，使供应商列表与已知模型数量保持一致。只声明 `modelOverrides` 的条目属覆盖层，不计入供应商清单与模型数。认证弹窗的目标独立于供应商展开行，收起详情或过滤清单不影响流程；收起弹窗会清空未提交的输入，但不取消认证，可由对应供应商的“继续认证”入口重新打开，只有明确点击“取消认证”才请求终止流程；API Key 模式下取消一并退出流程，保存成功后自动关闭弹窗。密钥和验证码不作为 Provider 状态快照回传；自定义配置中的真实密钥使用哨兵显示，保存由主进程按位置还原。

认证完成不自动重载运行中的会话。弹窗内发起会话重载时，先关闭认证弹窗，再进入既有的会话重载与中断确认链，避免叠加焦点约束。

Codex 额度是已登录账户的统计，不是本会话 token／费用，也不要求当前会话选用 Codex 模型。辅助进程通过官方 SDK 解析已有 Codex OAuth 凭据并按需续期，只向固定官方地址查询；API Key 不支持该查询；没有可用账户凭据（未登录、仅 API Key 或凭据缺少账户信息）时上报 `AUTH_CODEX_NOT_LOGGED_IN`，用量弹窗据此不展示额度区，也不按故障提示。接口属于非公开接口，异常或字段失配如实报错，不推算额度或为 credits 添加币种。固定地址、缓存与超时参数以 `src/auth-helper/codex-usage.ts` 的定义为准，页面契约与校验以 `src/shared/auth-api.ts` 为准。

额度缓存按凭据指纹隔离，同一凭据的在途查询合并；手动刷新绕过有效缓存，Codex 登录开始、结束及退出使缓存和旧查询失效。响应返回后再次核对凭据，避免返回旧账户的数据。凭据不进入主进程或页面，额度快照不写入会话历史或 Desktop 配置；必要的凭据续期仍由 SDK 写入认证存储。

OpenCode Go 额度只在 Pi 中已配置 `opencode-go` 的 API Key 时展示，不读取 OpenCode CLI 自身的认证文件；没有可用 API Key 时上报 `AUTH_OPENCODE_NOT_CONFIGURED`，用量弹窗据此不展示该区、不按故障提示。上游接口只返回滚动 5 小时、每周与每月三个窗口的已用百分比和重置时间，不提供金额，页面也不推算金额；固定地址、浏览器 User-Agent、缓存与超时参数以 `src/auth-helper/opencode-usage.ts` 的定义为准，API Key 登录、退出同样使缓存与旧查询失效。

preload 与服务传递明确字段和普通对象，主进程决定辅助入口与授权地址。默认模型保存不修改当前会话；当前模型切换不隐式修改全局默认。选择器按当前对话的实际绑定状态决定操作目标：未绑定或原位新草稿选择草稿模型，不改写 Pi 全局默认模型；另设全局默认走候选项的次级动作；旧实例结束或新绑定尚在确认时禁用改选与手动刷新，当前模型切换反馈以实际运行状态为准。配置写入需要文件锁及已有基线，不通过第二个 Desktop 配置写入者绕过统一存储。
