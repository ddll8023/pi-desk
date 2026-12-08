/**
 * Antigravity 首版工作区授权与宿主写回桥接（阶段 2.3）：
 *
 * 1. 不向隔离内 `agy` 开放真实项目目录，只按明确授权的相对路径打包只读文本上下文与基线 SHA-256；
 * 2. 候选变更必须经差异预览构建，限制在授权路径与文本预算内；
 * 3. 用户确认后由宿主在写回前逐项复核项目信任、路径边界、非符号链接与磁盘基线，再原子写回或软删除。
 */
import { createHash, randomUUID } from 'node:crypto'
import { lstat, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { shell } from 'electron'
import type { DesktopError } from '../../../shared/desktop-api'
import { normalizeRelativeDirectory, resolveProjectEntryAbsolute } from '../../projects/project-entry-path'
import { resolveTrustForProject } from '../../trust/guards'

export const WORKSPACE_CONTEXT_MAX_FILES = 32
export const WORKSPACE_CONTEXT_MAX_TOTAL_BYTES = 512 * 1024
export const WORKSPACE_WRITEBACK_MAX_FILE_BYTES = 512 * 1024

export interface AuthorizedWorkspaceFileEntry {
  readonly relativePath: string
  readonly content: string
  readonly sha256: string
  readonly bytes: number
}

export interface AuthorizedWorkspaceSnapshot {
  readonly projectPath: string
  readonly createdAt: string
  readonly entries: readonly AuthorizedWorkspaceFileEntry[]
}

export type WorkspaceChangeOperation = 'create' | 'modify' | 'delete'

export interface WorkspaceChangeProposal {
  readonly relativePath: string
  readonly operation: WorkspaceChangeOperation
  readonly content?: string
}

export interface WorkspaceDiffEntry {
  readonly relativePath: string
  readonly operation: WorkspaceChangeOperation
  readonly beforeSha256: string | null
  readonly afterSha256: string | null
  readonly beforeContent: string | null
  readonly afterContent: string | null
  readonly addedLines: number
  readonly removedLines: number
}

export interface WorkspaceDiffPreview {
  readonly projectPath: string
  readonly createdAt: string
  readonly entries: readonly WorkspaceDiffEntry[]
}

export interface WorkspaceWritebackResult {
  readonly appliedPaths: readonly string[]
}

export type WorkspaceBridgeResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: DesktopError }

function sha256Hex(content: string | Buffer): string {
  return createHash('sha256').update(content).digest('hex')
}

function fail<T>(code: DesktopError['code'], message: string): WorkspaceBridgeResult<T> {
  return { ok: false, error: { code, message } }
}

function countLineDelta(before: string | null, after: string | null): { readonly addedLines: number; readonly removedLines: number } {
  const beforeLines = before === null || before === '' ? [] : before.split('\n')
  const afterLines = after === null || after === '' ? [] : after.split('\n')
  if (before === null) return { addedLines: afterLines.length, removedLines: 0 }
  if (after === null) return { addedLines: 0, removedLines: beforeLines.length }

  const beforeCounts = new Map<string, number>()
  for (const line of beforeLines) {
    beforeCounts.set(line, (beforeCounts.get(line) ?? 0) + 1)
  }
  let matched = 0
  for (const line of afterLines) {
    const count = beforeCounts.get(line) ?? 0
    if (count > 0) {
      beforeCounts.set(line, count - 1)
      matched += 1
    }
  }
  return {
    addedLines: afterLines.length - matched,
    removedLines: beforeLines.length - matched
  }
}

function isErrnoException(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === 'object' && error !== null && 'code' in error
}

/** 按授权相对路径清单打包只读文本上下文，拒绝符号链接、二进制与越界路径。 */
export async function packAuthorizedWorkspaceContext(
  projectPath: string,
  relativePaths: readonly string[],
  limits: { readonly maxFiles?: number; readonly maxTotalBytes?: number } = {}
): Promise<WorkspaceBridgeResult<AuthorizedWorkspaceSnapshot>> {
  if (typeof projectPath !== 'string' || projectPath.trim() === '') {
    return fail('INVALID_REQUEST', '未指定有效的项目路径，无法打包授权上下文。')
  }
  const maxFiles = limits.maxFiles ?? WORKSPACE_CONTEXT_MAX_FILES
  const maxTotalBytes = limits.maxTotalBytes ?? WORKSPACE_CONTEXT_MAX_TOTAL_BYTES

  const uniquePaths = new Set<string>()
  const entries: AuthorizedWorkspaceFileEntry[] = []
  let totalBytes = 0

  for (const rawPath of relativePaths) {
    const resolved = await resolveProjectEntryAbsolute(projectPath, rawPath)
    if (!resolved.ok) return resolved
    if (uniquePaths.has(resolved.relativePath)) continue
    uniquePaths.add(resolved.relativePath)

    if (uniquePaths.size > maxFiles) {
      return fail('INVALID_REQUEST', `单次授权上下文文件数超出上限（最多 ${maxFiles} 个）。`)
    }

    let stats
    try {
      stats = await lstat(resolved.absolutePath)
    } catch {
      return fail('NOT_FOUND', `授权文件不存在或无法访问：${resolved.relativePath}`)
    }
    if (stats.isSymbolicLink() || !stats.isFile()) {
      return fail('INVALID_REQUEST', `只支持常规文件作为授权上下文：${resolved.relativePath}`)
    }

    const rawBuffer = await readFile(resolved.absolutePath)
    if (rawBuffer.subarray(0, 8192).includes(0)) {
      return fail('INVALID_REQUEST', `不支持将二进制文件作为文本上下文：${resolved.relativePath}`)
    }

    totalBytes += rawBuffer.byteLength
    if (totalBytes > maxTotalBytes) {
      return fail('INVALID_REQUEST', `授权上下文总大小超出上限（${Math.round(maxTotalBytes / 1024)} KiB）。`)
    }

    const content = rawBuffer.toString('utf8')
    entries.push({
      relativePath: resolved.relativePath,
      content,
      sha256: sha256Hex(rawBuffer),
      bytes: rawBuffer.byteLength
    })
  }

  return {
    ok: true,
    data: {
      projectPath,
      createdAt: new Date().toISOString(),
      entries
    }
  }
}

/** 基于授权快照构建候选变更的差异预览；修改/删除必须在授权基线中，新建不得覆盖既有授权文件。 */
export function buildWorkspaceDiffPreview(
  snapshot: AuthorizedWorkspaceSnapshot,
  proposals: readonly WorkspaceChangeProposal[]
): WorkspaceBridgeResult<WorkspaceDiffPreview> {
  const baselineByPath = new Map(snapshot.entries.map(entry => [entry.relativePath, entry]))
  const seen = new Set<string>()
  const entries: WorkspaceDiffEntry[] = []

  for (const proposal of proposals) {
    const normalized = normalizeRelativeDirectory(proposal.relativePath)
    if (normalized === null || normalized === '') {
      return fail('INVALID_REQUEST', `变更路径必须是合法的项目内相对路径：${proposal.relativePath}`)
    }
    if (seen.has(normalized)) {
      return fail('INVALID_REQUEST', `同一预览中包含重复变更路径：${normalized}`)
    }
    seen.add(normalized)

    const baseline = baselineByPath.get(normalized) ?? null

    if (proposal.operation === 'create') {
      if (baseline !== null) {
        return fail('CONFLICT', `新建文件与已授权文件冲突：${normalized}`)
      }
      if (typeof proposal.content !== 'string') {
        return fail('INVALID_REQUEST', `新建文件缺少文本内容：${normalized}`)
      }
      if (Buffer.byteLength(proposal.content, 'utf8') > WORKSPACE_WRITEBACK_MAX_FILE_BYTES) {
        return fail('INVALID_REQUEST', `新建文件内容超出大小上限：${normalized}`)
      }
      const delta = countLineDelta(null, proposal.content)
      entries.push({
        relativePath: normalized,
        operation: 'create',
        beforeSha256: null,
        afterSha256: sha256Hex(proposal.content),
        beforeContent: null,
        afterContent: proposal.content,
        ...delta
      })
      continue
    }

    if (baseline === null) {
      return fail('FORBIDDEN', `拒绝修改或删除未在本次授权范围的文件：${normalized}`)
    }

    if (proposal.operation === 'modify') {
      if (typeof proposal.content !== 'string') {
        return fail('INVALID_REQUEST', `修改文件缺少目标文本内容：${normalized}`)
      }
      if (Buffer.byteLength(proposal.content, 'utf8') > WORKSPACE_WRITEBACK_MAX_FILE_BYTES) {
        return fail('INVALID_REQUEST', `修改文件内容超出大小上限：${normalized}`)
      }
      const delta = countLineDelta(baseline.content, proposal.content)
      entries.push({
        relativePath: normalized,
        operation: 'modify',
        beforeSha256: baseline.sha256,
        afterSha256: sha256Hex(proposal.content),
        beforeContent: baseline.content,
        afterContent: proposal.content,
        ...delta
      })
      continue
    }

    const delta = countLineDelta(baseline.content, null)
    entries.push({
      relativePath: normalized,
      operation: 'delete',
      beforeSha256: baseline.sha256,
      afterSha256: null,
      beforeContent: baseline.content,
      afterContent: null,
      ...delta
    })
  }

  return {
    ok: true,
    data: {
      projectPath: snapshot.projectPath,
      createdAt: new Date().toISOString(),
      entries
    }
  }
}

/** 用户确认差异预览后由宿主执行：先复核项目信任、路径边界与磁盘基线，再原子写回或软删除。 */
export async function applyWorkspaceWriteback(
  expectedProjectPath: string,
  preview: WorkspaceDiffPreview
): Promise<WorkspaceBridgeResult<WorkspaceWritebackResult>> {
  if (expectedProjectPath !== preview.projectPath) {
    return fail('INVALID_REQUEST', '写回请求所属项目与预览快照不一致。')
  }

  const trust = await resolveTrustForProject(expectedProjectPath)
  if (trust.requiresPrompt || trust.decision === 'untrusted') {
    return fail('TRUST_REQUIRED', trust.message ?? '项目未获信任授权，拒绝写回 Antigravity 变更。')
  }

  const resolvedTargets: Array<{ readonly entry: WorkspaceDiffEntry; readonly absolutePath: string }> = []

  // 第一阶段全量预检：任意条目路径越界、遇到符号链接或基线冲突时整体中止，不留下半成品。
  for (const entry of preview.entries) {
    const resolved = await resolveProjectEntryAbsolute(expectedProjectPath, entry.relativePath, {
      allowNonExistent: entry.operation === 'create'
    })
    if (!resolved.ok) return resolved

    if (entry.operation === 'create') {
      try {
        await lstat(resolved.absolutePath)
        return fail('CONFLICT', `目标路径已存在，拒绝覆盖：${entry.relativePath}`)
      } catch (error) {
        if (!isErrnoException(error) || error.code !== 'ENOENT') {
          return fail('INTERNAL_ERROR', `无法核对目标路径状态：${entry.relativePath}`)
        }
      }
      resolvedTargets.push({ entry, absolutePath: resolved.absolutePath })
      continue
    }

    let stats
    try {
      stats = await lstat(resolved.absolutePath)
    } catch {
      return fail('CONFLICT', `目标文件已不存在，请重新生成预览：${entry.relativePath}`)
    }
    if (stats.isSymbolicLink() || !stats.isFile()) {
      return fail('INVALID_REQUEST', `拒绝写回符号链接或非文件目标：${entry.relativePath}`)
    }
    const currentHash = sha256Hex(await readFile(resolved.absolutePath))
    if (currentHash !== entry.beforeSha256) {
      return fail('CONFLICT', `文件自预览后已被外部修改，请重新确认差异：${entry.relativePath}`)
    }
    resolvedTargets.push({ entry, absolutePath: resolved.absolutePath })
  }

  // 第二阶段落盘：写入走同目录临时文件 + rename，删除走系统废纸篓可恢复软删除。
  const appliedPaths: string[] = []
  for (const { entry, absolutePath } of resolvedTargets) {
    if (entry.operation === 'delete') {
      try {
        await shell.trashItem(absolutePath)
      } catch (error) {
        return fail('INTERNAL_ERROR', `移入废纸篓失败（${entry.relativePath}）：${error instanceof Error ? error.message : String(error)}`)
      }
      appliedPaths.push(entry.relativePath)
      continue
    }

    const content = entry.afterContent ?? ''
    const tempPath = join(dirname(absolutePath), `.pi-desk-agy-${randomUUID()}.tmp`)
    try {
      if (entry.operation === 'create') {
        await mkdir(dirname(absolutePath), { recursive: true })
      }
      await writeFile(tempPath, content, 'utf8')
      await rename(tempPath, absolutePath)
    } catch (error) {
      await unlink(tempPath).catch(() => {})
      return fail('INTERNAL_ERROR', `写回文件失败（${entry.relativePath}）：${error instanceof Error ? error.message : String(error)}`)
    }
    appliedPaths.push(entry.relativePath)
  }

  return { ok: true, data: { appliedPaths } }
}
