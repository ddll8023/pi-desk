/**
 * Antigravity 隔离登录流程管理：经联网隔离启动器运行 `agy acp --login`，逐行转发输出、提取 `https://` 授权链接，
 * 并支持前端提交 OOB 授权码/回调 URL 到隔离进程 `stdin`。
 *
 * 登录完成仍以每 2s 轮询一次隔离内 `/usage` 只读探测为准；成功即收敛为 `signed-in`
 * 并回收启动器进程树，非零退出或 5 分钟超时收敛为 `failed`，取消或应用退出时回收进程树。
 */
import { randomUUID } from 'node:crypto'
import { StringDecoder } from 'node:string_decoder'
import {
  ANTIGRAVITY_MAX_OUTPUT_LINE_CHARS,
  ANTIGRAVITY_MAX_URL_CHARS
} from '../../../shared/antigravity-api'
import type {
  AntigravityLoginDoneEvent,
  AntigravityLoginOutcome,
  AntigravityLoginOutputEvent,
  AntigravityLoginStartPayload,
  AntigravityResult
} from '../../../shared/antigravity-api'
import { launchIsolatedAgy } from './acp-client'
import type { IsolatedAgyChild } from './acp-client'
import { runAgyUsage } from './agy-cli'
import { interpretUsageOutput } from './quota'

const LOGIN_POLL_INTERVAL_MS = 2_000
const LOGIN_TIMEOUT_MS = 5 * 60_000

interface ActiveLoginSession {
  readonly sessionId: string
  readonly command: string
  readonly child: IsolatedAgyChild
  readonly stop: () => void
  pollTimer: ReturnType<typeof setInterval> | null
  timeoutTimer: ReturnType<typeof setTimeout> | null
  polling: boolean
  settled: boolean
  cancelled: boolean
}

export interface AntigravityLoginRunnerOptions {
  readonly onOutput: (event: AntigravityLoginOutputEvent) => void
  readonly onDone: (event: AntigravityLoginDoneEvent) => void
  readonly onInvalidateCache: () => void
}

/** 从输出行提取首个合法 `https://` 授权链接；拒绝非 https、超长或带内嵌凭据的地址。 */
export function extractHttpsAuthUrl(line: string): string | null {
  const match = /https:\/\/[^\s"'<>`]+/i.exec(line)
  const rawUrl = match?.[0]
  if (rawUrl === undefined) return null
  const candidate = rawUrl.replace(/[),.;!?]+$/, '')
  if (candidate.length === 0 || candidate.length > ANTIGRAVITY_MAX_URL_CHARS) return null
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'https:' || parsed.hostname === '') return null
    if (parsed.username !== '' || parsed.password !== '') return null
    return parsed.toString()
  } catch {
    return null
  }
}

export class AntigravityLoginRunner {
  private active: ActiveLoginSession | null = null
  private starting = false

  constructor(private readonly options: AntigravityLoginRunnerOptions) {}

  async start(command: string): Promise<AntigravityResult<AntigravityLoginStartPayload>> {
    if (this.active !== null || this.starting) {
      return {
        ok: false,
        error: { code: 'ANTIGRAVITY_LOGIN_BUSY', message: '已有 Antigravity 登录正在进行中。' }
      }
    }

    this.starting = true
    this.options.onInvalidateCache()
    let launched: Awaited<ReturnType<typeof launchIsolatedAgy>>
    try {
      launched = await launchIsolatedAgy(command, 'login', { stdin: 'pipe' })
    } finally {
      this.starting = false
    }

    if (!launched.ok) {
      if (launched.reason === 'sandbox-unavailable') {
        return {
          ok: false,
          error: {
            code: 'ANTIGRAVITY_SANDBOX_UNAVAILABLE',
            message: 'Antigravity 联网隔离启动器不可用，无法在隔离内启动登录。'
          }
        }
      }
      return {
        ok: false,
        error: { code: 'INTERNAL_ERROR', message: '无法在隔离内启动 agy 登录进程。' }
      }
    }

    const sessionId = randomUUID()
    const { child, stop } = launched
    const session: ActiveLoginSession = {
      sessionId,
      command,
      child,
      stop,
      pollTimer: null,
      timeoutTimer: null,
      polling: false,
      settled: false,
      cancelled: false
    }
    this.active = session

    const emitLine = (rawLine: string): void => {
      const cleaned = rawLine.replace(/\r$/, '').trimEnd()
      if (cleaned === '') return
      const line = cleaned.slice(0, ANTIGRAVITY_MAX_OUTPUT_LINE_CHARS)
      this.options.onOutput({
        sessionId,
        line,
        authUrl: extractHttpsAuthUrl(cleaned)
      })
    }

    const attachStream = (stream: NodeJS.ReadableStream | null): (() => void) => {
      if (stream === null) return () => {}
      const decoder = new StringDecoder('utf8')
      let buffer = ''
      stream.on('data', (chunk: Buffer) => {
        if (session.settled) return
        buffer += decoder.write(chunk)
        let index = buffer.indexOf('\n')
        while (index >= 0) {
          emitLine(buffer.slice(0, index))
          buffer = buffer.slice(index + 1)
          index = buffer.indexOf('\n')
        }
      })
      return () => {
        const rest = `${buffer}${decoder.end()}`
        if (rest.trim() !== '') emitLine(rest)
      }
    }

    const flushStdout = attachStream(child.stdout)
    const flushStderr = attachStream(child.stderr)

    const settle = (outcome: AntigravityLoginOutcome, message: string): void => {
      if (session.settled) return
      session.settled = true
      if (session.pollTimer !== null) {
        clearInterval(session.pollTimer)
        session.pollTimer = null
      }
      if (session.timeoutTimer !== null) {
        clearTimeout(session.timeoutTimer)
        session.timeoutTimer = null
      }
      if (this.active === session) this.active = null
      flushStdout()
      flushStderr()
      session.stop()
      this.options.onInvalidateCache()
      this.options.onDone({ sessionId, outcome, message })
    }

    const probeOnce = async (): Promise<boolean> => {
      if (session.settled || session.polling) return false
      session.polling = true
      try {
        const result = await runAgyUsage(command)
        const outcome = interpretUsageOutput(result.exitCode, result.stdout, result.stderr, result.timedOut)
        if (outcome.ok) {
          settle('signed-in', 'Antigravity 登录成功。')
          return true
        }
        return false
      } catch {
        return false
      } finally {
        session.polling = false
      }
    }

    session.pollTimer = setInterval(() => {
      void probeOnce()
    }, LOGIN_POLL_INTERVAL_MS)
    session.pollTimer.unref()

    session.timeoutTimer = setTimeout(() => {
      settle('failed', 'Antigravity 登录等待超时（5 分钟），请重试。')
    }, LOGIN_TIMEOUT_MS)
    session.timeoutTimer.unref()

    child.once('error', (error) => {
      settle('failed', `Antigravity 登录进程启动失败：${error.message}`)
    })

    child.once('close', (code) => {
      if (session.settled) return
      if (session.cancelled) {
        settle('cancelled', '已取消 Antigravity 登录。')
        return
      }
      if (code === 0) {
        void probeOnce().then((signedIn) => {
          if (!signedIn && !session.settled) {
            settle('failed', '登录进程已退出，但尚未检测到有效授权。')
          }
        })
        return
      }
      settle('failed', `Antigravity 登录未完成（退出码 ${code ?? '未知'}）。`)
    })

    child.stdout.resume()
    return { ok: true, data: { sessionId } }
  }

  /** 将用户粘贴的授权码或回调 URL 写入当前登录进程的 `stdin`。 */
  submitCode(sessionId: string, codeOrUrl: string): AntigravityResult<null> {
    const session = this.active
    if (session === null || session.sessionId !== sessionId || session.settled) {
      return {
        ok: false,
        error: { code: 'INVALID_REQUEST', message: '当前没有匹配的活动登录会话。' }
      }
    }
    const stdin = session.child.stdin
    if (stdin === null || stdin.destroyed || !stdin.writable) {
      return {
        ok: false,
        error: { code: 'INTERNAL_ERROR', message: '登录进程输入通道已关闭，请重新发起登录。' }
      }
    }
    stdin.write(`${codeOrUrl.trim()}\n`)
    return { ok: true, data: null }
  }

  cancel(sessionId: string): AntigravityResult<null> {
    const session = this.active
    if (session === null || session.sessionId !== sessionId || session.settled) {
      return { ok: true, data: null }
    }
    session.cancelled = true
    session.settled = true
    if (session.pollTimer !== null) {
      clearInterval(session.pollTimer)
      session.pollTimer = null
    }
    if (session.timeoutTimer !== null) {
      clearTimeout(session.timeoutTimer)
      session.timeoutTimer = null
    }
    this.active = null
    session.stop()
    this.options.onInvalidateCache()
    this.options.onDone({ sessionId, outcome: 'cancelled', message: '已取消 Antigravity 登录。' })
    return { ok: true, data: null }
  }

  /** 应用退出前清理在途登录子进程，避免残留后台进程。 */
  shutdown(): void {
    const session = this.active
    if (session === null) return
    session.cancelled = true
    session.settled = true
    if (session.pollTimer !== null) clearInterval(session.pollTimer)
    if (session.timeoutTimer !== null) clearTimeout(session.timeoutTimer)
    this.active = null
    session.stop()
  }
}
