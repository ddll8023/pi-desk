<!-- 连接配置卡：启动命令 / 服务端点、工作目录、调用超时与环境变量，只读展示。
     启动命令取主进程已掩码、已截断的摘要（row.transport），不拼原始 command + args——飞书预设把密钥放在 -s 参数里；
     环境变量只显示键名与值形态（引用 / 动态命令 / 已设置），不渲染明文；明文只在编辑抽屉的表单里回填。
     复制启动命令复制的是同一份摘要，复制失败与成功都在按钮文案上反馈。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import { copyText } from '../../ui/clipboard'
import type { ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{ item: ServerDisplay }>()

const copyState = ref<'idle' | 'done' | 'failed'>('idle')
const commandLabel = computed(() => props.item.transport === 'http' ? '服务端点' : '启动命令')
const timeoutLabel = computed(() => props.item.timeoutSeconds === null ? '默认（Pi：60 秒）' : `${props.item.timeoutSeconds} 秒`)
const shapeLabels = { reference: '引用环境变量', command: '动态命令', literal: '已设置' } as const
const variableKind = computed(() => props.item.transport === 'http' ? '请求头' : '环境变量')
/** http 条目的敏感信息在 headers，键名允许展示；stdio 条目的 env 给键名与形态。 */
const entries = computed(() => props.item.transport === 'http'
  ? props.item.headerKeys.map(key => ({ key, shape: 'literal' as const }))
  : props.item.variables)

async function copyCommand(): Promise<void> {
  const text = props.item.startupLine
  if (text === null) return
  copyState.value = await copyText(text) ? 'done' : 'failed'
  if (copyState.value === 'done') window.setTimeout(() => { copyState.value = 'idle' }, 1500)
}
</script>

<template>
  <div class="mcp-section">
    <div class="mcp-section-head">
      <span class="mcp-section-title">连接配置</span>
      <AppButton v-if="item.startupLine !== null" variant="unstyled" class="copy-button" @click="copyCommand">
        {{ copyState === 'done' ? '已复制' : copyState === 'failed' ? '复制失败' : '复制' }}
      </AppButton>
    </div>
    <dl class="mcp-kv">
      <div class="mcp-kv-row">
        <dt>{{ commandLabel }}</dt>
        <dd>
          <code v-if="item.startupLine !== null" class="mcp-mono">{{ item.startupLine }}</code>
          <span v-else class="text-desk-muted">—</span>
        </dd>
      </div>
      <div v-if="item.transport === 'stdio'" class="mcp-kv-row">
        <dt>工作目录</dt>
        <dd><code v-if="item.cwd !== null" class="mcp-mono">{{ item.cwd }}</code><span v-else class="text-desk-muted">会话目录</span></dd>
      </div>
      <div class="mcp-kv-row">
        <dt>调用超时</dt>
        <dd class="tabular-nums">{{ timeoutLabel }}</dd>
      </div>
      <div class="mcp-kv-row mcp-kv-row--stack">
        <dt>{{ variableKind }}<span v-if="entries.length" class="ml-1 text-desk-muted">{{ entries.length }}</span></dt>
        <dd>
          <ul v-if="entries.length" class="mcp-env-list">
            <li v-for="entry in entries" :key="entry.key">
              <code class="mcp-mono">{{ entry.key }}</code>
              <span class="text-2xs text-desk-muted">{{ shapeLabels[entry.shape] }}</span>
            </li>
          </ul>
          <span v-else class="text-desk-muted">未配置</span>
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.mcp-kv {
  margin: 0.75rem 0 0;
}
.mcp-kv-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  padding: 0.5rem 0;
  border-top: 1px solid var(--color-desk-line);
}
.mcp-kv-row--stack {
  flex-direction: column;
  align-items: stretch;
}
.mcp-kv-row dt {
  flex: none;
  min-width: 5rem;
  color: var(--color-desk-muted);
  font-size: var(--text-xs);
}
.mcp-kv-row dd {
  min-width: 0;
  margin: 0;
  text-align: right;
  font-size: var(--text-xs);
}
.mcp-kv-row--stack dd {
  margin-top: 0.375rem;
  text-align: left;
}
.mcp-mono {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  overflow-wrap: anywhere;
}
.mcp-env-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.25rem;
}
.mcp-env-list li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface-subtle);
  padding: 0.375rem 0.625rem;
}
</style>
