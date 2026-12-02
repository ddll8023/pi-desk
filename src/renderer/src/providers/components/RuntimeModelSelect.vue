<!-- 原位新建使用默认模型预读，不把旧实例的模型当作新会话模型；结束旧实例期间禁止模型操作。
     输入坞模型选择器（坞内联胶囊或 ＋ 菜单二级面板内的候选列表两种使用位置）：未选项目时也读全局模型目录；选中只切换当前会话或草稿模型，候选项里的「设为默认」才写 Pi 自身默认模型（settings.json），会话切换与默认模型写入互不联动；候选项排除设置中隐藏的模型，且 `antigravity-acp` 不提供「设为默认」并在预读态豁免默认模型不可用告警。 -->
<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from '../../sessions/stores/runtime'
import { runtimeStageText } from '../../sessions/runtime-stage-text'
import { useSessionStore } from '../../sessions/stores/session'
import { useSessionViewStore } from '../../sessions/stores/session-view'
import AppButton from '../../ui/AppButton.vue'
import AppSelect from '../../ui/AppSelect.vue'

const props = withDefaults(defineProps<{
  /** 按新草稿展示默认模型，不把旧 Runtime 的绑定当作当前操作目标。 */
  readonly newConversation?: boolean
  /** 旧实例结束或新绑定确认期间，禁止改选与手动刷新。 */
  readonly resetting?: boolean
  /** 使用位置：输入坞内联胶囊（inline）或 ＋ 菜单二级面板内的常驻候选列表（menu）。 */
  readonly variant?: 'inline' | 'menu'
}>(), { newConversation: false, resetting: false, variant: 'inline' })

const isPanel = computed(() => props.variant === 'menu')

const runtimeStore = useRuntimeStore()
const sessionStore = useSessionStore()
const sessionViewStore = useSessionViewStore()
const projectStore = useProjectStore()
const {
  view, capabilitiesView, modelSwitchView, promptView,
  modelPreviewView, piDefaultModelView, piDefaultModelLoaded, piDefaultModel,
  availableModels, visibleModels: runtimeVisibleModels, hiddenModels
} = storeToRefs(runtimeStore)
const ready = computed(() => !props.newConversation && view.value.phase === 'ready')
const canPrepare = computed(() => (
  props.newConversation || view.value.phase === 'idle' || view.value.phase === 'closed' || view.value.phase === 'failed'
))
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
  return sessionViewStore.currentDraftModel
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
const currentModel = computed(() => models.value.find(model => (
  model.provider === identity.value?.provider && model.id === identity.value?.modelId
)) ?? null)
const currentLabel = computed(() => {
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
/** 无论会话是否就绪均可写 Pi 默认模型（只影响新建会话）；默认模型没读到或正在保存时不给这个动作。 */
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
      // 就绪时改默认模型只能走这条次级动作；已经是默认的项或由外部插件提供的 antigravity-acp 不提供设为默认。
      action: canSetDefault.value && !isDefault && model.provider !== 'antigravity-acp'
        ? { label: '设为默认', shortcut: 'Alt+Enter' } : undefined
    })
    providers.set(model.provider, options)
  }
  return [...providers].map(([label, options]) => ({ label, options }))
})
const capabilitiesError = computed(() => {
  if (capabilitiesView.value.phase === 'error') return capabilitiesView.value.error.message
  if (capabilitiesView.value.phase === 'ready') return capabilitiesView.value.data.modelsError
  return null
})
const unavailableChoice = computed(() => canPrepare.value && preview.value !== null
  && preview.value.modelsError === null && piDefaultModel.value !== null
  && piDefaultModel.value.provider !== 'antigravity-acp'
  && !models.value.some(model => (
    model.provider === piDefaultModel.value?.provider && model.id === piDefaultModel.value?.modelId
  ))
  ? '设置的 Pi 默认模型当前不可用；请重新选择。' : null)
const error = computed(() => {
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
const sessionChanging = computed(() => sessionStore.opening || sessionStore.awaitingTrust || sessionStore.awaitingInterrupt)
const disabledReason = computed(() => {
  if (props.resetting) return '正在准备新对话，稍后可选择模型'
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
  || modelPreviewView.value.phase === 'loading'
  || piDefaultModelView.value.phase === 'loading' || piDefaultModelView.value.phase === 'saving')
const busy = computed(() => props.resetting || (ready.value && modelSwitchView.value.phase === 'switching')
  || piDefaultModelView.value.phase === 'loading' || piDefaultModelView.value.phase === 'saving'
  || (canPrepare.value && modelPreviewView.value.phase === 'loading'))

/**
 * 模型选择按当前对话的实际绑定状态决定写入目标：
 * 已绑定时只切当前会话模型，不隐式持久化全局默认；
 * 未绑定或原位新草稿记录为当前草稿的选择，不改动全局默认配置；
 * 另设全局默认均走候选项的次级动作（见 chooseDefaultModel）。
 * 反馈以实际结果为准，不在请求提交时宣告切换成功。
 */
async function chooseModel(value: string): Promise<void> {
  if (disabledReason.value !== null) return
  const model = models.value.find(candidate => modelKey(candidate.provider, candidate.id) === value)
  if (model === undefined) return
  if (ready.value) {
    void runtimeStore.switchModel(model.provider, model.id)
    return
  }
  // 未就绪或新草稿时：仅记录为当前草稿的选择，绝不调用 setPiDefaultModel 写全局配置。
  sessionViewStore.setDraftModel(sessionViewStore.key, { provider: model.provider, modelId: model.id })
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

onUnmounted(() => {
  if (noticeTimer !== null) clearTimeout(noticeTimer)
})

/** 手动刷新绕过预读缓存，并重新读取 Pi 默认模型以解除读写失败状态。 */
function refreshModels(): void {
  if (sessionChanging.value || refreshDisabled.value) return
  if (canPrepare.value) {
    void Promise.all([runtimeStore.refreshModelPreview(true), runtimeStore.loadPiDefaultModel(true)])
  } else if (canRetry.value) void runtimeStore.refreshCapabilities()
}
</script>

<template>
  <div class="app-runtime-model" :class="{ 'is-error': error !== null, 'is-panel': isPanel }" :aria-busy="busy">
    <!-- 面板内嵌：没有触发键，当前值由列表的选中项表达，状态与刷新入口独占一行。 -->
    <div v-if="isPanel" class="runtime-model-head">
      <p
        v-if="error || progress"
        :id="error ? 'runtime-model-error' : 'runtime-model-progress'"
        class="runtime-model-state"
        :role="error ? 'alert' : 'status'"
      >{{ error ?? progress }}</p>
      <span v-else class="runtime-model-state">{{ currentLabel }}</span>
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
    <!-- 二级面板里的常驻候选：不占一次点击去展开，列表自己滚动，选完不收面板。 -->
    <AppSelect
      v-if="isPanel"
      id="runtime-model-select"
      inline
      :label="ready ? '当前会话模型' : '新会话模型'"
      :groups="groups"
      :model-value="currentKey"
      :disabled="disabledReason !== null"
      searchable
      search-placeholder="搜索供应商或模型…"
      empty-results-label="没有匹配的模型"
      @update:model-value="chooseModel"
      @option-action="chooseDefaultModel"
    />
    <div v-else class="runtime-model-control">
      <AppSelect
        id="runtime-model-select"
        :label="ready ? '当前会话模型' : '新会话模型'"
        :groups="groups"
        :model-value="currentKey"
        :empty-label="currentLabel"
        :selected-meta="currentKey ? identity?.provider : undefined"
        :selected-badge="currentKey && identity ? providerBadge(identity.provider) : undefined"
        :disabled="disabledReason !== null"
        :title="error ? `${currentIdentity}；${error}` : disabledReason ? `${currentIdentity}；${disabledReason}` : `${ready ? '当前会话模型' : '新会话模型'}：${currentIdentity}；点击选择模型，设为默认请点击候选项右侧按钮`"
        :aria-label="`${ready ? '当前会话模型' : '新会话模型'}：${currentIdentity}`"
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
    <!-- 坞内胶囊把进度与错误并入触发键文案与 title，此处仅保留读屏用的隐藏区域，输入坞高度保持恒定。
         面板内已由上方状态行表达，不重复渲染。 -->
    <p
      v-if="!isPanel && (error || progress)"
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
/* 两种使用位置：坞内胶囊宽度随模型名自适应、上限防止长名撑开输入坞；二级面板内占满整块面板。 */
.app-runtime-model {
  position: relative;
  min-width: 0;
  max-width: 16rem;
  flex: none;
}
.app-runtime-model.is-panel {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  max-width: none;
  min-height: 0;
}
/* 面板内的状态行：当前值、读取进度与错误共用一行，右侧跟刷新键；长文案折行而不撑出面板。 */
.runtime-model-head {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.25rem;
  padding: 0 0.25rem 0.15rem;
}
.runtime-model-state {
  min-width: 0;
  flex: 1 1 auto;
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
  line-height: 1.4;
}
.app-runtime-model.is-error .runtime-model-state {
  color: var(--color-desk-danger);
}
/* 面板内的刷新键降成行内小图标：24px、无边框，不与列表行争视觉重量。 */
.app-runtime-model.is-panel .runtime-model-refresh {
  flex: none;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: var(--radius-desk-sm);
  background: transparent;
  color: var(--color-desk-muted);
}
.app-runtime-model.is-panel .runtime-model-refresh:not(:disabled):hover {
  background: var(--color-desk-surface-subtle);
  color: var(--color-desk-ink);
}
/* 面板内的设置默认反馈改回块级：向下展开会被面板的滚动区裁掉。 */
.app-runtime-model.is-panel .runtime-model-notice {
  position: static;
  flex: none;
  margin: 0.25rem 0.25rem 0;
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
