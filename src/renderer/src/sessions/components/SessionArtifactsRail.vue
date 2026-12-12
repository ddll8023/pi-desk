<!-- 会话快照：状态跟随当前轮，计划与文件、活动、来源沿用宿主会话索引。文件只读展示，不打开标签页。 -->
<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { useRuntimeStore } from '../stores/runtime'
import { useChatNavigationStore } from '../stores/chat-navigation'
import { useSessionViewStore } from '../stores/session-view'
import { useWorkspaceTabsStore } from '../../workspace/stores/workspace-tabs'
import { createChatViewCache } from '../chat-view'
import { sessionArtifactsOf } from '../session-artifacts'
import AppTooltip from '../../ui/AppTooltip.vue'

const props = defineProps<{ readonly open: boolean }>()
const emit = defineEmits<{ (event: 'toggle'): void }>()
const chatNavigation = useChatNavigationStore()
const sessionView = useSessionViewStore()
const tabs = useWorkspaceTabsStore()
const { displayMessages, displayTools, activity, view: runtime } = storeToRefs(useRuntimeStore())
const cache = createChatViewCache()
const turns = computed(() => cache.toTurns(displayMessages.value, displayTools.value))
const view = computed(() => {
  const info = runtime.value.phase === 'ready' ? runtime.value.snapshot.info : null
  return sessionArtifactsOf({
    activity: activity.value, turns: turns.value, tools: displayTools.value,
    streaming: info?.isStreaming === true, compacting: info?.isCompacting === true
  })
})

const icons = {
  进行中: 'M21 12a9 9 0 1 1-9-9', 已完成: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  已停止: 'M5 5h14v14H5z', 已失败: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6m0 4v.1',
  pending: 'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0', completed: 'M5 12l4 4L19 6',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h5', skill: 'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',
  plugin: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  agent: 'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 20a7 6 0 0 1 14 0', mcp: 'M3 4h18v6H3zM3 14h18v6H3z',
  link: 'M14 4h6v6M20 4L9 15M10 5H4v15h15v-6', search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6'
}
const labels = { plan: '执行计划', changes: '文件变更', reads: '读取文件', activity: '执行活动', sources: '参考来源' }
type Group = keyof typeof labels
const open = reactive<Record<Group, boolean>>({ plan: true, changes: true, reads: false, activity: true, sources: true })
const completed = computed(() => view.value.plan.items.filter(item => item.status === 'completed').length)
const round = computed(() => {
  const id = view.value.plan.turnEntryId
  return id === null ? 0 : turns.value.findIndex(turn => turn.user?.entryId === id) + 1
})

interface Row {
  key: string
  text: string
  tip: string
  icon: keyof typeof icons
  meta?: string | null
  tone?: string
  anchor?: string | null
  url?: string | null
}
interface Section { title?: string; rows: Row[] }

/** 计划可跨轮保留，旧轮未完成的条目不能冒充当前动作。 */
const planRows = computed<Row[]>(() => view.value.plan.items.map((item, index) => {
  const current = item.status === 'in_progress' && round.value === turns.value.length && round.value > 0
  const state = current && view.value.status.label !== '已完成' ? view.value.status.label : null
  const done = item.status === 'completed'
  return {
    key: String(index), text: item.text, tip: `${item.text} · ${state ?? (done ? '已完成' : '未完成')}`,
    icon: state ?? (done ? 'completed' : 'pending'), tone: done ? 'is-done' : state === '进行中' ? 'is-active' : state === '已失败' ? 'is-failed' : '',
    meta: state === '已停止' || state === '已失败' ? state : null
  }
}))

/** 组计数只统计可见索引行，调用次数在行尾单列。 */
const groups = computed(() => {
  const data = view.value
  const sections: Record<Group, Section[]> = {
    plan: [{ rows: planRows.value }], changes: [], reads: [],
    activity: [
      { title: '技能', rows: data.skills.map(skill => ({ key: skill.name, text: skill.name, tip: skill.name, icon: 'skill', meta: `×${skill.count}` })) },
      { title: '扩展工具', rows: data.plugins.map(tool => ({ key: tool.toolName, text: tool.toolName, tip: tool.toolName, icon: 'plugin', meta: `×${tool.count}` })) },
      { title: '子智能体', rows: data.agents.map(agent => ({ key: agent.taskId, text: agent.label, tip: agent.title, icon: 'agent', anchor: agent.anchor })) },
      { title: 'MCP', rows: data.mcp.map(tool => ({ key: tool.key, text: `${tool.server}:${tool.tool}`, tip: `${tool.server}:${tool.tool}`, icon: 'mcp', anchor: tool.anchor, meta: `×${tool.count}` })) }
    ],
    sources: [{ rows: data.sources.map(source => ({ key: source.key, text: source.label, tip: source.url ?? source.label,
      icon: source.url ? 'link' : 'search', url: source.url, anchor: source.anchor })) }]
  }
  for (const key of ['changes', 'reads'] as const) {
    sections[key].push({ rows: data[key].map(file => ({
      key: file.key, text: file.label, icon: 'file', meta: file.directory,
      tip: `${file.key} · ${[file.reads && `读取 ${file.reads} 次`, file.writes && `写入 ${file.writes} 次`].filter(Boolean).join(' · ')}`
    })) })
  }
  return (Object.keys(labels) as Group[]).map(key => ({
    key, title: labels[key], sections: sections[key].filter(section => section.rows.length),
    count: sections[key].reduce((sum, section) => sum + section.rows.length, 0)
  })).filter(group => group.count > 0)
})

/** 网页优先走内置浏览器，检索记录与执行活动定位到原轮。 */
function navigate(row: Row): void {
  if (row.url) void tabs.openBrowserTab(row.url)
  else if (row.anchor) chatNavigation.requestJump(sessionView.key, row.anchor)
}
</script>

<template>
  <aside v-if="!view.empty" class="session-artifacts" :class="{ 'is-collapsed': !props.open }" aria-label="会话快照">
    <AppTooltip v-if="!props.open" label="展开会话快照" mode="floating">
      <button type="button" class="sa-handle" aria-label="展开会话快照" @click="emit('toggle')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        <span class="sa-handle-text">会话快照</span>
      </button>
    </AppTooltip>
    <div v-else class="session-artifacts-inner">
      <header class="sa-head">
        <div class="sa-state" role="status" :data-state="view.status.label">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[view.status.label]" /></svg>
          <div class="sa-state-text">{{ view.status.label }}<span v-if="view.status.action">{{ view.status.action }}</span></div>
        </div>
        <AppTooltip label="收起会话快照" mode="floating">
          <button type="button" class="sa-toggle" aria-label="收起会话快照" @click="emit('toggle')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </AppTooltip>
      </header>
      <div class="sa-body">
        <section v-for="group in groups" :key="group.key" class="sa-group">
          <h2 class="sa-title">
            <button type="button" class="sa-group-toggle" :aria-expanded="open[group.key]" @click="open[group.key] = !open[group.key]">
              <svg class="sa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              {{ group.title }}
              <span v-if="group.key === 'plan' && round" class="sa-hint">第 {{ round }} 轮</span>
              <span class="sa-count"><template v-if="group.key === 'plan'">{{ completed }} / </template>{{ group.count }}</span>
            </button>
          </h2>
          <template v-if="open[group.key]">
            <div v-if="group.key === 'plan'" class="sa-meter" :style="{ '--sa-steps': group.count }" role="progressbar" aria-label="计划完成进度" :aria-valuemax="group.count" :aria-valuenow="completed">
              <i v-for="n in group.count" :key="n" :class="{ 'is-filled': n <= completed }" />
            </div>
            <div v-for="section in group.sections" :key="section.title ?? group.key">
              <p v-if="section.title" class="sa-subtitle">{{ section.title }}</p>
              <ul class="sa-list" :class="{ 'is-plan': group.key === 'plan' }">
                <li v-for="row in section.rows" :key="row.key">
                  <AppTooltip mode="floating" :label="row.tip">
                    <component :is="row.url || row.anchor ? 'button' : 'div'" :type="row.url || row.anchor ? 'button' : undefined"
                      class="sa-item" :class="[row.tone, { 'is-action': row.url || row.anchor }]" tabindex="0"
                      v-on="row.url || row.anchor ? { click: () => navigate(row) } : {}">
                      <svg class="sa-box" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[row.icon]" /></svg>
                      <span class="sa-text">{{ row.text }}</span>
                      <span v-if="row.meta" class="sa-meta">{{ row.meta }}</span>
                      <span v-if="group.key === 'changes'" class="sa-meta">写入</span>
                    </component>
                  </AppTooltip>
                </li>
              </ul>
            </div>
          </template>
        </section>
      </div>
    </div>
  </aside>
</template>
