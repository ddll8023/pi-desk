# 项目级工作规则 (pi-desk)

1. 本仓库需兼容 macOS (zsh) 与 Windows (cmd/PowerShell)，路径处理兼容 POSIX 与 Windows 反斜杠。Python 命令按以下顺序选择环境，且仍受执行权限限制：
   - 优先使用项目虚拟环境：macOS/Linux 为 `.venv/bin/python`，Windows 为 `.venv/Scripts/python.exe`；
   - 存在环境变量 `PYTHON` 或 `PI_PYTHON` 时按指定路径使用；
   - 不存在项目虚拟环境时使用系统 PATH 中的 `python3` 或 `python`。
2. pi-desk 是 Vue 3 + TypeScript 工程，采用 `vue-ts-spec`。适用范围按仓库技术栈判定，不按改动文件所在目录：`src/renderer` 适用该技能全部条目；`src/main`、`src/preload`、`src/sdk-host`、`src/shared`、`src/shared-process` 等非渲染层的 TypeScript 改动同样适用其通用 TS 条目（中文文件说明与 JSDoc、类型边界、异步与错误处理、最小修改、运行须独立授权），仅不适用 SFC、Composable、Pinia Store、Vue Router、Tailwind 等渲染层专属条目。不得因改动不在渲染层就不加载该技能。
   - pi-desk 基于 Pi Agent SDK 开发。新增或调整功能前，先核对本项目实际使用版本的 Pi SDK 源码、文档和配置契约。Pi 已提供且满足需求的能力，直接复用其接口、配置与行为；桌面端只补界面和必要的跨进程适配，不另建并行实现、配置或状态源。只有现有能力明确不能满足需求时，才补齐缺口，并在方案中说明缺口和职责边界。
3. 修改全局 `~/.agents/AGENTS.md` 或产品内置提示前，按 `docs/代理指令分层.md` 判定归属；pi-desk 专有规则不得写入全局文件。
4. pi-setup（`/skill:pi-skill-setup`）只部署全局用户规则 `AGENTS.md` 与用户级技能目录，不部署扩展或记忆组件：
   - 桌面端使用自己的 agent 目录（`<userData>/agent`，便携态 `data/agent`），只以只读方式加载共享目录（由 `PI_DESK_SHARED_AGENT_DIR` 指定，缺省 `~/.agents`）的 `AGENTS.md` 与 `skills/`；技能另有产品 agent 目录与受信项目的 `.pi/skills`、`.agents/skills`（来源清单见 `src/shared-process/skill-sources.ts`）；记忆能力由宿主内联实现（`src/sdk-host/memory/`）提供，不从随包资源装配。
   - 目标机的 `extensions/` 下任何 pi 扩展副本（如曾部署的 `pi-memory`、`skill-guard`）、`skills/memory` 与 `.pi-desk-deployments.json` 属旧部署残留，桌面不读取，按清单删除；不要根据这些目录判断能力是否可用。
   - 跨平台规则模板 `pi-skill-setup/assets/AGENTS.md` 由本仓库 `npm run skill-setup:sync` 从本机 `~/.agents/AGENTS.md` 生成，`npm run skill-setup:sync -- --check` 只比对；产品 agent 目录与首启导入见设置页「Pi 资源 → Pi 运行目录」。
