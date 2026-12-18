<!-- MCP 列表行：图标 + 名称 + 来源标签 + 次行状态，右侧启停开关。
     主体是选中目标（按钮），开关是同级按钮——两者不嵌套，键盘可分别到达。
     只读与项目覆盖时开关禁用；只读在行尾标出，项目覆盖由名称旁的来源标签表达，原因只在右栏提示条出现。
     行内只放高信号信息；连接详情、动作与配置都在右栏检视面板。 -->
<script setup lang="ts">
import type { ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  item: ServerDisplay
  selected: boolean
  /** 写入进行中或结果未知时禁用开关，与其它写入共用一把互斥锁。 */
  blocked: boolean
}>()
const emit = defineEmits<{ select: []; toggle: [] }>()
</script>

<template>
  <div
    :id="'mcp-server-' + item.name"
    class="mcp-row"
    :class="{ 'is-selected': selected, 'is-off': !item.enabled }"
  >
    <button
      type="button"
      class="mcp-row-main"
      :aria-pressed="selected"
      @click="emit('select')"
    >
      <span class="mcp-row-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="item.icon === 'github'" class="mark-github" d="M9 21v-3q0-1 1-2c-4-.4-7-2-7-6 0-2 .7-3 2-4q-.6-2 0-4l4 2q3-1 6 0l4-2q.6 2 0 4c1.3 1 2 2 2 4 0 4-3 5.6-7 6q1 1 1 2v3M9 19c-5 1-4-3-7-3" />
          <g v-else-if="item.icon === 'feishu'">
            <path fill="currentColor" stroke="none" d="M2 6c6 5 12 5 20 0L12 21Z" />
            <path fill="var(--color-desk-success)" stroke="none" d="M3 3c7 6 12 6 19 3C14 16 6 12 3 3" />
          </g>
          <g v-else-if="item.icon === 'web'"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></g>
          <g v-else><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m6 9 3 3-3 3m6 0h5" /></g>
        </svg>
      </span>
      <span class="mcp-row-text">
        <span class="mcp-row-title">
          <span class="mcp-row-name">{{ item.name }}</span>
          <span v-if="item.scope !== '全局'" class="mcp-row-scope">{{ item.scope }}</span>
        </span>
        <span class="mcp-row-state" :class="'tone-' + item.tone" aria-live="polite">{{ item.label }}</span>
      </span>
    </button>
    <button
      v-if="item.switchable"
      type="button"
      role="switch"
      class="plugin-switch"
      :aria-checked="item.enabled"
      :aria-label="(item.enabled ? '停用 ' : '启用 ') + item.name"
      :disabled="blocked"
      @click="emit('toggle')"
    >
      <span></span>
    </button>
    <!-- 行尾只放「只读」这一件事；项目覆盖态的状态已由名称旁标签表达，原因在右栏，这里不再重复。 -->
    <span v-else-if="item.scope !== '项目覆盖'" class="mcp-row-readonly">只读</span>
    <span v-else class="mcp-row-readonly" aria-hidden="true" />
  </div>
</template>

<style scoped>
.mcp-row-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
}
</style>
