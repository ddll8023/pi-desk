/**
 * OpenAI Codex Responses 提示前缀缓存适配：把大段系统提示从顶层 `instructions` 迁入 `input` 首条消息。
 *
 * `openai-codex-responses` 默认将首条 `system` 消息从 `input` 剥离并放进顶层 `instructions`；
 * 在 `gpt-6.2-sol` 等后端上，顶层 `instructions` 不参与提示缓存而 `input` 正常命中，导致每步固定重算。
 * 通过 `before_provider_request` 改写为最小 `instructions` 占位 + `input[0]`，在 `onPayload` 阶段生效，
 * 早于 WebSocket `previous_response_id` 增量差分计算，因此不破坏增量续传且无需改动第三方包源码。
 */
import type { ExtensionFactory } from '@earendil-works/pi-coding-agent'

/** 内联扩展名：与会话运行时其他内置扩展对齐，便于诊断区分。 */
export const CODEX_INSTRUCTIONS_CACHE_EXTENSION_NAME = 'codex-instructions-cache'
/** 与 `openai-codex-responses` 保持一致的非空占位文案，避免上游拒绝空 `instructions`。 */
export const DEFAULT_CODEX_INSTRUCTIONS = 'You are a helpful assistant.'

export interface CodexModelLike {
  readonly api?: unknown
  readonly reasoning?: unknown
  readonly compat?: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function instructionRoleFor(model: CodexModelLike): 'developer' | 'system' {
  // 对齐 `openai-responses-shared`：推理模型默认用 `developer`，显式关闭时退回 `system`。
  const supportsDeveloperRole = isRecord(model.compat) && 'supportsDeveloperRole' in model.compat
    ? model.compat.supportsDeveloperRole !== false
    : true
  return model.reasoning === true && supportsDeveloperRole ? 'developer' : 'system'
}

/**
 * 将 `openai-codex-responses` 载荷里的顶层 `instructions` 迁入 `input` 首项；
 * 不满足条件时返回原载荷，不原地修改传入对象。
 */
export function rewriteCodexInstructionsPayload(payload: unknown, model: CodexModelLike | undefined): unknown {
  if (model?.api !== 'openai-codex-responses') return payload
  if (!isRecord(payload)) return payload
  if (payload.store !== false || !Array.isArray(payload.input)) return payload
  const instructions = payload.instructions
  if (typeof instructions !== 'string' || instructions.trim() === '' || instructions === DEFAULT_CODEX_INSTRUCTIONS) {
    return payload
  }
  const role = instructionRoleFor(model)
  return {
    ...payload,
    instructions: DEFAULT_CODEX_INSTRUCTIONS,
    input: [{ role, content: instructions }, ...payload.input]
  }
}

/** 在 `before_provider_request` 中统一迁入 `instructions`，供支持 `input` 前缀缓存的上游命中。 */
export function createCodexInstructionsCacheExtension(): ExtensionFactory {
  return pi => {
    pi.on('before_provider_request', (event, ctx) => rewriteCodexInstructionsPayload(event.payload, ctx.model))
  }
}
