/** 将单条草稿放入一次性 Pi 目录；不复制信任、登录记录，不转发命令行、日志或原始错误。 */
import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { McpAddRequest, McpDraftReport, McpInspection } from '../../shared/runtime-api'

import { classifyMcpError, mcpSensitivity } from './mcp-sensitive'

/** 目录只含本次草稿与 Pi 自建的临时运行文件；进程结束后再清理。 */
export async function inspectDraft(
  server: McpAddRequest,
  project: string,
  run: (directory: string) => Promise<Omit<McpInspection, 'inspectedAt'> | null>
): Promise<McpDraftReport> {
  const started = performance.now()
  const report = (state: McpDraftReport['state'], message: string, tools: readonly string[] = []): McpDraftReport => ({
    state, message, tools, elapsedMs: Math.round(performance.now() - started)
  })
  const t = server.transport
  const values = t.kind === 'http' ? { ...t.headers } : { ...t.env }
  if (t.kind === 'http' && t.bearerTokenEnvVar) values.Authorization = 'Bearer ${' + t.bearerTokenEnvVar + '}'
  const sensitive = mcpSensitivity(t)
  if (sensitive.dynamic) return report('invalid', '检查不执行请求头或环境变量中的动态命令。')
  if (sensitive.missing) return report('missing-env', '未找到环境变量 ' + sensitive.missing + '，请检查桌面应用的启动环境。')
  if (t.kind === 'stdio' && t.cwd) {
    const home = t.cwd === '~' || t.cwd.startsWith('~/') || (process.platform === 'win32' && t.cwd.startsWith('~\\'))
    const path = home ? join(homedir(), t.cwd.slice(2)) : resolve(project, t.cwd)
    try {
      if (!(await stat(path)).isDirectory()) return report('missing-directory', '工作目录不是文件夹。')
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === 'ENOENT'
        ? report('missing-directory', '工作目录不存在。') : report('failed', '无法访问工作目录。')
    }
  }
  const config = t.kind === 'stdio'
    ? { command: t.command, args: t.args, cwd: t.cwd ?? undefined, env: values }
    : { url: t.url, headers: values, oauth: t.oauth ?? undefined }
  const directory = await mkdtemp(join(tmpdir(), 'pi-desk-mcp-'))
  try {
    const entry = { ...config, exposure: server.exposure ?? undefined, description: server.description ?? undefined }
    await writeFile(join(directory, 'mcp.json'), JSON.stringify({ mcpServers: { [server.name]: entry } }), { flag: 'wx', mode: 0o600 })
    const result = await run(directory)
    const row = result?.servers[0]
    if (!result || result.configErrors.length || result.servers.length !== 1 || !row || row.name !== server.name || row.scope !== 'global') {
      return report('invalid', 'Pi 未能读取单条服务器配置，请检查字段格式。')
    }
    if (row.state === 'connected') {
      return report('connected', '连接成功', sensitive.safeTools(row.tools))
    }
    if (row.state === 'needs-auth') return report('needs-auth', '独立检查未使用已有登录凭据。保存后可在会话中登录。')
    return report(...classifyMcpError(row.error ?? ''))
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 3 })
  }
}
