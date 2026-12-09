/** Windows 隔离登录：仅转交授权链接和临时代码，登录状态由独立只读探测给出。 */
import { StringDecoder } from 'node:string_decoder'
import { launchWindowsAgy } from './windows-runtime'

export type WindowsAgyAuthState = 'signed-in' | 'not-signed-in' | 'unavailable' | 'cancelled'

/** 使用容器内凭据查询状态，不返回额度、账号信息或 CLI 原始输出。 */
export async function readWindowsAgyAuth(cliPath: string, signal?: AbortSignal): Promise<WindowsAgyAuthState> {
  const timeout = AbortSignal.timeout(15_000)
  const child = await launchWindowsAgy(cliPath, signal ? AbortSignal.any([signal, timeout]) : timeout, 'auth-status')
  if (!child.ok) return signal?.aborted ? 'cancelled' : 'unavailable'
  const stdout: Buffer[] = []
  const stderr: Buffer[] = []
  let size = 0
  child.stdout.on('data', (chunk: Buffer) => collect(stdout, chunk))
  child.stderr.on('data', (chunk: Buffer) => collect(stderr, chunk))
  function collect(target: Buffer[], chunk: Buffer): void {
    size += chunk.length
    if (size > 256 * 1024) child.stop()
    else target.push(chunk)
  }
  const code = await child.exited
  if (signal?.aborted) return 'cancelled'
  if (timeout.aborted || size > 256 * 1024) return 'unavailable'
  const output = Buffer.concat(stdout).toString('utf8')
  if (/authentication required|not logged in|not authenticated|login required/i.test(`${output}\n${Buffer.concat(stderr)}`)) {
    return 'not-signed-in'
  }
  if (code !== 0) return 'unavailable'
  try {
    const payload = JSON.parse(output.slice(output.indexOf('{'), output.lastIndexOf('}') + 1))
    return payload?.status === 'SUCCESS' && Array.isArray(payload.command?.data?.groups) ? 'signed-in' : 'unavailable'
  } catch {
    return 'unavailable'
  }
}

/** 只转交可信宿主明确允许的 HTTPS origin；不改写链接、不自动导航、不转发原始日志。 */
export async function startWindowsAgyLogin(
  cliPath: string, onAuthUrl: (url: string) => void, allowedAuthOrigins: readonly string[], signal?: AbortSignal
) {
  const trustedOrigins = new Set(allowedAuthOrigins)
  const cancel = new AbortController()
  const timeout = AbortSignal.timeout(5 * 60_000)
  const operation = AbortSignal.any(signal ? [signal, cancel.signal, timeout] : [cancel.signal, timeout])
  const child = await launchWindowsAgy(cliPath, operation, 'login')
  if (!child.ok) return child
  let submitted = false
  let ended = false
  let lastUrl = ''
  for (const stream of [child.stdout, child.stderr]) {
    const decoder = new StringDecoder('utf8')
    let buffer = ''
    const emit = (line: string): void => {
      if (operation.aborted || submitted) return
      const candidate = /https:\/\/[^\s"'<>`]+/i.exec(line)?.[0]?.replace(/[),.;!?]+$/, '')
      if (!candidate || candidate.length > 8192) return
      let url: URL
      try { url = new URL(candidate) } catch { return }
      if (url.protocol !== 'https:' || url.username || url.password || !trustedOrigins.has(url.origin) ||
        url.href === lastUrl) return
      lastUrl = url.href
      try { onAuthUrl(candidate) } catch { cancel.abort() }
    }
    stream.on('data', (chunk: Buffer) => {
      buffer += decoder.write(chunk)
      if (buffer.length > 64 * 1024) { cancel.abort(); return }
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) emit(line)
    })
    stream.once('end', () => emit(buffer + decoder.end()))
  }
  const result = child.exited.then(async (code): Promise<WindowsAgyAuthState> => {
    ended = true
    if (cancel.signal.aborted || signal?.aborted) return 'cancelled'
    if (timeout.aborted || code !== 0) return 'unavailable'
    return readWindowsAgyAuth(cliPath, operation)
  })
  return {
    ok: true as const,
    submitCode(value: string): boolean {
      if (ended || submitted || operation.aborted || /[\x00-\x1f\x7f]/.test(value)) return false
      const code = value.trim()
      if (!code || code.length > 8192 || child.stdin.destroyed || !child.stdin.writable) return false
      submitted = true
      child.stdin.write(`${code}\n`, (error) => { if (error) cancel.abort() })
      return true
    },
    cancel: () => cancel.abort(),
    result
  }
}
