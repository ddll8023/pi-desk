/**
 * 模型思考默认值与压缩预算：读取 Pi `settings.json` 里的全局预留值与逐模型覆盖，串行写入单个模型的预留值。
 * 上下文窗口覆盖由 models-config store 负责；两者共同构成设置页的模型参数区块，不互相写入对方的文件。
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { PiCompactionModelOverride, PiModelThinkingRequest, PiModelThinkingSnapshot } from '../../../../shared/pi-settings-api'
import { getPiCompaction, setPiCompaction, getPiModelThinking, setPiModelThinking } from '../services/pi-settings'

/** Pi 未配置全局预留时使用的内置默认值；界面据此显示继承值换算出的实际触发比例。 */
export const PI_DEFAULT_COMPACTION_RESERVE_TOKENS = 16384

export type ModelTuningView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'loading' }
  | { readonly phase: 'ready' }
  | { readonly phase: 'error'; readonly message: string }

export const THINKING_LABELS = {
  off: '关闭', minimal: '最小', low: '低', medium: '中', high: '高', xhigh: '极高', max: '最大'
} as const

export const useModelTuningStore = defineStore('modelTuning', () => {
  const thinkingView = ref<ModelTuningView>({ phase: 'idle' })
  const thinkingDefaults = ref<PiModelThinkingSnapshot>({})
  const thinkingSaving = ref(false)
  const thinkingSaveError = ref<string | null>(null)

  async function refreshThinking(): Promise<void> {
    if (thinkingSaving.value || thinkingView.value.phase === 'loading') return
    thinkingView.value = { phase: 'loading' }
    const result = await getPiModelThinking()
    if (result.ok) thinkingDefaults.value = result.data
    thinkingView.value = result.ok ? { phase: 'ready' } : { phase: 'error', message: result.error.message }
  }

  async function saveThinking(request: PiModelThinkingRequest): Promise<void> {
    if (thinkingSaving.value || thinkingView.value.phase !== 'ready') return
    thinkingSaving.value = true
    thinkingSaveError.value = null
    const result = await setPiModelThinking(request)
    if (result.ok) thinkingDefaults.value = result.data
    else thinkingSaveError.value = result.error.message
    thinkingSaving.value = false
  }
  const view = ref<ModelTuningView>({ phase: 'idle' })
  /** settings.json 的全局 `compaction.reserveTokens`；null 表示继承 Pi 内置默认。 */
  const globalReserveTokens = ref<number | null>(null)
  const overrides = ref<readonly PiCompactionModelOverride[]>([])
  const saving = ref(false)
  const saveError = ref<string | null>(null)

  const overrideByKey = computed<ReadonlyMap<string, number>>(() => {
    const map = new Map<string, number>()
    for (const item of overrides.value) map.set(`${item.provider}/${item.modelId}`, item.reserveTokens)
    return map
  })

  /** 该模型自己的覆盖值；null 表示没有覆盖、继承全局。 */
  function reserveFor(provider: string, modelId: string): number | null {
    return overrideByKey.value.get(`${provider}/${modelId}`) ?? null
  }

  /** 该模型实际生效的预留值：覆盖 → 全局 → Pi 内置默认。 */
  function effectiveReserveFor(provider: string, modelId: string): number {
    return reserveFor(provider, modelId) ?? globalReserveTokens.value ?? PI_DEFAULT_COMPACTION_RESERVE_TOKENS
  }

  async function refresh(): Promise<void> {
    view.value = { phase: 'loading' }
    const result = await getPiCompaction()
    if (!result.ok) {
      view.value = { phase: 'error', message: result.error.message }
      return
    }
    globalReserveTokens.value = result.data.reserveTokens
    overrides.value = result.data.modelOverrides
    view.value = { phase: 'ready' }
  }

  /** 写入或清除某个模型的预留值；串行执行，避免并发写入互相覆盖。 */
  async function saveReserve(provider: string, modelId: string, reserveTokens: number | null): Promise<boolean> {
    if (saving.value) return false
    saving.value = true
    saveError.value = null
    const result = await setPiCompaction(provider, modelId, reserveTokens)
    saving.value = false
    if (!result.ok) {
      saveError.value = result.error.message
      return false
    }
    globalReserveTokens.value = result.data.reserveTokens
    overrides.value = result.data.modelOverrides
    view.value = { phase: 'ready' }
    return true
  }

  return {
    thinkingView, thinkingDefaults, thinkingSaving, thinkingSaveError, refreshThinking, saveThinking,
    view,
    globalReserveTokens,
    overrides,
    saving,
    saveError,
    reserveFor,
    effectiveReserveFor,
    refresh,
    saveReserve
  }
})
