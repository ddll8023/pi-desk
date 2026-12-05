/**
 * `codex-instructions-cache` 载荷改写单元测试：验证载荷转换与增量续传前提，不发起网络请求。
 *
 * 运行：`npm test`（Node 内置测试运行器）。
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_CODEX_INSTRUCTIONS,
  rewriteCodexInstructionsPayload
} from './codex-instructions-cache'

const CODEX_REASONING_MODEL = {
  api: 'openai-codex-responses',
  reasoning: true,
  compat: { supportsDeveloperRole: true }
}

test('将 openai-codex-responses 的系统提示迁入 input 首条 developer 消息并保留原输入顺序', () => {
  const originalInput = [{ role: 'user', content: [{ type: 'input_text', text: 'hello' }] }]
  const original = {
    model: 'gpt-6.2-sol',
    store: false,
    stream: true,
    instructions: 'system prompt body',
    input: originalInput,
    prompt_cache_key: 'session-1'
  }

  const rewritten = rewriteCodexInstructionsPayload(original, CODEX_REASONING_MODEL) as Record<string, unknown>

  assert.notEqual(rewritten, original)
  assert.equal(original.instructions, 'system prompt body')
  assert.equal(original.input.length, 1)
  assert.equal(rewritten.instructions, DEFAULT_CODEX_INSTRUCTIONS)
  assert.deepEqual(rewritten.input, [
    { role: 'developer', content: 'system prompt body' },
    ...originalInput
  ])
})

test('非推理或关闭 supportsDeveloperRole 的 codex 模型使用 system 角色', () => {
  const nonReasoning = rewriteCodexInstructionsPayload(
    { store: false, instructions: 'sys', input: [] },
    { api: 'openai-codex-responses', reasoning: false }
  ) as Record<string, unknown>
  assert.deepEqual(nonReasoning.input, [{ role: 'system', content: 'sys' }])

  const disabledDevRole = rewriteCodexInstructionsPayload(
    { store: false, instructions: 'sys', input: [] },
    { api: 'openai-codex-responses', reasoning: true, compat: { supportsDeveloperRole: false } }
  ) as Record<string, unknown>
  assert.deepEqual(disabledDevRole.input, [{ role: 'system', content: 'sys' }])
})

test('默认占位串、空白 instructions、非 codex 模型或异常载荷原样透传', () => {
  const placeholder = { store: false, instructions: DEFAULT_CODEX_INSTRUCTIONS, input: [] }
  assert.equal(rewriteCodexInstructionsPayload(placeholder, CODEX_REASONING_MODEL), placeholder)

  const blank = { store: false, instructions: '   ', input: [] }
  assert.equal(rewriteCodexInstructionsPayload(blank, CODEX_REASONING_MODEL), blank)

  const nonCodex = { store: false, instructions: 'sys', input: [] }
  assert.equal(
    rewriteCodexInstructionsPayload(nonCodex, { api: 'openai-responses', reasoning: true }),
    nonCodex
  )

  const storeTrue = { store: true, instructions: 'sys', input: [] }
  assert.equal(rewriteCodexInstructionsPayload(storeTrue, CODEX_REASONING_MODEL), storeTrue)

  assert.equal(rewriteCodexInstructionsPayload(null, CODEX_REASONING_MODEL), null)
})

test('多轮递增上下文改写后保持一致前缀，满足 WebSocket 增量差分前提', () => {
  const turn1 = rewriteCodexInstructionsPayload(
    {
      model: 'gpt-6.2-sol',
      store: false,
      instructions: 'stable system prompt',
      input: [{ role: 'user', content: 'q1' }]
    },
    CODEX_REASONING_MODEL
  ) as { instructions: string; input: unknown[] }

  const turn2 = rewriteCodexInstructionsPayload(
    {
      model: 'gpt-6.2-sol',
      store: false,
      instructions: 'stable system prompt',
      input: [
        { role: 'user', content: 'q1' },
        { type: 'message', role: 'assistant', content: 'a1' },
        { role: 'user', content: 'q2' }
      ]
    },
    CODEX_REASONING_MODEL
  ) as { instructions: string; input: unknown[] }

  assert.equal(turn1.instructions, turn2.instructions)
  assert.deepEqual(turn2.input.slice(0, turn1.input.length), turn1.input)
})
