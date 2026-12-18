<!-- MCP 服务器分节的左栏：标题与计数、添加入口、搜索、状态筛选胶囊、服务器列表与吸底会话状态条。
     只负责展示与派发意图：搜索词、筛选、选中项与写入互斥都由 McpServersSection 持有，本组件不直接调用桌面桥接，
     因此左栏与右栏检视面板看到的是同一份数据。列表区自己滚动，头部与会话条固定。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import McpServerRow from './McpServerRow.vue'
import type { ServerDisplay } from '../services/mcp-server-display'

/** 一档状态筛选的展示数据；匹配逻辑在 McpServersSection，本组件只渲染。 */
export interface StatusFilterOption {
  readonly id: string
  readonly label: string
  readonly count: number
}

const props = defineProps<{
  /** 当前可见的行（已应用搜索与筛选）。 */
  readonly rows: readonly ServerDisplay[]
  /** 全部服务器数，不受搜索与筛选影响。 */
  readonly total: number
  readonly query: string
  readonly filters: readonly StatusFilterOption[]
  readonly activeFilter: string
  readonly selectedName: string | null
  /** 写入进行中或结果未知时禁用开关与添加。 */
  readonly blocked: boolean
  /** 配置列举的读取阶段，用于区分「还在读」与「确实没有」。 */
  readonly phase: 'idle' | 'loading' | 'ready' | 'error'
  /** 吸底会话条的摘要；null 表示没有活动会话。 */
  readonly session: { readonly tone: 'success' | 'warning' | 'idle'; readonly title: string; readonly detail: string } | null
  /** 有待重载的服务器时显示的数量。 */
  readonly pendingReload: number
}>()

const emit = defineEmits<{
  'update:query': [value: string]
  'update:activeFilter': [value: string]
  select: [name: string]
  toggle: [name: string]
  add: []
  diagnostics: []
  reload: []
}>()

const searchInput = ref<HTMLInputElement | null>(null)
const showEmpty = computed(() => props.phase !== 'loading' && props.phase !== 'idle' && props.rows.length === 0)

function clearQuery(): void {
  emit('update:query', '')
  searchInput.value?.focus()
}
</script>

<template>
  <aside class="mcp-pane mcp-pane--list" aria-label="MCP 服务器列表">
    <div class="mcp-list-head">
      <div class="mcp-list-title-row">
        <h2 class="plugin-list-title">MCP 服务器</h2>
        <span class="count-badge">{{ total }}</span>
      </div>
      <AppButton variant="primary" :disabled="blocked" @click="emit('add')">添加</AppButton>
    </div>

    <div class="plugin-list-search">
      <input
        ref="searchInput"
        :value="query"
        type="search"
        class="text-control w-full"
        placeholder="搜索名称、命令或说明"
        aria-label="搜索 MCP 服务器"
        autocomplete="off"
        spellcheck="false"
        @input="emit('update:query', ($event.target as HTMLInputElement).value)"
      >
      <button
        v-if="query.length > 0"
        type="button"
        class="plugin-search-clear"
        aria-label="清空搜索"
        @click="clearQuery"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="mcp-filter-row" role="group" aria-label="按状态筛选">
      <button
        v-for="option in filters"
        :key="option.id"
        type="button"
        class="mcp-cat"
        :class="{ 'is-on': activeFilter === option.id }"
        :aria-pressed="activeFilter === option.id"
        @click="emit('update:activeFilter', option.id)"
      >
        {{ option.label }} <span class="mcp-cat__n">{{ option.count }}</span>
      </button>
    </div>

    <div class="mcp-pane-scroll scroll-area">
      <p v-if="phase === 'loading' || phase === 'idle'" role="status" class="plugin-list-note">正在读取服务器…</p>
      <template v-else-if="showEmpty">
        <p v-if="total === 0" class="plugin-list-note">暂无 MCP 服务器，点击「添加」开始配置。</p>
        <template v-else>
          <p class="plugin-list-note">没有匹配的服务器。</p>
          <AppButton variant="compact" @click="emit('update:query', ''); emit('update:activeFilter', 'all')">清除筛选</AppButton>
        </template>
      </template>
      <ul v-else class="mcp-row-list">
        <li v-for="item in rows" :key="item.name">
          <McpServerRow
            :item="item"
            :selected="item.name === selectedName"
            :blocked="blocked"
            @select="emit('select', item.name)"
            @toggle="emit('toggle', item.name)"
          />
        </li>
      </ul>
    </div>

    <div class="mcp-session-bar" role="status">
      <button
        type="button"
        class="mcp-session-summary"
        :disabled="session === null && pendingReload === 0"
        @click="emit('diagnostics')"
      >
        <span v-if="session" class="status-dot" :class="session.tone === 'success' ? 'status-dot-ok' : session.tone === 'warning' ? 'status-dot-warn' : 'status-dot-idle'" aria-hidden="true" />
        <span v-else class="status-dot status-dot-idle" aria-hidden="true" />
        <span class="mcp-session-text">
          <span>{{ session?.title ?? '无活动会话' }}</span>
          <span v-if="session?.detail || pendingReload > 0" class="mcp-session-detail">
            {{ session?.detail }}<template v-if="pendingReload > 0">{{ session?.detail ? ' · ' : '' }}{{ pendingReload }} 项待重载</template>
          </span>
        </span>
      </button>
      <AppButton
        v-if="pendingReload > 0 && session"
        variant="compact"
        :disabled="blocked"
        @click="emit('reload')"
      >重载会话</AppButton>
      <AppButton v-else variant="ghost" @click="emit('diagnostics')">诊断</AppButton>
    </div>
  </aside>
</template>

<style scoped>
.mcp-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.875rem 0.75rem 0;
}
.mcp-list-title-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.mcp-list-head :deep(.control-button-primary) {
  height: 1.75rem;
  padding-inline: 0.75rem;
  font-size: var(--text-xs);
}
.mcp-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  padding: 0.625rem 0.75rem 0.5rem;
}
.mcp-row-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.mcp-row-list > li + li {
  margin-top: 0.125rem;
}
.mcp-session-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
}
.mcp-session-text > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mcp-session-detail {
  color: var(--color-desk-muted);
}
</style>
