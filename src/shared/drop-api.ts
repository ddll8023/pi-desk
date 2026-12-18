/**
 * 外部文件拖入的本地路径读取契约。
 *
 * Electron 32 起不再给浏览器 `File` 提供非标准的 `path` 属性，渲染进程要拿真实磁盘路径
 * 只能在 preload 里调用 `webUtils.getPathForFile`。本域只暴露这一个只读取值能力：页面给出
 * 拖入的 `File`，preload 返回绝对路径字符串；空字符串表示该 `File` 没有磁盘后端（如截图
 * 产生的位图、脚本构造的文件），页面按此决定是否拒绝或改走图片附件链路。
 *
 * 不在此处读文件内容、复制文件或判断工作区归属；路径引用交由输入坞插入草稿，文件内容仍
 * 由模型运行时的读取工具按该路径访问。
 */

/** 拖入文件的路径读取接口；与桌面桥接的其它域一样平铺在 `window.desktop` 上。 */
export interface DropApi {
  /**
   * 批量读取拖入文件的真实磁盘路径，顺序与输入一致。
   * 单个文件解析失败时对应位置返回空字符串，不抛异常中断整批。
   */
  readonly getDroppedFilePaths: (files: readonly File[]) => readonly string[]
}
