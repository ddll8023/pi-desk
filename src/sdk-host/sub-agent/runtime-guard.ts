/**
 * 子代理运行守卫：由宿主以 `-e` 显式加载进所有子代理进程，提供跨类型的效率与收敛保障。
 *
 * 职责：
 * 1. 注册只读 `batch_read` 工具，允许一次读取多个项目内文件片段，减少串行往返轮次；
 * 2. 拦截完全相同参数的重复只读调用（read/grep/find/ls），防止小参数模型原地打转；
 * 3. 拒绝把二进制文档（.docx/.xlsx/.pdf/压缩包等）按文本读取，避免乱码挤占小窗口并触发反复慢压缩；
 * 4. 在达到软截止时间（`PI_SUB_AGENT_SOFT_DEADLINE_MS`）或探索工具软上限（`PI_SUB_AGENT_SOFT_TOOL_LIMIT`）后，
 *    进入结论收敛态：阻断后续探索工具、取消自动压缩、关闭思考并注入一次「立即输出最终 JSON」指令，
 *    避免硬超时导致成果全部丢失；到达硬截止（`PI_SUB_AGENT_HARD_DEADLINE_MS`）时中止仍在流式的输出。
 */
import { readFile } from 'node:fs/promises'
import { extname, isAbsolute, resolve } from 'node:path'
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

/**
 * 不能按文本读取的二进制文档与归档后缀：read 会把它们当 UTF-8 文本读出大量乱码，
 * 在小窗口模型上挤占上下文并触发反复慢压缩，且子代理没有解包工具，读了也无法审查。
 */
const BINARY_DOCUMENT_EXTENSIONS = new Set([
  '.docx', '.doc', '.xlsx', '.xls', '.pptx', '.ppt', '.pdf',
  '.zip', '.rar', '.7z', '.gz', '.tar', '.bz2', '.xz',
  '.exe', '.dll', '.bin', '.so', '.dylib', '.class', '.jar', '.db', '.sqlite'
])

const SOFT_DEADLINE_ENV = 'PI_SUB_AGENT_SOFT_DEADLINE_MS'
const HARD_DEADLINE_ENV = 'PI_SUB_AGENT_HARD_DEADLINE_MS'
const SOFT_TOOL_LIMIT_ENV = 'PI_SUB_AGENT_SOFT_TOOL_LIMIT'
const BATCH_READ_MAX_FILES = 8
const BATCH_READ_DEFAULT_LINES = 160
const BATCH_READ_MAX_TOTAL_BYTES = 40 * 1024

/** 收敛指令：软截止或步数上限触发后注入一次，要求立即基于已有上下文输出最终 JSON。 */
const CONCLUSION_INSTRUCTION = '已到达本次任务的时间或步数预算，探索工具已停用，思考已关闭。请立即停止一切读取与检索，仅基于已掌握的事实直接输出最终 JSON 结论（未能完成部分按 partial 或如实说明，不要输出解释或前言）。'

function parsePositiveIntEnv(name: string): number | null {
  const raw = process.env[name]
  if (typeof raw !== 'string' || raw.trim() === '') return null
  const value = Number(raw)
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

/** 取 read 的目标路径：兼容 `path` 与 `file_path` 两种参数名，与去重签名使用同一规则。 */
function readTargetPath(input: unknown): string | null {
  if (typeof input !== 'object' || input === null) return null
  const record = input as Record<string, unknown>
  const value = typeof record.path === 'string' ? record.path : typeof record.file_path === 'string' ? record.file_path : null
  return value !== null && value.trim() !== '' ? value : null
}

/** 构造用于去重的规范化调用签名，只提取核心定位参数。 */
function callSignature(toolName: string, input: unknown): string {
  if (typeof input !== 'object' || input === null) return toolName
  const record = input as Record<string, unknown>
  if (toolName === 'read') {
    return `read:${readTargetPath(input) ?? ''}:${String(record.offset ?? '')}:${String(record.limit ?? '')}`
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

/** 判定路径是否是不能按文本读取的二进制文档；只看后缀，大小写不敏感。 */
function binaryDocumentOf(target: string): string | null {
  const extension = extname(target).toLowerCase()
  return BINARY_DOCUMENT_EXTENSIONS.has(extension) ? extension : null
}

/** 二进制文档的统一拒绝说明：说明原因并明确要求不要重复尝试。 */
function binaryDocumentReason(target: string, extension: string): string {
  return `${target} 是二进制文档（${extension}），不能按文本读取；子代理没有解包工具，反复读取只会把乱码塞进上下文并触发慢压缩。请立即放弃读取该文件，在结论或未解决事项里如实说明无法审查该文件。`
}

function resolveCwdScope(cwd: string): string | null {
  return realpathOfTarget(resolve(cwd))
}

const factory: ExtensionFactory = pi => {
  const softDeadlineMs = parsePositiveIntEnv(SOFT_DEADLINE_ENV)
  const hardDeadlineMs = parsePositiveIntEnv(HARD_DEADLINE_ENV)
  const softToolLimit = parsePositiveIntEnv(SOFT_TOOL_LIMIT_ENV)
  const seenCalls = new Set<string>()
  let exploreCalls = 0
  /** 是否已进入结论收敛态：只进入一次，触发关闭思考并注入收敛指令。 */
  let concluding = false
  /** 是否已中止过流式输出，避免每个增量都重复中止。 */
  let abortedAtHardDeadline = false

  /** 进入结论收敛态：关闭思考并注入一次收敛指令；空闲时带 triggerTurn 确保新一轮被触发。 */
  const enterConclusion = (): void => {
    if (concluding) return
    concluding = true
    if (pi.getThinkingLevel() !== 'off') pi.setThinkingLevel('off')
    pi.sendMessage({
      customType: 'sub-agent.conclusion.v1',
      content: CONCLUSION_INSTRUCTION,
      display: false,
      details: { version: 1 }
    }, { deliverAs: 'steer', triggerTurn: true })
  }

  /** 按时间或步数判断是否应当进入结论收敛态。 */
  const checkConclusionDue = (): void => {
    const now = Date.now()
    if (softDeadlineMs !== null && now >= softDeadlineMs) {
      enterConclusion()
      return
    }
    if (softToolLimit !== null && exploreCalls >= softToolLimit) {
      enterConclusion()
    }
  }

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
        const binary = binaryDocumentOf(item.path)
        if (binary !== null) {
          sections.push(`=== ${item.path} ===\n[错误] ${binaryDocumentReason(item.path, binary)}`)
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

    // 二进制文档按文本读会产生大量乱码：直接拒绝，不让它进入上下文。
    if (event.toolName === 'read') {
      const path = readTargetPath(event.input)
      if (path !== null) {
        const binary = binaryDocumentOf(path)
        if (binary !== null) return { block: true, reason: binaryDocumentReason(path, binary) }
      }
    }
    if (event.toolName === 'batch_read') {
      const input = event.input as { readonly files?: unknown }
      if (Array.isArray(input.files)) {
        for (const file of input.files) {
          const path = readTargetPath(file)
          if (path !== null) {
            const binary = binaryDocumentOf(path)
            if (binary !== null) return { block: true, reason: binaryDocumentReason(path, binary) }
          }
        }
      }
    }

    checkConclusionDue()
    if (concluding) {
      return {
        block: true,
        reason: '已接近本次任务的时间或步数预算，探索工具已停用。请立即停止检索或读取，仅基于目前已掌握的事实直接输出最终 JSON 结论（未能完成部分按 partial 或如实说明）。'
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

  // 自动压缩同样走同一个慢模型，进入收敛态后继续压缩只会吃掉结论生成时间；手动压缩不受影响。
  pi.on('session_before_compact', event => {
    if (event.reason === 'manual') return undefined
    if (concluding || (softDeadlineMs !== null && Date.now() >= softDeadlineMs)) {
      enterConclusion()
      return { cancel: true }
    }
    return undefined
  })

  // 模型流式期间也可能越过软截止：在流式增量上检查并进入结论态，让下一轮请求直接无思考输出 JSON。
  pi.on('message_update', (_event, ctx) => {
    const now = Date.now()
    if (hardDeadlineMs !== null && now >= hardDeadlineMs) {
      if (!abortedAtHardDeadline) {
        abortedAtHardDeadline = true
        ctx.abort()
      }
      return
    }
    checkConclusionDue()
  })

  // 回合结束时再补一次检查：请求若在软截止前发起、截止后才结束，也能立即进入结论态。
  pi.on('turn_end', () => {
    checkConclusionDue()
  })
}

export default factory
