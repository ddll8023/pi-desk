/** 注册按需记忆工具与 /memory 命令；会话变化时重置租约，不装配背景正文。 */
import type { ExtensionAPI, ExtensionFactory } from '@earendil-works/pi-coding-agent'
import { CONTROL_TYPE, MemoryRuntime, statusSummary } from './context'
import { loadConfig } from './engine'
import { registerMemoryTools } from './tools'
import { readHostConfiguration, subscribeHostConfiguration } from './config'
import { createMemoryEngine } from './remote-engine'

/** 内联扩展名：与能力插件标识一致，便于装配与诊断对齐。 */
export const MEMORY_EXTENSION_NAME = 'memory'

export function createMemoryExtension(sessionRoot: string): ExtensionFactory {
  return async function memory(pi: ExtensionAPI): Promise<void> {
    // 配置由宿主进程提供（服务器记忆 API）；未提供时按不可用处理，不回退本地库。
    const host = readHostConfiguration()
    const config = await loadConfig(host)
    const runtime = new MemoryRuntime(config, createMemoryEngine(config))
    registerMemoryTools(pi, runtime, sessionRoot)

    // 开关或运行时资源变化由桌面推送：只替换配置与引擎，不重载代码、不强杀已启动的提交。
    if (host !== undefined) {
      subscribeHostConfiguration(pi, next => {
        void loadConfig(next).then(updated => runtime.updateHost(updated)).catch(() => undefined)
      })
    }

    pi.registerCommand('memory', {
      description: '记忆控制：status [json] | off | on | refresh；不自动保存或维护记忆库',
      handler: async (args, ctx) => {
        // 空参数要归一到 `status`：`''.split(/\s+/)` 会得到一个空串，不能当成子命令。
        const [action = 'status', format] = args.trim().split(/\s+/).filter(Boolean)
        if (!['status', 'off', 'on', 'refresh'].includes(action)) {
          throw new Error('用法：/memory status [json] | off | on | refresh')
        }
        // 只有 `status json` 给完整字段；其余一律给摘要，避免整份 JSON 堆进通知。
        if (format !== undefined && (action !== 'status' || format !== 'json')) {
          throw new Error('用法：/memory status [json] | off | on | refresh')
        }
        const data = action === 'status' ? runtime.status(ctx)
          : runtime.control(ctx, action as 'off' | 'on' | 'refresh', value => pi.appendEntry(CONTROL_TYPE, value))
        const content = action === 'status' && format !== 'json' ? statusSummary(data) : JSON.stringify(data, null, 2)
        if (ctx.hasUI) ctx.ui.notify(content, 'info')
        else pi.sendMessage({ customType: 'pi-memory.status.v1', content, display: true })
      }
    })

    pi.on('session_start', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_before_switch', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_before_fork', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_before_tree', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_tree', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_before_compact', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_compact', (_event, ctx) => { runtime.reset(ctx) })
    pi.on('session_shutdown', (_event, ctx) => { runtime.shutdown(ctx) })
  }
}
