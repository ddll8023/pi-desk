<!-- Pi 资源视图：一页四区——资源清单、MCP 服务器、Pi 运行目录、默认折叠的排障区。
     资源清单在 Runtime 就绪时来自当前会话已加载的扩展、提示词与技能；未就绪时用一次性 Pi 进程的磁盘预读（只含 Skill），
     并如实标注来源。MCP 列表的骨架来自 Pi 的 mcp.json（只读浅层读取，不连接服务器、未启动也可读），
     连接状态与工具由官方 CLI 的 `pi mcp list --json` 探测按名叠加；探测会另起一个 Pi 进程重连服务器，
     因此只在用户显式请求时执行。增删与启停由 McpServersSection 收集字段、主进程执行官方命令并改 enabled；
     本视图自身不解析、不生成也不修改 Pi 的配置文件。启动诊断与逃生入口说明收在排障区。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import type { McpCommandAction, PiResourceEntry } from '../../../../shared/runtime-api'
import { useProjectStore } from '../../projects/stores/project'
import { useResourceStore } from '../stores/resource'
import { useSessionStore } from '../../sessions/stores/session'
import { copyText } from '../../ui/clipboard'
import AppButton from '../../ui/AppButton.vue'
import AgentHomeSection from './AgentHomeSection.vue'
import McpServersSection from './McpServersSection.vue'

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
  mcpView,
  mcpCommandView,
  mcpInspectView,
  runtimeReady,
  resourcesTruncated
} = storeToRefs(resourceStore)
const { currentProject } = storeToRefs(projectStore)

/** 资源名称与描述的过滤词；只过滤展示，不改变清单来源。 */
const filter = ref('')
/** 最近一次复制成功的区块标识，只用于给出「已复制」反馈。 */
const copiedBlock = ref<string | null>(null)
/** 最近一次复制失败的区块标识；失败必须可见，不能停在「复制」。 */
const failedBlock = ref<string | null>(null)

const resourceSourceLabel = computed(() => (runtimeReady.value ? '运行中 Runtime' : '磁盘预读'))
/** 未就绪时展示预读结果；预读只含 Skill，模板与扩展命令仍需启动 Runtime。 */
const previewing = computed(() => !runtimeReady.value && previewSkills.value.length > 0)

/** 统一的重新读取入口：就绪时读运行中清单与诊断，未就绪时绕过缓存重读磁盘预读。 */
function refreshList(): void {
  if (runtimeReady.value) void resourceStore.refresh()
  else void resourceStore.refreshPreview(true)
}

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

/** 资源分组只按条目自身的来源分类展示，不额外推断归属。 */
const groups = computed(() => [
  {
    key: 'skill',
    title: 'Skills',
    hint: '发送 /skill:<名称> 可强制加载某个技能。',
    empty: '当前清单里没有 Skill。',
    items: resourceStore.skills
  },
  {
    key: 'prompt',
    title: 'Prompt Templates',
    hint: '发送 /<名称> 展开模板，参数追加在其后。',
    empty: runtimeReady.value ? '当前 Runtime 没有加载任何 Prompt Template。' : '模板需要启动 Runtime 后读取。',
    items: resourceStore.prompts
  },
  {
    key: 'extension',
    title: '扩展命令',
    hint: '由 Extensions 注册的命令，发送 /<名称> 执行。',
    empty: runtimeReady.value ? '当前 Runtime 没有注册扩展命令。' : '扩展命令需要启动 Runtime 后读取。',
    items: resourceStore.commands
  }
])

/** 当前来源下的三组内容：未就绪时把预读到的 Skill 直接当成 Skill 组的内容，只读展示。 */
const sourceGroups = computed(() => groups.value.map((group) => (
  group.key === 'skill' && previewing.value ? { ...group, items: previewSkills.value } : group
)))

/** 未过滤的条目总数；过滤时用来给出「匹配 N / 共 M」，避免把匹配数当成总数。 */
const totalResourceCount = computed(() => (
  sourceGroups.value.reduce((total, group) => total + group.items.length, 0)
))

/** 过滤只作用于展示，不改变清单来源与总数。 */
const displayGroups = computed(() => {
  const keyword = filter.value.trim().toLowerCase()
  if (keyword === '') return sourceGroups.value
  return sourceGroups.value.map((group) => ({
    ...group,
    items: group.items.filter((entry) => (
      entry.name.toLowerCase().includes(keyword)
      || (entry.description ?? '').toLowerCase().includes(keyword)
    ))
  }))
})

/** 默认展开第一个有内容的分组：首屏先给出三组各自的数量，需要时再展开。 */
const openGroupKey = computed(() => displayGroups.value.find((group) => group.items.length > 0)?.key ?? null)
const resourceCount = computed(() => displayGroups.value.reduce((total, group) => total + group.items.length, 0))
const filtered = computed(() => filter.value.trim() !== '')

/** 排障区计数只统计真的出问题的条数，正常时不加噪声。 */
const diagnosticCount = computed(() => diagnostics.value.length + extensionErrors.value.length)


/** 调用方式与 Pi 一致：Skill 名带 `skill:<名称>` 前缀，三类命令都是 `/<名称>`。 */
function invocation(entry: PiResourceEntry): string {
  return `/${entry.name}`
}

function scopeLabel(scope: string | null): string {
  switch (scope) {
    case 'user': return '用户级'
    case 'project': return '项目级'
    case 'temporary': return '本次运行'
    default: return '来源未知'
  }
}

/** 包资源带 baseDir；其他情况只如实说明直接加载或归属未知。 */
function originLabel(entry: PiResourceEntry): string {
  if (entry.origin === 'package') {
    return entry.baseDir === null ? '来自包' : `来自包 ${entry.baseDir}`
  }
  if (entry.origin === 'top-level') return '直接加载'
  return '归属未知'
}

/** 最近一次连接动作的展示信息；没有动作时为 null。模板只用这个对象，不直接读联合类型的成员。 */
const commandBanner = computed(() => {
  const view = mcpCommandView.value
  if (view.phase === 'idle') return null
  return {
    title: commandLabel(view.action, view.serverName),
    running: view.phase === 'running',
    error: view.phase === 'error' ? view.error.message : null,
    messages: view.phase === 'ready' ? view.data.messages : [],
    disposition: view.phase === 'ready' ? view.data.disposition : null
  }
})


/** 最近一次连接动作的标题；动作与服务器名都来自本次请求，不重新推断。 */
function commandLabel(action: McpCommandAction, serverName: string): string {
  switch (action) {
    case 'login': return `登录 ${serverName}`
    case 'logout': return `删除 ${serverName} 的已保存凭据`
    case 'reconnect': return `重连 ${serverName}`
  }
}


/** 重启式重载：复用既有的中断确认链，让 Pi 重新读取资源与模型快照。 */
function reload(): void {
  void sessionStore.reloadCurrent()
}

/** 复制到剪贴板；成功与失败都就地反馈，不改变页面其他状态。 */
async function copy(key: string, text: string): Promise<void> {
  const copied = await copyText(text)
  copiedBlock.value = copied ? key : null
  failedBlock.value = copied ? null : key
}

function copyLabel(key: string): string {
  if (copiedBlock.value === key) return '已复制'
  return failedBlock.value === key ? '复制失败' : '复制'
}




/** 资源计数的展示文本：过滤时同时给出匹配数与总数，不用匹配数冒充总数。 */
const resourceCountLabel = computed(() => (
  filtered.value
    ? `匹配 ${resourceCount.value} / 共 ${totalResourceCount.value}`
    : `${totalResourceCount.value} 项`
))

/** 重载按钮的文案：就绪时重建当前会话的 SDK services；未就绪时这一步实际是启动 Runtime。 */
const reloadLabel = computed(() => (runtimeReady.value ? '重新加载资源' : '启动 Runtime'))

/** 没有项目时两个按钮都无法执行：清单与重载都以当前项目为输入。 */
const resourceActionsDisabled = computed(() => currentProject.value === null)
</script>

<template>
  <div class="settings-section-stack">
    <header>
      <h1 class="text-xl font-semibold tracking-tight">Pi 资源</h1>
    </header>

    <!-- 资源：清单来源与 MCP 一样只有一个当前生效的口径，未启动时才降级为磁盘预读。 -->
    <section class="settings-section space-y-4" aria-labelledby="resource-list-title">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="resource-list-title" class="panel-section-title">资源</h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="chip">{{ resourceSourceLabel }}</span>
          <span class="chip">{{ resourceCountLabel }}</span>
        </div>
      </div>
      <p class="hint-text">资源与 MCP 配置改动后需重新加载会话才生效。</p>
      <div class="flex flex-wrap items-center gap-2">
        <AppButton
          :disabled="listLoading || resourceActionsDisabled"
          @click="refreshList"
        >
          {{ listLoading ? '正在读取…' : '重新读取' }}
        </AppButton>
        <AppButton
          :disabled="sessionStore.opening || resourceActionsDisabled"
          @click="reload"
        >
          {{ sessionStore.opening ? '正在重新加载…' : reloadLabel }}
        </AppButton>
        <input
          v-if="totalResourceCount > 0 || filtered"
          v-model="filter"
          type="search"
          placeholder="过滤名称或描述"
          aria-label="过滤资源"
          autocomplete="off"
          spellcheck="false"
          class="text-control max-w-72"
        >
      </div>

      <p
        v-if="previewNotice !== null"
        :role="previewNotice.tone === 'error' ? 'alert' : 'status'"
        class="status-notice"
        :class="previewNotice.tone === 'error' ? 'status-notice-error' : ''"
      >
        {{ previewNotice.text }}
      </p>

      <p
        v-if="runtimeReady && resourcesView.phase === 'error'"
        role="alert"
        class="status-notice status-notice-error"
      >
        {{ resourcesView.error.message }}
      </p>

      <template v-if="runtimeReady ? resourcesView.phase === 'ready' : previewing">
        <details
          v-for="group in displayGroups"
          :key="group.key"
          class="fold-group"
          :open="group.key === openGroupKey"
        >
          <summary>
            <span class="disclosure"></span>
            <span>{{ group.title }}</span>
            <span class="chip">{{ group.items.length }}</span>
          </summary>
          <div class="fold-group-body">
            <p class="hint-text">{{ group.hint }}</p>
            <p v-if="group.items.length === 0" class="hint-text">
              {{ filtered ? '没有匹配的条目。' : group.empty }}
            </p>
            <ul v-else class="space-y-1.5">
              <li
                v-for="entry in group.items"
                :key="`${group.key}-${entry.name}`"
                class="list-card"
              >
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <p class="font-mono text-xs text-desk-ink">{{ invocation(entry) }}</p>
                  <AppButton
                    variant="unstyled"
                    class="copy-button"
                    @click="copy(`${group.key}-${entry.name}`, invocation(entry))"
                  >
                    {{ copyLabel(`${group.key}-${entry.name}`) }}
                  </AppButton>
                </div>
                <p v-if="entry.description !== null" class="mt-0.5 break-words text-2xs">
                  {{ entry.description }}
                </p>
                <p class="mt-1 flex flex-wrap items-center gap-1.5 text-2xs text-desk-muted">
                  <span class="chip">{{ scopeLabel(entry.scope) }}</span>
                  <span>{{ originLabel(entry) }}</span>
                </p>
                <p v-if="entry.path !== null" class="mt-0.5 break-all font-mono text-2xs text-desk-muted">
                  {{ entry.path }}
                </p>
              </li>
            </ul>
          </div>
        </details>

        <p v-if="runtimeReady && resourcesTruncated" class="status-notice">
          清单超过展示上限，这里只显示前一部分；完整的资源加载结果以 Pi 侧为准。
        </p>
      </template>
    </section>

    <!-- MCP 服务器：表格、分类筛选、商店与配置弹窗在独立组件里；写入路径见 mcp-config-writer.ts。 -->
    <McpServersSection />

    <!-- 运行中 Runtime 的 MCP 输出：连接动作的捕获文本与 /mcp 原始结果，与配置文件写入分开展示。 -->
    <section class="settings-section space-y-4" aria-labelledby="mcp-output-title">
      <h2 id="mcp-output-title" class="panel-section-title">运行中的 MCP 输出</h2>

      <!-- 连接动作的进度与捕获文本：登录需要用户在浏览器里完成授权，可能等待较久。 -->
      <div v-if="commandBanner !== null" class="technical-detail">
        <span class="text-2xs text-desk-muted">{{ commandBanner.title }}</span>
        <p v-if="commandBanner.running" class="mt-1 text-xs">
          等待 Pi 结束该命令；登录期间的浏览器地址与输入请求会出现在通知区与 Extension 对话框里。
        </p>
        <p
          v-else-if="commandBanner.error !== null"
          role="alert"
          class="mt-1 text-xs text-desk-danger"
        >
          {{ commandBanner.error }}
        </p>
        <template v-else>
          <pre
            v-if="commandBanner.messages.length > 0"
            class="technical-detail-text"
          >{{ commandBanner.messages.join('\n') }}</pre>
          <p v-else class="mt-1 text-xs text-desk-muted">
            命令已被 Pi 处理（{{ commandBanner.disposition }}）；本次没有捕获到额外文本，
            可重新探测确认结果。
          </p>
        </template>
      </div>

      <!-- 运行中 Runtime 的 `/mcp` 是另一套连接，只在需要对照时读取，不再作为并列的区块。 -->
      <details class="fold-group">
        <summary>
          <span class="disclosure"></span>
          <span>运行中 Runtime 的原始输出</span>
          <span class="chip font-mono">/mcp</span>
        </summary>
        <div class="fold-group-body">
          <p class="hint-text">
            由 Runtime 自己加载的连接，结果可能与上方探测不同；超时只表示结果未知。
          </p>
          <AppButton
            :disabled="!runtimeReady || mcpView.phase === 'requesting'"
            @click="resourceStore.requestMcpStatus()"
          >
            {{ mcpView.phase === 'requesting' ? '正在读取…' : '读取状态' }}
          </AppButton>
          <p v-if="!runtimeReady" class="hint-text">Runtime 未就绪；先打开或新建会话。</p>
          <p v-if="mcpView.phase === 'error'" role="alert" class="status-notice status-notice-error">
            {{ mcpView.error.message }}
          </p>
          <template v-else-if="mcpView.phase === 'ready'">
            <div v-if="mcpView.messages.length > 0" class="technical-detail">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-2xs text-desk-muted">Pi 的原始输出</span>
                <AppButton
                  variant="unstyled"
                  class="copy-button"
                  @click="copy('mcp-status', mcpView.messages.join('\n'))"
                >
                  {{ copyLabel('mcp-status') }}
                </AppButton>
              </div>
              <pre class="technical-detail-text">{{ mcpView.messages.join('\n') }}</pre>
            </div>
            <p v-else class="hint-text">
              本次请求没有捕获到状态文本；命令可能已由其他 Extension 接管。
            </p>
          </template>
        </div>
      </details>
    </section>

    <!-- 排障：默认折叠，只在真的需要时展开；正常使用时这一区不占视觉权重。 -->
    <details class="fold-group">
      <summary>
        <span class="disclosure"></span>
        <span>排障</span>
        <span v-if="diagnosticCount > 0" class="chip">{{ diagnosticCount }}</span>
      </summary>
      <div class="fold-group-body">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="panel-section-title">启动诊断</h3>
          <AppButton
            variant="compact"
            :disabled="!runtimeReady || diagnosticsLoading"
            @click="resourceStore.refresh()"
          >
            {{ diagnosticsLoading ? '正在读取…' : '重新读取' }}
          </AppButton>
        </div>
        <p v-if="diagnosticsError !== null" role="alert" class="status-notice status-notice-error">
          {{ diagnosticsError.message }}
        </p>
        <p v-else-if="diagnostics.length === 0" class="hint-text">没有诊断输出。</p>
        <div v-else class="technical-detail">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-2xs text-desk-muted">SDK 会话诊断</span>
            <AppButton
              variant="unstyled"
              class="copy-button"
              @click="copy('stderr', diagnostics.join('\n'))"
            >
              {{ copyLabel('stderr') }}
            </AppButton>
          </div>
          <pre class="technical-detail-text">{{ diagnostics.join('\n') }}</pre>
        </div>

        <h3 class="panel-section-title">Extension 运行时错误</h3>
        <p v-if="extensionErrors.length === 0" class="hint-text">没有 Extension 运行时错误。</p>
        <ul v-else class="space-y-1.5">
          <li
            v-for="(entry, index) in extensionErrors"
            :key="`ext-error-${index}`"
            class="list-card"
          >
            <p class="break-all font-mono text-2xs">
              {{ entry.path ?? '来源未知' }} · {{ entry.event ?? '事件未知' }}
            </p>
            <p class="mt-0.5 break-words text-xs text-desk-danger">{{ entry.error }}</p>
          </li>
        </ul>

        <h3 class="panel-section-title">启动失败时的逃生入口</h3>
        <p class="hint-text">
          该逃生入口已随旧的 Runtime 启停一并退役，不再提供。扩展导致会话无法建立时，
          先移除项目 <span class="font-mono">.pi/extensions</span> 或 Pi agent 目录
          <span class="font-mono">extensions</span> 里出错的扩展，再重新打开或新建会话。
        </p>
      </div>
    </details>

    <!-- 运行目录与首启导入：与资源清单同页，但不参与资源读取，也不改配置文件正文。 -->
    <AgentHomeSection />
  </div>
</template>
