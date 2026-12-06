/** 模型能力契约：模型标识、摘要、agent 能力清单及其校验，以及思考档位白名单。被偏好、Pi 默认模型等契约引用。 */

import type { RuntimeError } from './status'


/** 模型的复合身份；只保存供应商和模型 ID，不携带凭据或任意启动参数。 */
export interface ModelIdentity {
  readonly provider: string
  readonly modelId: string
}

/** 可用模型的精简投影；保留模型选择与展示、Provider 状态、图片输入能力及启动前预读的思考档位。 */
export interface ModelSummary {
  readonly provider: string
  readonly id: string
  /** 模型显示名；目录未提供时为 null。 */
  readonly name: string | null
  /** 上下文窗口大小（token）；目录未提供或形状不符时为 null。 */
  readonly contextWindow: number | null
  /** 是否支持图片输入；未知时为 null。 */
  readonly imageInput: boolean | null
  /** 此候选模型支持的档位；能力未知时省略。 */
  readonly availableThinkingLevels?: readonly ThinkingLevel[]
}

/**
 * 思考程度档位：与 Pi SDK 的 `ThinkingLevel` 同集合。
 * `xhigh` 与 `max` 只在模型目录的 `thinkingLevelMap` 显式提供时可用，页面一律按能力清单的实际返回值渲染。
 */
export const THINKING_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'] as const

export type ThinkingLevel = (typeof THINKING_LEVELS)[number]

/** 档位只接受契约内取值；跨进程边界不透传任意字符串。 */
export function isThinkingLevel(value: unknown): value is ThinkingLevel {
  return typeof value === 'string' && (THINKING_LEVELS as readonly string[]).includes(value)
}

/** 按 Pi 的模型能力规则投影档位，供预读目录和运行时目录共用。 */
export function readAvailableThinkingLevels(model: {
  readonly reasoning?: unknown
  readonly thinkingLevelMap?: unknown
}): ThinkingLevel[] | undefined {
  if (typeof model.reasoning !== 'boolean') return undefined
  if (!model.reasoning) return ['off']
  const mapping = model.thinkingLevelMap
  const map = mapping !== null && typeof mapping === 'object' && !Array.isArray(mapping)
    ? mapping as Readonly<Record<string, unknown>> : {}
  return THINKING_LEVELS.filter(level => {
    const mapped = map[level]
    if (mapped === null) return false
    return (level !== 'xhigh' && level !== 'max') || mapped !== undefined
  })
}

/** 当前 Runtime 代际的可用模型；模型列表失败与空列表保持区分。 */
export interface AgentCapabilities {
  readonly runtimeId: number
  readonly models: readonly ModelSummary[]
  readonly modelsError: string | null
  /**
   * 当前会话的思考程度；会话未绑定或尚未读到时为 null。
   * 与模型绑定：切换模型后 SDK 会按模型能力重新取值，因此页面不缓存跨模型的档位。
   */
  readonly thinkingLevel: ThinkingLevel | null
  /** 当前模型实际可用的档位；无推理模型只有 `off`，页面据此决定是否渲染控件。 */
  readonly availableThinkingLevels: readonly ThinkingLevel[]
}

export type CapabilitiesResult =
  | { readonly ok: true; readonly data: AgentCapabilities }
  | { readonly ok: false; readonly error: RuntimeError }
