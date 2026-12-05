# 偏好

模块 ID：`preferences`。返回 [总览](../项目结构文档.md)。

## 职责与入口

负责界面主题与界面字号、侧栏与右侧面板、Markdown 默认视图、文件排除规则与显隐模式、终端链接打开模式、Git 清理策略、快捷输入短语，以及统一偏好服务对模型展示、快捷命令和功能开关的适配。入口为设置页常规分组下的「外观」（主题与界面字号）与相应布局、终端控件；文件、终端、快捷命令、Git 清理策略、快捷输入与执行模式的设置项已随各自能力移入设置页「插件」分节。

设置页导航不是设置值存储；窗口位置、项目列表、认证秘密和 Pi 自己的默认模型不归此模块独立写入。业务开关由本模块提供配置入口，实际运行行为由对应模块持有。

## 专属文件

| 文件 | 用途 |
| --- | --- |
| `src/main/preferences/preferences-manager.ts` | 通过共享配置实例读取／保存偏好，返回页面结果 |
| `src/shared/preferences-api.ts` | 主题、界面字号、布局、终端链接模式、文件排除与显隐、Git 清理策略、模型显示、快捷输入、自动更新、执行模式的契约及校验 |
| `src/renderer/src/preferences/stores/preferences.ts` | 偏好展示与动作状态、布局修改及执行模式的保存状态 |
| `src/renderer/src/preferences/services/preferences.ts` | 固定偏好桥接与普通载荷重建 |
| `src/renderer/src/preferences/ui-font.ts` | 把界面字号写入根节点 `--ui-font-size`；文字阶梯据此换算，布局尺寸不变 |
| `src/renderer/src/preferences/components/QuickSendSection.vue` | 快捷发送短语管理 |
| `src/renderer/src/preferences/components/ExecutionModeSection.vue` | 执行模式（标准／快速）选择区块，经偏好服务读写；插件停用时提示本次启动固定标准档 |

偏好入口、共享配置字段及 Store 消费关系来自源码读取与静态调用；各偏好的视觉样式在公共样式记录。

## 公共与跨模块引用

- [F-config](shared.md#f-configdesktop-配置混合)：`src/main/config/desktop-config-store.ts` 才是 `desktop-config.json` 的唯一持久化所有者；PreferencesManager 不另建第二份文件写入。
- [F-assembly](shared.md#f-assembly进程与页面组装混合)：`registerPreferencesHandlers` 校验完整偏好请求并应用原生主题；preload 提供固定接口，布局值由 `src/renderer/src/shell/components/AppShell.vue` 消费。
- [应用外壳](app-shell.md)：`SettingsView.vue` 的外观分节（主题与界面字号）、`RightPanel.vue` 的宽度／页签、标题栏的布局开关。
- [供应商](providers-auth.md)：隐藏模型列表的读写通过本模块服务，交互状态当前位于综合 Runtime Store。
- [终端](terminal-commands.md)：快捷命令有独立业务契约与 Store，配置适配复用 PreferencesManager；终端链接打开模式随 UI 偏好保存，由终端设置节与终端视图消费。
- [更新](updates-runtime.md)：启动扩展自动更新消费自动更新开关。
- [Git](git.md)：两个清理策略随 UI 偏好保存，分别作为合入弹窗与删除会话时的默认勾选；实际清理仍由 Git 模块与工作区管理器执行，偏好不代替确认。
- 执行模式：契约与校验在 `src/shared/preferences-api.ts`（`isExecutionMode`、`ExecutionModePreference`），持久化由 `src/main/config/desktop-config-store.ts` 的 `readExecutionMode`／`saveExecutionMode` 承担；会话创建时 `src/main/sessions/session-manager.ts` 读取后交给 SDK 宿主（执行模式插件在本次启动被停用时不读偏好，直接下发标准档），`product-resources.ts` 依模式裁剪用户级 Skill，记忆工具由 `session-runtime.ts` 的 `FAST_MODE_DROPPED_TOOLS` 在会话启动时整组下线，`session-runtime.ts` 另注入模式分段。裁剪名单只维护在 `src/shared/execution-mode-skills.ts`：宿主据此过滤，设置页同源读取后逐条列出，不在文案里另写一份技能名。
- [F-style](shared.md#f-style全局主题与业务样式混合)：CSS 同名主题令牌，主进程通过 `nativeTheme` 驱动亮暗色。

## 调用链与数据

页面动作 → preferences Store／服务 → preload 固定方法 → 主进程偏好处理器 → PreferencesManager → 同一 DesktopConfigStore。

配置含 UI 偏好、模型隐藏、快捷输入、快捷命令和功能开关，但这些字段不因此成为同一个用户任务。布局与设置页可读取共同状态；输入框草稿仍由会话视图状态持有，不放入通用偏好。

主题请求在合法后立即应用到原生主题；窗口与页面使用同一主题来源。右侧面板拖动期间保持局部尺寸，结束后再保存；Markdown 默认视图用于新打开标签，不强制改变所有已打开文件。

界面字号取 12–20px 整数，随 UI 偏好整份保存；页面写入 `--ui-font-size` 后由 `base.css` 的文字阶梯按比例换算，控件尺寸与间距保持 rem 基准不变。编辑器、终端与 Markdown 预览各用独立字号，不受该项影响。

保存失败通过结果和界面状态报告，配置不可写时不创建另一套本地存储兜底。
