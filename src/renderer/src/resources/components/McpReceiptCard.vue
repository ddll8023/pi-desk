<!-- 会话回执与诊断卡：该服务器最近一条会话状态或授权回执，以及进入会话诊断弹窗的入口。
     回执只展示 Store 已归类好的安全摘要（mcpCommandView 的 error / done / uncertain 文案），
     不拼接 Pi 的原始通知；连接状态在左栏行与右栏头部出现，工具数在右栏摘要卡出现，这里不重复。 -->
<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import type { ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  item: ServerDisplay
  /** 会话状态读取阶段：用于在没有回执时区分「正在读」「读失败」「确实没有」。 */
  statusPhase: 'idle' | 'requesting' | 'ready' | 'error'
  sessionAvailable: boolean
  /** 结果未知时提供刷新入口；刷新不写入任何配置。 */
  refreshBlocked: boolean
}>()
const emit = defineEmits<{ diagnostics: []; refresh: [] }>()

const receipt = computed(() => {
  if (props.item.activity) return { tone: 'info' as const, text: props.item.activity }
  if (props.item.error) return { tone: 'error' as const, text: props.item.label }
  if (props.item.uncertain) return { tone: 'warn' as const, text: '操作结果未知，原操作结束后可刷新状态确认。' }
  return null
})
const placeholder = computed(() => {
  if (!props.sessionAvailable) return '当前没有运行中的会话；连接状态由会话启动后的 /mcp 报告。'
  if (props.statusPhase === 'requesting') return '正在读取会话状态…'
  if (props.statusPhase === 'error') return '暂时无法读取当前会话状态。'
  return '暂无回执。'
})
</script>

<template>
  <div class="mcp-section">
    <div class="mcp-section-head">
      <span class="mcp-section-title">会话回执</span>
      <AppButton variant="unstyled" class="copy-button" @click="emit('diagnostics')">查看完整 /mcp 诊断</AppButton>
    </div>
    <p
      class="mcp-receipt"
      :class="receipt ? 'mcp-receipt--' + receipt.tone : ''"
      role="status"
    >{{ receipt?.text ?? placeholder }}</p>
    <div v-if="item.uncertain" class="mt-2">
      <AppButton variant="compact" :disabled="refreshBlocked" @click="emit('refresh')">刷新会话状态</AppButton>
    </div>
  </div>
</template>

<style scoped>
.mcp-receipt {
  margin: 0.75rem 0 0;
  border: 1px solid var(--color-desk-line);
  border-left-width: 3px;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface-subtle);
  padding: 0.5rem 0.75rem;
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.mcp-receipt--info { border-left-color: var(--color-desk-accent); }
.mcp-receipt--warn { border-left-color: var(--color-desk-warning); color: var(--color-desk-warning); }
.mcp-receipt--error { border-left-color: var(--color-desk-danger); color: var(--color-desk-danger); }
</style>
