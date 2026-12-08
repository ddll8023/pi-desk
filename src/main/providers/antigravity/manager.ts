/**
 * Antigravity 能力主进程管理器：聚合安装态、CLI 状态、手动 ACP 诊断、登录态探测与额度读取。
 *
 * 扩展安装态优先按 Pi 包声明报告（可独立更新），没有声明时退回随包副本；两者版本判断同一口径。
 *
 * 登录与额度探测各自串行化并发请求；登录开始与完成时同步清零状态与额度缓存，
 * 避免登录前缓存的 `signed-out` 遮蔽新会话状态。应用退出时统一收敛全部在途子进程。
 */
import type {
  AntigravityAcpDiagnosticView,
  AntigravityLoginDoneEvent,
  AntigravityLoginOutputEvent,
  AntigravityLoginStartPayload,
  AntigravityQuotaView,
  AntigravityResult,
  AntigravityStatusView
} from '../../../shared/antigravity-api'
import { probeAgyAcp } from './acp-client'
import { probeAgyCli, runAgyUsage, terminateActiveAgyCommands } from './agy-cli'
import type { AgyCliProbe } from './agy-cli'
import { readAntigravityExtensionState } from './install-state'
import { AntigravityLoginRunner } from './login'
import { AntigravityQuotaReader, interpretUsageOutput } from './quota'

const STATUS_LOGIN_CACHE_TTL_MS = 60_000

export interface AntigravityManagerOptions {
  readonly onLoginOutput: (event: AntigravityLoginOutputEvent) => void
  readonly onLoginDone: (event: AntigravityLoginDoneEvent) => void
  /** 已安装的 Pi 包副本版本：Pi 声明了 `npm:pi-agy-acp` 时非 null，由更新检查的结论给出。 */
  readonly readDeclaredExtension: () => string | null
}

export class AntigravityManager {
  private readonly quotaReader = new AntigravityQuotaReader()
  private readonly loginRunner: AntigravityLoginRunner
  private loginCache: {
    readonly login: AntigravityStatusView['login']
    readonly checkedAt: string
    readonly expiresAt: number
  } | null = null
  private statusInFlight: Promise<AntigravityResult<AntigravityStatusView>> | null = null
  private readonly acpShutdown = new AbortController()
  private acpInFlight: Promise<AntigravityResult<AntigravityAcpDiagnosticView>> | null = null
  private generation = 0
  private readonly readDeclaredExtension: () => string | null

  constructor(options: AntigravityManagerOptions) {
    this.readDeclaredExtension = options.readDeclaredExtension
    this.loginRunner = new AntigravityLoginRunner({
      onOutput: options.onLoginOutput,
      onDone: options.onLoginDone,
      onInvalidateCache: () => this.invalidateCaches()
    })
  }

  private invalidateCaches(): void {
    this.generation += 1
    this.loginCache = null
    this.statusInFlight = null
    this.quotaReader.invalidate()
  }

  private cliNotReadyError(cli: AgyCliProbe): AntigravityResult<never> {
    if (cli.state === 'outdated') {
      return {
        ok: false,
        error: {
          code: 'ANTIGRAVITY_CLI_OUTDATED',
          message: `本机 agy CLI 版本过低（${cli.version ?? '未知'}），请升级至 1.5.18 或更高版本。`
        }
      }
    }
    return {
      ok: false,
      error: {
        code: 'ANTIGRAVITY_CLI_MISSING',
        message: '未找到官方 agy CLI，请先安装并确认可执行。'
      }
    }
  }

  async getStatus(): Promise<AntigravityResult<AntigravityStatusView>> {
    if (this.statusInFlight !== null) {
      return this.statusInFlight
    }
    const currentGeneration = this.generation
    const task = (async (): Promise<AntigravityResult<AntigravityStatusView>> => {
      const extension = readAntigravityExtensionState(this.readDeclaredExtension())
      const cli = await probeAgyCli()
      if (cli.state !== 'ready' || cli.command === null) {
        return {
          ok: true,
          data: {
            extension,
            cli: { state: cli.state, version: cli.version },
            login: 'unknown',
            account: null,
            checkedAt: new Date().toISOString()
          }
        }
      }

      if (currentGeneration === this.generation && this.loginCache !== null && Date.now() < this.loginCache.expiresAt) {
        return {
          ok: true,
          data: {
            extension,
            cli: { state: cli.state, version: cli.version },
            login: this.loginCache.login,
            account: null,
            checkedAt: this.loginCache.checkedAt
          }
        }
      }

      let login: AntigravityStatusView['login'] = 'unknown'
      try {
        const usage = await runAgyUsage(cli.command)
        const interpreted = interpretUsageOutput(usage.exitCode, usage.stdout, usage.stderr, usage.timedOut)
        login = interpreted.ok
          ? 'signed-in'
          : interpreted.kind === 'not-logged-in'
            ? 'signed-out'
            : 'unknown'
      } catch {
        login = 'unknown'
      }

      const checkedAt = new Date().toISOString()
      if (currentGeneration === this.generation && login !== 'unknown') {
        this.loginCache = { login, checkedAt, expiresAt: Date.now() + STATUS_LOGIN_CACHE_TTL_MS }
      }
      return {
        ok: true,
        data: {
          extension,
          cli: { state: cli.state, version: cli.version },
          login,
          account: null,
          checkedAt
        }
      }
    })()

    this.statusInFlight = task
    try {
      return await task
    } finally {
      if (this.statusInFlight === task) this.statusInFlight = null
    }
  }

  /** 合并在途诊断，不缓存结果或改变登录、额度和扩展状态。 */
  async diagnoseAcp(): Promise<AntigravityResult<AntigravityAcpDiagnosticView>> {
    if (this.acpInFlight !== null) return this.acpInFlight
    const task = (async (): Promise<AntigravityResult<AntigravityAcpDiagnosticView>> => {
      try {
        const result = await probeAgyAcp(this.acpShutdown.signal)
        if (result.state === 'cancelled') {
          return { ok: false, error: { code: 'BRIDGE_CALL_FAILED', message: '应用正在退出，ACP 诊断已取消。' } }
        }
        // 只复制展示字段，不转交运行时的版本字符串、能力或原始输出。
        if ('protocolVersion' in result) {
          return { ok: true, data: { state: result.state, protocolVersion: result.protocolVersion } }
        }
        return { ok: true, data: { state: result.state } }
      } catch {
        return { ok: false, error: { code: 'INTERNAL_ERROR', message: '无法执行 ACP 连接诊断。' } }
      }
    })()
    this.acpInFlight = task
    try {
      return await task
    } finally {
      if (this.acpInFlight === task) this.acpInFlight = null
    }
  }

  async getQuota(force: boolean): Promise<AntigravityResult<AntigravityQuotaView>> {
    const extension = readAntigravityExtensionState(this.readDeclaredExtension())
    if (extension.state === 'missing') {
      return {
        ok: false,
        error: {
          code: 'ANTIGRAVITY_EXTENSION_MISSING',
          message: 'pi-agy-acp 扩展不可用，请在设置中检查扩展安装。'
        }
      }
    }
    const cli = await probeAgyCli()
    if (cli.state !== 'ready' || cli.command === null) {
      return this.cliNotReadyError(cli)
    }
    const result = await this.quotaReader.read(cli.command, force)
    if (result.ok) {
      this.loginCache = {
        login: 'signed-in',
        checkedAt: result.data.fetchedAt,
        expiresAt: Date.now() + STATUS_LOGIN_CACHE_TTL_MS
      }
      return { ok: true, data: result.data }
    }
    if (result.kind === 'not-logged-in') {
      this.loginCache = {
        login: 'signed-out',
        checkedAt: new Date().toISOString(),
        expiresAt: Date.now() + STATUS_LOGIN_CACHE_TTL_MS
      }
      return { ok: false, error: { code: 'ANTIGRAVITY_NOT_LOGGED_IN', message: result.message } }
    }
    return { ok: false, error: { code: 'ANTIGRAVITY_QUOTA_FAILED', message: result.message } }
  }

  async startLogin(): Promise<AntigravityResult<AntigravityLoginStartPayload>> {
    const cli = await probeAgyCli()
    if (cli.state !== 'ready' || cli.command === null) {
      return this.cliNotReadyError(cli)
    }
    return await this.loginRunner.start(cli.command)
  }

  submitLoginCode(sessionId: string, codeOrUrl: string): AntigravityResult<null> {
    return this.loginRunner.submitCode(sessionId, codeOrUrl)
  }

  cancelLogin(sessionId: string): AntigravityResult<null> {
    return this.loginRunner.cancel(sessionId)
  }

  /** 应用退出前回收在途 ACP 诊断、登录与 CLI 查询进程。 */
  shutdown(): void {
    this.acpShutdown.abort()
    this.loginRunner.shutdown()
    terminateActiveAgyCommands()
  }
}
