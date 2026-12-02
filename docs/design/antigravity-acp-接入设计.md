# Google Antigravity 订阅接入设计（扩展承载能力，插件承载界面）

状态：已实现（阶段 1–3 已落地）。
归属模块：[供应商与认证](../modules/providers-auth.md)（状态、登录、额度）＋ `plugins`（能力装配与设置页条目）。
返回 [总览](../项目结构文档.md)。

## 1. 目标与非目标

目标：在 pi-desk 里用 Google Antigravity 订阅额度跑模型，并把接入做成产品里可启停的一等能力——设置页出现 entry、有登录入口、显示订阅额度。

| 项 | 做法 |
| --- | --- |
| 模型调用 | 由 Pi 扩展 `pi-agy-acp` 经 ACP 驱动本机官方 `agy` CLI 完成；扩展提供 `antigravity-acp` provider |
| 设置页可见 | 新增内置插件条目 `antigravity`，注册状态／登录／额度三组 IPC，面板组件渲染；模型设置页对扩展注册的 provider 补一行只读项（可开关对话页显示，不提供凭据与条目编辑） |
| 额度展示 | 主进程自行执行 `agy -p /usage --output-format json` 解析，不经扩展 |
| 登录 | 主进程 spawn `agy acp --login`，页面显示输出与授权链接，成功由轮询探测判定 |

非目标：

- 不取 Antigravity 的 OAuth token 或额度做模型反代，不让 pi 的 provider 直连 Cloud Code Assist 端点。
- 不新建 ACP 客户端，不改造 `agy` harness，不接管扩展的工具执行。
- 不做账号池化、多账号轮换。
- 不改 `auth-helper` 的认证管道，Antigravity 凭据不进 `auth.json`。
- 不将 `antigravity-acp` 纳入子代理／专家团子进程（`--no-extensions`）；无活动会话的模型预读只显式加载该插件扩展，不加载其他扩展；也不支持将其设为 Pi 全局默认模型（仅在活动会话就绪后切换使用）。

## 2. 合规边界

依据官方 [Additional Terms 第 6 条](https://antigravity.google/terms) 与 [FAQ](https://antigravity.google/docs/faq)（2026-12-01 更新）：

- 允许：用第三方 UI 通过 ACP 包装未修改的官方 harness；`agy -p` headless；MCP／skills／hooks／plugins 扩展。
- 禁止：在官方 runtime 外使用其额度或凭据；修改或绕过 runtime；把 harness 当外部 agent loop 的 raw model proxy；共享、池化、转售额度。

本设计的落点全部落在"允许"一侧：模型请求由扩展交给 `agy` 自己发出，凭据始终在 `agy` 的账户存储里；产品只做 CLI 探测、授权流程引导与 `/usage` 只读查询。

需要如实记录的一点：`pi-agy-acp` 在默认 `PI_AGY_HOME` 下会把 `~/.gemini/antigravity-cli` 的 `antigravity-oauth-token` 原子同步到自己的隔离目录（`0600`），供 `agy` 自身使用，不向 Pi 暴露该 token。这是扩展行为，不是本设计引入；若判定不可接受，第 8 节给出关闭方式（自定义 `PI_AGY_HOME`）。

## 3. 现状事实

| 事实 | 位置 |
| --- | --- |
| 会话宿主显式加载用户自装扩展，注册的 provider 进入会话模型目录 | `src/sdk-host/product-resources.ts:159-163,242-246` |
| 扩展事件总线由宿主创建并注入，与记忆配置共用一条 | `src/sdk-host/index.ts:108`、`src/sdk-host/session-runtime.ts:1177` |
| 认证辅助进程只装配内置 provider 与 `models.json`，不加载扩展 | `src/auth-helper/index.ts:159-164` |
| 设置页供应商列表与登录入口取自认证辅助进程 | `src/auth-helper/index.ts:190-214` |
| 内置插件清单是唯一装配声明 | `src/main/plugins/catalog.ts:40` |
| 插件设置面板按 id 单点映射；停用插件仍会挂载设置组件 | `src/renderer/src/shell/components/PluginConfigPane.vue:42-53,80` |
| 停用快照只在启动期固定，运行期不热卸载 | `src/main/plugins/plugin-gate.ts:10-22`、`src/shared/plugin-api.ts:4-6` |
| 插件通道按停用集合整段跳过注册 | `src/main/plugins/catalog.ts:132-139` |
| 子进程环境由唯一函数注入 | `src/main/shared/pi-paths.ts:74-80` |
| SDK 宿主协议版本 15，initialize 不带插件停用集合 | `src/sdk-host/protocol.ts:25,165-167` |
| 启动前预读进程带 `--no-extensions` 关闭扩展发现，只用 `--extension` 显式加载已启用的产品插件扩展 | `src/main/resources/resource-preview.ts:143` |
| 子代理与专家团成员子进程固定带 `--no-extensions` 且读默认模型 | `src/sdk-host/sub-agent/delegation-extension.ts:128,1043`、`src/sdk-host/team-runner.ts:30-32,159` |

外部事实（`pi-agy-acp` 0.2.5）：

- 注册 provider `antigravity-acp`，模型目录从 `agy` 动态发现并缓存 `catalog.json`；`/agy-acp status|quota|refresh|reset`。
- 登录由 `agy` 完成：`agy` 或 `agy acp --login`（headless／SSH）。要求 `agy >= 1.5.18`、Node `>= 22.19.0`。
- 工具调用由 Pi 执行（扩展只把 ACP 的 tool call 桥接为 Pi 工具调用），因此既有授权守卫、审计与执行器不变。
- **额度不经扩展暴露**：只在 `ctx.hasUI` 为真时 `ctx.ui.setStatus` 写 TUI 状态栏（`index.ts:130,138`），无结构化事件；pi-desk 的会话宿主没有 TUI 状态栏，所以该显示在产品内不可见。
- 额度权威来源是 `agy -p /usage --output-format json`，扩展内部另有 2 分钟 TTL 缓存。

pi-desk 当前 SDK 为 `@earendil-works/pi-coding-agent` 1.2.0，上游声明适配 Pi 1.5.x。逐项核过扩展用到的接口面（`pi.on`、`pi.registerProvider` 含 `refreshModels`/`streamSimple`、`pi.registerCommand`、`ctx.ui.setStatus`、`ctx.hasUI`，以及 `agent_settled`/`cache_warming_decision`/`session_before_compact`/`model_select`/`session_tree` 五个事件）在 1.2.0 类型定义中均存在，`peerDependencies` 为 `*`。结论：无已知硬阻塞，但属未验证组合，阶段 0 必须先冒烟。

## 4. 方案对比

| 方案 | 额度来源 | 结论 |
| --- | --- | --- |
| A. 扩展上报额度事件 | 扩展内部状态 | **否决**：扩展不发事件，只有 `setStatus` 文本；要读只能解析其私有缓存 `catalog.json`／`settings.json`，等于耦合第三方内部格式 |
| B. 主进程独立查询 `agy -p /usage` | 官方 CLI JSON | **主推**：与扩展同源、结构稳定由自己解析、不依赖扩展版本内部实现 |
| C. 复用 `auth-helper` 通道 | SDK provider 状态 | **否决**：`auth-helper` 不加载扩展，`antigravity-acp` 不在其 provider 列表，`beginLogin` 也不接受该 id |
| D. 内建一等 provider 到 SDK | — | **否决**：等于把 ACP 运行时写进产品内核，与能力装配方向相反 |

方案 B 的代价：每次查询启动一次 `agy` 进程（约 1–2 秒，不产生模型调用、不消耗额度），因此按需拉取＋短期缓存，不轮询。

## 5. 架构

```
扩展层  pi-agy-acp（随应用携带；Pi 包声明 npm:pi-agy-acp 优先，未装时回退随包副本）
        └─ ACP ─→ agy CLI ─→ Google（模型请求走这条，凭据在 agy 侧）
        └─ 向会话宿主注册 provider antigravity-acp

宿主层  sdk-host 子进程（product-resources 装配扩展）
        └─ 按 PI_DESK_DISABLED_PLUGINS 过滤：未停用则优先加载 Pi 声明的 pi-agy-acp，没有声明时加载随包副本；停用则两者都跳过
        └─ 绑定后对 antigravity-acp 做一次带网络的模型目录刷新：扩展的模型只能由它自己探测得到，
           结果进能力清单与 models-store 缓存，预读不再联网

主进程  providers/antigravity/（新增）
        ├─ 探测：扩展是否安装、agy 版本、登录态
        ├─ 额度：agy -p /usage --output-format json → 归一化 → 60s 内存缓存
        └─ 登录：spawn agy acp --login，转发输出，轮询探测完成

契约    shared/antigravity-api.ts（通道、视图、错误码、校验）

渲染层  设置页 → 插件「Antigravity」→ AntigravitySettingsSection.vue
        （状态行、登录入口、额度区；额度列表与用量弹窗共用 AntigravityQuotaList.vue）
        用量与额度弹窗 → UsageDetailDialog.vue（仅当前会话为 `antigravity-acp` 模型时展示额度区）
```

数据流：页面调用 → preload → IPC → `antigravity` 插件注册的 handler → 管理器执行 CLI → 返回归一化快照。登录输出与结束事件经 `window-channel.ts` 向可信主窗口单向推送，不占用 invoke 响应。

与 `auth-helper` 完全解耦：模型页不会出现 `antigravity-acp` 行，设置页的入口只在插件面板内，文案标明"由 Antigravity 帐户与 agy CLI 提供，不经 Pi 认证存储"。

## 6. 契约

新增 `src/shared/antigravity-api.ts`。通道名、视图与错误码只在此声明一次，主进程校验与 preload 重建共用。

```ts
export const ANTIGRAVITY_STATUS_CHANNEL = 'desktop:antigravity-status'
export const ANTIGRAVITY_QUOTA_CHANNEL = 'desktop:antigravity-quota'
export const ANTIGRAVITY_LOGIN_START_CHANNEL = 'desktop:antigravity-login-start'
export const ANTIGRAVITY_LOGIN_CANCEL_CHANNEL = 'desktop:antigravity-login-cancel'
/** 登录输出与结束事件，主进程 → 页面单向推送。 */
export const ANTIGRAVITY_LOGIN_OUTPUT_EVENT = 'desktop:antigravity-login-output'
export const ANTIGRAVITY_LOGIN_DONE_EVENT = 'desktop:antigravity-login-done'

export type AntigravityIssueCode =
  | 'ANTIGRAVITY_EXTENSION_MISSING'
  | 'ANTIGRAVITY_CLI_MISSING'
  | 'ANTIGRAVITY_CLI_OUTDATED'
  | 'ANTIGRAVITY_NOT_LOGGED_IN'
  | 'ANTIGRAVITY_QUOTA_FAILED'
  | 'ANTIGRAVITY_LOGIN_BUSY'
  | 'FORBIDDEN' | 'INVALID_REQUEST' | 'INTERNAL_ERROR'
  | 'INVALID_RESPONSE' | 'BRIDGE_UNAVAILABLE' | 'BRIDGE_CALL_FAILED'

/** 额度窗口：上游只给百分比与重置时间，不推算金额；缺值保留 null，不补零。 */
export interface AntigravityQuotaWindow {
  readonly label: string              // '5h' | 'weekly' | 'monthly'，原样透传上游标签
  readonly usedPercent: number | null
  readonly remainingPercent: number | null
  readonly resetsAt: string | null    // ISO 8601；不可解析时为 null
}

export interface AntigravityQuotaGroup {
  readonly id: string
  readonly label: string              // 模型组，如 'Gemini Models'
  readonly windows: readonly AntigravityQuotaWindow[]
}

export interface AntigravityStatusView {
  /** pi-agy-acp 的就绪状态、来源（Pi 声明包或随包副本）与已装版本；版本低于下限时为 outdated。 */
  readonly extension: {
    readonly state: 'installed' | 'outdated' | 'missing'
    readonly source: 'declared' | 'bundled' | null
    readonly version: string | null
  }
  /** agy 可执行性与版本；outdated 指低于 1.5.18。 */
  readonly cli: { readonly state: 'ready' | 'missing' | 'outdated'; readonly version: string | null }
  /** 登录态由一次 /usage 探测判定；unknown 表示探测失败且无法区分未登录与网络故障。 */
  readonly login: 'signed-in' | 'signed-out' | 'unknown'
  readonly account: { readonly email: string | null; readonly plan: string | null } | null
  readonly checkedAt: string
}

export interface AntigravityQuotaView {
  readonly groups: readonly AntigravityQuotaGroup[]
  readonly account: { readonly email: string | null; readonly plan: string | null } | null
  readonly fetchedAt: string
  /** 上游失败但存在上次成功快照时为 true，页面须标「上次结果」。 */
  readonly stale: boolean
}

export type AntigravityResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: { readonly code: AntigravityIssueCode; readonly message: string } }
```

方法签名：

| 方法 | 入参 | 返回 | 行为 |
| --- | --- | --- | --- |
| `getStatus()` | — | `AntigravityStatusView` | 读安装与 CLI，登录态走缓存探测（TTL 60s） |
| `getQuota(force)` | `force: boolean` | `AntigravityQuotaView` | `force` 绕过缓存；失败且无上一份快照时报错 |
| `startLogin()` | — | `{ sessionId: string }` | 已在登录中返回 `ANTIGRAVITY_LOGIN_BUSY` |
| `cancelLogin(sessionId)` | 字符串 | `void` | 结束进程；已结束时幂等 |

登录事件载荷：`{ sessionId, line, authUrl: string | null }`（主进程从输出行提取 `https://` 授权地址，前端点击后经 `window.desktop.openExternalUrl` 打开系统浏览器）与 `{ sessionId, outcome: 'signed-in' | 'failed' | 'cancelled', message }`。

## 7. 分层实现清单

### 阶段 0：可行性冒烟

由随包依赖提供 `pi-agy-acp` 并验证，任一项失败即停下重估方案：

1. `package.json` 安装 `pi-agy-acp`（零生产依赖，随 `node_modules` 打包进便携版）。
2. `agy` 登录后，pi-desk 新建会话 → `/model` 能否看到 `antigravity-acp` 模型。
3. 跑一轮带工具调用的对话，确认工具由 Pi 执行、授权弹窗照常出现。
4. `agy -p /usage --output-format json` 的**实际字段**——契约第 6 节的解析器据此定稿；同时确认退出码与未登录时的输出形态。
5. `agy acp --login` 的实际交互：是否打印 URL 后阻塞、是否需要浏览器回调、能否被 SIGTERM 干净终止。

### 阶段 1：契约与主进程探测

| 文件 | 改动 |
| --- | --- |
| `src/shared/antigravity-api.ts` | 新增：通道、视图、错误码、`isAntigravity*` 校验函数（与 `plugin-api.ts` 同风格） |
| `src/main/providers/antigravity/agy-cli.ts` | 新增：`agy` 定位（`PI_AGY_COMMAND` 优先，其次 PATH 与常见安装路径含 Windows `%LOCALAPPDATA%\agy\bin\agy.exe`）、`--version` 解析、版本比较、`runUsage()` 执行与超时；进程树终止复用 `src/shared-process/process-tree-termination.ts` |
| `src/main/providers/antigravity/quota.ts` | 新增：`/usage` JSON（实测 `agy 1.5.21` 返回 `status` 与 `command.data.groups[].{name,description,buckets[].{id,name,description,window,remaining_fraction,reset_time}}`，无账号邮箱/套餐字段）→ `AntigravityQuotaView`；字段缺失留 null、失败保留上一份快照并置 `stale`；60s 内存缓存与在途请求合并，暴露缓存失效入口 |
| `src/main/providers/antigravity/install-state.ts` | 新增：优先按 Pi 声明的 `npm:pi-agy-acp` 已装版本判定 `extension`，没有声明时检测随包 `node_modules/pi-agy-acp/package.json` 与 `pi.extensions` 入口；低于 `ANTIGRAVITY_MIN_EXTENSION_VERSION` 判 `outdated` |
| `src/main/providers/antigravity/package-install.ts`、`src/entries/package-install/index.ts` | 新增：启动时把 `pi-agy-acp` 以 `npm:pi-agy-acp` 装为 Pi 包（`installAndPersist`），让它进入可检查、可更新的扩展清单；成功写 `antigravityPackageInstalled` 标记，离线或失败留给下次启动再试 |
| `src/main/providers/antigravity/manager.ts` | 新增：聚合 `getStatus`；串行化探测；登录起止清零状态与额度缓存；提供应用退出时的进程收尾入口 |
| `src/main/providers/antigravity/login.ts` | 新增：`startLogin`/`cancelLogin`，spawn `agy acp --login`，逐行转发 stdout/stderr 并提取 `https://` 授权链接，登录开始与结束触发缓存失效，SIGTERM → 3s 后 SIGKILL |
| `src/main/providers/antigravity/ipc.ts` | 新增：`registerAntigravityHandlers(pageUrl)`，调用者校验、单参数校验、错误映射 |
| `src/main/services.ts`、`src/main/app-lifecycle.ts` | 装配管理器实例；在 `before-quit` 阶段调用清理入口，终止在途登录与 `/usage` 子进程树 |

登录完成判定：spawn 后每 2s 跑一次 `runUsage()`，成功即 `signed-in`、清理缓存并结束进程；进程退出码非 0 或超时（5 分钟）即 `failed`。不以输出文本匹配作为完成依据（文本会变，退出码与探测结果稳定）。

### 阶段 2：插件条目与设置面板

| 文件 | 改动 |
| --- | --- |
| `src/main/plugins/catalog.ts` | 在 `BUILTIN_PLUGINS` 增 `antigravity`：`name: 'Google Antigravity'`、`summary` 说明"用 Antigravity 订阅额度跑模型（经本机 agy CLI）；停用后不再加载该扩展"、`dependencies: []`、`register: pageUrl => registerAntigravityHandlers(pageUrl)` |
| `src/preload/antigravity.ts` | 新增：四个 invoke 与两个事件订阅，响应按契约重建校验，异常映射为 `BRIDGE_CALL_FAILED`／`INVALID_RESPONSE` |
| `src/preload/index.ts` | 合并 `antigravityApi` |
| `src/renderer/src/providers/services/antigravity.ts` | 新增：桥接、事件订阅与错误文案（含 `BRIDGE_UNAVAILABLE`／`BRIDGE_CALL_FAILED` 兜底） |
| `src/renderer/src/providers/components/AntigravitySettingsSection.vue` | 新增：先读 `usePluginsStore().isDisabled('antigravity')`，停用态不发 IPC 只提示重启后生效；启用态渲染状态行（扩展来源与版本／CLI／登录三项，版本低于下限时标过低）、登录按钮与输出／可点击授权链接折叠区（经 `window.desktop.openExternalUrl` 打开）、额度分组条、刷新按钮与 `stale` 标注 |
| `src/renderer/src/shell/components/PluginConfigPane.vue:42-53` | `PLUGIN_SETTINGS_VIEWS` 增 `antigravity: AntigravitySettingsSection` |
| `src/renderer/src/providers/components/RuntimeModelSelect.vue` | 对 `antigravity-acp` 模型隐藏「设为默认」次级动作；若 `settings.json` 已存有 `antigravity-acp` 默认模型，在无活动会话预读态豁免 `unavailableChoice` 不可用告警 |

面板渲染约束（沿用既有实现，不另造）：

- 弹层与表单只走 `dialog-*` 与 `field-label + text-control`；不可逆操作不弹二次确认（登录与刷新都可重来）。
- 额度条用中性底 + 单一强调色，百分比等宽数字；`stale` 用 `.chip` 标状态，计数不用 `.chip`。
- 未就绪时不留空表：CLI 缺失显示安装指引，未登录显示登录按钮，随包扩展缺失按异常提示。
- 面板不含任何"模型"选择——模型切换仍在会话输入区的既有选择器，避免两处入口。

### 阶段 3：停用门控与状态隔离

| 文件 | 改动 |
| --- | --- |
| `src/main/shared/pi-paths.ts:74-80` | `getPiProcessEnvironment` 增 `PI_AGY_HOME: join(getPiAgentDir(), 'cache', 'antigravity-acp')`，让扩展状态随产品 agent 目录隔离，不与命令行 Pi 共用 |
| 同上 | 增 `PI_DESK_DISABLED_PLUGINS`（读启动期停用快照，逗号分隔）——子进程无法导入主进程的 `plugin-gate`，只能以环境传递 |
| `src/sdk-host/product-resources.ts` | 未停用时优先加载 Pi 声明的 `pi-agy-acp`，没有声明时从随包 `node_modules/pi-agy-acp` 解析入口加入 `additionalExtensionPaths`；`PI_DESK_DISABLED_PLUGINS` 含 `antigravity` 时两个来源都跳过并推一条诊断说明"Google Antigravity 插件已停用，扩展未加载" |

不新增协议帧、不动 `SDK_HOST_PROTOCOL_VERSION`：停用只在启动期生效，环境变量语义与之一致。

停用后的既有会话：下次启动扩展不加载，`antigravity-acp` 模型消失，会话模型选择按 SDK 既有可用性回退处理，产品不额外补偿也不提示重选（模型列表本身会变化）。

## 8. 关键行为与取舍

| 议题 | 决定 | 理由 |
| --- | --- | --- |
| 额度不走扩展 | 主进程直连 `agy -p /usage` | 扩展无结构化事件；读缓存格式等于绑定第三方内部实现 |
| 额度刷新 | 进入面板拉一次，60s 内复用，手动刷新绕过 | 每次查询起一个进程；`/usage` 不消耗模型额度但不应高频触发 |
| 金额与换算 | 只显示上游百分比与重置时间 | 上游不返回金额，推算等于编造 |
| 登录不用 `AuthFlowDialog` | 独立面板 + 输出流 | 该弹窗绑定 `auth-helper` 帧协议，平台登录框不适用；复用会破坏认证辅助进程的加载边界 |
| 凭据位置 | 不进 `auth.json`，不进主进程内存 | `agy` 自持；产品只读 `/usage` 结果 |
| 停用粒度 | 通道 + 扩展装配一起撤 | 只撤界面会留下"模型能用但设置页没有入口"的分裂状态 |
| `PI_AGY_HOME` | 固定为 `<agentDir>/cache/antigravity-acp` | 隔离产品与命令行 Pi 的状态；同时避免默认路径下从 `~/.gemini/antigravity-cli` 同步 token |
| 扩展加载失败 | 随包扩展缺失时面板报错，装配失败原因在宿主诊断里，产品不做二次推断 | 内置包不依赖用户手动安装 |
| 不进预读与全局默认 | 草稿态预读显式加载该插件扩展取模型候选；`RuntimeModelSelect` 不给 `antigravity-acp` 设全局默认 | 其他扩展与 MCP 仍不加载；模型缓存由会话绑定后的一次网络刷新写入，预读只读缓存；仅活动会话就绪后可切换 `antigravity-acp` |
| 不进子代理／专家团 | `delegation-extension` 与 `team-runner` 保持 `--no-extensions` | 避免子进程与主会话争用独占的 `PI_AGY_HOME`；子代理／专家团沿用内置供应商 |
| 授权链接打开方式 | 主进程提取 `https://` 授权 URL，面板调 `openExternalUrl` | 沙箱窗口拦截直接外跳；复用已有受控外链通道不新增授权校验逻辑 |
| 登录起止清缓存 | `startLogin` 与登录完成时立即失效状态／额度缓存 | 防止登录前 60s 内的 `signed-out` 缓存遮蔽刚完成的登录状态 |
| 停用态面板门控 | 组件先判 `usePluginsStore().isDisabled('antigravity')` | `PluginConfigPane` 仍挂载停用插件视图，而主进程未注册对应 IPC 通道 |

## 9. 风险与未决

| 编号 | 事项 | 处置 |
| --- | --- | --- |
| R1 | SDK 1.2.0 与扩展声明的 Pi 1.5.x 组合未经上游验证 | 阶段 0 冒烟；失败则升级 SDK 或改用 `pi-antigravity-acp-provider`（自带 ACP runtime，需下载约 850MB） |
| R2 | `agy -p /usage` 的 JSON 字段未公开 | 阶段 0 取真实样本后定稿解析器；解析器按"缺字段留 null、失败不推算"编写 |
| R3 | `agy acp --login` 的交互形态未知 | 登录完成以轮询探测判定，不依赖输出文本；若它需要 TTY，改用产品内终端执行并提供"完成后检测"按钮 |
| R4 | 扩展会同步 `agy` 的 OAuth token 到隔离目录 | 由固定 `PI_AGY_HOME` 关闭该同步；文档与面板文案如实说明凭据在 `agy` 侧 |
| R5 | 插件停用后扩展仍可能被已开会话持有 | 停用只在下次启动生效，与 `requiresRestart` 语义一致；面板明示"重启后生效" |
| R6 | 多实例并发：扩展要求独占 `PI_AGY_HOME` | 同一 agent 目录下只应有一个 pi-desk 实例在跑 Antigravity 会话；多开时面板提示状态可能错乱，子代理／专家团亦因此不接入 |

未决（需产品决策，不阻塞阶段 1–2）：无。原 U1（额度区落点）已定：插件面板保留额度区，同时在「用量与额度」弹窗内增加一段，条件是当前会话模型为 `antigravity-acp`；两处共用 `AntigravityQuotaList.vue` 渲染与主进程 60s 缓存，不新增通道。

## 10. 验证清单

1. 扩展就绪：全新运行目录无需手动安装，面板显示来源与版本（随包内置或 Pi 包）；首次启动把它装为 Pi 包后，版本与更新的扩展清单里出现 `npm:pi-agy-acp` 并可检查更新；停用插件并重启后显示「Google Antigravity 插件已停用，扩展未加载」。
2. 就绪未登录：`getStatus` 返回 `signed-out` 且 CLI `ready`；点击登录后输出可见，浏览器授权完成后 2s 内自动转为 `signed-in`。
3. 已登录：额度分组与百分比与 `agy -p /usage` 文本输出一致；重置倒计时按 `resetsAt` 渲染。
4. 上游失败：已有一份快照时返回 `stale: true` 并标"上次结果"；无快照时返回 `ANTIGRAVITY_QUOTA_FAILED`，面板给重试。
5. 停用插件并重启：设置页 entry 显示停用，会话 `/model` 不再出现 `antigravity-acp`，宿主诊断含"插件已停用，扩展未加载"。
6. 重启后启用：扩展恢复加载，模型可选，插件面板恢复。
7. 会话内工具调用：授权弹窗与审计照常，证明工具由 Pi 执行而非 ACP 直通。
8. `auth-helper` 无回归：模型页供应商列表不含 `antigravity-acp`，Codex／OpenCode 额度区不受影响。
