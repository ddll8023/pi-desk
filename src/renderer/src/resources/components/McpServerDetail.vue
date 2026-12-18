<!-- 行内详情仅接收展示模型，不读取原始参数、请求头、凭据或 CLI 错误。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import { exposureOptions } from '../services/mcp-server-form'
import type { ServerAction, ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{ item: ServerDisplay; blocked: boolean; checkingBlocked: boolean }>()
const emit = defineEmits<{ action: [id: ServerAction] }>()
const showTools = defineModel<boolean>('showTools', { required: true })
const query = ref('')
const toolsPanel = ref<HTMLDetailsElement | null>(null)
const tools = computed(() => props.item.tools.filter(name => name.toLowerCase().includes(query.value.trim().toLowerCase())))
const exposure = computed(() => exposureOptions.find(opt => opt.value === props.item.exposure)?.label ?? '默认')
function syncTools(): void {
  if (toolsPanel.value) showTools.value = toolsPanel.value.open
}
</script>

<template>
  <div class="detail">
    <p v-if="item.command" role="status" :class="{ 'text-desk-danger': item.error }">{{ item.command }}</p>
    <dl>
      <div><dt>连接目标</dt><dd>{{ item.address }}</dd></div>
      <div><dt>配置来源</dt><dd>{{ item.scope }}</dd></div>
      <div><dt>认证方式</dt><dd>{{ item.auth }}</dd></div>
      <div><dt>工具使用</dt><dd>{{ exposure }}</dd></div>
      <div><dt>当前会话</dt><dd>{{ item.sessionLabel }}</dd></div>
      <div><dt>独立检查</dt><dd role="status" :class="{ 'text-desk-danger': item.failure }">{{ item.checking ? '检查中…' : item.probe }}<span v-if="!item.checking && item.elapsed"> · {{ item.elapsed }} ms</span></dd></div>
    </dl>
    <p v-if="!item.switchable && item.scope !== '仅探测记录'" class="hint-text">启停由项目配置决定，请在项目的 .pi/mcp.json 中修改。</p>
    <p v-if="item.auth === '认证配置只读'" class="hint-text">此认证方式无法在表单中安全编辑，请修改原配置文件。</p>
    <p v-if="item.legacyGithub && item.editable" class="hint-text">当前使用旧版远程端点与静态令牌，可切换为内置本地服务（浏览器 OAuth，无需维护 PAT）。</p>
    <details v-if="item.tools.length" ref="toolsPanel" :open="showTools" @toggle="syncTools">
      <summary>独立检查发现的工具（{{ item.tools.length }}）</summary>
      <input v-model="query" type="search" class="text-control" placeholder="搜索工具名称" :aria-label="item.name + ' 搜索工具名称'">
      <div class="tools scroll-area">
        <code v-for="(tool, index) in tools" :key="index">{{ tool }}</code>
        <span v-if="!tools.length" class="hint-text">没有匹配的工具</span>
      </div>
    </details>
    <p v-else-if="item.count" class="hint-text">当前会话报告 {{ item.count }} 个工具，未取得工具名称。</p>
    <details>
      <summary>技术诊断</summary>
      <p>{{ item.kind }} · {{ item.scope }}</p>
      <p v-if="item.variables.length">环境变量：{{ item.variables.join('、') }}</p>
      <p v-if="item.failure">独立检查未通过，请核对连接目标、认证信息及服务运行状态。</p>
      <p v-if="item.canCheck" class="hint-text">单台检查使用临时配置，不复用会话登录；本地命令会实际启动。</p>
    </details>
    <div class="actions">
      <AppButton v-if="item.checking" variant="compact" @click="emit('action', 'cancel')">取消检查</AppButton>
      <AppButton v-else-if="item.canCheck" variant="compact" :disabled="checkingBlocked" @click="emit('action', 'check')">检查连接</AppButton>
      <AppButton v-if="item.editable" variant="compact" :disabled="blocked" @click="emit('action', 'edit')">编辑配置</AppButton>
      <AppButton v-if="item.legacyGithub && item.editable" variant="compact" :disabled="blocked" @click="emit('action', 'migrate-github')">切换为浏览器 OAuth</AppButton>
      <AppButton v-if="item.uncertain" variant="compact" @click="emit('action', 'refresh')">刷新会话状态</AppButton>
    </div>
  </div>
</template>

<style scoped>
.detail { padding: 0.375rem 1rem 1rem 5.25rem; font-size: 0.8125rem; overflow-wrap: anywhere; }
dl, .tools { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 0.5rem 1rem; margin: 0.625rem 0; }
dl > div { display: flex; align-items: baseline; gap: 0.625rem; }
dt { flex: none; color: var(--color-desk-muted); font-size: 0.75rem; }
dd { min-width: 0; }
details { border-top: 1px solid var(--color-desk-line); margin-top: 0.75rem; }
summary { cursor: pointer; padding-top: 0.625rem; color: var(--color-desk-accent); font-weight: 550; }
details > :not(summary) { margin-top: 0.5rem; }
.tools { max-height: 10rem; overflow: auto; font-size: 0.75rem; }
input { max-width: 21rem; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.875rem; }
.actions:empty { display: none; }
@container mcp-list (width < 42rem) {
  .detail { padding-left: 1.25rem; }
  dl, .tools { grid-template-columns: minmax(0,1fr); }
}
</style>
