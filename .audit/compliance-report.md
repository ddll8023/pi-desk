# pi-desk 组件与样式合规审查报告

- 审查范围：`src/renderer/src` 共 124 个 `.vue`（36026 行）、样式 9 文件（8691 行）
- 方法：frontend-design 组件复用 SOP 四步（一键盘点 `.audit/component-reuse.md/.json` 底稿 + 语义复核）+ 视觉 7 轴/交互 9 轴静态核查 + vue-ts-spec 通用条目；批次 1（ui+shell）由子代理深审通过，批次 2–6 子代理超时/无效输出后由主代理定向检索逐项补核（下文每条结论均有文件:行号证据）
- 未做渲染实测：无截图、无运行时行为证据；凡涉实际渲染/焦点落点/布局跳变的结论均标注为静态推断

## 项目模块与页面地图（审查分批依据）

单页 Vue 应用（`main.ts` 挂载 `App.vue`，Pinia 仅展示状态，无 Vue Router），124 个 SFC：

| 模块 | SFC 数 | 形态 |
| :--- | :--- | :--- |
| `shell/` | 10 | 外壳：AppShell/AppTitleBar/SettingsView/WorkspaceView/RightPanel* |
| `ui/` | 8 | 基座：AppButton/AppSelect(+List)/AppTooltip/AlertDialog/AppSegmented/AppRadioGroup/MarkdownContent |
| `sessions/` | 34 | 会话：Chat*/ToolCard/PromptComposer/PresentCard/各类 Dialog/Usage* |
| `providers/` | 13 | 模型供应商设置表单与抽屉/对话框 |
| `resources/` | 8 | MCP 服务器设置（Editor/Detail/Row/Import） |
| `editor/` | 22 | 文件编辑/预览（CodeMirror、TipTap 富文本、Markdown） |
| `browser/` | 3 | 内置浏览器与标注 |
| `git/` | 5 | Git 面板/历史/差异 |
| `projects/` | 5 | 项目/会话侧栏与信任对话框 |
| `memory/` | 6 | 记忆设置三对话框 + 分节 |
| `preferences/` | 4 | 快捷命令/快发设置 |
| `workspace/` | 4 | 终端标签/终端视图 |
| `lan-remote/` `updates/` | 1+2 | 局域网设置、版本更新提示 |

脚本候选命中（渲染层 482 条，非结论）：duplicate-implementation 247、native-button 135、native-input-text 61、native-title 36、native-checkbox 2、raw-confirm 1。

## 发现项（按严重程度）

### 1. 原生 `title` 系统性残留（判据 E / 原生拦截 / 项目约定）

- 证据：模板内 `:title=` 100 处 + `title="` 34 处。真提示语境示例：`git/components/GitHistoryView.vue:166,209`（行按钮全文提示）、`GitPanel.vue:424`（⌘/Ctrl+Enter 提交）、`editor/FileEditorView.vue:196-199`（只读徽章说明）、`workspace/WorkspaceTabBar.vue:371,387`（关闭/新建标签图标按钮）、`preferences/QuickCommandMenu.vue:238,247`（编辑/删除图标按钮）、`ui/AppSelectList.vue:382`（次级动作名+快捷键）、`shell/AppTitleBar.vue:259,302,314`、`shell/RightPanel.vue:154,163`、`shell/PluginListPane.vue:97`（批次 1 深审确认）。
- 影响：原生提示样式跨平台不一致、无键盘聚焦等价、与 AppTooltip 双轨；违反 frontend-design 原生拦截表与项目「纯图标按钮用 AppTooltip」约定。
- 推荐动作：图标按钮类（可聚焦）优先迁 AppTooltip；截断文本全文提示（Git 路径/提交主题）可用 AppTooltip inline 包裹或可见全文策略，批量一次收敛。
- 误报排除（不计入）：AlertDialog 的 `:title`/`title=` prop（组件标题入参，如 `FileEditorView.vue:312`）、iframe 语义标题（`FileHtmlPreview.vue:120`）、`editor/file-markdown.ts:35` 生成链接按钮的 title（渲染产物，建议随消毒链一并移除，低优先）。

### 2. 无共享 Switch / Checkbox / Input 基座，逐模块重复实现（判据 A/E）

- 证据：`role="switch"` 4 处独立实现：`resources/McpServerRow.vue:60`（自带 `.switch` 样式 :96-97）、`providers/ModelSettingsView.vue:571`（`.model-settings__visibility-switch`）、`providers/ModelInspector.vue:113`、`shell/PluginListPane.vue:105`；`role="checkbox"` 14 处/8 文件（GitSettingsSection、BrowserAnnotationPanel、ProviderDefinitionSection、VersionUpdateSection、QuickCommandDialog、McpJsonImport、PresentCard、WorktreeTaskBanner）各自一行实现。`ui/` 无 AppSwitch/AppCheckbox/AppInput。
- 影响：同职责控件几何/状态/键盘行为四套口径，判据 E 的「状态全集、拨动即写+失败回滚、半选语义」无法统一保证；新增设置项继续复制。
- 缓解事实（部分合规）：文本输入全仓统一走 `class="text-control"` 类家族（如 `resources/McpServerEditor.vue:268,285`，含 `:aria-invalid` 与 password 切换、autocomplete=off），CSS 层封装成立，不属裸写；缺的是组件层契约。
- 推荐动作：沉淀 AppSwitch/AppCheckbox/AppInput 进 `ui/`（对齐 skill form/ 契约：roving tabindex、方向键、aria-checked、失败回滚钩子），存量逐处替换；此为修复轮事项。

### 3. 6 个内容对话框未 Teleport（判据 D）

- 证据：13 个 `*Dialog.vue` 全部正确接入 `useDialogFocus`（焦点移入/Tab 循环/背景 inert/归还，合规）；但 `memory/MemoryAssetDetailDialog.vue`、`MemoryProfileEditorDialog.vue`、`MemoryStyleEditorDialog.vue`、`projects/TrustDialog.vue`、`sessions/ExtensionDialog.vue`、`updates/UpdateNoticeDialog.vue` 无 `<Teleport>`（其余 6 个 + 经 AppDialogHost/页面 Teleport 的 AlertDialog 共 7 条路径合规）。
- 影响（静态推断，未渲染证实）：遮罩与面板受祖先 stacking context/overflow 裁剪约束的风险与现有 7 条路径不一致。
- 推荐动作：与已有路径对齐，统一 Teleport 到 body。

### 4. AppTitleBar 对话导航面板焦点闭环缺口（判据 E/交互轴 7，批次 1 深审）

- 证据：`shell/AppTitleBar.vue:387` 面板声明 `aria-modal="true"` 但未用 useDialogFocus；列表 Tab 处理（:223-225）关闭面板并回焦触发键。
- 影响：模态语义与键盘行为不一致，焦点不限制在面板内。
- 推荐动作：接入 useDialogFocus 循环，或改非模态浮层并摘 aria-modal。

### 5. RightPanelTabs 页签组无键盘模式（判据 E/交互轴 7，批次 1 深审）

- 证据：`shell/RightPanelTabs.vue:28,34-37` role=tablist/tab + aria-selected，但无 roving tabindex 与方向键/Home/End。
- 影响：双停靠点入 Tab 序列，不合 WAI-ARIA tablist。
- 推荐动作：实现单一停靠点+方向键切换，或 downgrade 为普通分组语义。

### 6. AppButton 无 secondary 变体（判据 B，批次 1 深审）

- 证据：`ui/AppButton.vue:7` Variant = default/primary/danger/compact/ghost/quiet-danger/icon/icon-primary/unstyled；取消按钮（`ui/AlertDialog.vue:110`）用 default 不可显式表达「取消=secondary」；danger 全仓仅 2 处直用（其余不可逆确认走 AlertDialog 内 danger，:111 已确认为合规路径）；quiet-danger 为基座外语义扩展。
- 影响：判据 B 以命名契约不达，视觉上 default 即次级按钮，功能影响低。
- 推荐动作：加 secondary（default 作别名保留），AlertDialog 取消键显式改用。

### 7. AppTooltip floating 模式垂直不翻转（判据 E，批次 1 深审）

- 证据：`ui/AppTooltip.vue:78,84-88` 仅水平夹紧；top/bottom 靠近视口纵向边缘时可被裁切（anchored-popup.ts 本身支持翻转+双轴约束，Tooltip floating 未复用该能力）。
- 推荐动作：按实测高度计算可用空间翻转 placement 并夹紧 top。

### 8. editor.css 存在 10px 字号（视觉轴 1）

- 证据：`assets/styles/editor.css:92,101,234,1254,1333,1601` 共 6 处 `font-size: 10px`，低于项目约定辅助文字 ≥11px。
- 推荐动作：提至 11px 档位（`--text-xs` 口径）或确认属可豁免的非正文微标并入令牌注释。

### 9. AppSelectList 局部过渡缺 reduced-motion 降级（判据 D，批次 1 深审）

- 证据：`ui/AppSelectList.vue:454,505,585` 三处 transition 无降级分支（基座其余组件均有）。
- 推荐动作：补 `@media (prefers-reduced-motion: reduce)`。

### 10. UpdateNoticeDialog 以 Modal 承载可中断通知（判据 C，建议级）

- 证据：`updates/UpdateNoticeDialog.vue:68-69` role=dialog aria-modal=true 承载版本更新条目。
- 影响：低打断信息强阻断打断当前任务；静态推断，未核其关闭后是否重复打扰。
- 推荐动作：评估改非阻断浮层/通知条（Floating Panel/Toast 路径），保留详情查看。

## 已核实合规项（证据）

- 判据 B 选型：全仓原生 `<select>` 0 处；`<AppSelect` 系列 28 处；AppSegmented/AppRadioGroup 均实现 roving tabindex+方向键即选中（批次 1 深审）；≤7 项单选用卡片单选平铺符合项目口径。
- 弹层与确认：AlertDialog 契约完整（焦点落取消侧、禁遮罩关闭+抖动反馈、danger 确认键、`useDialogFocus` 背景 inert）；全部 13 个内容 Dialog 接入同一焦点工具；跟随浮层统一走 anchored-popup/AppDialogHost Teleport（7 条合规路径）。
- 安全：`v-html` 全仓仅 `ui/MarkdownContent.vue:77` 一处，输入经 `renderMarkdown` 的 DOMPurify 清洗、KaTeX trust:false（批次 1 深审）；无 `window.confirm/alert/prompt`（脚本 raw-confirm 命中为 `ui/AlertDialog.vue:44` 内部函数名，误报）；markdown 生成的 checkbox 为 disabled 展示型（`editor/file-markdown.ts:38`、`ui/markdown.ts:59`），非交互控件伪装；凭据输入 password+autocomplete=off（`McpServerEditor.vue:285,348`）。
- 样式 Token：`base.css:101` 起 :root 语义变量共 103 个；十六进制色值 CSS 88 处中 58 处集中于 base.css 令牌定义，业务文件 sessions.css 仅 2 处、ui.css 7 处；.vue 内 40 处中 TerminalView.vue 32 处为 xterm 终端主题色板（专用数据色）。
- 滚动条约定：`scrollbar-width` 仅 workspace.css:23 与 MemoryInjectionDialog.vue:472 两处 `none`（隐藏横向溢出，约定例外）；ui.css 注释明确记载 Chromium 压制规则，细滚动条清单口径在册。
- 动效与降级：prefers-reduced-motion 41 处覆盖 ui/editor/shell/sessions；时长主流 140ms（ui.css 28 处）；CSS 层未检出 width/height 等布局属性 transition；backdrop-filter 仅 sessions.css:2239 悬浮 HUD（控制层）与 editor 图片查看器 ::backdrop，且 HUD 有 prefers-reduced-transparency 降级（:2303）；tabular-nums 83 处；:focus-visible 样式 91 处；阴影以令牌 `--shadow-desk-pop` 为主，重阴影仅 editor.css 三处预览容器（0 4px 18px，克制档）。
- 圆角：999px 胶囊为主形态，2–8px 收敛档位，仅 1 处 12px、1 处 10px（未达同心圆角违规的静态证据门槛，逐容器核算列为未检查）。

## 未检查限制

- 未做渲染实测（无授权启服务/截图）：对比度 ≥4.5:1、实际裁剪/跳变、字体加载、响应式断点表现均未检查，不默认通过。
- 124 个 SFC 未逐行全量语义精读：批次 2–6 由脚本候选 + 定向检索补核，逐 Dialog 的字段校验时机、逐 Switch 的失败回滚、各自维护的 aria-checked 行键盘细节未逐一核完，结论以本报告证据行为准。
- 批次 2/3/4/6 子代理超时（600s）、批次 5 输出缺 location 被拒，相应结论由主代理定向 grep 重新核得；批次 1 结论含子代理深审原文（12 项，含审查范围限制 1 项 info）。
- 脚本底稿 repo 全量扫描含 release/docs 噪声（3935 候选），本报告只采用渲染层 482 条并逐类复核。

## 推荐收敛顺序（供修复轮立项，非本轮执行）

1. Switch/Checkbox/Input 基座组件沉淀 + 存量替换（发现 2，结构性最大）
2. 原生 title 分批迁移（发现 1，图标按钮优先）
3. 6 Dialog Teleport 对齐 + AppTitleBar/RightPanelTabs 键盘补完（发现 3/4/5）
4. AppButton secondary、AppTooltip 垂直翻转、SelectList 降级、10px 字号、更新通知弹层评估（发现 6–10，均为小改）
