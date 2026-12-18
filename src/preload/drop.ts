/**
 * 外部文件拖入的路径读取：preload 的 drop 域。
 *
 * 只在 preload 内调用 `webUtils.getPathForFile`，把结果以字符串形式交给页面；不读文件内容，
 * 也不判断路径归属或复制文件。页面据此把普通文件作为路径引用插入输入坞，把图片仍按原有
 * 附件链路读取二进制。
 */

import { webUtils } from 'electron'
import type { DropApi } from '../shared/drop-api'

/**
 * 逐项读取真实路径；`File.path` 在 Electron 32 已移除，非磁盘来源（位图、构造出的文件）会
 * 得到空串。单个文件失败不影响同批其它文件，因此异常在此收敛为对应位置的空串。
 */
function getPathForFile(file: File): string {
  try {
    return webUtils.getPathForFile(file) ?? ''
  } catch {
    return ''
  }
}

export const dropApi = {
  getDroppedFilePaths(files: readonly File[]): readonly string[] {
    return files.map((file) => getPathForFile(file))
  }
} satisfies DropApi
