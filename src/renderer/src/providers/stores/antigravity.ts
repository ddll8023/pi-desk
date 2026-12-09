/** Antigravity ACP 本机就绪状态、模型与思考档位清单及账户额度：受能力插件停用快照门控，不猜测能力列表。 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  AgyAvailability,
  AgyModelSummary,
  AgyThinkingOption,
  AgyUsageSnapshot
} from '../../../../shared/antigravity-session-api'
import { usePluginsStore } from '../../shell/stores/plugins'

export const useAntigravityStore = defineStore('antigravity', () => {
  const pluginsStore = usePluginsStore()
  const availability = ref<AgyAvailability | null>(null)
  const loading = ref(false)
  const usage = ref<AgyUsageSnapshot | null>(null)
  const usageLoading = ref(false)
  const usageError = ref<string | null>(null)
  let requestSeq = 0
  let usageRequestSeq = 0

  /** 本次启动是否装配了 Antigravity 插件（包含平台与停用门控）。 */
  const enabled = computed(() => pluginsStore.ready && !pluginsStore.isDisabled('antigravity'))

  const models = computed<readonly AgyModelSummary[]>(() =>
    enabled.value && availability.value?.status === 'ready' ? availability.value.models : []
  )

  const defaultModelId = computed<string | null>(() =>
    enabled.value && availability.value?.status === 'ready' ? availability.value.defaultModelId ?? null : null
  )

  const thinkingLevels = computed<readonly AgyThinkingOption[]>(() =>
    enabled.value && availability.value?.status === 'ready' ? availability.value.thinkingLevels ?? [] : []
  )

  const defaultThinkingLevel = computed<string | null>(() =>
    enabled.value && availability.value?.status === 'ready' ? availability.value.defaultThinkingLevel ?? null : null
  )

  const ready = computed(() => enabled.value && availability.value?.status === 'ready')

  /** 查询本机 Antigravity CLI 就绪状态；停用或未桥接时不发起 IPC。 */
  async function refresh(force = false): Promise<void> {
    await pluginsStore.initialize()
    if (pluginsStore.isDisabled('antigravity')) {
      availability.value = { status: 'disabled', message: 'Antigravity 插件已停用或当前平台不支持。', models: [] }
      return
    }
    const bridge = window.desktop
    if (!bridge || typeof bridge.agyProbe !== 'function') {
      availability.value = { status: 'unsupported-platform', message: '当前环境未提供 Antigravity 探测接口。', models: [] }
      return
    }
    if (!force && availability.value !== null && availability.value.status !== 'probe-failed') return
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await bridge.agyProbe(force)
      if (seq !== requestSeq) return
      availability.value = result
    } catch {
      if (seq !== requestSeq) return
      availability.value = { status: 'probe-failed', message: '无法读取 Antigravity 就绪状态，请重试。', models: [] }
    } finally {
      if (seq === requestSeq) loading.value = false
    }
  }

  /** 读取本机 Antigravity 账户额度；停用、未安装或未登录时不写入错误提示。 */
  async function refreshUsage(force = false): Promise<void> {
    await pluginsStore.initialize()
    if (pluginsStore.isDisabled('antigravity')) {
      usage.value = null
      usageError.value = null
      return
    }
    const bridge = window.desktop
    if (!bridge || typeof bridge.agyUsage !== 'function') {
      usage.value = null
      usageError.value = null
      return
    }
    if (!force && usage.value !== null && Date.now() - usage.value.fetchedAt < 60_000) return
    const seq = ++usageRequestSeq
    usageLoading.value = true
    usageError.value = null
    try {
      const result = await bridge.agyUsage(force)
      if (seq !== usageRequestSeq) return
      if (result.ok) {
        usage.value = result.data
      } else {
        usage.value = null
        usageError.value = result.code === 'probe-failed' ? result.message : null
      }
    } catch {
      if (seq !== usageRequestSeq) return
      usage.value = null
      usageError.value = '无法读取 Antigravity 额度，请重试。'
    } finally {
      if (seq === usageRequestSeq) usageLoading.value = false
    }
  }

  return {
    availability,
    enabled,
    loading,
    models,
    defaultModelId,
    thinkingLevels,
    defaultThinkingLevel,
    ready,
    refresh,
    usage,
    usageLoading,
    usageError,
    refreshUsage
  }
})
