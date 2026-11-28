/**
 * 记忆服务器访问令牌的用户级存放位置。
 *
 * 与 memory-manager 桥（`server/bridge/cli.mjs`）使用同一路径：三平台与桌面端共用一个令牌文件，
 * 桌面配置里只保存服务器地址。文件按 600 写入、目录按 700 创建；读取失败按未配置处理，不猜测其他位置。
 * 不提供删除入口：该文件被多个宿主共用，清空桌面连接不应让其他宿主的记忆工具失效。
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export function memoryTokenPath(): string {
  return join(homedir(), '.config', 'memory-manager', 'token')
}

/** 读取令牌；文件缺失、不可读或为空时返回空串，由调用方按未配置处理。 */
export function readMemoryToken(): string {
  try {
    return readFileSync(memoryTokenPath(), 'utf8').trim()
  } catch {
    return ''
  }
}

/** 覆盖写令牌并收紧权限；目录不存在时按 700 创建。写入失败直接抛出，不静默降级成明文配置。 */
export function writeMemoryToken(token: string): void {
  const path = memoryTokenPath()
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  writeFileSync(path, `${token}\n`, { encoding: 'utf8', mode: 0o600 })
  chmodSync(path, 0o600)
}
