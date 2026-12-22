# 应用外壳

模块 ID：`app-shell`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责 Electron 窗口与原生标题栏集成、应用信息、Vue 挂载、设置页导航与「插件」分节宿主、右侧面板宿主，以及应用级启动与退出组装。主进程侧由 `src/main/window.ts` 承担窗口与标题栏实现、`src/main/window-channel.ts` 承担事件投递与广播、`src/main/app-lifecycle.ts` 承担启动与退出编排，`src/main/index.ts` 只按固定顺序转交 `app-lifecycle.ts` 装配；页面侧入口为 `src/renderer/src/main.ts`，页面根组件 `src/renderer/src/App.vue` 只装配 `shell/` 下的骨架、工作区宿主、弹层宿主与启动编排。

顶部栏居中胶囊是对话导航入口：单行呈现项目名与当前会话，入口是模态弹窗（遮罩、居中轻量面板、Escape 或点遮罩收起，收起后焦点回到触发键），按新的在前列出每轮用户输入（序号、摘要、发送时间），列表内部自己滚动，键盘 ↑↓／Home／End 移动、Enter 跳转；触发键带「当前轮／总轮数」位置小标。入口列表与当前轮由消息区发布，顶部栏只渲染弹窗并发出跳转意图，滚动与折叠仍由消息区执行（见[会话与聊天](sessions-chat.md)）。

不负责具体会话执行、文件读写、Git 命令或设置值的持久化。设置页是各业务模块的导航容器，「插件」分节是能力清单的宿主（列表、启停与选中项的配置面板渲染）；右侧面板是“文件”与“源代码管理”页签的共同宿主。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/main/window-state.ts` | 窗口状态校正、变更采集、防抖保存与退出落盘 |
| `src/renderer/index.html` | 页面文档与应用挂载点 |
| `src/renderer/src/main.ts` | 创建 Vue、Pinia 并加载全局样式 |
| `src/renderer/src/App.vue` | 页面组合根：装配外壳骨架、弹层宿主与启动编排，不含业务逻辑 |
| `src/renderer/src/shell/components/AppShell.vue` | 布局骨架：顶部栏、侧栏与窄窗遮罩、工作区槽、右侧面板，持有窄窗与侧栏开合状态；上报实际查看的会话，接收通知导航意图并沿用会话切换保护 |
| `src/renderer/src/shell/components/WorkspaceView.vue` | 工作区：标签条、操作失败提示条、对话／终端／文件／浏览器面板层与空态 |
| `src/renderer/src/shell/components/AppDialogHost.vue` | 应用级弹层宿主：把各 Store 的待确认目标渲染成对话框，并按来源分派确认结果 |
| `src/renderer/src/shell/use-app-startup.ts` | 展示 Store 的初始化与释放顺序、项目切换与会话落盘后的补读 |
| `src/renderer/src/shell/components/AppTitleBar.vue` | 自绘标题栏、项目与会话信息、对话导航弹窗、分阶段 Runtime 状态与计时胶囊、布局切换入口 |
| `src/renderer/src/shell/components/SettingsView.vue` | 设置导航与分节内容分发；MCP 服务器分节按需挂载，切换分节保留位置，切换项目重置；外观分节（主题、界面字号与对话展示中的执行过程默认状态）、通知分节与网络／占用分节导航入口；插件分节的列表与配置面板宿主 |
| `src/renderer/src/shell/components/PluginListPane.vue` | 插件分节左栏：搜索、条目选中与启停开关，只派发意图，不直接调用桌面桥接 |
| `src/renderer/src/shell/components/PluginConfigPane.vue` | 插件分节右栏：按 `PLUGIN_SETTINGS` 渲染选中插件的设置组件与紧凑档位，处理读取中、读取失败、尚未选择与清单里无此项 |
| `src/renderer/src/shell/components/PluginIcon.vue` | 插件清单的图标：按插件标识渲染内联 SVG，列表行与配置面板身份头共用 |
| `src/renderer/src/shell/components/SettingsNavIcon.vue` | 设置导航图标映射 |
| `src/renderer/src/shell/components/RightPanel.vue` | 面板宽度与两类页签、文件目录和 Git 跟踪生命周期；按当前页签转交只读刷新 |
| `src/renderer/src/shell/components/RightPanelTabs.vue` | 文件／源代码管理页签与 Git 改动角标 |
| `src/renderer/src/shell/stores/desktop.ts` | 应用信息展示状态 |
| `src/renderer/src/shell/stores/settings.ts` | 设置页开关、当前分节与当前选中的插件目标，不保存设置值 |
| `src/renderer/src/shell/services/desktop.ts` | 应用信息桥接与通信失败转换 |
| `src/renderer/src/shell/settings-navigation.ts` | 分组、分节 ID 与图标定义（含「网络」与「占用」分节） |
| `src/renderer/src/process-usage/components/ProcessUsageSection.vue` | 设置页占用分节：本应用进程与内存／CPU 概览、整机内存对照、可排序进程表；仅挂载且页面可见时轮询 |
| `src/renderer/src/process-usage/services/process-usage.ts` | 占用信息桥接与调用失败收敛 |
| `src/renderer/src/shell/plugin-status.ts` | 插件启停状态文案与样式类的唯一映射，列表与配置面板共用 |

窗口与页面入口已读；标题栏和导航辅助组件通过直接调用定位。综合组装文件不在本表重复归属。

## 公共与跨模块引用

- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`src/main/window.ts` 的 `createWindow` 与 `restrictSession`、`src/main/asset-protocol.ts` 的资产协议、`src/main/app-lifecycle.ts` 的便携数据目录与退出链；`src/preload/index.ts` 的应用信息／外链接口；`src/renderer/src/shell/components/AppShell.vue` 的应用布局、`src/renderer/src/shell/components/AppDialogHost.vue` 的弹层与 `src/renderer/src/shell/use-app-startup.ts` 的 Store 生命周期。
- [F-config](shared.md#f-configdesktop-配置混合)：`src/main/config/desktop-config-store.ts` 保存窗口状态。
- [F-platform](shared.md#f-platform文件锁外链与基础错误共享)：`src/shared/desktop-api.ts` 定义应用信息和外链接口；受控外链不暴露任意系统协议。
- [F-style](shared.md#f-style全局主题与业务样式混合)：`src/renderer/src/assets/styles/base.css` 的全局主题令牌与 `src/renderer/src/assets/styles/shell.css` 的外壳样式；由 `src/renderer/src/assets/main.css` 统一加载。
- [偏好](preferences.md)：主题、面板宽度、折叠和页签值；主进程 `nativeTheme` 驱动页面亮暗色。
- [通知与偏好](preferences.md)：`src/main/notifications/notification-manager.ts` 在投递时读取通知偏好并筛选系统提醒，短时多个完成合并为一条汇总提醒；汇总提醒点击只唤醒窗口，不携带单条会话定位目标，单条通知才另发会话导航意图。`src/main/notifications/notification-island.ts` 是 macOS 灵动岛适配层，紧凑态显示首项状态色点与执行中会话数或 `Pi`，展开态显示会话标题、状态及必要的项目简称。主进程将辅助程序回传的点击编号解析为会话目标。`src/shared/notification-api.ts` 定义固定通知动作、状态、可见性上报与导航目标校验；`src/preload/notifications.ts` 只转发可信通知动作和校验后的目标。设置页通知分节管理偏好并提供授权与测试入口，系统通知在投递时重新读取，灵动岛随偏好或运行列表变化刷新；仅标题变化时，通知管理器单独刷新灵动岛。
- [项目](projects-trust.md)、[会话](sessions-chat.md)、[标签](workspace-tabs.md)：提供标题栏和主区上下文。
- [文件](files-editor.md)、[Git](git.md)：`RightPanel.vue` 启动各自的跟踪，切页签不等于结束业务跟踪。

## 状态、调用链与生命周期

1. 主进程在建立窗口前应用便携数据路径及已保存主题，读取窗口状态，创建沙箱窗口并限制导航、权限和新窗口。
2. Vue 页面经固定 bridge 查询应用信息；主进程只接受可信主 frame 的固定请求。
3. 页面挂载时初始化展示 Store（顺序见 `src/renderer/src/shell/use-app-startup.ts`）；具体功能视图自行维护局部生命周期，例如模型页订阅认证，右侧面板订阅目录和 Git。
4. 设置页导航状态只在页面内保留。窗口位置和大小通过唯一配置实例保存；右侧页签、宽度与开合沿用偏好保存链路。
5. 窗口关闭时先检测终端任务并提供终止/后台常驻选择，无活跃任务时自动收尾守护进程；选择后台常驻时退出链断开连接并由守护进程继续持有。退出链先停止局域网访问的本地入口并断开远程连接，再阻止 SDK 恢复、关闭宿主与认证辅助进程、收敛窗口状态。

应用保持单实例、单业务窗口。便携目录是运行数据，不属于可清除编译产物。Electron 集成细节在主进程；renderer 不直接调用 Electron。
