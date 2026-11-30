<!--
  会话快照：嵌在会话画布右侧留白里的常驻面板，按「整个会话」聚合当前状态、计划、产物、执行活动与来源。

  左侧消息区是流水账，这里是索引：分组只放聚合后的最新事实，点一条就回到左侧产生它的那一轮。
  数据全部来自宿主按会话累计的 activity（文件、技能、扩展工具、MCP、计划与按轮归组）与全量工具执行，
  不按单条回答推导——按轮口径只留给左侧回合头。

  与右侧文件树面板互斥：后者占列时整块不渲染，两块不并存掠画布宽度；开合按会话键记忆，不做覆盖式浮层。
  分组为空就不渲染该组，分组与摘要全空时整块不渲染。

  窄栏只放索引，不承载全文：计划与产物单行截断，完整内容看悬浮提示（计划给整条待办，产物给完整路径）；
  产物路径从尾部开始显示，列宽装不下时裁掉开头的绝对路径段，留下文件名与末段目录。
  这一组不提供点击动作——在快照里读路径时跳去文件标签页会打断当前阅读，打开文件走左侧文件树。
-->
<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { useRuntimeStore } from '../stores/runtime'
import { useChatNavigationStore } from '../stores/chat-navigation'
import { useSessionViewStore } from '../stores/session-view'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { createChatViewCache, type ChatTurnView } from '../chat-view'
import { sessionArtifactsOf } from '../session-artifacts'
import AppTooltip from '../../ui/AppTooltip.vue'

const props = defineProps<{
  /** 面板是否展开；收起后只剩一条竖向入口。 */
  readonly open: boolean
}>()

const emit = defineEmits<{
  /** 切换面板开合；状态由父级按会话键保存。 */
  (event: 'toggle'): void
}>()

const runtimeStore = useRuntimeStore()
const chatNavigation = useChatNavigationStore()
const sessionViewStore = useSessionViewStore()
const workspaceTabsStore = useWorkspaceTabsStore()
const { displayMessages, displayTools, activity } = storeToRefs(runtimeStore)

/** 与消息列表同一套转换：技能块与工具执行条目只有渲染项里才有。 */
const viewCache = createChatViewCache()
const turns = computed<readonly ChatTurnView[]>(() => viewCache.toTurns(displayMessages.value, displayTools.value))

const view = computed(() => sessionArtifactsOf({
  activity: activity.value,
  turns: turns.value,
  tools: displayTools.value
}))

/** 计划的轮次标注：按提交轮在会话里的序号给出「第 N 轮」，取不到时不标。 */
const planRoundLabel = computed(() => {
  const entryId = view.value.plan.turnEntryId
  if (entryId === null) return null
  const index = turns.value.findIndex(turn => turn.user?.entryId === entryId)
  return index < 0 ? null : `第 ${index + 1} 轮`
})

const updatedLabel = computed(() => {
  const timestamp = view.value.status.updatedAt
  if (timestamp === null) return null
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
})

/** 网页在内置浏览器里打开，与手动打开的浏览器共用同一套标签。 */
function openLink(url: string): void {
  void workspaceTabsStore.openBrowserTab(url)
}

/** 跳回左侧产生这一条的那一轮；锚点缺失时条目不可点。 */
function jump(anchor: string | null): void {
  if (anchor === null) return
  chatNavigation.requestJump(sessionViewStore.key, anchor)
}

/** 分组折叠：只在本进程内记，默认全部展开；面板收起再展开、切换会话都保持当前选择。 */
const groupOpen = reactive({ plan: true, files: true, activity: true, sources: true })
type GroupKey = keyof typeof groupOpen

function toggleGroup(key: GroupKey): void {
  groupOpen[key] = !groupOpen[key]
}

/** 折叠后仍能看出该组有多少条：计数与展开时看到的行数一致，不另做统计。 */
function groupCount(key: GroupKey): number {
  if (key === 'plan') return view.value.plan.items.length
  if (key === 'files') return view.value.files.length
  if (key === 'sources') return view.value.sources.length
  return view.value.agents.length + view.value.skills.length + view.value.plugins.length + view.value.mcp.length
}
</script>

<template>
  <aside
    v-if="!view.empty"
    class="session-artifacts"
    :class="{ 'is-collapsed': !props.open }"
    aria-label="会话快照"
  >
    <!-- 收起态只留一条竖向入口：面板收起时用户仍能看到这里有内容并一步展开。 -->
    <button
      v-if="!props.open"
      type="button"
      class="sa-handle"
      title="展开会话快照"
      aria-label="展开会话快照"
      @click="emit('toggle')"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" /><path d="M8.5 12.4l2.3 2.3 4.7-4.9" />
      </svg>
      <span class="sa-handle-text">会话快照</span>
    </button>

    <div v-else class="session-artifacts-inner">
      <header class="sa-head">
        <span class="sa-state" :class="{ 'is-running': view.status.running, 'is-failed': view.status.failed }" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9" /><path d="M8.5 12.4l2.3 2.3 4.7-4.9" />
          </svg>
        </span>
        <span class="sa-state-text">{{ view.status.label }}</span>
        <span v-if="updatedLabel !== null" class="sa-time">{{ updatedLabel }}</span>
        <AppTooltip label="收起会话快照">
          <button type="button" class="sa-toggle" aria-label="收起会话快照" @click="emit('toggle')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m14 6-6 6 6 6" />
            </svg>
          </button>
        </AppTooltip>
      </header>

      <!-- 面板高度锁在视口内：头部固定，摘要与各分组在 sa-body 里纵向滚动。 -->
      <div class="sa-body">
      <p v-if="view.status.summary !== null" class="sa-summary">{{ view.status.summary }}</p>

      <section v-if="view.plan.items.length > 0" class="sa-group">
        <h2 class="sa-title">
          <button type="button" class="sa-group-toggle" :aria-expanded="groupOpen.plan" @click="toggleGroup('plan')">
            <svg class="sa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            <span>计划</span>
            <span v-if="planRoundLabel !== null" class="sa-hint">{{ planRoundLabel }}</span>
            <span class="sa-count">{{ groupCount('plan') }}</span>
          </button>
        </h2>
        <ul v-if="groupOpen.plan" class="sa-list">
          <li v-for="(item, index) in view.plan.items" :key="`plan:${index}`">
            <div class="sa-item" :title="item.text" :class="{ 'is-done': item.status === 'completed', 'is-active': item.status === 'in_progress' }">
              <span class="sa-box is-plan" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path v-if="item.status === 'completed'" d="m5 12.5 4 4 9-9" />
                  <circle v-else cx="12" cy="12" r="5" :fill="item.status === 'in_progress' ? 'currentColor' : 'none'" />
                </svg>
              </span>
              <span class="sa-text">{{ item.text }}</span>
            </div>
          </li>
        </ul>
      </section>

      <section v-if="view.files.length > 0" class="sa-group">
        <h2 class="sa-title">
          <button type="button" class="sa-group-toggle" :aria-expanded="groupOpen.files" @click="toggleGroup('files')">
            <svg class="sa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            <span>产物</span>
            <span class="sa-count">{{ groupCount('files') }}</span>
          </button>
        </h2>
        <ul v-if="groupOpen.files" class="sa-list">
          <!-- 产物行只做索引：路径从尾部显示（见 .sa-text.is-tail），整条路径在悬浮提示里。 -->
          <li v-for="file in view.files" :key="file.key">
            <div class="sa-item" :title="file.key">
              <span class="sa-box is-file" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
              </span>
              <span class="sa-text is-tail"><span>{{ file.label }}</span></span>
              <span class="sa-meta">{{ file.writes }}</span>
            </div>
          </li>
        </ul>
      </section>

      <section v-if="view.skills.length > 0 || view.plugins.length > 0 || view.agents.length > 0 || view.mcp.length > 0" class="sa-group">
        <h2 class="sa-title">
          <button type="button" class="sa-group-toggle" :aria-expanded="groupOpen.activity" @click="toggleGroup('activity')">
            <svg class="sa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            <span>执行活动</span>
            <span class="sa-count">{{ groupCount('activity') }}</span>
          </button>
        </h2>
        <div v-if="groupOpen.activity" class="sa-activity">
          <!-- 技能与扩展工具分开列：前者是 Pi 展开的 Skill，后者是随包或用户装的扩展注册的工具。 -->
          <div v-if="view.skills.length > 0" class="sa-sub">
            <p class="sa-subtitle">技能</p>
            <ul class="sa-list">
              <li v-for="skill in view.skills" :key="`skill:${skill.name}`">
                <div class="sa-item" :title="skill.name">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 4.9 5.3.6-4 3.7 1.1 5.3-4.6-2.6-4.6 2.6 1.1-5.3-4-3.7 5.3-.6z" /></svg>
                  </span>
                  <span class="sa-text">{{ skill.name }}</span>
                  <span class="sa-meta">{{ skill.count }}</span>
                </div>
              </li>
            </ul>
          </div>
          <div v-if="view.plugins.length > 0" class="sa-sub">
            <p class="sa-subtitle">扩展工具</p>
            <ul class="sa-list">
              <li v-for="plugin in view.plugins" :key="`plugin:${plugin.toolName}`">
                <div class="sa-item" :title="plugin.toolName">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
                  </span>
                  <span class="sa-text">{{ plugin.toolName }}</span>
                  <span class="sa-meta">{{ plugin.count }}</span>
                </div>
              </li>
            </ul>
          </div>
          <div v-if="view.agents.length > 0" class="sa-sub">
            <p class="sa-subtitle">子智能体</p>
            <ul class="sa-list">
              <li v-for="agent in view.agents" :key="`agent:${agent.taskId}`">
                <button v-if="agent.anchor !== null" type="button" class="sa-item is-action" :title="agent.title" @click="jump(agent.anchor)">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 19c.7-3 3.4-4.6 6.5-4.6s5.8 1.6 6.5 4.6" /></svg>
                  </span>
                  <span class="sa-text">{{ agent.label }}</span>
                </button>
                <div v-else class="sa-item" :title="agent.title">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 19c.7-3 3.4-4.6 6.5-4.6s5.8 1.6 6.5 4.6" /></svg>
                  </span>
                  <span class="sa-text">{{ agent.label }}</span>
                </div>
              </li>
            </ul>
          </div>
          <div v-if="view.mcp.length > 0" class="sa-sub">
            <p class="sa-subtitle">MCP</p>
            <ul class="sa-list">
              <li v-for="row in view.mcp" :key="`mcp:${row.key}`">
                <button v-if="row.anchor !== null" type="button" class="sa-item is-action" :title="`${row.server}:${row.tool}`" @click="jump(row.anchor)">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /></svg>
                  </span>
                  <span class="sa-text">{{ row.server }}:{{ row.tool }}</span>
                  <span class="sa-meta">{{ row.count }}</span>
                </button>
                <div v-else class="sa-item" :title="`${row.server}:${row.tool}`">
                  <span class="sa-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /></svg>
                  </span>
                  <span class="sa-text">{{ row.server }}:{{ row.tool }}</span>
                  <span class="sa-meta">{{ row.count }}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section v-if="view.sources.length > 0" class="sa-group">
        <h2 class="sa-title">
          <button type="button" class="sa-group-toggle" :aria-expanded="groupOpen.sources" @click="toggleGroup('sources')">
            <svg class="sa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            <span>来源</span>
            <span class="sa-count">{{ groupCount('sources') }}</span>
          </button>
        </h2>
        <ul v-if="groupOpen.sources" class="sa-list">
          <li v-for="row in view.sources" :key="`src:${row.key}`">
            <button
              v-if="row.url !== null"
              type="button"
              class="sa-item is-action"
              :title="row.url"
              @click="openLink(row.url)"
            >
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3.5 12h17M12 3.2c2.4 2.5 3.6 5.5 3.6 8.8S14.4 18.3 12 20.8c-2.4-2.5-3.6-5.5-3.6-8.8S9.6 5.7 12 3.2Z" /></svg>
              </span>
              <span class="sa-text">{{ row.label }}</span>
            </button>
            <button
              v-else-if="row.anchor !== null"
              type="button"
              class="sa-item is-action"
              :title="row.label"
              @click="jump(row.anchor)"
            >
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.6-3.6" /></svg>
              </span>
              <span class="sa-text">{{ row.label }}</span>
            </button>
            <div v-else class="sa-item" :title="row.label">
              <span class="sa-box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.6-3.6" /></svg>
              </span>
              <span class="sa-text">{{ row.label }}</span>
            </div>
          </li>
        </ul>
      </section>

      </div>
    </div>
  </aside>
</template>
