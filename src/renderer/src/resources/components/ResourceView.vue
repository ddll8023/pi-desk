<!-- Pi 资源视图：分段切换资源清单、Pi 运行目录与排障区。运行时就绪后展示会话资源，
     未就绪时展示磁盘预读的技能；不直接修改 Pi 配置文件。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useProjectStore } from '../../projects/stores/project'
import { useResourceStore } from '../stores/resource'
import { useSessionStore } from '../../sessions/stores/session'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented, { type SegmentedOption } from '../../ui/AppSegmented.vue'
import AgentHomeSection from './AgentHomeSection.vue'
import ResourceListPanel from './ResourceListPanel.vue'
import ResourceDiagnosticsPanel from './ResourceDiagnosticsPanel.vue'

type ResourceSectionTab = 'list' | 'home' | 'diagnostics'

const resourceStore = useResourceStore()
const sessionStore = useSessionStore()
const projectStore = useProjectStore()
const {
  resourcesView,
  previewSkills,
  previewView,
  diagnostics,
  extensionErrors,
  diagnosticsError,
  diagnosticsLoading,
  runtimeReady,
  resourcesTruncated
} = storeToRefs(resourceStore)
const { currentProject } = storeToRefs(projectStore)

const activeTab = ref<ResourceSectionTab>('list')

const resourceSourceLabel = computed(() => (runtimeReady.value ? '运行中 Runtime' : '磁盘预读'))
/** 未就绪时展示预读结果；预读只含 Skill，模板与扩展命令仍需启动 Runtime。 */
const previewing = computed(() => !runtimeReady.value && previewSkills.value.length > 0)

const effectiveSkills = computed(() => (
  previewing.value ? previewSkills.value : resourceStore.skills
))
const effectivePrompts = computed(() => (
  runtimeReady.value ? resourceStore.prompts : []
))
const effectiveCommands = computed(() => (
  runtimeReady.value ? resourceStore.commands : []
))
const totalResourceCount = computed(() => (
  effectiveSkills.value.length + effectivePrompts.value.length + effectiveCommands.value.length
))

const listLoading = computed(() => (
  runtimeReady.value ? resourcesView.value.phase === 'loading' : previewView.value.phase === 'loading'
))

/**
 * 未就绪时的空态提示：区分「还没有选择项目」「读取中」「预读失败」与「确实没有条目」，
 * 不给出任何会把失败说成「确实没有」的文案。
 */
const previewNotice = computed<{ readonly tone: 'info' | 'error'; readonly text: string } | null>(() => {
  if (runtimeReady.value || previewing.value) return null
  const view = previewView.value
  if (view.phase === 'loading' || view.phase === 'idle') return null
  if (view.phase === 'error') {
    return { tone: 'error', text: `磁盘预读失败：${view.error.message}` }
  }
  if (currentProject.value === null) {
    return { tone: 'info', text: '先在左侧选择一个项目，再读取资源清单。' }
  }
  return {
    tone: 'info',
    text: '磁盘预读没有读到 Skill，也没有可显示的其他资源；模板与扩展命令需要启动 Runtime 后读取。'
  }
})

/** 排障区计数只统计真的出问题的条数，正常时不加噪声。 */
const diagnosticCount = computed(() => diagnostics.value.length + extensionErrors.value.length)

const tabOptions = computed<readonly SegmentedOption[]>(() => [
  { value: 'list', label: `资源清单 (${totalResourceCount.value})` },
  { value: 'home', label: '运行目录' },
  {
    value: 'diagnostics',
    label: diagnosticCount.value > 0 ? `排障 (${diagnosticCount.value})` : '排障'
  }
])

function setActiveTab(value: string): void {
  if (value === 'home' || value === 'diagnostics') {
    activeTab.value = value
    return
  }
  activeTab.value = 'list'
}

/** 统一的重新读取入口：就绪时读运行中清单与诊断，未就绪时绕过缓存重读磁盘预读。 */
function refreshList(): void {
  if (runtimeReady.value) void resourceStore.refresh()
  else void resourceStore.refreshPreview(true)
}

/** 重启式重载：复用既有的中断确认链，让 Pi 重新读取资源与模型快照。 */
function reload(): void {
  void sessionStore.reloadCurrent()
}

/** 重载按钮的文案：就绪时重建当前会话的 SDK services；未就绪时这一步实际是启动 Runtime。 */
const reloadLabel = computed(() => (runtimeReady.value ? '重新加载资源' : '启动 Runtime'))

/** 没有项目时两个按钮都无法执行：清单与重载都以当前项目为输入。 */
const resourceActionsDisabled = computed(() => currentProject.value === null)
</script>

<template>
  <div class="settings-section-stack">
    <header class="resource-page-header">
      <div class="resource-title-group">
        <h1 class="text-xl font-semibold tracking-tight">Pi 资源</h1>
        <span class="resource-status-pill" :class="runtimeReady ? 'is-live' : ''">
          <span class="resource-status-dot" aria-hidden="true"></span>
          <span>{{ resourceSourceLabel }}</span>
        </span>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <AppButton
          :disabled="listLoading || resourceActionsDisabled"
          @click="refreshList"
        >
          {{ listLoading ? '正在读取…' : '重新读取' }}
        </AppButton>
        <AppButton
          variant="primary"
          :disabled="sessionStore.opening || resourceActionsDisabled"
          @click="reload"
        >
          {{ sessionStore.opening ? '正在重新加载…' : reloadLabel }}
        </AppButton>
      </div>
    </header>

    <div>
      <AppSegmented
        id="resource-view-tabs"
        label="Pi 资源视图切换"
        :options="tabOptions"
        :model-value="activeTab"
        @update:model-value="setActiveTab"
      />
    </div>

    <ResourceListPanel
      v-if="activeTab === 'list'"
      :runtime-ready="runtimeReady"
      :resources-phase="resourcesView.phase"
      :resources-error="resourcesView.phase === 'error' ? resourcesView.error : null"
      :resources-truncated="resourcesTruncated"
      :previewing="previewing"
      :preview-notice="previewNotice"
      :skills="effectiveSkills"
      :prompts="effectivePrompts"
      :commands="effectiveCommands"
    />

    <AgentHomeSection v-else-if="activeTab === 'home'" />

    <ResourceDiagnosticsPanel
      v-else
      :runtime-ready="runtimeReady"
      :diagnostics-loading="diagnosticsLoading"
      :diagnostics-error="diagnosticsError"
      :diagnostics="diagnostics"
      :extension-errors="extensionErrors"
      @refresh="resourceStore.refresh()"
    />
  </div>
</template>

<style scoped>
.resource-page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.resource-title-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.resource-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: 999px;
  border: 1px solid var(--color-desk-line);
  background: var(--color-desk-surface);
  padding: 0.2rem 0.65rem;
  font-size: var(--text-2xs);
  font-weight: 500;
  color: var(--color-desk-muted);
}

.resource-status-pill.is-live {
  border-color: color-mix(in srgb, var(--color-desk-success) 35%, transparent);
  background: var(--color-desk-success-soft);
  color: var(--color-desk-success);
}

.resource-status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--color-desk-muted);
}

.resource-status-pill.is-live .resource-status-dot {
  background: var(--color-desk-success);
}
</style>
