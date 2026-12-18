<!-- 行内详情仅接收展示模型，不读取原始参数、请求头、凭据或 CLI 错误。 -->
<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import { exposureOptions } from '../services/mcp-server-form'
import type { ServerAction, ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{ item: ServerDisplay; blocked: boolean }>()
const emit = defineEmits<{ action: [id: ServerAction] }>()
const exposure = computed(() => exposureOptions.find(opt => opt.value === props.item.exposure)?.label ?? '默认')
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
      <div><dt>工具数量</dt><dd>{{ item.count ?? '—' }}</dd></div>
    </dl>
    <p v-if="!item.switchable" class="hint-text">启停由项目配置决定，请在项目的 .pi/mcp.json 中修改。</p>
    <p v-if="item.auth === '认证配置只读'" class="hint-text">此认证方式无法在表单中安全编辑，请修改原配置文件。</p>
    <details>
      <summary>技术诊断</summary>
      <p>{{ item.kind }} · {{ item.scope }}</p>
      <p v-if="item.variables.length">环境变量：{{ item.variables.join('、') }}</p>
    </details>
    <div class="actions">
      <AppButton v-if="item.editable" variant="compact" :disabled="blocked" @click="emit('action', 'edit')">编辑配置</AppButton>
      <AppButton v-if="item.uncertain" variant="compact" @click="emit('action', 'refresh')">刷新会话状态</AppButton>
    </div>
  </div>
</template>

<style scoped>
.detail { display: grid; gap: 0.625rem; padding: 0.25rem 0 0.75rem 2rem; }
p { margin: 0; font-size: 0.75rem; overflow-wrap: anywhere; }
dl { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 0.5rem 1rem; margin: 0.625rem 0 0; }
dl > div { display: grid; gap: 0.125rem; min-width: 0; }
dt { font-size: 0.6875rem; color: var(--color-desk-text-secondary); }
dd { margin: 0; font-size: 0.8125rem; overflow-wrap: anywhere; }
details { font-size: 0.75rem; }
summary { cursor: pointer; color: var(--color-desk-text-secondary); }
details p { margin-top: 0.375rem; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
@media (max-width: 480px) {
  dl { grid-template-columns: minmax(0,1fr); }
}
</style>
