/**
 * 后台任务工具：让会话把常驻命令（前端 dev server、后端服务、watch 构建）放到后台运行，
 * 并在界面上以可核实的进程状态呈现，而不是靠命令文本猜测。
 *
 * 三个工具的分工固定：`run_background` 只负责启动并返回任务标识；是否真的起来要看
 * `read_background_output` 的输出尾部，工具本身不宣告成功；`stop_background` 终止进程树。
 * 会话关闭时由宿主统一终止全部登记进程，不依赖模型清理。
 */
import { Type } from '@earendil-works/pi-ai'
import type { JsonValue } from '@earendil-works/pi-ai'
import type { ExtensionAPI, ExtensionFactory } from '@earendil-works/pi-coding-agent'
import { BACKGROUND_OUTPUT_DEFAULT_LINES, BACKGROUND_OUTPUT_MAX_LINES } from '../../shared/runtime/background'
import type { BackgroundTaskRegistry } from './registry'

/** 工具名清单：装配与文档共用，改这里即改注册面。 */
export const BACKGROUND_TASKS_TOOL_NAMES: readonly string[] = [
  'run_background',
  'stop_background',
  'read_background_output'
]

const Output = Type.Object({ ok: Type.Literal(true), data: Type.Unknown(), error: Type.Null() })
const ReadHints = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

/** 结果统一包装成 `{ ok, data, error }`，与记忆工具同形，便于模型稳定解析。 */
function result(data: Record<string, unknown>) {
  const value = { ok: true as const, data, error: null }
  const json = JSON.stringify(value, null, 2)
  const parsed = JSON.parse(json) as JsonValue
  return {
    content: [{ type: 'text' as const, text: json }],
    // 与记忆工具同口径：details 只放 data，不重复包一层 ok/error。
    details: JSON.parse(JSON.stringify(data)) as JsonValue,
    structuredContent: parsed
  }
}

export interface BackgroundTasksExtensionOptions {
  readonly registry: BackgroundTaskRegistry
}

export function createBackgroundTasksExtension(options: BackgroundTasksExtensionOptions): ExtensionFactory {
  return async function backgroundTasks(pi: ExtensionAPI): Promise<void> {
    pi.registerTool({
      name: 'run_background',
      label: '启动后台命令',
      description: '把常驻命令放到后台运行并返回任务标识，例如前端 dev server、后端服务、watch 构建。'
        + '启动成功只表示进程已拉起，必须再用 read_background_output 看输出尾部确认端口与报错，不要凭假设告诉用户已就绪。'
        + '短命令、一次性检查仍用 bash；同一命令重复启动会被拒绝。',
      // 起停必须串行：同批并行调用会让去重与上限判定同时通过。
      exposure: 'model-only', executionMode: 'sequential',
      parameters: Type.Object({
        command: Type.String({ minLength: 1, maxLength: 2000, description: '完整命令行，例如 npm run dev' }),
        label: Type.Optional(Type.String({ minLength: 1, maxLength: 40, description: '用途名，例如「前端」；省略时取命令首词' })),
        port: Type.Optional(Type.Integer({ minimum: 1, maximum: 65535, description: '预期端口，仅用于界面展示，不做占用校验' }))
      }, { additionalProperties: false }),
      outputSchema: Output,
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      async execute(_id, params) {
        const view = options.registry.start(params.command, params.label ?? null, params.port ?? null)
        return result({ task: view, hint: '用 read_background_output 查看输出尾部，确认端口与报错后再下结论' })
      }
    })

    pi.registerTool({
      name: 'read_background_output',
      label: '读取后台输出',
      description: '读取后台任务最近若干行输出（stdout 与 stderr 合并）。启动后确认端口、运行中排查报错时使用；'
        + '只给尾部，不返回完整日志，也不代表进程仍在运行——存活状态以任务阶段为准。',
      parameters: Type.Object({
        task_id: Type.String({ minLength: 1, maxLength: 64, description: 'run_background 返回的任务标识' }),
        lines: Type.Optional(Type.Integer({ minimum: 1, maximum: BACKGROUND_OUTPUT_MAX_LINES,
          description: `返回的行数，默认 ${BACKGROUND_OUTPUT_DEFAULT_LINES}` }))
      }, { additionalProperties: false }),
      outputSchema: Output,
      annotations: ReadHints,
      async execute(_id, params) {
        const tail = options.registry.tail(params.task_id, params.lines ?? BACKGROUND_OUTPUT_DEFAULT_LINES)
        if (tail === null) throw new Error(`未找到后台任务 ${params.task_id}；它可能已被停止或超出保留上限`)
        return result({ task_id: params.task_id, text: tail.text, truncated: tail.truncated })
      }
    })

    pi.registerTool({
      name: 'stop_background',
      label: '停止后台命令',
      description: '终止一个后台任务的整棵进程树，用于服务已不再需要、端口需要释放或启动卡住时。'
        + '停止请求发出后进程可能仍需数秒收敛，实际结果由任务阶段与退出码表达。',
      exposure: 'model-only', executionMode: 'sequential',
      parameters: Type.Object({
        task_id: Type.String({ minLength: 1, maxLength: 64, description: 'run_background 返回的任务标识' })
      }, { additionalProperties: false }),
      outputSchema: Output,
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
      async execute(_id, params) {
        const stopped = await options.registry.stop(params.task_id)
        if (stopped === null) throw new Error(`未找到后台任务 ${params.task_id}；它可能已被停止或超出保留上限`)
        return result({ task: stopped })
      }
    })
  }
}
