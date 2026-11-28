<!--
  本轮产物：嵌在会话画布右侧留白里的悬浮信息块，按「一条回答」列出子智能体、技能与 MCP、产出文件、
  网页查阅，并给一行摘要与更新时间。正文里不再重复这些信息。

  数据由 round-artifacts 从这里认定的“当前轮”派生：优先取对话导航登记的当前阅读轮，未登记时退回最后一轮；
  文件写入取自宿主按轮归组的 activity.turns，用该轮用户消息的条目 ID 对齐。本组件不持有滚动与折叠权威，
  也不改写正文，只读取投影并在收起态整体让位。四组与摘要都为空时整块不渲染，不占画布右侧宽度。

  收起态由右侧文件树面板决定（父级传入 collapsed）：宽度与透明度走过渡，内层固定原宽，文字不在过渡期间重排。
-->
<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRuntimeStore } from '../stores/runtime'
import { useChatNavigationStore } from '../stores/chat-navigation'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { roundArtifactsOf, type RoundArtifact, type RoundTurnInput } from '../round-artifacts'
import type { SessionTurnFiles } from '../../../../shared/runtime/projection'
import type { ChatMessageView } from '../chat-view'

const props = defineProps<{
  /** 右侧文件树面板展开时整块收起，让出同一块位置。 */
  readonly collapsed: boolean
}>()

const runtimeStore = useRuntimeStore()
const chatNavigation = useChatNavigationStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const { displayMessages } = storeToRefs(runtimeStore)

/**
 * 当前轮：以对话导航发布的阅读轮为准（用户在正文里滚到哪一轮就显示哪一轮），
 * 未登记时用最后一轮；轮边界是用户消息到下一个用户消息之前。
 */
const roundInput = computed<RoundTurnInput | null>(() => {
  const messages = displayMessages.value
  if (messages.length === 0) return null
  const activeId = chatNavigation.activeId
  let start = activeId === null ? -1 : messages.findIndex(message => message.id === activeId && message.role === 'user')
  if (start < 0) {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index]?.role === 'user') {
        start = index
        break
      }
    }
  }
  if (start < 0) return null
  const user = messages[start] ?? null
  const responses: ChatMessageView[] = []
  for (let index = start + 1; index < messages.length; index += 1) {
    const message = messages[index]
    if (message === undefined || message.role === 'user') break
    responses.push(message)
  }
  let endedAt: number | null = null
  for (let index = responses.length - 1; index >= 0; index -= 1) {
    const ended = responses[index]?.generation?.endedAt ?? null
    if (ended !== null) {
      endedAt = ended
      break
    }
  }
  return { user, responses, endedAt }
})

/** 本轮写入的文件：宿主按轮归组，用本轮用户消息的条目 ID 对齐；没有条目 ID 时不给别的轮次的记录。 */
const turnFiles = computed<SessionTurnFiles | null>(() => {
  const entryId = roundInput.value?.user?.entryId ?? null
  if (entryId === null) return null
  return runtimeStore.activity?.turns.find(item => item.turnEntryId === entryId) ?? null
})

const view = computed(() => roundArtifactsOf(roundInput.value, turnFiles.value))
/** 更新时间只作为元信息展示；时间戳缺失时整行不渲染，不写“未知”。 */
const updatedLabel = computed(() => {
  const timestamp = view.value.updatedAt
  if (timestamp === null) return null
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
})

/** 产出文件直接交给编辑器打开；相对路径由宿主折叠而成，不再二次拼接。 */
function openArtifact(file: RoundArtifact): void {
  workspaceTabsStore.openFileTab(file.key)
}

/** 网页查阅在内置浏览器里打开，与手动打开的浏览器共用同一套标签。 */
function openLink(url: string): void {
  void workspaceTabsStore.openBrowserTab(url)
}

function mcpLabel(server: string, tool: string): string {
  return `${server}:${tool}`
}
</script>

<template>
  <aside
    v-if="!view.empty"
    class="session-artifacts"
    :class="{ 'is-collapsed': props.collapsed }"
    :inert="props.collapsed"
    :aria-hidden="props.collapsed"
    aria-label="本轮产物"
  >
    <div class="session-artifacts-inner">
      <span class="sa-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" /><path d="M8.5 12.4l2.3 2.3 4.7-4.9" />
        </svg>
      </span>
      <p v-if="updatedLabel !== null" class="sa-time">更新于 {{ updatedLabel }}</p>
      <p v-if="view.summary !== null" class="sa-summary">{{ view.summary }}</p>

      <section v-if="view.agents.length > 0" class="sa-group">
        <h2 class="sa-title">子智能体</h2>
        <ul class="sa-list">
          <li v-for="agent in view.agents" :key="agent.taskId">
            <div class="sa-item">
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 19c.7-3 3.4-4.6 6.5-4.6s5.8 1.6 6.5 4.6" /></svg>
              </span>
              <span class="sa-text">{{ agent.label }}</span>
            </div>
          </li>
        </ul>
      </section>

      <section v-if="view.skills.length > 0 || view.mcp.length > 0" class="sa-group">
        <h2 class="sa-title">技能与 MCP</h2>
        <ul class="sa-list">
          <li v-for="skill in view.skills" :key="`skill:${skill.name}`">
            <div class="sa-item">
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 4.9 5.3.6-4 3.7 1.1 5.3-4.6-2.6-4.6 2.6 1.1-5.3-4-3.7 5.3-.6z" /></svg>
              </span>
              <span class="sa-text">{{ skill.name }}</span>
            </div>
          </li>
          <li v-for="server in view.mcp" :key="`mcp:${server.server}:${server.tool}`">
            <div class="sa-item">
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01" /></svg>
              </span>
              <span class="sa-text">{{ mcpLabel(server.server, server.tool) }}</span>
            </div>
          </li>
        </ul>
      </section>

      <section v-if="view.artifacts.length > 0" class="sa-group">
        <h2 class="sa-title">产出</h2>
        <ul class="sa-list">
          <li v-for="file in view.artifacts" :key="file.key">
            <button type="button" class="sa-item is-action" :title="file.key" @click="openArtifact(file)">
              <span class="sa-box is-file" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
              </span>
              <span class="sa-text">{{ file.label }}</span>
            </button>
          </li>
        </ul>
      </section>

      <section v-if="view.links.length > 0" class="sa-group">
        <h2 class="sa-title">网页查阅</h2>
        <ul class="sa-list">
          <li v-for="link in view.links" :key="link.key">
            <button
              v-if="link.url !== null"
              type="button"
              class="sa-item is-action"
              :title="link.url"
              @click="link.url !== null && openLink(link.url)"
            >
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3.5 12h17M12 3.2c2.4 2.5 3.6 5.5 3.6 8.8S14.4 18.3 12 20.8c-2.4-2.5-3.6-5.5-3.6-8.8S9.6 5.7 12 3.2Z" /></svg>
              </span>
              <span class="sa-text">{{ link.label }}</span>
            </button>
            <!-- 检索记录没有地址：只作为本轮查过什么的线索，不给点击。 -->
            <div v-else class="sa-item" :title="link.label">
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.6-3.6" /></svg>
              </span>
              <span class="sa-text">{{ link.label }}</span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </aside>
</template>
