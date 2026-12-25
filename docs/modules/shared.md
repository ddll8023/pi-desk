# 公共记录

本页唯一登记跨模块公共设施、混合职责文件及全局上下文。模块引用本页记录，不重新认领文件。源码路径以仓库根为基准。

## F-assembly：进程与页面组装（混合）

| 文件 | 真实职责与模块使用范围 |
| --- | --- |
| `src/main/index.ts` | 只准备入口步骤：准备协议与应用目录、取单实例锁、注册生命周期，随后把启动编排交给 `app-lifecycle.ts`。不含业务逻辑 |
| `src/main/app-lifecycle.ts` | 便携数据目录、产品 agent 目录固定、网络代理偏好初始化、首启导入、登录 shell PATH、单实例锁、窗口就绪后按固定顺序调用各能力 `ipc.ts` 注册器（含通知 IPC 注册与释放）、窗口全部关闭与退出链、启动时的扩展自动更新 |
| `src/main/window.ts` | 唯一窗口的创建、主题与标题栏配色、导航与权限限制、单实例聚焦 |
| `src/main/window-channel.ts` | 窗口引用、向页面投递事件与全部业务广播、系统目录选择；不持有业务实例，终端状态来源由组合根注册 |
| `src/main/asset-protocol.ts` | 应用与 HTML 预览协议注册、应用资产处理、页面地址解析、目录越界判定与生产 CSP；预览资源处理归[文件模块](files-editor.md)的独立会话 |
| `src/main/services.ts` | 主进程业务实例的唯一装配处（配置、项目、信任、网络代理、会话、任务工作区、终端、供应商、资源、更新、记忆、Git 清理、用量统计、局域网访问） |
| `src/main/ipc/dispatch.ts` | IPC 注册包装、调用者校验、有界标识与 MCP 服务器名校验 |
| `src/preload/index.ts` | 只合并各域 Api 并暴露 `window.desktop`，不含 channel 调用与校验 |
| `src/preload/*.ts`（域文件） | 按业务域各一个文件（`desktop`、`projects`、`sessions`、`runtime`、`terminal`、`git`、`worktree`、`git-cleanup`、`preferences`、`providers`、`updates`、`trust`、`extension-ui`、`memory`、`lan-remote`、`browser`、`plugins`、`usage-stats`、`process-usage`、`agent-home`、`network`、`drop`、`antigravity-session`、`notifications`），作为固定平台能力承载 channel 调用、声明字段载荷重建、响应与事件校验、订阅释放；通知域只转发可信动作与校验后的导航目标，订阅在释放时移除 |
| `src/renderer/src/App.vue` | 页面组合根：只装配外壳骨架、弹层宿主与启动编排 |
| `src/renderer/src/shell/components/AppShell.vue` | 布局骨架：顶部栏、侧栏与窄窗遮罩、工作区槽、右侧面板；持有窄窗与侧栏开合状态，上报通知查看并接收通知导航 |
| `src/renderer/src/shell/components/WorkspaceView.vue` | 工作区：标签条、操作失败提示、对话／终端／文件／浏览器面板层与空态 |
| `src/renderer/src/shell/components/AppDialogHost.vue` | 弹层宿主：会话中断、信任、项目移除、会话删除、脏文件／未交付浏览器批注的丢弃关闭、快捷命令编辑与删除、Extension、更新提示 |
| `src/renderer/src/shell/use-app-startup.ts` | Store 初始化与释放顺序、打开意图的补提交、标签侧会话状态视图的注册、项目切换与会话落盘的补读 |
| `src/renderer/src/env.d.ts` | 将各域 Api 合成为可缺失的 `Window.desktop`；仅环境类型，不承担业务请求 |

已知消费者覆盖总览列出的业务模块。IPC 参数与调用者校验、preload 验证和渲染服务异常转换是不同边界，不能因存在相似代码就省掉任一边界。单窗口事件只投递给受信任窗口。

## F-runtime-state：综合 Runtime 状态（混合）

| 文件 | 模块相关符号与范围 |
| --- | --- |
| `src/renderer/src/sessions/stores/runtime.ts` | 只做装配与初始化／释放编排，不含业务状态；按原成员名转发到下列四个切片 |
| `src/renderer/src/sessions/stores/runtime-core.ts` | 前台实例身份、Prompt／排队／回退／中止／压缩等动作状态、投影分片与后台留底；保留 `rewind`、`compact`、`stopOperation`、`queueCommand` 及快照收敛 |
| `src/renderer/src/sessions/stores/runtime-history.ts` | 历史分页、展开轮次的原文与续段状态及缓存淘汰；读取目标与会话键由调用方注入 |
| `src/renderer/src/sessions/stores/runtime-models.ts` | 可用模型能力清单、Runtime 未就绪时的候选预读、Pi 默认模型、当前会话 `switchModel` |
| `src/renderer/src/sessions/stores/runtime-model-display.ts` | 对话页隐藏模型偏好、乐观更新与串行写回、失败回滚 |
| `src/shared/runtime-api.ts` | 只再导出 `./runtime/`，外部导入路径不变 |
| `src/shared/runtime/status.ts` | 运行目标、状态、错误与命令（Prompt、排队查询与重排、回退、压缩、切换模型） |
| `src/shared/runtime/projection.ts` | 消息／工具／历史／活动／用量／速率投影，以及工具语义摘要与传输边界 |
| `src/shared/runtime/models.ts` | 模型标识、摘要与 agent 能力清单 |
| `src/shared/runtime/resources.ts` | 资源、诊断与 MCP 契约，并集中校验 Runtime、消息投影、历史及工具语义摘要载荷 |
| `src/shared/runtime/background.ts` | 后台任务契约：进程快照（任务标识、用途名、命令、pid、端口、阶段、退出码）、停止与输出读取请求、输出尾部行数上限，以及跨进程校验 |
| `src/shared/runtime/api.ts` | `RuntimeApi` 桥接接口：聚合会话状态与命令、消息投影、模型能力、资源与 MCP、后台任务方法；具体载荷由对应契约维护 |
| `src/shared/runtime/projection-reducer.ts` | 桌面与局域网网页共用的纯消息／工具增量合并；活动状态由调用方独立处理，长度或消息身份不符时返回 null 并转快照 |

请求目标的运行实例与绑定代际由主进程登记，不等同于标签键或可变的当前项目；按会话读取历史不带这两项，由主进程判定该会话走绑定路径还是日志路径。后台投影留底是页面展示缓存，SDK 会话和历史文件仍是另一层生命周期。`stores/runtime.ts` 只是装配门面：会话运行、历史缓存、模型能力与模型展示偏好分别落在 `runtime-core`、`runtime-history`、`runtime-models`、`runtime-model-display`，门面保留原有公开成员与历史类型再导出，消费者不需要改调用点。

## F-config：Desktop 配置（混合）

配置持久化的唯一归属文件：`src/main/config/desktop-config-store.ts`。项目身份不随机生成：id 由项目名派生（`src/main/config/project-identity.ts`），旧随机 id 在启动时由 `src/main/config/project-identity-migration.ts` 先把记忆库归属迁移到派生值，再写回配置。

| 使用者 | 涉及字段／入口 |
| --- | --- |
| 项目与信任 | 项目列表、当前项目（id 由名称派生，跨机器与 userData 一致）、`projectTrust`、按项目清除快捷命令 |
| 应用外壳 | 窗口位置、尺寸、最大化状态 |
| 偏好 | 界面主题、侧栏、右侧面板、Markdown 默认视图、快捷输入、Git 自动清理策略、系统通知与 Mac 灵动岛策略（只记是否启用与展示偏好；系统授权由系统侧读取或申请，权限不等于偏好） |
| 供应商与认证 | 安装级设备标识、隐藏模型列表 |
| 网络代理 | 模式、手动代理地址与不走代理列表 |
| 终端与快捷命令 | 全局与项目范围命令列表 |
| 更新 | 扩展自动更新开关 |
| 记忆 | 全局记忆开关；只由 `MemoryManager` 写入，宿主与页面都只读同一份结果 |
| 局域网访问 | 局域网已配对设备身份与凭证摘要；自动连接地址、监听状态与一次性连接码不落盘 |

文件位于 `userData/desktop-config.json`。全部读写串行进行，保存前比对已加载的磁盘文件标识；读失败可进入只读降级，结构损坏走备份重建。其他服务通过同一个实例访问，不另行直接覆盖此文件。应用单实例锁由 `src/main/app-lifecycle.ts` 的 `acquireSingleInstance` 建立。

## F-sidebar：项目会话树（混合）

| 文件 | 范围与消费者 |
| --- | --- |
| `src/renderer/src/projects/components/ProjectSidebar.vue` | 侧栏编排：滚动、分页、当前会话可见性、展开折叠、项目／会话菜单；应用外壳接收移除和删除意图，会话及工作区模块接收打开意图 |
| `src/renderer/src/projects/components/ProjectRow.vue` | 项目行排布（展开控件、名称与路径、折叠时的活动标记、新建与更多操作），动作以事件交回编排层 |
| `src/renderer/src/projects/components/SessionRow.vue` | 会话行与未绑定实例行的统一排布：状态槽、标题与状态 chip、相对时间、悬停操作 |
| `src/renderer/src/projects/components/SessionStatusMark.vue` | 运行状态标记：执行中为旋转环，需留意为实心点加光晕，空闲为中性点；装饰性输出，读屏文案由调用方提供 |
| `src/renderer/src/projects/sidebar-tree.ts` | 将项目、项目内会话列表、运行实例与读取状态转换为侧栏树数据，并给出状态文案、chip 与视觉分级映射 |

项目节点不拥有会话文件；删除项目记录、删除会话和关闭标签是不同动作。此处同时服务项目与会话，不登记为纯通用树控件。

## F-process：受管进程与 SDK 公共设施（共享）

| 文件 | 共享职责 | 已知消费者 |
| --- | --- | --- |
| `src/main/shared/managed-entry-runner.ts` | 一次性入口输出分帧、超时、退出判定、单飞执行槽 | 版本检查、扩展更新、运行时安装 |
| `src/main/shared/pi-cli-process.ts` | 启动受管入口，MCP 编辑生成使用独立 agent 目录 | 资源预读、MCP 配置、版本与更新编排 |
| `src/main/shared/pi-paths.ts` | 固定产品自有 agent 目录、只读共享目录与受管环境（含网络代理环境变量与随包 MCP 二进制目录 `PATH`）；注入 SDK 入口 | 会话文件、配置、认证、SDK 宿主、辅助入口与首启导入 |
| `src/main/shared/shell-path.ts` | 图形界面启动时补齐登录 shell 的 PATH | 应用启动与后续外部命令 |
| `src/main/network/system-proxy.ts` | 按偏好解析有效代理（自动优先环境变量，其次 Electron 系统代理/PAC；手动；关闭）；生成受管进程代理环境、主进程按目标解析的 fetch 入口与连接测试探测 | SDK 宿主、认证辅助、一次性入口、模型端点探测、远程记忆 API 与网络设置测试 |
| `src/shared-process/process-tree-termination.ts` | 跨平台进程树终止 | 受管入口、资源探测、认证及终端守护进程 |
| `src/shared-process/runtime.ts` | SDK 发布目录布局、当前版本指针、SDK 入口解析、动态加载及自带版本回退 | 主进程运行时解析、SDK 宿主、认证、CLI、版本检查、安装入口 |
| `src/shared-process/agent-resources.ts` | 产品 Agent 资源固定布局、清单读取与内容指纹、组件摘要 | 主进程资源目录定位、SDK 宿主的产品资源装配 |
| `src/shared-process/builtin-extensions.ts` | 随包内置配套扩展（清单与去重判定见 `src/shared/builtin-extensions.ts`）的打包态/开发态目录与入口定位 | SDK 宿主产品资源装配、调研子代理联网扩展定位 |
| `src/shared-process/memory-runtime.ts` | 桌面记忆宿主配置（version 5，含服务器连接）的受限校验与序列化 | 主进程记忆管理器、SDK 宿主的配置注入与回写 |
| `src/shared-process/memory-token.ts` | 记忆服务器访问令牌的用户级位置与 `600` 写入（与 memory-manager 桥共用同一文件，无删除入口） | 桌面配置的地址保存与令牌读取 |

表内前四行位于 `src/main/shared/`，`src/main/network/system-proxy.ts` 位于 `src/main/network/`，其余位于 `src/shared-process/`。网络代理在启动时按偏好固定，保存后更新主进程与新子进程读取的快照；只接受不含账号密码的 HTTP(S) 代理，SOCKS、DIRECT 与解析失败按无代理处理。该文件的设置读写、IPC 与界面归[网络代理](network.md)模块。`runtime.ts` 与 `src/entries/runtime-install/index.ts` 不是同一职责：前者本身不下载、不安装，只维护发布目录布局与当前版本指针。

## F-platform：文件锁、外链与基础错误（共享）

| 文件 | 职责与已知使用者 |
| --- | --- |
| `src/main/shared/file-lock.ts` | Pi 配置写入的文件锁边界；用于供应商条目、模型参数覆盖、默认模型、压缩预算，以及 MCP 编辑合并与启停 |
| `src/main/shared/external-url.ts` | 受控 http(s) 外链打开；主进程桌面外链接口及认证流程使用 |
| `src/shared/desktop-api.ts` | 应用信息、外链请求及跨域基础错误；各域契约引用错误定义 |
| `src/shared/dev-server.ts` | 从传入环境值解析开发端口；构建配置与主进程页面地址共用 |
| `src/renderer/src/editor/services/external-url.ts` | 文件内文档链接打开的统一桥接封装；主进程执行协议与凭据检查 |

主进程业务结果、桥接通信失败、调用者权限拒绝是不同失败来源。声明类型不替代实际跨进程载荷校验。

## F-ui：前端共享展示（共享）

| 文件 | 职责与已知使用者 |
| --- | --- |
| `src/renderer/src/ui/AppButton.vue` | 原生按钮及统一视觉变体（含加载态、`icon` 与 `tooltip` 插槽；带展开态的按钮可用 `tooltipHidden` 抑制气泡）；业务组件共用 |
| `src/renderer/src/ui/AppTooltip.vue` | 轻提示气泡（inline 就地绝对定位；floating 把气泡 `Teleport` 到 body 后按实测坐标固定定位，用于需脱离父容器坐标系的触发元素）：悬停 400ms 后显示、隐藏即时，键盘聚焦不等延迟，向触发元素注入 `aria-describedby`，`Esc` 关闭，无 hover 设备不渲染，自带展开态的触发元素可用 `hidden` 抑制气泡；图标按钮的提示插槽、顶栏面板开关、编辑器工具条与供应商导航的配置按钮消费 |
| `src/renderer/src/ui/AppSelect.vue` | 自定义选择器入口与候选浮层（`inline` 时只渲染列表、不渲染触发键）；业务表单、设置页、编辑器与聊天卡片共用 |
| `src/renderer/src/ui/AppSelectList.vue` | 候选列表本体：搜索行、分组选项、选中高亮、逐项禁用与键盘移动；选择器浮层与输入坞二级面板共用 |
| `src/renderer/src/ui/AppSegmented.vue` | ≤4 项短标签的分段单选（单选组键位、roving tabindex）；阅读字号与记忆候选状态共用 |
| `src/renderer/src/ui/AppRadioGroup.vue` | 卡片式单选组：`radiogroup` 与 `radio` 语义、roving tabindex、方向键移动即选中、`Home/End` 跳首尾；每项可带一行说明；认证流程的选项选择消费 |
| `src/renderer/src/ui/AppDateField.vue` | 日期字段：文本输入 `YYYY-MM-DD` 与日历按钮，月历浮层锚定在下方（月份切换、周一起始、方向键移动、Enter 选中、Esc 收起回焦，焦点离开触发键与浮层即收起）；风格编辑的样本日期消费 |
| `src/renderer/src/ui/AlertDialog.vue` | 不可逆操作前的二次确认：`role="alertdialog"`、默认焦点在取消侧、遮罩点击拦截并给抖动反馈、说明与详情经 `aria-describedby` 关联；应用外壳、任务工作区横幅、聊天输入坞、文件编辑、文件树、Git、供应商、资源、终端设置、局域网与快捷命令消费 |
| `src/renderer/src/ui/use-dialog-focus.ts` | 弹窗焦点底座：`Tab` 在弹层内循环、初始聚焦、关闭归还触发元素与背景 `inert`；信任、更新提示、用量、扩展对话、子代理、供应商编辑与认证流程、记忆资产查看与画像／风格编辑、快捷命令与子代理弹窗、共享抽屉壳、MCP 添加弹窗与会话诊断消费 |
| `src/renderer/src/ui/anchored-popup.ts` | 浮层定位与生命周期；标签、菜单、文件编辑、Git、侧栏、基础选择器、日期字段与供应商模型选择器消费 |
| `src/renderer/src/ui/iso-date.ts` | ISO 日期（`YYYY-MM-DD`）解析与合法性判断的唯一实现（含 2 月 30 日这类溢出校验）；日期字段浮层与风格编辑的保存校验共用 |
| `src/renderer/src/providers/components/ProviderSettingsDrawer.vue` | 全应用唯一的右侧抽屉壳：三段式骨架（头部 / 可滚动主体 / 固定页脚）、贴边平移进入、焦点循环与背景 `inert`；供应商设置、供应商条目编辑与 MCP 服务器编辑消费，表单与页脚由调用方经插槽提供 |
| `src/renderer/src/ui/clipboard.ts` | 复制文本与错误结果；聊天、文件、供应商、资源、终端与更新消费 |
| `src/renderer/src/ui/MarkdownContent.vue` | 安全 Markdown 展示、数学与代码／表格交互；聊天正文的 Thinking、回答与技能正文以及手机网页消息消费 |
| `src/renderer/src/ui/markdown.ts` | 聊天 Markdown 解析与清洗，供 Markdown 展示组件使用 |
| `src/renderer/src/ui/markdown-shared.ts` | 代码、表格与 HTML 转义的共同渲染；聊天及文件 Markdown 消费 |
| `src/renderer/src/ui/markdown-math.ts` | 数学解析与 KaTeX 渲染；聊天、文件预览及富文本公式消费 |
| `src/renderer/src/ui/project-entry-drag.ts` | 项目条目拖拽载荷（携带项目与工作区执行环境身份）、路径引用文本与终端插入文本；文件树、输入坞与终端视图共用 |
| `src/renderer/src/ui/relative-time.ts` | 相对时间文案；侧栏会话行与提交历史共用 |
| `src/renderer/src/ui/forked-sessions.ts` | 分叉会话折叠；侧栏项目树使用 |
| `src/renderer/src/ui/lancer-light-ui/` | 原版 Lancer Light UI 算法与 SVG 渲染层（`index.ts`、`geometry.ts`、`svg.ts`、`light-layer.ts`、`running-border.css`）；无外部运行时依赖，仅运行边框组件消费 |

`src/renderer/src/ui/` 是共享展示目录，只收被多个能力重复使用的无业务状态代码：展示组件、Markdown 与数学渲染、剪贴板、浮层定位、相对时间与分叉折叠；通用表单字段组件（如 `AppDateField`）按可复用定位收录，不要求已有多个消费者。仅服务单一能力的文件不因位置相同就视为共享：`sessions/clock.ts` 服务聊天计时，`editor/` 的富文本实现只服务文件编辑。

## F-style：全局主题与业务样式（混合）

页面样式入口为 `src/renderer/src/assets/main.css`，负责引入 Tailwind、KaTeX、本地基础样式及能力样式。主题令牌与基础规则归 `src/renderer/src/assets/styles/base.css`；能力规则按样式归属分别位于 `src/renderer/src/assets/styles/editor.css`、`sessions.css`、`git.css`、`shell.css`、`projects.css`、`workspace.css`、`preferences.css` 与 `ui.css`。这些样式均由页面入口统一加载，不由各能力组件重复导入。 `ui.css` 同时收容被多个 SFC 共用的 MCP 工作区类（`.mcp-workspace`、`.mcp-pane*`、`.mcp-row*`、`.mcp-inspector-*`、`.mcp-section*`、`.mcp-cat`），`shell.css` 的 `.settings-content--fill` 是满高分节的容器修饰类；单一组件私有的规则仍留在各自 SFC 的 scoped 块。

界面字号由偏好写入根节点 `--ui-font-size`，`--text-*` 字号令牌据此换算；布局间距与控件尺寸仍按 rem 基准，不随字号变化。

局域网网页有独立样式入口 `src/lan-web/src/lan.css`：复用基础令牌与共享组件样式后追加自适应规则，不重复定义主题。
`src/renderer/src/ui/lancer-light-ui/running-border.css` 由 `TaskRunningBorder.vue` 就近按需加载，不污染主全局样式。
全局主题与主进程窗口背景／覆盖层颜色存在同步关系，改动不只影响单个组件。

## F-build：构建与发行上下文

| 文件 | 输入／作用 |
| --- | --- |
| `package.json` | 应用入口、依赖、开发、构建、类型检查、既有测试及发行脚本 |
| `package-lock.json` | npm 解析结果；与依赖声明共同确定安装内容 |
| `tsconfig.json` | Node 与页面共享的严格类型选项 |
| `tsconfig.node.json` | 主进程、preload、宿主、终端守护进程、跨进程设施、一次性入口、共享契约与现有 TS 测试的检查范围 |
| `tsconfig.web.json` | Vue 页面、共享契约与局域网网页的浏览器检查范围 |
| `electron.vite.config.ts` | `src/main/index.ts` → `out/main/index.cjs`；`src/preload/index.ts` → `out/preload/index.cjs`；`src/renderer/index.html` → 页面产物 |
| `vite.auth-helper.config.ts` | `src/auth-helper/index.ts` → `out/auth-helper/index.mjs` |
| `vite.sdk-host.config.ts` | SDK 宿主（`index`）、CLI（`pi-cli`）、版本检查（`update-check`）、扩展更新（`package-update`）、扩展安装（`package-install`）、运行时安装（`runtime-install`）、子代理写入守卫（`sub-agent-write-guard`）、子代理通用运行守卫（`sub-agent-runtime-guard`）八入口 → `out/sdk-host/` 下各自 ESM 产物 |
| `vite.terminal-daemon.config.ts` | `src/terminal-daemon/index.ts` → `out/terminal-daemon/index.cjs`；原生 PTY 与终端依赖保留外部引用 |
| `vite.lan-web.config.ts` | `src/lan-web/index.html` → `out/lan-web/`；局域网网页产物，供局域网 HTTP 服务读取 |
| `electron-builder.yml` | 随包文件、图标、平台发行目标、随包 MCP 二进制与第三方许可映射、输出目录；生产依赖随应用分发；通用文件排除 `out/notification-island/**` 副本，仅 `mac.extraResources` 分发至 `bin/`，区分独立面板 `pi-island` 与主进程权限模块 `permissions.node` |
| `scripts/start-dev.cmd` | 对应平台的开发启动包装 |
| `scripts/start-dev.command` | macOS 开发启动包装，可在 Finder 双击运行 |
| `scripts/package-win.cmd` | 对应平台的便携出包包装 |
| `scripts/mac打包.command` | macOS 便携出包包装，可在 Finder 双击运行 |
| `scripts/package-portable.mjs` | 按主机平台／架构调用打包器，准备镜像默认值、PTY 助手权限及随包 `github-mcp-server` 校验 |
| `scripts/ensure-environment.mjs` | 开发启动与出包前的幂等预检：npm 依赖、Electron 二进制与随包 `github-mcp-server` 二进制，缺哪项补哪项，失败即停 |
| `scripts/ensure-github-mcp.mjs` | 按平台下载、SHA-256 校验并缓存 `github-mcp-server` 二进制到 `build/mcp-binaries/`，同步当前主机二进制至 `out/mcp-bin/` |
| `scripts/stage-agent-resources.mjs` | 将 `resources/agent/` 原样暂存到宿主产物旁并生成内容指纹清单 |
| `scripts/build-notification-island.mjs` | `dev`／`build`／`start` 调用；仅 Mac 用 `xcrun swiftc`、`clang++` 与 `node_api.h` 构建 `native/notification-island/main.swift`、`permissions.mm`，分别生成 `out/notification-island/pi-island`、`permissions.node` |
| `scripts/sync-skill-setup.mjs` | 将维护电脑的全局规则直接同步到 `pi-skill-setup/assets/AGENTS.md`，并清理 `assets/` 中的其他条目及技能根目录的 `.DS_Store`；`--check` 只比对不写 |
| `scripts/fix-node-pty-permissions.mjs` | 修正 PTY 预编译助手执行权限，供开发与发行准备使用 |
| `scripts/test-register.mjs` | 测试进程入口，注册 TypeScript 无扩展名相对导入解析钩子 |
| `scripts/test-ts-resolve.mjs` | Node 测试加载器解析钩子，把无扩展名相对导入解析到 `.ts` / `.tsx` / `/index.ts` |
| `resources/agent/` | 随包清单与子代理规范文件的维护源（委派扩展由 `src/sdk-host/sub-agent/delegation-extension.ts` 注册），构建时原样暂存进宿主产物（记忆是宿主内联实现，见 `src/sdk-host/memory/`） |
| `build/icon.svg` | 应用图标源 |
| `build/icon.ico` | 预生成的发行图标资源 |
| `licenses/emojibase-MIT.txt` | 对应第三方许可声明 |
| `licenses/mermaid-MIT.txt` | 对应第三方许可声明 |
| `licenses/lancer-light-ui-MIT.txt` | 对应借鉴 Lancer Light UI 的 MIT 许可声明 |
| `licenses/lancer-light-ui-NOTICE.txt` | 对应借鉴 Lancer Light UI 的上游版权通知与来源说明 |
| `licenses/orca-MIT.txt` | 对应借鉴代码的许可声明 |
| `licenses/github-mcp-server-MIT.txt` | 随包分发的 `github-mcp-server` MIT 许可声明 |
| `licenses/github-mcp-server-NOTICE.txt` | 随包分发的 `github-mcp-server` 上游版权与来源说明 |
| `licenses/github-mcp-server-third-party-darwin.md` | macOS 平台随包 `github-mcp-server` 第三方依赖许可汇总 |
| `licenses/github-mcp-server-third-party-windows.md` | Windows 平台随包 `github-mcp-server` 第三方依赖许可汇总 |
| `.gitignore` | 排除依赖、编译输出、MCP 二进制缓存、发行输出与平台元数据 |

构建入口与业务模块不是一一对应；同一个 SDK 宿主构建配置输出多个独立运行入口。产物目录不能当源码归属记录，便携应用的 `data/` 更不能当构建缓存。

## 关系覆盖边界

消费者依据仓库 `src/` 的静态导入、IPC 注册、Store 调用、模板与构建入口建立。动态加载的 SDK 与第三方扩展内部调用不在消费者清单中；公共记录不声称穷尽应用外部使用者。源码只定位而未逐函数读取的辅助文件，由所属模块说明其职责边界，不据此推断行为正确性。
