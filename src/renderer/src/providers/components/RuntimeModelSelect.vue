<!-- 输入坞内的模型胶囊：普通空标签与 `/new` 草稿使用模型目录预读，不把旧实例的模型用作新会话模型；未选项目时预读全局目录。
     草稿选择只用于首发并以「待应用」展示，绑定后仍可更正尚未发送的首发选择；历史阅读态没有可操作 Runtime，点击模型会先激活该会话、就绪后按所选模型切换，未就绪期间保留待应用状态。通常切换只作用于当前会话，只有候选项里的「设为默认」才写 Pi 默认模型（settings.json）。候选项排除设置中隐藏的模型。
     新会话草稿在平台与插件可用时附加 Antigravity 分组，展示真实发现的模型或未就绪状态，不静默切回 Pi。 -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { AgyAvailabilityStatus } from '../../../../shared/antigravity-session-api'
import { useAntigravityStore } from '../stores/antigravity'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from '../../sessions/stores/runtime'
import { runtimeStageText } from '../../sessions/runtime-stage-text'
import { useSessionStore } from '../../sessions/stores/session'
import { useSessionViewStore } from '../../sessions/stores/session-view'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'

const props = withDefaults(defineProps<{
  /** 按新草稿展示默认模型，不把旧 Runtime 的绑定当作当前操作目标。 */
  readonly newConversation?: boolean
  /** 旧实例结束或新绑定确认期间，禁止改选与手动刷新。 */
  readonly resetting?: boolean
}>(), { newConversation: false, resetting: false })

const runtimeStore = useRuntimeStore()
const antigravityStore = useAntigravityStore()
const sessionStore = useSessionStore()
const sessionViewStore = useSessionViewStore()
const projectStore = useProjectStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const {
  view, capabilitiesView, modelSwitchView, promptView,
  modelPreviewView, piDefaultModelView, piDefaultModelLoaded, piDefaultModel,
  availableModels, visibleModels: runtimeVisibleModels, hiddenModels
} = storeToRefs(runtimeStore)
const {
  availability: agyAvailability,
  enabled: agyEnabled,
  loading: agyLoading,
  models: agyModels,
  ready: agyReady
} = storeToRefs(antigravityStore)
const agySelected = computed(() => props.newConversation && sessionViewStore.currentFirstSelection?.runtime === 'antigravity')
const AGY_STATUS_VALUE = '__agy__:status'
const AGY_LOADING_VALUE = '__agy__:loading'

function agyStatusLabel(status: AgyAvailabilityStatus | undefined): string {
  switch (status) {
    case 'not-installed': return 'Antigravity 未安装'
    case 'incompatible-version': return 'Antigravity 版本不兼容'
    case 'authentication-required': return 'Antigravity 需要登录'
    case 'probe-failed': return 'Antigravity 探测失败'
    case 'unsupported-platform': return 'Antigravity 当前平台不支持'
    case 'disabled': return 'Antigravity 已停用'
    default: return 'Antigravity 未就绪'
  }
}

onMounted(() => {
  if (props.newConversation) void antigravityStore.refresh()
})
watch(() => props.newConversation, (isNew) => {
  if (isNew) void antigravityStore.refresh()
})
const ready = computed(() => !props.newConversation && view.value.phase === 'ready')
const canPrepare = computed(() => (
  props.newConversation || view.value.phase === 'idle' || view.value.phase === 'closed' || view.value.phase === 'failed'
))
/** 正在阅读会话历史（日志占位，未绑定可操作 Runtime）：点击模型需要先激活该会话。 */
const readingHistory = computed(() => runtimeStore.logSessionId !== null)

/** 阅读态点击后待切换的身份；会话激活到就绪时按该身份切换，不让选择只停在界面上。 */
type PendingSwitch = {
  readonly provider: string
  readonly modelId: string
  readonly sessionId: string
  readonly projectPath: string
  readonly tabKey: string
}
const pendingSwitch = ref<PendingSwitch | null>(null)
let pendingTimer: ReturnType<typeof setTimeout> | null = null

/** 取消等待会话就绪的兜底计时。 */
function clearPendingTimer(): void {
  if (pendingTimer === null) return
  clearTimeout(pendingTimer)
  pendingTimer = null
}
const info = computed(() => ready.value && view.value.phase === 'ready' ? view.value.snapshot.info : null)
const preview = computed(() => canPrepare.value && modelPreviewView.value.phase === 'ready'
  && modelPreviewView.value.data.projectPath === (projectStore.currentProject?.path ?? null)
  ? modelPreviewView.value.data : null)
const models = computed(() => props.newConversation ? preview.value?.models ?? [] : availableModels.value)
const visibleModels = computed(() => props.newConversation
  ? models.value.filter(model => !hiddenModels.value.some(hidden => hidden.provider === model.provider && hidden.modelId === model.id))
  : runtimeVisibleModels.value)
/** 全部候选都被隐藏；用于区分空态文案。 */
const allModelsHidden = computed(() => models.value.length > 0 && visibleModels.value.length === 0)
const identity = computed(() => {
  if (ready.value) {
    return info.value?.modelProvider && info.value.modelId
      ? { provider: info.value.modelProvider, modelId: info.value.modelId } : null
  }
  // 未就绪时：优先展示当前草稿所选模型；未选时展示 Pi 默认；再未设置时退回 Pi 自动选择的结果，仅作展示。
  return sessionViewStore.currentFirstSelection?.model
    ?? (canPrepare.value ? piDefaultModel.value ?? preview.value?.defaultModel ?? null : null)
})

/** 用元组编码复合身份，避免供应商和模型名称含分隔符时串选。 */
function modelKey(provider: string, id: string): string {
  return JSON.stringify([provider, id])
}

/** 供应商首字母作徽标，缺少身份时不显示。 */
function providerBadge(provider: string): string {
  return ([...provider.trim()][0] ?? '').toLocaleUpperCase()
}

/** 上下文窗口缩写；缺失或过小不显示。 */
function formatContextWindow(value: number | null): string | undefined {
  if (value === null || value < 1000) return undefined
  if (value % 1_000_000 === 0) return `${value / 1_000_000}M 上下文`
  return `${Math.round(value / 1000)}K 上下文`
}

const currentKey = computed(() => {
  if (canPrepare.value) {
    // 读取中或读取失败时不匹配任何选项，让触发键直接显示进度或错误文案。
    if (modelPreviewView.value.phase === 'loading'
      || (error.value !== null && error.value !== unavailableChoice.value)) return ''
    if (!piDefaultModelLoaded.value) return ''
  }
  return identity.value ? modelKey(identity.value.provider, identity.value.modelId) : ''
})
const firstModelSelection = computed(() => ready.value ? sessionViewStore.currentFirstSelection?.model ?? null : null)
const optionKey = computed(() => {
  if (agySelected.value && sessionViewStore.currentFirstSelection?.model === null) return AGY_STATUS_VALUE
  const selection = firstModelSelection.value
  return selection === null ? currentKey.value : modelKey(selection.provider, selection.modelId)
})
const pendingModel = computed(() => optionKey.value !== currentKey.value ? firstModelSelection.value : null)
const currentModel = computed(() => models.value.find(model => (
  model.provider === identity.value?.provider && model.id === identity.value?.modelId
)) ?? null)
const currentLabel = computed(() => {
  if (agySelected.value) {
    const selectedModel = sessionViewStore.currentFirstSelection?.model
    if (selectedModel !== null && selectedModel !== undefined) {
      return agyModels.value.find(model => model.id === selectedModel.modelId)?.name ?? selectedModel.modelId
    }
    return agyStatusLabel(agyAvailability.value?.status)
  }
  const pending = pendingSwitch.value
  if (pending !== null) {
    const name = models.value.find(model => model.provider === pending.provider && model.id === pending.modelId)?.name ?? pending.modelId
    return `待应用：${name} · 当前：历史记录`
  }
  if (!ready.value && !readingHistory.value) {
    const draft = sessionViewStore.currentFirstSelection?.model
    if (draft !== undefined && draft !== null) {
      const draftName = models.value.find(model => model.provider === draft.provider && model.id === draft.modelId)?.name ?? draft.modelId
      const fallback = piDefaultModel.value ?? preview.value?.defaultModel ?? null
      const fallbackName = fallback === null ? '未选择模型'
        : models.value.find(model => model.provider === fallback.provider && model.id === fallback.modelId)?.name ?? fallback.modelId
      return `待应用：${draftName} · 当前：${fallbackName}`
    }
  }
  if (!props.newConversation && view.value.phase === 'starting') {
    // 与状态胶囊、空态、输入坞同一份阶段映射。
    return runtimeStageText(view.value.startupStage).title
  }
  if (!props.newConversation && view.value.phase === 'stopping') return 'Pi 关闭中'
  if (error.value !== null) {
    // 已保存选择只是不可用时不改写触发键文案，仍展示当前选择，错误由 title 与读屏提示传达。
    if (error.value !== unavailableChoice.value) {
      return ready.value && modelSwitchView.value.phase === 'error'
        ? '模型切换失败' : '模型读取失败'
    }
  }
  if (canPrepare.value && !piDefaultModelLoaded.value) return '正在读取默认模型…'
  if (canPrepare.value && modelPreviewView.value.phase === 'loading') return '正在读取模型…'
  return currentModel.value?.name ?? identity.value?.modelId ?? '未选择模型'
})
const currentIdentity = computed(() => identity.value
  ? `${identity.value.provider} / ${identity.value.modelId}` : currentLabel.value)
const pendingLabel = computed(() => {
  const selection = pendingModel.value
  if (selection === null) return undefined
  const target = models.value.find(model => model.provider === selection.provider && model.id === selection.modelId)
  const targetName = target?.name ?? selection.modelId
  const currentName = currentModel.value?.name ?? identity.value?.modelId
  // 同名时用完整身份区分两个模型；候选尚未返回也能展示明确的待应用值。
  if (targetName === currentName) {
    return `待应用：${selection.provider} / ${selection.modelId} · 当前：${currentIdentity.value}`
  }
  return `待应用：${targetName} · 当前：${currentName ?? '未知'}`
})
const triggerProvider = computed(() => pendingModel.value?.provider ?? (currentKey.value ? identity.value?.provider : undefined))
const accessibilityLabel = computed(() => pendingLabel.value === undefined
  ? `${ready.value ? '当前会话模型' : '新会话模型'}：${currentIdentity.value}`
  : `会话模型：${pendingLabel.value}`)
/** 无论会话是否就绪均可写 Pi 默认模型（只影响新建会话）。 */
const canSetDefault = computed(() => piDefaultModelLoaded.value
  && piDefaultModelView.value.phase !== 'saving')
const groups = computed(() => {
  type Option = {
    value: string
    label: string
    badge?: string | undefined
    description?: string | undefined
    tag?: string | undefined
    action?: { label: string; shortcut?: string | undefined } | undefined
  }
  const providers = new Map<string, Option[]>()
  const piDefault = piDefaultModel.value
  for (const model of visibleModels.value) {
    const options = providers.get(model.provider) ?? []
    // 标出当前 Pi 默认：Runtime 就绪时勾选的是当前会话模型，第二行仍能区分出默认项。
    const isDefault = piDefault !== null
      && piDefault.provider === model.provider && piDefault.modelId === model.id
    const context = formatContextWindow(model.contextWindow)
    options.push({
      value: modelKey(model.provider, model.id),
      label: model.name ?? model.id,
      badge: providerBadge(model.provider),
      description: isDefault
        ? (context === undefined ? 'Pi 默认' : `${context} · Pi 默认`)
        : context,
      tag: model.imageInput === true ? '图片' : undefined,
      // 就绪时改默认模型只能走这条次级动作；已经是默认的项 不提供设为默认。
      action: canSetDefault.value && !isDefault
        ? { label: '设为默认', shortcut: 'Alt+Enter' } : undefined
    })
    providers.set(model.provider, options)
  }
  const result = [...providers].map(([label, options]) => ({ label, options }))
  if (props.newConversation && agyEnabled.value) {
    const agyOptions: Option[] = []
    if (agyLoading.value) {
      agyOptions.push({
        value: AGY_LOADING_VALUE,
        label: '正在探测 Antigravity CLI…',
        badge: 'A'
      })
    } else if (agyReady.value) {
      for (const model of agyModels.value) {
        agyOptions.push({
          value: modelKey('antigravity', model.id),
          label: model.name,
          badge: 'A',
          description: model.description
        })
      }
    } else {
      agyOptions.push({
        value: AGY_STATUS_VALUE,
        label: agyStatusLabel(agyAvailability.value?.status),
        badge: 'A',
        description: agyAvailability.value?.message ?? '请检查本机 Antigravity CLI 状态。'
      })
    }
    result.push({ label: 'Antigravity', options: agyOptions })
  }
  return result
})
const capabilitiesError = computed(() => {
  if (capabilitiesView.value.phase === 'error') return capabilitiesView.value.error.message
  if (capabilitiesView.value.phase === 'ready') return capabilitiesView.value.data.modelsError
  return null
})
const unavailableChoice = computed(() => canPrepare.value && preview.value !== null
  && preview.value.modelsError === null && piDefaultModel.value !== null
  && !models.value.some(model => (
    model.provider === piDefaultModel.value?.provider && model.id === piDefaultModel.value?.modelId
  ))
  ? '设置的 Pi 默认模型当前不可用；请重新选择。' : null)
const error = computed(() => {
  if (agySelected.value && sessionViewStore.currentFirstSelection?.model === null) {
    return agyAvailability.value?.message ?? 'Antigravity 当前未就绪。'
  }
  if (ready.value) {
    if (modelSwitchView.value.phase === 'error') return modelSwitchView.value.error.message
    // 模型列表读不出来时优先报它；Pi 默认模型保存失败放在其后，避免被能力错误盖掉。
    if (capabilitiesError.value !== null) return capabilitiesError.value
    if (piDefaultModelView.value.phase === 'error') return piDefaultModelView.value.error.message
    return null
  }
  if (!canPrepare.value) return null
  if (piDefaultModelView.value.phase === 'error') return piDefaultModelView.value.error.message
  if (modelPreviewView.value.phase === 'error') return modelPreviewView.value.error.message
  return preview.value?.modelsError
    ?? (piDefaultModel.value === null ? preview.value?.defaultModelError : null)
    ?? unavailableChoice.value
})
const sessionChanging = computed(() => (
  sessionStore.isTargetOpening(projectStore.currentProject?.path ?? null, workspaceTabsStore.activeSessionId)
  || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt
))
const disabledReason = computed(() => {
  if (props.resetting || sessionViewStore.pendingPrompt?.phase === 'starting') return '正在准备发送，稍后可选择模型'
  if (sessionChanging.value) return '正在处理会话切换'
  if (!ready.value) {
    if (!canPrepare.value) return 'Pi 正在启动或关闭'
    if (piDefaultModelView.value.phase === 'saving') return '正在保存 Pi 默认模型…'
    if (!piDefaultModelLoaded.value) return piDefaultModelView.value.phase === 'error'
      ? '默认模型读取失败，请重试' : '正在读取默认模型…'
    if (piDefaultModelView.value.phase === 'loading') return '正在读取默认模型…'
    if (modelPreviewView.value.phase === 'loading' || modelPreviewView.value.phase === 'idle') return '正在读取可用模型…'
    // 读取失败时仍允许重新选择，覆盖已保存的失效选择。
    return null
  }
  if (modelSwitchView.value.phase === 'switching') return '正在切换模型…'
  if (info.value?.isStreaming === true) return 'Agent 运行中，本轮结束后才能切换模型'
  if (promptView.value.phase === 'sending') return 'Prompt 正在提交'
  if (capabilitiesView.value.phase === 'loading' || capabilitiesView.value.phase === 'idle') return '正在读取可用模型…'
  if (capabilitiesError.value !== null) return '模型列表读取失败'
  if (visibleModels.value.length === 0) {
    return allModelsHidden.value ? '所有模型已在设置中隐藏' : '无可用模型，请在设置中配置供应商认证'
  }
  return null
})
const progress = computed(() => {
  if (ready.value && modelSwitchView.value.phase === 'switching') return '正在切换模型…'
  if (piDefaultModelView.value.phase === 'saving') return '正在保存 Pi 默认模型…'
  if (canPrepare.value) {
    if (piDefaultModelView.value.phase === 'loading') return '正在读取默认模型…'
    if (modelPreviewView.value.phase === 'loading') return '正在读取模型…'
    if (preview.value !== null && visibleModels.value.length === 0) {
      return allModelsHidden.value ? '所有模型已在设置中隐藏' : '无可用模型，请在设置中配置供应商认证'
    }
    return null
  }
  if (ready.value && capabilitiesView.value.phase === 'loading') return '正在读取模型…'
  if (ready.value && capabilitiesError.value === null && visibleModels.value.length === 0
    && capabilitiesView.value.phase === 'ready') {
    return allModelsHidden.value ? '所有模型已在设置中隐藏' : '无可用模型，请在设置中配置供应商认证'
  }
  return null
})
const canRetry = computed(() => ready.value && capabilitiesError.value !== null
  && modelSwitchView.value.phase !== 'switching')
const refreshDisabled = computed(() => props.resetting || sessionChanging.value
  || (props.newConversation && agyLoading.value)
  || modelPreviewView.value.phase === 'loading'
  || piDefaultModelView.value.phase === 'loading' || piDefaultModelView.value.phase === 'saving')
const busy = computed(() => props.resetting || (props.newConversation && agyLoading.value)
  || (ready.value && modelSwitchView.value.phase === 'switching')
  || piDefaultModelView.value.phase === 'loading' || piDefaultModelView.value.phase === 'saving'
  || (canPrepare.value && modelPreviewView.value.phase === 'loading'))

/**
 * 模型选择按当前对话的实际绑定状态决定写入目标：
 * 未绑定的普通空标签与原位新草稿只记录首发选择；
 * 历史阅读态先记住待切换模型并经会话打开链激活该会话，就绪后按该身份切换，激活超时或失败保留待应用状态并提示；
 * 已绑定时切换当前会话模型，也可更正保留的首发选择；
 * 另设全局默认只走候选项的次级动作（见 chooseDefaultModel）。
 * 反馈以实际结果为准，不在请求提交时宣告切换成功。
 */
async function chooseModel(value: string): Promise<void> {
  if (disabledReason.value !== null) return
  if (value === AGY_LOADING_VALUE) return
  if (props.newConversation && value === AGY_STATUS_VALUE) {
    sessionViewStore.updateFirstSelection({ runtime: 'antigravity', model: null, thinkingLevel: null, agyThinkingLevel: null })
    return
  }
  if (props.newConversation && agyEnabled.value) {
    const agyModel = agyModels.value.find(candidate => modelKey('antigravity', candidate.id) === value)
    if (agyModel !== undefined) {
      const currentThinking = sessionViewStore.currentFirstSelection?.agyThinkingLevel ?? null
      const keepThinking = currentThinking !== null
        && antigravityStore.thinkingLevels.some(item => item.value === currentThinking)
      sessionViewStore.updateFirstSelection({
        runtime: 'antigravity',
        model: { provider: 'antigravity', modelId: agyModel.id },
        thinkingLevel: null,
        agyThinkingLevel: keepThinking ? currentThinking : null
      })
      return
    }
  }
  const model = models.value.find(candidate => modelKey(candidate.provider, candidate.id) === value)
  if (model === undefined) return
  const selection = { provider: model.provider, modelId: model.id }
  if (readingHistory.value) {
    const sessionId = runtimeStore.logSessionId
    const projectPath = projectStore.currentProject?.path ?? null
    const tabKey = workspaceTabsStore.activeTab
    if (sessionId === null || projectPath === null || tabKey === null) return
    pendingSwitch.value = { ...selection, sessionId, projectPath, tabKey }
    showNotice('success', '正在打开会话以切换模型…')
    clearPendingTimer()
    pendingTimer = setTimeout(() => {
      if (pendingSwitch.value === null) return
      pendingSwitch.value = null
      showNotice('error', '会话未能就绪，模型切换未生效。')
    }, 15_000)
    void sessionStore.open(sessionId, false, projectPath, tabKey, 'execute')
    return
  }
  if (ready.value) {
    // 首发失败后允许用户更正选择；不能让重试重新应用已被替换的模型。
    if (sessionViewStore.currentFirstSelection !== null) sessionViewStore.updateFirstSelection({ runtime: 'pi', model: selection })
    void runtimeStore.switchModel(model.provider, model.id)
    return
  }
  sessionViewStore.updateFirstSelection({ runtime: 'pi', model: selection })
}

/**
 * 候选项里的「设为默认」：只写 Pi 默认模型（settings.json），不切换当前会话；
 * 影响的是以后新建且未单独指定模型的会话。
 */
async function chooseDefaultModel(value: string): Promise<void> {
  const model = models.value.find(candidate => modelKey(candidate.provider, candidate.id) === value)
  if (model === undefined || !canSetDefault.value) return
  const result = await runtimeStore.setPiDefaultModel({ provider: model.provider, modelId: model.id })
  if (result.ok) {
    showNotice('success', `已设为 Pi 默认模型：${model.name ?? model.id}${ready.value ? '（当前会话不变）' : ''}`)
  } else {
    showNotice('error', result.message)
  }
}

/** 设置默认的可见反馈：成功短暂提示，失败显示原因；不占布局，靠浮层呈现。 */
const notice = ref<{ readonly kind: 'success' | 'error'; readonly text: string } | null>(null)
let noticeTimer: ReturnType<typeof setTimeout> | null = null

/** 新建视图不沿用旧会话的操作反馈。 */
watch(() => [props.newConversation, props.resetting], () => {
  if (noticeTimer !== null) clearTimeout(noticeTimer)
  noticeTimer = null
  notice.value = null
})

/** 取消上一条提示的计时并重新计时；成功与失败停留时长不同。 */
function showNotice(kind: 'success' | 'error', text: string): void {
  if (noticeTimer !== null) clearTimeout(noticeTimer)
  notice.value = { kind, text }
  noticeTimer = setTimeout(() => {
    notice.value = null
    noticeTimer = null
  }, kind === 'success' ? 2500 : 6000)
}

/** 阅读态发起的切换：会话激活后按记录身份切换，避免只记录不生效。 */
watch(() => {
  const current = view.value
  return [current.phase, current.phase === 'ready' ? current.snapshot.info?.sessionId : null] as const
}, ([phase, sessionId]) => {
  const pending = pendingSwitch.value
  if (pending === null || phase !== 'ready' || sessionId !== pending.sessionId) return
  if (workspaceTabsStore.activeTab !== pending.tabKey) return
  clearPendingTimer()
  pendingSwitch.value = null
  void runtimeStore.switchModel(pending.provider, pending.modelId).then(() => {
    if (modelSwitchView.value.phase === 'error') showNotice('error', `模型切换失败：${modelSwitchView.value.error.message}`)
  })
})

onUnmounted(() => {
  if (noticeTimer !== null) clearTimeout(noticeTimer)
  clearPendingTimer()
})

/** 手动刷新绕过预读缓存，并重新读取 Pi 默认模型与 Antigravity 就绪状态以解除读写失败状态。 */
function refreshModels(): void {
  if (sessionChanging.value || refreshDisabled.value) return
  if (canPrepare.value) {
    void Promise.all([
      runtimeStore.refreshModelPreview(true),
      runtimeStore.loadPiDefaultModel(true),
      props.newConversation ? antigravityStore.refresh(true) : Promise.resolve()
    ])
  } else if (canRetry.value) void runtimeStore.refreshCapabilities()
}
</script>

<template>
  <div class="app-runtime-model" :class="{ 'is-error': error !== null }" :aria-busy="busy">
    <div class="runtime-model-control">
      <AppSelect
        id="runtime-model-select"
        :label="ready ? '当前会话模型' : '新会话模型'"
        :groups="groups"
        :model-value="optionKey"
        :empty-label="currentLabel"
        :trigger-label="pendingLabel"
        :selected-meta="triggerProvider"
        :selected-badge="triggerProvider === undefined ? undefined : providerBadge(triggerProvider)"
        :disabled="disabledReason !== null"
        :title="`${accessibilityLabel}；${error ?? disabledReason ?? '点击选择模型，设为默认请点击候选项右侧按钮'}`"
        :aria-label="accessibilityLabel"
        :aria-describedby="error ? 'runtime-model-error' : progress ? 'runtime-model-progress' : undefined"
        searchable
        search-placeholder="搜索供应商或模型…"
        empty-results-label="没有匹配的模型"
        @update:model-value="chooseModel"
        @option-action="chooseDefaultModel"
      />
      <!-- 只在未就绪与读取失败时出现的重试入口；图标按钮，不再占一行文字。 -->
      <AppButton
        v-if="canPrepare || canRetry"
        variant="icon"
        class="runtime-model-refresh"
        :disabled="refreshDisabled"
        :aria-label="canPrepare ? '刷新模型列表' : '重试读取模型列表'"
        @click="refreshModels"
      >
        <span aria-hidden="true">↻</span>
        <template #tooltip>{{ canPrepare ? '刷新模型列表' : '重试读取模型列表' }}</template>
      </AppButton>
    </div>
    <!-- 进度与错误并入触发键文案与 title，此处仅保留读屏用的隐藏区域，输入坞高度保持恒定。 -->
    <p
      v-if="error || progress"
      :id="error ? 'runtime-model-error' : 'runtime-model-progress'"
      class="sr-only"
      :role="error ? 'alert' : 'status'"
    >{{ error ?? progress }}</p>
    <!-- 设置默认的可见反馈：绝对定位在胶囊上方，不改变输入坞布局。 -->
    <p
      v-if="notice"
      class="runtime-model-notice"
      :class="`is-${notice.kind}`"
      :role="notice.kind === 'error' ? 'alert' : 'status'"
    >{{ notice.text }}</p>
  </div>
</template>

<style scoped>
/* 输入坞里的胶囊：宽度随模型名自适应、上限防止长名撑开输入坞。 */
.app-runtime-model {
  position: relative;
  min-width: 0;
  max-width: 16rem;
  flex: none;
}
.runtime-model-control {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.25rem;
}
/* 输入坞里的实体胶囊：高度与图标按钮对齐，具备独立卡片底色、描边与悬停/展开反馈。 */
.runtime-model-control :deep(.app-select-trigger) {
  min-width: 0;
  height: 28px;
  border: 1px solid var(--color-desk-line-strong);
  border-radius: 999px;
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-raise);
  padding: 0 0.55rem;
  font-size: 0.75rem;
  transition: border-color var(--default-transition-duration) ease,
    background-color var(--default-transition-duration) ease,
    box-shadow var(--default-transition-duration) ease;
}
.runtime-model-control :deep(.app-select-trigger:not(:disabled):hover) {
  border-color: color-mix(in srgb, var(--color-desk-accent) 45%, var(--color-desk-line-strong));
  background: var(--color-desk-surface-subtle);
}
.runtime-model-control :deep(.app-select-trigger[aria-expanded="true"]) {
  border-color: var(--color-desk-accent);
  box-shadow: var(--shadow-desk-raise), 0 0 0 1px var(--color-desk-accent);
}
.runtime-model-control :deep(.app-select-trigger:disabled) {
  cursor: not-allowed;
  border-color: var(--color-desk-line);
  background: transparent;
  opacity: 0.6;
}
/* 读取进度与错误并入触发键文案，不设独立状态行，输入坞高度保持恒定。 */
.app-runtime-model.is-error .runtime-model-control :deep(.app-select-name) {
  color: var(--color-desk-danger);
}
/* 设置默认的反馈浮层贴在胶囊上方，不占布局、不改变输入坞高度；向右展开会越出窗口，因此靠右对齐向左生长。 */
.runtime-model-notice {
  position: absolute;
  z-index: 30;
  bottom: 100%;
  right: 0;
  max-width: 20rem;
  margin-bottom: 0.35rem;
  border: 1px solid var(--color-desk-line);
  border-radius: 8px;
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-pop);
  padding: 0.35rem 0.6rem;
  color: var(--color-desk-muted);
  font-size: 0.6875rem;
  line-height: 1.4;
}
.runtime-model-notice.is-error {
  border-color: var(--color-desk-danger);
  color: var(--color-desk-danger);
}
</style>
