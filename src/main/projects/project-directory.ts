/**
 * 项目目录单层读取、条目路径解析、用系统默认应用打开与安全删除：为右侧面板的文件树提供「一层目录的条目」，
 * 把相对条目路径还原为绝对路径，并将指定条目移入系统废纸篓或交给系统文件关联打开。
 *
 * 执行根来自调用方传入的已授权工作区上下文，页面只给相对路径；读取与解析前用 realpath 复核
 * 目标仍在该工作区内，条目符号链接不作为其指向的目标展开。列举只回传条目名与类型：不读文件内容、
 * 不递归、不做 git 过滤（只跳过 `.git`），单层条目超过上限时截断并如实标记。
 * 解析只对父目录做 realpath：最后一段按原名拼回，因此符号链接条目解析为链接本身而不是它指向的目标；
 * 复制路径不需要条目仍存在，在文件管理器中显示、用默认应用打开与删除则先 `lstat` 确认存在，否则回可展示的原因；
 * 打开交给 Electron 的 shell.openPath，由操作系统的文件关联决定实际程序，产品不探测也不指定 WPS / Word；
 * 删除通过 Electron 的 shell.trashItem 移入系统废纸篓，并拒绝删除工作区执行根自身。
 * 目录不存在、不可读、越界与条目已删除都回可展示的原因，由界面就近提示。
 */
import type { Dirent } from 'node:fs'
import { lstat, readdir, realpath } from 'node:fs/promises'
import { join } from 'node:path'
import { shell } from 'electron'
import type { DesktopError } from '../../shared/desktop-api'
import { PROJECT_DIRECTORY_ENTRY_LIMIT } from '../../shared/project-file-api'
import { workspaceTarget } from '../../shared/workspace-api'
import type { WorkspaceContext } from '../../shared/workspace-api'
import type {
  ProjectDirectoryEntry,
  ProjectDirectoryEntryKind,
  ProjectDirectoryListResult,
  ProjectEntryDeleteResult,
  ProjectEntryOpenResult,
  ProjectEntryPathResult,
  ProjectEntryRevealResult
} from '../../shared/project-file-api'
import { isInsideRoot, normalizeRelativeDirectory, readFailureMessage, resolveProjectEntryAbsolute } from './project-entry-path'

/** 只跳过版本库目录：其余条目（含 dotfiles）都如实展示，gitignore 过滤留到后续按开关处理。 */
const SKIPPED_DIRECTORIES = new Set(['.git'])

/** 存在性查证的统一结果：成功只需继续；失败直接作为各动作的可展示原因回传。 */
type EntryExistence = { readonly ok: true } | { readonly ok: false; readonly error: DesktopError }

export class ProjectDirectoryReader {
  /**
   * 把已授权工作区内的相对条目路径解析为绝对路径；路径非法或越界回可展示的原因。
   * 不检查条目是否仍存在：复制路径不应该因为文件刚被删掉就失败。
   */
  async resolveEntry(context: WorkspaceContext, path: string): Promise<ProjectEntryPathResult> {
    const root = context.rootPath
    const resolved = await resolveProjectEntryAbsolute(root, path)
    if (!resolved.ok) return resolved
    return { ok: true, data: { ...workspaceTarget(context), path: resolved.relativePath, absolutePath: resolved.absolutePath } }
  }

  /**
   * 确认条目仍在磁盘上：显示、用默认应用打开与删除都以它为前提，
   * 共用同一份提示与错误码，避免三个动作各自维护一套文案。lstat 不跟随链接。
   */
  private async ensureEntryExists(absolutePath: string, relativePath: string): Promise<EntryExistence> {
    try {
      await lstat(absolutePath)
    } catch (error) {
      const code = typeof error === 'object' && error !== null ? (error as NodeJS.ErrnoException).code : undefined
      if (code === 'ENOENT') {
        return { ok: false, error: { code: 'INVALID_REQUEST', message: `文件不存在，可能已被移动或删除：${relativePath}` } }
      }
      return { ok: false, error: { code: 'INTERNAL_ERROR', message: `无法读取文件信息：${relativePath}` } }
    }
    return { ok: true }
  }

  /**
   * 在系统文件管理器中显示一个条目：解析通过且条目仍存在时交给 Electron 的 `showItemInFolder`，
   * 它只定位并选中条目，不打开文件。
   */
  async revealEntry(context: WorkspaceContext, path: string): Promise<ProjectEntryRevealResult> {
    const root = context.rootPath
    const resolved = await resolveProjectEntryAbsolute(root, path)
    if (!resolved.ok) return resolved
    const exists = await this.ensureEntryExists(resolved.absolutePath, resolved.relativePath)
    if (!exists.ok) return exists
    try {
      shell.showItemInFolder(resolved.absolutePath)
    } catch {
      return { ok: false, error: { code: 'INTERNAL_ERROR', message: `无法在文件管理器中显示：${resolved.relativePath}` } }
    }
    return { ok: true }
  }

  /**
   * 用系统默认应用打开一个条目：解析通过且条目仍存在时交给 Electron 的 `shell.openPath`。
   * 实际程序完全由操作系统的文件关联决定（默认是 WPS 就用 WPS，是 Word 就用 Word），
   * 产品不探测、不记录也不替用户选择；`openPath` 用非空字符串回报失败原因。
   */
  async openEntry(context: WorkspaceContext, path: string): Promise<ProjectEntryOpenResult> {
    const root = context.rootPath
    const resolved = await resolveProjectEntryAbsolute(root, path)
    if (!resolved.ok) return resolved
    const exists = await this.ensureEntryExists(resolved.absolutePath, resolved.relativePath)
    if (!exists.ok) return exists
    let reason: string
    try {
      reason = await shell.openPath(resolved.absolutePath)
    } catch (error) {
      reason = error instanceof Error ? error.message : String(error)
    }
    if (reason !== '') {
      return { ok: false, error: { code: 'INTERNAL_ERROR', message: `无法用系统默认应用打开：${resolved.relativePath}（${reason}）` } }
    }
    return { ok: true }
  }

  /**
   * 将一个项目内条目移入系统废纸篓：解析通过且在项目内，条目存在时交给 Electron 的 `shell.trashItem`。
   * 不允许删除工作区执行根自身。
   */
  async deleteEntry(context: WorkspaceContext, path: string): Promise<ProjectEntryDeleteResult> {
    const root = context.rootPath
    const resolved = await resolveProjectEntryAbsolute(root, path)
    if (!resolved.ok) return resolved
    if (resolved.relativePath === '' || resolved.relativePath === '.') {
      return { ok: false, error: { code: 'INVALID_REQUEST', message: '不允许删除项目根目录。' } }
    }
    const exists = await this.ensureEntryExists(resolved.absolutePath, resolved.relativePath)
    if (!exists.ok) return exists
    try {
      await shell.trashItem(resolved.absolutePath)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      return { ok: false, error: { code: 'INTERNAL_ERROR', message: `移入废纸篓失败：${message}` } }
    }
    return { ok: true }
  }

  /** 列举主进程已授权工作区的一层目录；不读取变化中的前台项目。 */
  async list(context: WorkspaceContext, directory: string): Promise<ProjectDirectoryListResult> {
    const root = context.rootPath

    const relative = normalizeRelativeDirectory(directory)
    if (relative === null) {
      return failure('INVALID_REQUEST', '目录路径必须是项目内的相对路径。')
    }

    const target = relative === '' ? root : join(root, ...relative.split('/'))
    let resolved: string
    try {
      // 符号链接在 realpath 里被解析：链接指向项目外时下面的一致性检查会拒绝。
      resolved = await realpath(target)
    } catch (error) {
      return failure('INTERNAL_ERROR', readFailureMessage(error, relative))
    }
    if (!isInsideRoot(root, resolved)) {
      return failure('INVALID_REQUEST', '目录路径超出当前项目范围。')
    }

    let dirents: readonly Dirent[]
    try {
      dirents = await readdir(resolved, { withFileTypes: true })
    } catch (error) {
      return failure('INTERNAL_ERROR', readFailureMessage(error, relative))
    }

    const entries = toEntries(dirents, relative)
    const truncated = entries.length > PROJECT_DIRECTORY_ENTRY_LIMIT
    return {
      ok: true,
      data: {
        ...workspaceTarget(context),
        directory: relative,
        entries: truncated ? entries.slice(0, PROJECT_DIRECTORY_ENTRY_LIMIT) : entries,
        truncated
      }
    }
  }
}

function failure(
  code: 'INVALID_REQUEST' | 'INTERNAL_ERROR',
  message: string
): ProjectDirectoryListResult {
  return { ok: false, error: { code, message } }
}

/** 目录优先、同类按名称排序；符号链接只按自身类型归类，因此不会排在目录里。 */
function toEntries(dirents: readonly Dirent[], directory: string): ProjectDirectoryEntry[] {
  const entries: ProjectDirectoryEntry[] = []
  for (const dirent of dirents) {
    if (dirent.isDirectory() && SKIPPED_DIRECTORIES.has(dirent.name)) continue
    entries.push({
      name: dirent.name,
      path: directory === '' ? dirent.name : `${directory}/${dirent.name}`,
      kind: entryKind(dirent),
      symlink: dirent.isSymbolicLink()
    })
  }
  return entries.sort(compareEntries)
}

function entryKind(dirent: Dirent): ProjectDirectoryEntryKind {
  if (dirent.isDirectory()) return 'directory'
  if (dirent.isFile()) return 'file'
  return 'other'
}

/** 中文与数字混合的文件名按本地序排列，`numeric` 让 `2` 排在 `10` 前面。 */
function compareEntries(left: ProjectDirectoryEntry, right: ProjectDirectoryEntry): number {
  const leftDirectory = left.kind === 'directory'
  const rightDirectory = right.kind === 'directory'
  if (leftDirectory !== rightDirectory) return leftDirectory ? -1 : 1
  return left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: 'base' })
}
