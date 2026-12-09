/** Windows 本机 ACP 启动：仅对明确受信的已登记项目启动官方 CLI；工作目录不是隔离边界。 */
import { spawn } from 'node:child_process'
import { realpath, stat } from 'node:fs/promises'
import { win32 } from 'node:path'
import type { Readable, Writable } from 'node:stream'
import type { ProjectManager } from '../../projects/project-manager'
import { normalizeProjectPath } from '../../shared/project-path'
import type { TrustManager } from '../../trust/trust-manager'

export interface WindowsAgyTarget {
  readonly cliPath: string
  readonly projectPath: string
  readonly projects: Pick<ProjectManager, 'hasProject'>
  readonly trust: Pick<TrustManager, 'refreshStatusOf'>
}

type LaunchFailure = 'unsupported-platform' | 'cli-missing' | 'project-not-registered'
  | 'trust-required' | 'authorization-failed' | 'start-failed' | 'cancelled'

type WindowsAgyLaunch =
  | { readonly ok: false; readonly reason: LaunchFailure }
  | { readonly ok: true; readonly projectPath: string; readonly stdin: Writable;
      readonly stdout: Readable; readonly stderr: Readable; readonly stop: () => void;
      readonly exited: Promise<number | null> }

export function isLocalAgyPath(path: string): boolean {
  return /^[a-z]:\\/i.test(path) && !/[\x00-\x1f\x7f:"]/u.test(path.slice(2)) &&
    win32.basename(path).toLowerCase() === 'agy.exe'
}

/**
 * 使用本机用户的 CLI 环境和凭据，不向 CLI 传入未登记或未明确受信的目录。
 * @param target 官方 CLI 绝对路径、待授权的项目路径及宿主授权服务。
 * @param signal 启动前中止会拒绝启动；启动后中止会停止 CLI。
 * @returns 成功时返回进程管道和生命周期接口；失败时返回平台、路径、授权、启动或取消原因。
 */
export async function launchWindowsAgy(target: WindowsAgyTarget, signal?: AbortSignal): Promise<WindowsAgyLaunch> {
  if (signal?.aborted) return { ok: false, reason: 'cancelled' }
  if (process.platform !== 'win32') return { ok: false, reason: 'unsupported-platform' }
  let command: string
  try {
    if (!isLocalAgyPath(target.cliPath)) return { ok: false, reason: 'cli-missing' }
    command = await realpath(target.cliPath)
    if (!isLocalAgyPath(command) || !(await stat(command)).isFile()) return { ok: false, reason: 'cli-missing' }
  } catch {
    return { ok: false, reason: 'cli-missing' }
  }

  let projectPath: string
  try {
    projectPath = await normalizeProjectPath(target.projectPath)
    if (!await target.projects.hasProject(projectPath)) return { ok: false, reason: 'project-not-registered' }
    if ((await target.trust.refreshStatusOf(projectPath)).decision !== 'trusted') {
      return { ok: false, reason: 'trust-required' }
    }
  } catch {
    return { ok: false, reason: 'authorization-failed' }
  }
  if (signal?.aborted) return { ok: false, reason: 'cancelled' }

  try {
    const child = spawn(command, ['acp'], { cwd: projectPath, shell: false, windowsHide: true, stdio: 'pipe' })
    const { stdin, stdout, stderr } = child
    return await new Promise<WindowsAgyLaunch>((resolve) => {
      const stop = (): void => { child.kill() }
      const exited = new Promise<number | null>((done) => child.once('close', (code) => {
        signal?.removeEventListener('abort', stop)
        done(code)
      }))
      child.on('error', () => {
        void exited.then(() => resolve({ ok: false, reason: signal?.aborted ? 'cancelled' : 'start-failed' }))
      })
      for (const stream of [stdin, stdout, stderr]) stream.on('error', stop)
      signal?.addEventListener('abort', stop, { once: true })
      if (signal?.aborted) stop()
      child.once('spawn', () => {
        if (signal?.aborted) {
          stop()
          void exited.then(() => resolve({ ok: false, reason: 'cancelled' }))
          return
        }
        resolve({ ok: true, projectPath, stdin, stdout, stderr, exited, stop })
      })
    })
  } catch {
    return { ok: false, reason: 'start-failed' }
  }
}
