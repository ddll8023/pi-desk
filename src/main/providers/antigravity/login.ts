/**
 * Antigravity 登录流程管理：`spawn agy acp --login`，逐行转发输出并提取 `https://` 授权链接。
 *
 * 登录完成不依赖终端文本匹配，而是每 2s 轮询一次 `/usage` 只读探测；成功即收敛为 `signed-in`
 * 并终止进程树，非零退出或 5 分钟超时收敛为 `failed`，取消或应用退出时以两级信号回收进程树。
 */
import { randomUUID } from 'node:crypto'
import type { ChildProcess } from 'node:child_process'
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
import { runAgyUsage, spawnAgyLogin, stopAgyProcessTree } from './agy-cli'
import { interpretUsageOutput } from './quota'

const LOGIN_POLL_INTERVAL_MS = 2_000
const LOGIN_TIMEOUT_MS = 5 * 60_000

interface ActiveLoginSession {
  readonly sessionId: string
  readonly command: string
  readonly child: ChildProcess
  pollTimer: ReturnType<typeof setInterval> | null
  timeoutTimer: ReturnType<typeof setTimeout> | null
  killTimer: ReturnType<typeof setTimeout> | null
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

  constructor(private readonly options: AntigravityLoginRunnerOptions) {}

  start(command: string): AntigravityResult<AntigravityLoginStartPayload> {
    if (this.active !== null) {
      return {
        ok: false,
        error: { code: 'ANTIGRAVITY_LOGIN_BUSY', message: '已有 Antigravity 登录正在进行中。' }
      }
    }

    this.options.onInvalidateCache()
    const sessionId = randomUUID()
    let child: ChildProcess
    try {
      child = spawnAgyLogin(command)
    } catch (error) {
      return {
        ok: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: `无法启动 agy 登录进程：${error instanceof Error ? error.message : String(error)}`
        }
      }
    }

    const session: ActiveLoginSession = {
      sessionId,
      command,
      child,
      pollTimer: null,
      timeoutTimer: null,
      killTimer: null,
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
      if (session.killTimer === null) {
        session.killTimer = stopAgyProcessTree(session.child)
      }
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
      if (session.settled) {
        if (session.killTimer !== null) {
          clearTimeout(session.killTimer)
          session.killTimer = null
        }
        return
      }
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

    return { ok: true, data: { sessionId } }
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
    session.killTimer = stopAgyProcessTree(session.child)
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
    stopAgyProcessTree(session.child)
  }
}
