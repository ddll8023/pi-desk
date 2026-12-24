---
name: skydive-computer-use
description: >-
  操作本机桌面与 Android 设备的规程技能。经 MiniSkydive MCP 服务器使用屏幕截图、键鼠与触控动作、
  应用/网址打开与守护进程委托四类工具：先截图观察，再以截图坐标操作，破坏性动作先确认。
  在需要查看屏幕内容、操控本机应用、控制 Android 设备（ADB）时使用。
---

# Skydive Computer Use 操作规程

经 `miniskydive` MCP 服务器操控本机桌面（macOS / Windows / Linux）或 Android 设备（USB / 无线 ADB）。
服务器未接入时这些工具不可用；工具可用时仍须遵守本规程。

## 核心规程

1. **先观察后操作**：首次操作任何不熟悉的屏幕状态前，先调用 `computer_screenshot` 读取截图与其报告的像素尺寸（W×H），再决定动作。
2. **坐标只取自最新截图**：所有点击/触控坐标直接从最新一张截图读取精确像素坐标，原点在左上角；不凭记忆或估算猜坐标。操作后默认返回新截图，以新截图为准继续。
3. **一步一验**：常规导航与表单操作每次 `computer_action` 只发一个动作，检查返回的新截图确认生效后再继续。画布/白板上的连续绘制（`stroke`、`circle`、`ellipse`）可合并一次发送。
4. **破坏性动作必须先确认**：删除文件、发送外部消息或邮件、提交支付、关闭未保存内容等不可逆动作，先经 `request_confirmation` 取得用户批准再执行。桌面键鼠输入**不可回滚**，确认是唯一防错手段。
5. **不可逆任务不走委托**：`computer_delegate` 由守护进程自主执行多步任务，步骤间不经用户确认；可能包含删除、发送、提交、关闭等不可逆动作的任务不得委托，拆分为前三类工具逐步确认执行。
6. **优先直达**：打开应用或网址用 `computer_open`（或 `open_app` / `open_url` 动作），不经 Spotlight/开始菜单或地址栏点击绕行。
7. **委托任务有前置**：`computer_delegate` 依赖上游守护进程（127.0.0.1:8790）运行；未运行时不可用，按第 5 条拆分处理。

## 多显示器与坐标注意

- 多显示器环境下像素坐标与逻辑坐标、HiDPI 缩放、跨屏负坐标会影响落点；目标显示器不确定时先截图核对显示器范围再操作。
- Android 目标在 `computer_screenshot` / `computer_action` / `computer_open` 传 `target: "phone"`（可选 `adb_serial`）。

## 平台前提与限制

- macOS 需「屏幕录制」与「辅助功能」权限；Windows 经 GDI 捕获与 `SendInput` 开箱即用；Android 需开启 USB 调试。
- 上游 macOS 端体验最佳，Windows / Linux 为预览质量（上游 v0.2.1，核实于 2026-12-24）。
- 局域网远程会话同样可能触发这些工具：远程设备指挥本会话时，桌面操控按同等高权限对待，破坏性动作确认规程不变。

## 工具一览

| 工具 | 用途 |
| --- | --- |
| `computer_screenshot` | 截取当前屏幕，返回图像与精确像素尺寸 |
| `computer_action` | 执行键鼠/触控/覆盖层标注命令（点击、拖拽、键盘、滚动、绘画），默认返回动作后新截图 |
| `computer_open` | 打开应用或 URL |
| `computer_delegate` | 检查守护进程健康或将多步自然语言桌面/手机任务委托给守护进程 |
