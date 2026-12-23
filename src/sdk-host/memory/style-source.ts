/** 从宿主会话目录顺序读取风格语料；断点记录每个文件的已读行及前缀指纹。 */
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { hostname } from 'node:os'
import { join } from 'node:path'

interface Position { line: number; prefix: string }
interface Utterance { quote: string; session_id: string; date: string; timestamp: string; cwd?: string }

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('会话记录格式无效')
  return value as Record<string, unknown>
}

async function* completeLines(stream: ReturnType<typeof createReadStream>) {
  let pending = ''
  for await (const chunk of stream) {
    pending += String(chunk)
    let start = 0
    for (let end = pending.indexOf('\n'); end >= 0; end = pending.indexOf('\n', start)) {
      yield pending.slice(start, end).replace(/\r$/, '')
      start = end + 1
    }
    pending = pending.slice(start)
  }
}

export function styleSourceId(root: string): string {
  return `pi-desk:${createHash('sha256').update(hostname()).update('\0').update(root).digest('hex')}`
}

/** 每批只推进实际读取过的文件前缀；尾部可能仍在写入，不作为已处理行。 */
export async function readStyleBatch(root: string, previous: Record<string, unknown>, maxChars: number, signal?: AbortSignal) {
  const positions: Record<string, Position> = {}
  const messages: Utterance[] = []
  let chars = 0
  let lines = 0
  const groups = (await readdir(root, { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
  scan: for (const group of groups) {
    const directory = join(root, group)
    const files = (await readdir(directory, { withFileTypes: true })).filter(entry => entry.isFile() && entry.name.endsWith('.jsonl')).map(entry => entry.name).sort()
    for (const file of files) {
      signal?.throwIfAborted()
      const id = createHash('sha256').update(group).update('\0').update(file).digest('hex')
      const prior = previous[id] === undefined ? null : record(previous[id])
      const start = prior?.line ?? 0
      if (typeof start !== 'number' || !Number.isSafeInteger(start) || start < 0) throw new Error('会话断点格式无效')
      const stream = createReadStream(join(directory, file), { encoding: 'utf8', signal })
      const digest = createHash('sha256')
      let line = 0
      let session: Record<string, unknown> | undefined
      try {
        for await (const text of completeLines(stream)) {
          signal?.throwIfAborted()
          line++
          digest.update(text).update('\n')
          if (line === 1) {
            session = record(JSON.parse(text))
            if (session.type !== 'session' || typeof session.id !== 'string' || !session.id) throw new Error(`会话头无效：${file}`)
          }
          if (line <= start) {
            if (line === start && digest.copy().digest('hex') !== prior?.prefix) throw new Error(`会话已改写，未推进断点：${file}`)
            continue
          }
          const entry = record(JSON.parse(text))
          if (entry.type === 'message') {
            const message = record(entry.message)
            if (message.role === 'user') {
              if (!session || typeof session.id !== 'string' || typeof entry.timestamp !== 'string' || !Number.isFinite(Date.parse(entry.timestamp))) throw new Error(`用户发言元数据无效：${file}`)
              const content = Array.isArray(message.content) ? message.content.map(record) : []
              const quote = (typeof message.content === 'string' ? message.content : content.filter(block => block.type === 'text' && typeof block.text === 'string').map(block => block.text).join('\n')).trim()
              if (quote && quote.length <= maxChars && chars + quote.length > maxChars) break scan
              if (quote) {
                messages.push({ quote, session_id: session.id, date: new Date(entry.timestamp).toISOString().slice(0, 10), timestamp: entry.timestamp, ...(typeof session.cwd === 'string' ? { cwd: session.cwd } : {}) })
                if (quote.length <= maxChars) chars += quote.length
              }
            }
          }
          positions[id] = { line, prefix: digest.copy().digest('hex') }
          if (++lines >= 1000 || messages.length >= 200) break scan
        }
        if (line < start) throw new Error(`会话已截短，未推进断点：${file}`)
      } finally {
        stream.destroy()
      }
    }
  }
  return { messages, positions, lines }
}
