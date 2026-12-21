/**
 * 子代理运行守卫：由宿主以 `-e` 显式加载进所有子代理进程，提供跨类型的效率与收敛保障。
 *
 * 职责：
 * 1. 注册只读 `batch_read` 工具，允许一次读取多个项目内文件片段，减少串行往返轮次；
 * 2. 拦截完全相同参数的重复只读调用（read/grep/find/ls），防止小参数模型原地打转；
 * 3. 在达到软截止时间（`PI_SUB_AGENT_SOFT_DEADLINE_MS`）或探索工具软上限（`PI_SUB_AGENT_SOFT_TOOL_LIMIT`）后，
 *    阻断后续探索工具，引导子代理基于已有上下文立即输出最终 JSON 结论，避免硬超时导致成果全部丢失。
 */
import { readFile } from 'node:fs/promises'
import { isAbsolute, resolve } from 'node:path'
import { Type } from '@earendil-works/pi-ai'
import type { ExtensionFactory } from '@earendil-works/pi-coding-agent'
import { isInsideWriteScope, realpathOfTarget } from '../write-scope'

/** 受重复拦截与软收敛约束的探索型工具。document 的 write/edit 不在此列，允许最后一轮落盘。 */
const EXPLORE_TOOLS = new Set([
  'read',
  'batch_read',
  'grep',
  'find',
  'ls',
  'web_search',
  'fetch_content',
  'get_search_content',
  'source_check'
])

/** 需要做精确参数去重的只读工具。 */
const DEDUP_TOOLS = new Set(['read', 'grep', 'find', 'ls'])

const SOFT_DEADLINE_ENV = 'PI_SUB_AGENT_SOFT_DEADLINE_MS'
const SOFT_TOOL_LIMIT_ENV = 'PI_SUB_AGENT_SOFT_TOOL_LIMIT'
const BATCH_READ_MAX_FILES = 8
const BATCH_READ_DEFAULT_LINES = 160
const BATCH_READ_MAX_TOTAL_BYTES = 40 * 1024

function parsePositiveIntEnv(name: string): number | null {
  const raw = process.env[name]
  if (typeof raw !== 'string' || raw.trim() === '') return null
  const value = Number(raw)
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

/** 构造用于去重的规范化调用签名，只提取核心定位参数。 */
function callSignature(toolName: string, input: unknown): string {
  if (typeof input !== 'object' || input === null) return toolName
  const record = input as Record<string, unknown>
  if (toolName === 'read') {
    const target = typeof record.path === 'string' ? record.path : (typeof record.file_path === 'string' ? record.file_path : '')
    return `read:${target}:${String(record.offset ?? '')}:${String(record.limit ?? '')}`
  }
  if (toolName === 'grep') {
    return `grep:${String(record.pattern ?? '')}:${String(record.path ?? '')}:${String(record.glob ?? '')}:${String(record.context ?? '')}:${String(record.limit ?? '')}:${String(record.ignoreCase ?? '')}:${String(record.literal ?? '')}`
  }
  if (toolName === 'find') {
    return `find:${String(record.pattern ?? '')}:${String(record.path ?? '')}:${String(record.limit ?? '')}`
  }
  if (toolName === 'ls') {
    return `ls:${String(record.path ?? '')}:${String(record.limit ?? '')}`
  }
  return toolName
}

function resolveCwdScope(cwd: string): string | null {
  return realpathOfTarget(resolve(cwd))
}

const factory: ExtensionFactory = pi => {
  const softDeadlineMs = parsePositiveIntEnv(SOFT_DEADLINE_ENV)
  const softToolLimit = parsePositiveIntEnv(SOFT_TOOL_LIMIT_ENV)
  const seenCalls = new Set<string>()
  let exploreCalls = 0

  pi.registerTool({
    name: 'batch_read',
    label: '批量读取文件',
    description: '一次读取多个项目内文件或行范围（最多 8 个），减少串行往返。总输出受 40KB 上限保护，适合同时查看多个候选文件或相关模块。',
    parameters: Type.Object({
      files: Type.Array(Type.Object({
        path: Type.String({ minLength: 1, description: '相对项目根目录的文件路径' }),
        offset: Type.Optional(Type.Number({ minimum: 1, description: '起始行号（1 起始，默认 1）' })),
        limit: Type.Optional(Type.Number({ minimum: 1, maximum: 400, description: `最大读取行数（默认 ${BATCH_READ_DEFAULT_LINES}）` }))
      }), { minItems: 1, maxItems: BATCH_READ_MAX_FILES, description: '待读取的文件列表（1–8 项）' })
    }),
    async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
      const root = resolve(ctx.cwd)
      const rootReal = resolveCwdScope(root)
      if (rootReal === null) {
        return {
          content: [{ type: 'text', text: '[错误] 无法解析项目根目录，已拒绝批量读取' }],
          details: { count: 0 }
        }
      }
      const allowedScope = [{ path: rootReal, dir: true }] as const
      const sections: string[] = []
      let totalBytes = 0

      for (const item of params.files) {
        if (isAbsolute(item.path)) {
          sections.push(`=== ${item.path} ===\n[错误] 仅允许项目内相对路径`)
          continue
        }
        const targetReal = realpathOfTarget(resolve(root, item.path))
        if (targetReal === null || targetReal === rootReal || !isInsideWriteScope(targetReal, allowedScope)) {
          sections.push(`=== ${item.path} ===\n[错误] 路径超出项目根目录范围`)
          continue
        }
        try {
          const content = await readFile(targetReal, 'utf8')
          const lines = content.split(/\r?\n/)
          const start = Math.max(1, Math.floor(item.offset ?? 1))
          const count = Math.max(1, Math.min(400, Math.floor(item.limit ?? BATCH_READ_DEFAULT_LINES)))
          const slice = lines.slice(start - 1, start - 1 + count)
          const end = start + slice.length - 1
          const numbered = slice.map((line, idx) => `${start + idx}: ${line}`).join('\n')
          const truncatedNote = start - 1 + count < lines.length
            ? `\n... (共 ${lines.length} 行，已显示 ${start}-${end})`
            : ''
          const block = `=== ${item.path} (${start}-${Math.max(start, end)}/${lines.length}) ===\n${numbered}${truncatedNote}`
          const blockBytes = Buffer.byteLength(block, 'utf8')
          if (totalBytes + blockBytes > BATCH_READ_MAX_TOTAL_BYTES && sections.length > 0) {
            sections.push(`=== ${item.path} ===\n[已省略] 超出单次批量读取 40KB 上限，请单独用 read 读取`)
            continue
          }
          totalBytes += blockBytes
          sections.push(block)
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error)
          sections.push(`=== ${item.path} ===\n[读取失败] ${msg}`)
        }
      }

      return {
        content: [{ type: 'text', text: sections.join('\n\n') }],
        details: { count: params.files.length }
      }
    }
  })

  pi.on('tool_call', event => {
    if (!EXPLORE_TOOLS.has(event.toolName)) return undefined

    if (softDeadlineMs !== null && Date.now() >= softDeadlineMs) {
      return {
        block: true,
        reason: '已接近本次任务的时间预算，探索工具已停用。请立即停止检索或读取，仅基于目前已掌握的事实直接输出最终 JSON 结论（未能完成部分按 partial 或如实说明）。'
      }
    }

    if (softToolLimit !== null && exploreCalls >= softToolLimit) {
      return {
        block: true,
        reason: `已达到探索步数预算（${softToolLimit} 次），探索工具已停用。请立即停止继续探索，仅基于目前已读取的事实直接输出最终 JSON 结论。`
      }
    }

    if (DEDUP_TOOLS.has(event.toolName)) {
      const sig = callSignature(event.toolName, event.input)
      if (seenCalls.has(sig)) {
        return {
          block: true,
          reason: '已执行过完全相同的读取或检索，请直接复用上文工具结果或改用更精确的路径与范围，不要重复调用。'
        }
      }
      seenCalls.add(sig)
    }

    exploreCalls += 1
    return undefined
  })
}

export default factory
