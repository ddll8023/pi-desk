/**
 * 自定义供应商（Pi 的 models.json）的展示状态：快照、读取、按条目保存与删除，以及内置模型的
 * 上下文窗口覆盖写入。文件读写、校验与脱敏都在主进程，这里只持有页面需要的投影与动作状态。
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  ModelsConfigError,
  ModelsConfigModelOverride,
  ModelsConfigOverlayEntry,
  ModelsConfigSnapshot
} from '../../../../shared/models-config-api'
import {
  deleteModelsConfigProvider,
  getModelsConfig,
  saveModelsConfigProvider,
  setModelsConfigOverride
} from '../services/models-config'

/** 快照读取状态；`ready` 时才可能带 `parseError`（文件存在但损坏）。 */
export type ModelsConfigView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'loading' }
  | { readonly phase: 'ready'; readonly data: ModelsConfigSnapshot }
  | { readonly phase: 'error'; readonly error: ModelsConfigError }

/** 写动作状态；失败时保留原因，成功回到 `idle`。 */
export type ModelsConfigActionView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'running' }
  | { readonly phase: 'error'; readonly error: ModelsConfigError }

export const useModelsConfigStore = defineStore('modelsConfig', () => {
  const view = ref<ModelsConfigView>({ phase: 'idle' })
  const saveView = ref<ModelsConfigActionView>({ phase: 'idle' })
  const deleteView = ref<ModelsConfigActionView>({ phase: 'idle' })
  const overrideView = ref<ModelsConfigActionView>({ phase: 'idle' })

  const displaySnapshot = ref<ModelsConfigSnapshot | null>(null)

  /** 读盘结果仍控制编辑；只有可解析的快照才替换目录展示。 */
  function applySnapshot(data: ModelsConfigSnapshot): void {
    if (data.parseError === null) displaySnapshot.value = data
    view.value = { phase: 'ready', data }
  }

  const snapshot = computed<ModelsConfigSnapshot | null>(() => {
    const current = view.value
    return current.phase === 'ready' ? current.data : null
  })
  const providers = computed(() => snapshot.value?.providers ?? [])
  const overlays = computed<readonly ModelsConfigModelOverride[]>(() => snapshot.value?.overlays ?? [])
  const overlayEntries = computed<readonly ModelsConfigOverlayEntry[]>(() => snapshot.value?.overlayEntries ?? [])
  const parseError = computed(() => snapshot.value?.parseError ?? null)
  const busy = computed(() => saveView.value.phase === 'running'
    || deleteView.value.phase === 'running'
    || overrideView.value.phase === 'running')
  /** 写动作的错误统一展示；保存、删除与覆盖共用一个入口，避免多个错误同时出现。 */
  const actionError = computed<ModelsConfigError | null>(() => {
    for (const action of [saveView.value, deleteView.value, overrideView.value]) {
      if (action.phase === 'error') return action.error
    }
    return null
  })

  /** 重新读盘；这次读取同时成为主进程后续保存的比对基线。 */
  async function refresh(): Promise<void> {
    view.value = { phase: 'loading' }
    const result = await getModelsConfig()
    if (result.ok) applySnapshot(result.data)
    else view.value = { phase: 'error', error: result.error }
  }

  /** 保存一个条目；返回是否成功，成功后用主进程确认的快照替换当前状态。 */
  async function save(providerId: string, json: string): Promise<boolean> {
    if (busy.value) return false
    saveView.value = { phase: 'running' }
    const result = await saveModelsConfigProvider(providerId, json)
    if (!result.ok) {
      saveView.value = { phase: 'error', error: result.error }
      return false
    }
    applySnapshot(result.data)
    saveView.value = { phase: 'idle' }
    return true
  }

  /** 删除一个条目；条目不存在时主进程不写文件，同样返回当前快照。 */
  async function remove(providerId: string): Promise<boolean> {
    if (busy.value) return false
    deleteView.value = { phase: 'running' }
    const result = await deleteModelsConfigProvider(providerId)
    if (!result.ok) {
      deleteView.value = { phase: 'error', error: result.error }
      return false
    }
    applySnapshot(result.data)
    deleteView.value = { phase: 'idle' }
    return true
  }

  /** 清掉写动作的错误；打开编辑器或重新读取前调用。 */
  function clearActionError(): void {
    saveView.value = { phase: 'idle' }
    deleteView.value = { phase: 'idle' }
    overrideView.value = { phase: 'idle' }
  }

  /** 写入或清除某个模型的上下文窗口覆盖；成功后用主进程确认的快照替换当前状态。 */
  async function setOverride(providerId: string, modelId: string, contextWindow: number | null): Promise<boolean> {
    if (overrideView.value.phase === 'running') return false
    overrideView.value = { phase: 'running' }
    const result = await setModelsConfigOverride(providerId, modelId, contextWindow)
    if (!result.ok) {
      overrideView.value = { phase: 'error', error: result.error }
      return false
    }
    applySnapshot(result.data)
    overrideView.value = { phase: 'idle' }
    return true
  }

  return {
    view,
    saveView,
    deleteView,
    overrideView,
    snapshot,
    displaySnapshot,
    providers,
    overlays,
    overlayEntries,
    parseError,
    busy,
    actionError,
    refresh,
    save,
    remove,
    clearActionError,
    setOverride
  }
})
