/** Windows Antigravity 隔离启动适配：负责进程和管道交接，不解释登录结果或 ACP 协议。 */
import { spawn } from 'node:child_process'
import { realpathSync, statSync } from 'node:fs'
import { win32 } from 'node:path'
import { Readable, Writable } from 'node:stream'

const HANDOFF_TIMEOUT_MS = 10_000

export type WindowsAgyMode = 'acp' | 'online-acp' | 'login' | 'auth-status'

type LaunchFailure = 'unsupported-platform' | 'cli-missing' | 'helper-missing'
  | 'sandbox-unavailable' | 'start-failed' | 'cancelled'

export type WindowsAgyLaunch =
  | { readonly ok: false; readonly reason: LaunchFailure }
  | { readonly ok: true; readonly stdin: Writable; readonly stdout: Readable;
      readonly stderr: Readable; readonly stop: () => void;
      readonly exited: Promise<number | null> }

function localExecutable(path: string, expectedName: string): string | null {
  if (!/^[a-z]:\\/i.test(path) || /["\r\n:]/.test(path.slice(2))) return null
  try {
    const resolved = realpathSync.native(path)
    return /^[a-z]:\\/i.test(resolved) && win32.basename(resolved).toLowerCase() === expectedName
      && statSync(resolved).isFile() ? resolved : null
  } catch {
    return null
  }
}

/**
 * CLI 路径由宿主提供；默认使用无网 ACP 模式，联网须显式指定启动模式。
 * 成功只表示隔离进程已交接，不表示登录或 ACP 握手成功；失败不回退直启。
 */
export async function launchWindowsAgy(
  cliPath: string, signal?: AbortSignal, mode: WindowsAgyMode = 'acp'
): Promise<WindowsAgyLaunch> {
  if (signal?.aborted) return { ok: false, reason: 'cancelled' }
  if (process.platform !== 'win32') return { ok: false, reason: 'unsupported-platform' }
  const command = localExecutable(cliPath, 'agy.exe')
  if (!command) return { ok: false, reason: 'cli-missing' }
  const helperName = 'AntigravitySandboxHelper.exe'
  const resources = process.resourcesPath
  if (typeof resources !== 'string' || !/^[a-z]:\\/i.test(resources)) {
    return { ok: false, reason: 'helper-missing' }
  }
  const helper = localExecutable(win32.join(resources, helperName), helperName.toLowerCase())
  if (!helper || win32.relative(resources, win32.dirname(helper))) {
    return { ok: false, reason: 'helper-missing' }
  }

  return new Promise((resolve) => {
    let child: ReturnType<typeof spawn>
    try {
      child = spawn(helper, [command, mode], {
        cwd: win32.dirname(helper), env: {}, shell: false, windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe', 'pipe']
      })
    } catch {
      resolve({ ok: false, reason: 'start-failed' })
      return
    }
    const { stdin, stdout, stderr } = child
    const status = child.stdio[3]
    let settled = false
    let stopped = false
    const exited = new Promise<number | null>((done) => child.once('close', done))
    const stop = (): void => {
      if (stopped) return
      stopped = true
      signal?.removeEventListener('abort', onAbort)
      // 启动器独占 Job 句柄；结束启动器后由系统回收进程树。
      child.kill()
      stdin?.destroy()
      stdout?.destroy()
      stderr?.destroy()
      status?.destroy()
    }
    const fail = (reason: LaunchFailure): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      stop()
      resolve({ ok: false, reason })
    }
    const onAbort = (): void => { if (settled) stop(); else fail('cancelled') }
    const timer = setTimeout(() => fail('sandbox-unavailable'), HANDOFF_TIMEOUT_MS)
    child.on('error', () => fail('start-failed'))
    // 等状态管道结束再判定交接；退出事件可能先于状态字节到达。
    child.once('exit', () => signal?.removeEventListener('abort', onAbort))
    signal?.addEventListener('abort', onAbort, { once: true })
    if (signal?.aborted) { onAbort(); return }
    if (!stdin || !stdout || !stderr || !(status instanceof Readable)) {
      fail('sandbox-unavailable')
      return
    }
    for (const stream of [stdin, stdout, stderr, status]) stream.on('error', () => fail('start-failed'))
    let byte: number | undefined
    status.on('data', (chunk: Buffer) => {
      if (chunk.length !== 1 || byte !== undefined) { fail('sandbox-unavailable'); return }
      byte = chunk[0]
    })
    status.once('end', () => {
      if (settled) return
      if (byte !== 82) {
        fail(byte === 69 ? 'start-failed' : 'sandbox-unavailable')
        return
      }
      settled = true
      clearTimeout(timer)
      if (mode === 'auth-status') stdin.end()
      resolve({ ok: true, stdin, stdout, stderr, stop, exited })
    })
  })
}
