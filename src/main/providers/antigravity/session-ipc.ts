/** ACP 桌面 IPC：严格核对调用页面、命令形状与窗口所有权。 */
import type { IpcMainInvokeEvent } from 'electron'
import {
  AGY_PROBE,
  AGY_PROMPT_LIMIT,
  AGY_SESSION_COMMAND,
  AGY_SESSION_EVENT,
  AGY_USAGE,
  type AgySessionCommand
} from '../../../shared/antigravity-session-api'
import { handle, isTrustedCaller } from '../../ipc/dispatch'
import { AgySessionRuntime, agyFailure } from './session-runtime'
import { probeWindowsAgyAvailability, probeWindowsAgyUsage } from './windows-discovery'

let runtime: AgySessionRuntime | undefined
export const isAgySessionActive = (id: string): boolean => runtime?.isActive(id) ?? false
export const shutdownAgySessions = (): Promise<void> => runtime?.shutdown() ?? Promise.resolve()
const id = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value)

function parse(value: unknown): AgySessionCommand | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const input = value as Record<string, unknown>
  const keys = Object.keys(input).length
  if (input.kind === 'open' && keys >= 2 && keys <= 4 && typeof input.projectPath === 'string'
    && input.projectPath.length <= 4096 && input.projectPath.trim()) {
    const hasModel = 'modelId' in input
    const hasThinking = 'thinkingLevel' in input
    const expectedKeys = 2 + (hasModel ? 1 : 0) + (hasThinking ? 1 : 0)
    if (keys !== expectedKeys) return null
    if (hasModel && (typeof input.modelId !== 'string' || !input.modelId.trim() || input.modelId.length > 256)) {
      return null
    }
    if (hasThinking && (typeof input.thinkingLevel !== 'string' || !input.thinkingLevel.trim() || input.thinkingLevel.length > 64)) {
      return null
    }
    return {
      kind: 'open',
      projectPath: input.projectPath,
      ...(hasModel ? { modelId: (input.modelId as string).trim() } : {}),
      ...(hasThinking ? { thinkingLevel: (input.thinkingLevel as string).trim() } : {})
    }
  }
  if (!id(input.sessionId)) return null
  if (input.kind === 'prompt' && keys === 3 && typeof input.text === 'string' && input.text.trim() && input.text.length <= AGY_PROMPT_LIMIT) {
    return { kind: 'prompt', sessionId: input.sessionId, text: input.text }
  }
  if (input.kind === 'set-model' && keys === 3 && typeof input.modelId === 'string' && input.modelId.trim() && input.modelId.length <= 256) {
    return { kind: 'set-model', sessionId: input.sessionId, modelId: input.modelId.trim() }
  }
  if (input.kind === 'set-thinking' && keys === 3 && typeof input.thinkingLevel === 'string'
    && input.thinkingLevel.trim() && input.thinkingLevel.length <= 64) {
    return { kind: 'set-thinking', sessionId: input.sessionId, thinkingLevel: input.thinkingLevel.trim() }
  }
  if (input.kind === 'approve' && keys === 4 && id(input.approvalId) && typeof input.allow === 'boolean') {
    return { kind: 'approve', sessionId: input.sessionId, approvalId: input.approvalId, allow: input.allow }
  }
  if ((input.kind === 'close' || input.kind === 'stop') && keys === 2) return { kind: input.kind, sessionId: input.sessionId }
  return null
}

/** 同一窗口的刷新与销毁均使旧页面的会话和审批失效。 */
export function registerAgySessionHandlers(pageUrl: string, service: AgySessionRuntime): void {
  if (process.platform !== 'win32') return
  runtime = service
  handle(AGY_PROBE, (event: IpcMainInvokeEvent, ...args: unknown[]) => {
    if (!isTrustedCaller(event, pageUrl)) {
      return { status: 'probe-failed', message: '不允许此页面调用桌面接口。', models: [] }
    }
    const force = args.length === 1 && args[0] === true
    return probeWindowsAgyAvailability(force)
  })
  handle(AGY_USAGE, (event: IpcMainInvokeEvent, ...args: unknown[]) => {
    if (!isTrustedCaller(event, pageUrl)) {
      return { ok: false, code: 'probe-failed', message: '不允许此页面调用桌面接口。' }
    }
    const force = args.length === 1 && args[0] === true
    return probeWindowsAgyUsage(force)
  })
  const watched = new WeakSet<IpcMainInvokeEvent['sender']>()
  handle(AGY_SESSION_COMMAND, (event: IpcMainInvokeEvent, ...args: unknown[]) => {
    if (!isTrustedCaller(event, pageUrl)) return agyFailure('不允许此页面调用桌面接口。')
    const command = args.length === 1 ? parse(args[0]) : null
    if (!command) return agyFailure('Antigravity 会话请求无效。')
    const sender = event.sender
    const owner = sender.id
    switch (command.kind) {
      case 'open': {
        if (!watched.has(sender)) {
          watched.add(sender)
          sender.once('destroyed', () => service.closeOwner(owner))
          sender.on('did-start-navigation', event => {
            if (event.isMainFrame && !event.isSameDocument) service.closeOwner(owner)
          })
          sender.on('render-process-gone', () => service.closeOwner(owner))
        }
        const frame = event.senderFrame
        return service.open({ id: owner, send: payload => {
          if (!frame || frame.detached || sender.isDestroyed()) return
          try { frame.send(AGY_SESSION_EVENT, payload) } catch { /* 页面已离开，关闭链负责撤销审批。 */ }
        } }, command.projectPath, command.modelId, command.thinkingLevel)
      }
      case 'prompt': return service.prompt(owner, command.sessionId, command.text)
      case 'set-model': return service.setModel(owner, command.sessionId, command.modelId)
      case 'set-thinking': return service.setThinking(owner, command.sessionId, command.thinkingLevel)
      case 'approve': return service.respond(owner, command.sessionId, command.approvalId, command.allow)
      case 'stop': return service.stop(owner, command.sessionId)
      case 'close': return service.close(owner, command.sessionId)
    }
  })
}
