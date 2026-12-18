<!-- MCP 服务器分节的右栏检视面板：吸顶重载横幅、身份头部（含上下文主操作、编辑与更多菜单）、三格摘要，
     以及使用方式、连接配置、会话回执三张分区卡。
     只接收展示模型与派发意图：动作、复制与删除确认都由 McpServersSection 执行，本组件不读 Store、不调桥接。
     同一事实只出现一次：运行态状态在头部以「色点 + 文案」出现，左栏行只是它的缩略；「只读」只在左栏来源标签出现，
     头部下方的提示条只写原因；保存后的「重载生效」只由吸顶横幅表达。 -->
<script setup lang="ts">
import { computed, useId } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import McpConnectionCard from './McpConnectionCard.vue'
import McpExposureControl from './McpExposureControl.vue'
import McpReceiptCard from './McpReceiptCard.vue'
import McpServerMenu from './McpServerMenu.vue'
import type { ServerAction, ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  item: ServerDisplay
  /** 存在待重载的配置且有活动会话时显示吸顶横幅。 */
  needsReload: boolean
  /** 写入互斥：进行中或结果未知时禁用所有会下写或会改变会话的入口。 */
  writeBlocked: boolean
  commandBlocked: boolean
  statusPhase: 'idle' | 'requesting' | 'ready' | 'error'
  sessionAvailable: boolean
}>()
const emit = defineEmits<{ action: [id: ServerAction]; exposure: [value: string]; diagnostics: [] }>()

const titleId = useId()
const toneClass = computed(() => ({
  idle: 'text-desk-muted', success: 'text-desk-success', warning: 'text-desk-warning',
  danger: 'text-desk-danger', accent: 'text-desk-accent'
}[props.item.tone]))
/** 只读原因：项目级、项目覆盖、认证无法安全回写三种，各一句话。 */
const readonlyReason = computed(() => {
  if (props.item.scope === '项目 · 只读') return '此配置来自项目的 .pi/mcp.json，设置页只读；编辑或启停请修改项目配置文件。'
  if (props.item.scope === '项目覆盖') return '启停与工具使用方式由项目的 .pi/mcp.json 覆盖，全局配置仍可编辑。'
  if (props.item.auth === '认证配置只读') return '此认证方式无法在表单中安全编辑，请修改原配置文件。'
  return ''
})
</script>

<template>
  <section class="mcp-pane mcp-pane--detail" :aria-labelledby="titleId">
    <div v-if="needsReload" class="status-notice status-notice-warn mcp-reload-banner" role="status">
      <span class="mcp-reload-text">配置已保存，重载当前会话后生效。</span>
      <AppButton variant="compact" :disabled="commandBlocked" @click="emit('action', 'reload')">重载会话</AppButton>
    </div>

    <header class="mcp-inspector-head">
      <div class="mcp-inspector-identity">
        <span class="mcp-inspector-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="item.icon === 'github'" fill="currentColor" stroke="none" d="M9 21v-3q0-1 1-2c-4-.4-7-2-7-6 0-2 .7-3 2-4q-.6-2 0-4l4 2q3-1 6 0l4-2q.6 2 0 4c1.3 1 2 2 2 4 0 4-3 5.6-7 6q1 1 1 2v3M9 19c-5 1-4-3-7-3" />
            <g v-else-if="item.icon === 'feishu'" stroke="none">
              <path fill="currentColor" d="M2 6c6 5 12 5 20 0L12 21Z" />
              <path fill="var(--color-desk-success)" d="M3 3c7 6 12 6 19 3C14 16 6 12 3 3" />
            </g>
            <g v-else-if="item.icon === 'web'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></g>
            <g v-else fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m6 9 3 3-3 3m6 0h5" /></g>
          </svg>
        </span>
        <div class="min-w-0 flex-1">
          <div class="mcp-inspector-title-row">
            <h2 :id="titleId" class="mcp-inspector-title">{{ item.name }}</h2>
            <span class="chip">{{ item.scope }}</span>
          </div>
          <p class="mcp-inspector-summary">
            <span class="mcp-status" :class="toneClass"><span class="status-dot mcp-status-dot" :class="'tone-' + item.tone" aria-hidden="true" />{{ item.label }}</span>
            <span v-if="item.description" class="mcp-desc">{{ item.description }}</span>
          </p>
        </div>
        <div class="mcp-inspector-actions">
          <AppButton
            v-if="item.primary"
            variant="primary"
            :disabled="commandBlocked"
            @click="emit('action', item.primary.id)"
          >{{ item.primary.label }}</AppButton>
          <AppButton v-if="item.editable" :disabled="writeBlocked" @click="emit('action', 'edit')">编辑配置</AppButton>
          <McpServerMenu
            v-if="item.menu.length"
            :name="item.name"
            :items="item.menu"
            :disabled="writeBlocked"
            @action="emit('action', $event)"
          />
        </div>
      </div>
      <p v-if="readonlyReason" class="mcp-readonly-note status-notice status-notice-info">{{ readonlyReason }}</p>
      <p v-else-if="item.primary && item.primaryBlocked" class="mcp-readonly-note status-notice status-notice-info">{{ item.primaryBlocked }}</p>
    </header>

    <div class="mcp-inspector-scroll scroll-area">
      <dl class="mcp-metrics">
        <div class="mcp-metric">
          <dt>运行态工具数</dt>
          <dd>
            <span class="mcp-metric-value tabular-nums">{{ item.count ?? '—' }}</span>
            <span class="mcp-metric-unit">{{ item.count !== null ? '个 · 由 /mcp 报告' : item.enabled ? '会话启动后报告' : '已停用' }}</span>
          </dd>
        </div>
        <div class="mcp-metric">
          <dt>传输方式</dt>
          <dd><span class="mcp-metric-value">{{ item.transport === 'http' ? '远程服务' : '本地命令' }}</span><span class="mcp-metric-unit">{{ item.transport === 'http' ? 'streamable HTTP' : 'stdio' }}</span></dd>
        </div>
        <div class="mcp-metric">
          <dt>认证方式</dt>
          <dd><span class="mcp-metric-value mcp-metric-value--text">{{ item.auth }}</span></dd>
        </div>
      </dl>

      <McpExposureControl :item="item" :blocked="writeBlocked" @change="emit('exposure', $event)" />
      <McpConnectionCard :item="item" />
      <McpReceiptCard
        :item="item"
        :status-phase="statusPhase"
        :session-available="sessionAvailable"
        :refresh-blocked="commandBlocked"
        @diagnostics="emit('diagnostics')"
        @refresh="emit('action', 'refresh')"
      />
    </div>
  </section>
</template>

<style scoped>
.mcp-reload-text {
  flex: 1;
  align-self: center;
}
.mcp-status {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-weight: 500;
}
.mcp-status-dot.tone-success { background-color: var(--color-desk-success); }
.mcp-status-dot.tone-warning { background-color: var(--color-desk-warning); }
.mcp-status-dot.tone-danger { background-color: var(--color-desk-danger); }
.mcp-status-dot.tone-accent { background-color: var(--color-desk-accent); }
.mcp-desc {
  display: block;
  margin-top: 0.125rem;
}
.mcp-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
}
.mcp-metric {
  min-width: 0;
  padding: 0.75rem 1rem;
}
.mcp-metric + .mcp-metric {
  border-left: 1px solid var(--color-desk-line);
}
.mcp-metric dt {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
.mcp-metric dd {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.375rem;
  margin: 0.125rem 0 0;
}
.mcp-metric-value {
  font-size: var(--text-lg);
  font-weight: 650;
  line-height: 1.35;
}
.mcp-metric-value--text {
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
}
.mcp-metric-unit {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
@container settings-content (width < 30rem) {
  .mcp-metrics {
    grid-template-columns: minmax(0, 1fr);
  }
  .mcp-metric + .mcp-metric {
    border-left: 0;
    border-top: 1px solid var(--color-desk-line);
  }
}
</style>
