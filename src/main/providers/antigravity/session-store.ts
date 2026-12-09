/**
 * Antigravity 会话历史：新 ACP 记录与旧记录分目录保存，共用只读列表和历史投影。
 * 不访问 Pi 会话目录；用户手动删除时将文件移入系统废纸篓。
 */
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { app, shell } from 'electron'
import type {
  HistoryData,
  HistoryPage,
  HistoryQuery,
  ProjectionMessage,
  ThinkingLevel,
  ToolExecution
} from '../../../shared/runtime-api'

export interface AntigravityStoredTurn {
  readonly turnId: string
  readonly userMessage: ProjectionMessage
  readonly assistantMessage: ProjectionMessage | null
  readonly tools: readonly ToolExecution[]
}

export interface AntigravitySessionRecord {
  readonly version: 1
  readonly sessionId: string
  readonly projectPath: string
  readonly acpSessionId: string | null
  readonly createdAt: string
  readonly updatedAt: number
  readonly modelId: string | null
  readonly thinkingLevel: ThinkingLevel | null
  readonly turns: readonly AntigravityStoredTurn[]
}

export interface AntigravitySessionSummary {
  readonly sessionId: string
  readonly createdAt: string
  readonly updatedAt: number
  readonly sizeBytes: number
  readonly preview: string | null
  readonly forkedFromSessionId: null
  readonly backend: 'antigravity'
}

const SESSION_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/
const HISTORY_PAGE_SIZE = 20

function projectStorageKey(projectPath: string): string {
  const normalized = process.platform === 'win32' ? projectPath.toLowerCase() : projectPath
  return createHash('sha256').update(normalized).digest('hex').slice(0, 24)
}

function getSessionsRoot(): string {
  return join(app.getPath('userData'), 'antigravity', 'sessions')
}

export function getAntigravityProjectSessionDir(projectPath: string): string {
  return join(getSessionsRoot(), projectStorageKey(projectPath))
}

function getAcpSessionDir(projectPath: string): string {
  return join(app.getPath('userData'), 'antigravity', 'acp-sessions', projectStorageKey(projectPath))
}

function getSessionFilePath(projectPath: string, sessionId: string, acp = false): string {
  if (!SESSION_ID_PATTERN.test(sessionId)) {
    throw new Error('非法的 Antigravity 会话标识。')
  }
  return join(acp ? getAcpSessionDir(projectPath) : getAntigravityProjectSessionDir(projectPath), `${sessionId}.json`)
}

/** 通过同目录的临时文件发布快照，历史读取不会看到写到一半的记录。 */
export async function writeAntigravityAcpSession(record: AntigravitySessionRecord): Promise<void> {
  const path = getSessionFilePath(record.projectPath, record.sessionId, true)
  await mkdir(dirname(path), { recursive: true })
  const pending = `${path}.${randomUUID()}.pending`
  await writeFile(pending, JSON.stringify(record), { encoding: 'utf8', flag: 'wx' })
  await rename(pending, path)
}

function extractPreview(record: AntigravitySessionRecord): string | null {
  for (const turn of record.turns) {
    for (const block of turn.userMessage.blocks) {
      if (block.kind === 'text' && !block.notice) {
        const collapsed = block.text.replace(/\s+/g, ' ').trim()
        if (collapsed !== '') return collapsed.slice(0, 140)
      }
    }
  }
  return null
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function nullableText(value: unknown): boolean {
  return value == null || typeof value === 'string'
}

function nullableNumber(value: unknown): boolean {
  return value == null || (typeof value === 'number' && Number.isFinite(value))
}

function isStoredBlock(value: unknown): boolean {
  if (!object(value)) return false
  const image = value.image
  return typeof value.contentIndex === 'number' && Number.isSafeInteger(value.contentIndex) && value.contentIndex >= 0
    && (value.kind === 'text' || value.kind === 'thinking' || value.kind === 'toolcall')
    && typeof value.text === 'string'
    && (value.truncated === undefined || typeof value.truncated === 'boolean')
    && (value.notice === undefined || typeof value.notice === 'boolean')
    && nullableText(value.toolCallId) && nullableText(value.toolName)
    && (image == null || (object(image) && typeof image.dataUrl === 'string'
      && typeof image.mimeType === 'string' && typeof image.bytes === 'number' && Number.isFinite(image.bytes)))
}

function isStoredMessage(value: unknown, role: 'user' | 'assistant'): boolean {
  return object(value) && value.role === role && typeof value.id === 'string'
    && nullableNumber(value.timestamp) && nullableText(value.errorMessage) && nullableText(value.stopReason)
    && Array.isArray(value.blocks) && value.blocks.every(isStoredBlock)
}

function isStoredTool(value: unknown): boolean {
  return object(value) && typeof value.toolCallId === 'string' && typeof value.toolName === 'string'
    && (value.phase === 'running' || value.phase === 'succeeded' || value.phase === 'failed' || value.phase === 'unknown')
    && nullableNumber(value.startedAt) && nullableNumber(value.endedAt)
    && typeof value.text === 'string' && nullableText(value.argsText) && nullableText(value.outputPath)
    && (value.nonTextParts === undefined || (Array.isArray(value.nonTextParts) && value.nonTextParts.every(part =>
      object(part) && typeof part.type === 'string' && nullableText(part.mimeType) && nullableNumber(part.bytes))))
    && (value.argsSummary == null || (Array.isArray(value.argsSummary) && value.argsSummary.every(entry =>
      object(entry) && typeof entry.key === 'string' && object(entry.value))))
    && (value.diff == null || (object(value.diff) && Array.isArray(value.diff.lines) && value.diff.lines.every(line =>
      object(line) && typeof line.text === 'string' && nullableNumber(line.oldLine) && nullableNumber(line.newLine))))
}

function isStoredTurn(value: unknown): boolean {
  return object(value) && typeof value.turnId === 'string' && isStoredMessage(value.userMessage, 'user')
    && (value.assistantMessage === null || isStoredMessage(value.assistantMessage, 'assistant'))
    && Array.isArray(value.tools) && value.tools.every(isStoredTool)
}

function isValidRecord(value: unknown): value is AntigravitySessionRecord {
  return object(value) && value.version === 1
    && typeof value.sessionId === 'string' && SESSION_ID_PATTERN.test(value.sessionId)
    && typeof value.projectPath === 'string'
    && nullableText(value.acpSessionId)
    && typeof value.createdAt === 'string'
    && typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
    && Array.isArray(value.turns) && value.turns.every(isStoredTurn)
}

export async function readAntigravitySession(
  projectPath: string,
  sessionId: string
): Promise<AntigravitySessionRecord | null> {
  if (!SESSION_ID_PATTERN.test(sessionId)) return null
  for (const acp of [true, false]) {
    try {
      const raw = await readFile(getSessionFilePath(projectPath, sessionId, acp), 'utf8')
      const parsed: unknown = JSON.parse(raw)
      if (isValidRecord(parsed) && parsed.sessionId === sessionId) return parsed
    } catch {
      // 新旧目录独立，任意一侧不存在都不阻止读取另一侧。
    }
  }
  return null
}

export async function listAntigravitySessions(
  projectPath: string,
  limit: number
): Promise<{
  readonly sessions: readonly AntigravitySessionSummary[]
  readonly skipped: number
  readonly total: number
}> {
  const dirs = [getAcpSessionDir(projectPath), getAntigravityProjectSessionDir(projectPath)]
  const files = (await Promise.all(dirs.map(async dir => {
    const names = await readdir(dir).catch(() => [])
    return names.filter(name => name.endsWith('.json')).map(name => join(dir, name))
  }))).flat()

  const statsList: { readonly filePath: string; readonly mtimeMs: number; readonly size: number }[] = []
  let skipped = 0
  for (const filePath of files) {
    try {
      const info = await stat(filePath)
      if (info.isFile()) {
        statsList.push({ filePath, mtimeMs: info.mtimeMs, size: info.size })
      }
    } catch {
      skipped += 1
    }
  }

  statsList.sort((a, b) => b.mtimeMs - a.mtimeMs)
  const slice = statsList.slice(0, limit)
  const sessions: AntigravitySessionSummary[] = []
  for (const item of slice) {
    try {
      const raw = await readFile(item.filePath, 'utf8')
      const parsed: unknown = JSON.parse(raw)
      if (!isValidRecord(parsed)) {
        skipped += 1
        continue
      }
      sessions.push({
        sessionId: parsed.sessionId,
        createdAt: parsed.createdAt,
        updatedAt: parsed.updatedAt,
        sizeBytes: item.size,
        preview: extractPreview(parsed),
        forkedFromSessionId: null,
        backend: 'antigravity'
      })
    } catch {
      skipped += 1
    }
  }

  return { sessions, skipped, total: statsList.length }
}

export async function deleteAntigravitySession(projectPath: string, sessionId: string): Promise<boolean> {
  if (!SESSION_ID_PATTERN.test(sessionId)) return false
  for (const acp of [true, false]) {
    const filePath = getSessionFilePath(projectPath, sessionId, acp)
    const info = await stat(filePath).catch(() => null)
    if (!info?.isFile()) continue
    await shell.trashItem(filePath)
    return true
  }
  return false
}

export async function readAntigravitySessionHistory(
  projectPath: string,
  sessionId: string,
  query: HistoryQuery
): Promise<HistoryData | null> {
  const record = await readAntigravitySession(projectPath, sessionId)
  if (record === null) return null

  if (query.kind === 'text') {
    return {
      kind: 'text',
      chunk: query,
      text: '',
      next: null
    }
  }

  if (query.kind === 'turn') {
    const turn = record.turns.find(item => item.turnId === query.turnId)
    if (!turn) {
      return { kind: 'turn', messages: [], tools: [], chunks: [], before: null, next: null, turnId: query.turnId }
    }
    const messages = turn.assistantMessage ? [turn.userMessage, turn.assistantMessage] : [turn.userMessage]
    return {
      kind: 'turn',
      messages,
      tools: turn.tools,
      chunks: [],
      before: null,
      next: null,
      turnId: turn.turnId
    }
  }

  const totalTurns = record.turns.length
  const endIdx = query.before === null
    ? totalTurns
    : Math.max(0, record.turns.findIndex(turn => turn.turnId === query.before))
  const startIdx = Math.max(0, endIdx - HISTORY_PAGE_SIZE)
  const slice = record.turns.slice(startIdx, endIdx)
  const messages: ProjectionMessage[] = []
  const tools: ToolExecution[] = []
  for (const turn of slice) {
    messages.push(turn.userMessage)
    if (turn.assistantMessage) messages.push(turn.assistantMessage)
    tools.push(...turn.tools)
  }
  const hasMore = startIdx > 0
  const page: HistoryPage = {
    kind: 'page',
    messages,
    tools,
    chunks: [],
    before: hasMore ? slice[0]?.turnId ?? null : null,
    next: null,
    turnId: null
  }
  return page
}
