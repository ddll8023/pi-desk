/**
 * 沙箱桥接的唯一暴露点：把各域 Api 合并成一个扁平对象挂到 `window.desktop`。
 *
 * 只做合并与暴露，不含任何 channel 调用、载荷重建或响应校验——这些都在同目录的域文件里：
 * `notifications`（平台能力、通知状态与授权操作、可见会话上报和点击导航）、
 * `desktop`（应用信息与外链）、`drop`（外部拖入文件的本地路径）、`projects`（项目与项目文件）、`sessions`（会话与运行状态）、
 * `runtime`（Runtime、模型能力、资源与 MCP）、`terminal`（终端与守护进程）、`git`（源代码管理）、
 * `worktree`（任务工作树隔离）、`git-cleanup`（仓库清理）、
 * `preferences`（界面偏好与快捷命令）、`providers`（认证、供应商与 Pi 默认模型）、
 * `updates`（版本检查与更新）、`trust`（Project Trust）、`extension-ui`（扩展交互状态与弹窗响应）、
 * `lan-remote`（局域网访问控制与设备授权）、`browser`（受限网页截图、元素选择与取消）、`memory`（用户级全局记忆）、
 * `plugins`（能力插件清单与启停）、`usage-stats`（会话用量统计）、
 * `process-usage`（应用进程与内存占用）、`agent-home`（桌面自有 Pi agent 目录与首启导入）、`network`（网络代理设置与连接测试）。
 *
 * 不暴露 Electron 模块本身、任意 channel 或未收敛的系统能力；沙箱不能 require 拆分模块，构建侧保持单产物。
 */
import { contextBridge } from 'electron'
import type { AgySessionApi } from '../shared/antigravity-session-api'
import { agySessionApi } from './antigravity-session'
import type { DesktopApi } from '../shared/desktop-api'
import type { DropApi } from '../shared/drop-api'
import type { BrowserCaptureApi } from '../shared/browser-api'
import { browserApi } from './browser'
import type { ProjectApi } from '../shared/project-api'
import type { ProjectFileApi } from '../shared/project-file-api'
import type { SessionApi } from '../shared/session-api'
import type { SessionRunApi } from '../shared/session-run-api'
import type { RuntimeApi } from '../shared/runtime-api'
import type { TerminalApi } from '../shared/terminal-api'
import type { NotificationApi } from '../shared/notification-api'
import type { PreferencesApi } from '../shared/preferences-api'
import type { QuickCommandsApi } from '../shared/quick-commands-api'
import type { PiSettingsApi } from '../shared/pi-settings-api'
import type { TrustApi } from '../shared/trust-api'
import type { ExtensionUiApi } from '../shared/extension-ui-api'
import type { AuthApi } from '../shared/auth-api'
import type { ModelsConfigApi } from '../shared/models-config-api'
import type { UpdatesApi } from '../shared/updates-api'
import type { GitApi } from '../shared/git-api'
import type { WorktreeApi } from '../shared/worktree-api'
import type { GitCleanupApi } from '../shared/git-cleanup-api'
import type { LanRemoteApi } from '../shared/lan-remote-api'
import type { MemoryApi } from '../shared/memory-api'
import type { UsageStatsApi } from '../shared/usage-stats-api'
import type { ProcessUsageApi } from '../shared/process-usage-api'
import type { AgentHomeApi } from '../shared/agent-home-api'
import type { NetworkApi } from '../shared/network-api'
import type { PluginApi } from '../shared/plugin-api'
import { desktopApi } from './desktop'
import { dropApi } from './drop'
import { extensionUiApi } from './extension-ui'
import { gitApi } from './git'
import { worktreeApi } from './worktree'
import { gitCleanupApi } from './git-cleanup'
import { notificationsApi } from './notifications'
import { preferencesApi } from './preferences'
import { projectsApi } from './projects'
import { providersApi } from './providers'
import { runtimeApi } from './runtime'
import { sessionsApi } from './sessions'
import { terminalApi } from './terminal'
import { trustApi } from './trust'
import { updatesApi } from './updates'
import { lanRemoteApi } from './lan-remote'
import { memoryApi } from './memory'
import { usageStatsApi } from './usage-stats'
import { processUsageApi } from './process-usage'
import { agentHomeApi } from './agent-home'
import { networkApi } from './network'
import { pluginsApi } from './plugins'

/** 合并后的桥接对象：各域键互不重叠，平铺后仍是页面看到的同一份 `DesktopApi` 契约。 */
const desktop: BrowserCaptureApi & DesktopApi & DropApi & RuntimeApi & ProjectApi & ProjectFileApi & SessionApi & SessionRunApi & TerminalApi & NotificationApi & PreferencesApi & QuickCommandsApi & PiSettingsApi & TrustApi & ExtensionUiApi & AuthApi & ModelsConfigApi & UpdatesApi & GitApi & WorktreeApi & GitCleanupApi & LanRemoteApi & MemoryApi & UsageStatsApi & ProcessUsageApi & AgentHomeApi & NetworkApi & PluginApi & AgySessionApi = {
  ...desktopApi,
  ...dropApi,
  ...browserApi,
  ...projectsApi,
  ...sessionsApi,
  ...runtimeApi,
  ...terminalApi,
  ...gitApi,
  ...worktreeApi,
  ...gitCleanupApi,
  ...notificationsApi,
  ...preferencesApi,
  ...providersApi,
  ...updatesApi,
  ...trustApi,
  ...extensionUiApi,
  ...lanRemoteApi,
  ...memoryApi,
  ...usageStatsApi,
  ...processUsageApi,
  ...agentHomeApi,
  ...networkApi,
  ...pluginsApi,
  ...agySessionApi
}

contextBridge.exposeInMainWorld('desktop', desktop)
