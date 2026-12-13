<!-- JSON 导入预览：原文与逐条草稿限本弹窗使用，列表只展示名称、连接方式和处理结果。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { McpAddRequest } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import { useResourceStore } from '../stores/resource'
import { importConfig, nameIssue, parseImport, type ImportRow } from '../services/mcp-json-import'

const emit = defineEmits<{ edit: [request: McpAddRequest] }>()
const store = useResourceStore()
const rows = ref<ImportRow[]>([])
const source = ref('')
const showSource = ref(true)
const syntax = ref('')
const editing = ref<ImportRow | null>(null)
const repairing = ref<ImportRow | null>(null)
const repairText = ref('')
const repairError = ref('')
const processed = ref(false)
const queue = ref<ImportRow[]>([])
const active = computed(() => queue.value.find(row => row.phase === 'writing'))
const running = computed(() => store.mcpMutateAction === 'import')
const existing = computed(() => new Set(store.mcpServers.map(row => row.name.replaceAll('-', '_'))))
const succeeded = computed(() => rows.value.filter(row => row.phase === 'success').length)
const failed = computed(() => rows.value.filter(row => row.phase === 'failed').length)
const dirty = computed(() => !!source.value.trim() && (!rows.value.length || succeeded.value !== rows.value.length))
const issues = computed(() => {
  const map = new Map<ImportRow, string>()
  for (const row of rows.value) {
    if (row.phase !== 'success') map.set(row, row.issue || nameIssue(row.name, rows.value, existing.value, row))
  }
  return map
})
const eligible = computed(() => rows.value.filter(row => row.phase !== 'success' && !issues.value.get(row)))
const selected = computed(() => eligible.value.filter(row => row.selected))
const pending = computed(() => selected.value.filter(row => row.phase === 'pending').length)
const retries = computed(() => selected.value.filter(row => row.phase === 'failed').length)
const allSelected = computed(() => eligible.value.length > 0 && selected.value.length === eligible.value.length)
const labels = { pending: '可导入', writing: '正在写入', success: '已导入', failed: '写入失败' }

function parse(event: Event): void {
  if (!(event.target instanceof HTMLTextAreaElement)) return
  source.value = event.target.value
  syntax.value = ''
  processed.value = false
  rows.value = []
  if (!source.value.trim()) return
  const parsed = parseImport(source.value)
  if (typeof parsed === 'string') {
    syntax.value = parsed
    return
  }
  rows.value = parsed
  for (const row of eligible.value) row.selected = true
  if (event instanceof InputEvent && event.inputType === 'insertFromPaste') showSource.value = false
}

function selectAll(): void {
  const select = !allSelected.value
  for (const row of eligible.value) row.selected = select
}

function cancelEdit(): void {
  editing.value = null
}

function edit(row: ImportRow): void {
  if (running.value || row.phase === 'success') return
  cancelEdit()
  repairing.value = null
  if (!row.request) {
    repairing.value = row
    repairText.value = JSON.stringify({ mcpServers: { [row.name]: row.config } }, null, 2)
    repairError.value = ''
    return
  }
  editing.value = row
  emit('edit', row.request)
}

/** 一次只替换当前条目，保留其余条目的勾选和成功状态。 */
function applyTo(row: ImportRow | null, request: McpAddRequest): string {
  if (!row || !rows.value.includes(row) || row.phase === 'success' || running.value) return '当前条目不可编辑。'
  const issue = nameIssue(request.name, rows.value, existing.value, row)
  if (issue) return issue
  Object.assign(row, { name: request.name, config: importConfig(request), request, issue: '', selected: true, failure: '', phase: 'pending' })
  source.value = JSON.stringify({ mcpServers: Object.fromEntries(rows.value.map(item => [item.name, item.config])) }, null, 2)
  showSource.value = false
  editing.value = null
  repairing.value = null
  repairText.value = ''
  return ''
}

function apply(request: McpAddRequest): string {
  return applyTo(editing.value, request)
}

function repair(): void {
  const result = parseImport(repairText.value)
  if (typeof result === 'string') repairError.value = result
  else if (result.length !== 1 || !result[0]?.request) repairError.value = result[0]?.issue || '请只填写当前一条服务器配置。'
  else repairError.value = applyTo(repairing.value, result[0].request)
}

async function run(retry: boolean): Promise<void> {
  if (running.value || repairing.value || !selected.value.length) return
  for (const row of rows.value) if (issues.value.get(row)) row.selected = false
  showSource.value = false
  processed.value = true
  queue.value = selected.value.filter(row => row.phase === (retry ? 'failed' : 'pending'))
  await store.importMcpRows(rows.value, retry)
}

defineExpose({ dirty, pending, retries, processed, repairing, cancelEdit, apply, run })
</script>

<template>
  <div class="import">
    <template v-if="repairing">
      <label for="mcp-repair">修正单条配置（含名称）</label>
      <textarea id="mcp-repair" v-model="repairText" rows="10" class="text-control font-mono" spellcheck="false" @input="repairError = ''" />
      <p v-if="repairError" role="alert">{{ repairError }}</p>
      <div class="line">
        <AppButton variant="compact" @click="repairing = null; repairText = ''">返回预览</AppButton>
        <AppButton variant="primary" @click="repair">应用修改</AppButton>
      </div>
    </template>
    <template v-else>
      <template v-if="showSource">
        <label for="mcp-json">粘贴 JSON（单条配置、名称映射或 mcpServers）</label>
        <textarea id="mcp-json" :value="source" class="text-control font-mono" :rows="rows.length ? 4 : 10" spellcheck="false" @input="parse" />
        <p v-if="syntax" role="alert">{{ syntax }}</p>
      </template>
      <template v-if="rows.length">
        <div class="line">
          <strong>识别到 {{ rows.length }} 个服务器</strong>
          <AppButton v-if="!processed" variant="compact" @click="showSource = !showSource">{{ showSource ? '收起原文' : '修改 JSON' }}</AppButton>
        </div>
        <div v-if="processed" role="status" class="summary">
          <p v-if="running">{{ active ? '正在导入 ' + active.name + '（' + (queue.indexOf(active) + 1) + ' / ' + queue.length + '）' : '正在刷新配置…' }}</p>
          成功 {{ succeeded }} · 失败 {{ failed }} · 未写入 {{ rows.length - succeeded - failed }}
        </div>
        <div class="line">
          <AppButton variant="compact" :disabled="running || !eligible.length" @click="selectAll">{{ allSelected ? '取消全选' : '全选可导入项' }}</AppButton>
          <span>已选 {{ selected.length }} 项</span>
        </div>
        <div v-for="(item, index) in rows" :key="index" class="entry">
          <div class="line">
            <button type="button" class="pick" role="checkbox" :aria-label="'选择 ' + item.name"
              :aria-checked="item.selected && !issues.get(item)" :disabled="running || item.phase === 'success' || !!issues.get(item)"
              @click="item.selected = !item.selected">{{ item.selected && !issues.get(item) ? '✓' : '' }}</button>
            <span class="name">{{ item.name || '未命名' }}</span>
            <span class="hint-text">{{ item.request ? item.request.transport.kind === 'http' ? '远程服务' : '本地命令' : '配置无效' }}</span>
            <span v-if="!issues.get(item)">{{ labels[item.phase] }}</span>
            <AppButton v-if="item.phase !== 'success'" variant="compact" :disabled="running" @click="edit(item)">{{ item.request ? '编辑' : '修正' }}</AppButton>
          </div>
          <p v-if="issues.get(item) || item.failure" role="alert">{{ issues.get(item) || item.failure }}</p>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.import { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; }
.line { display: flex; align-items: center; justify-content: space-between; gap: 0.625rem; flex-wrap: wrap; }
.entry { border-top: 1px solid var(--color-desk-line); padding-top: 0.75rem; }
.name { flex: 1; min-width: 5rem; overflow-wrap: anywhere; font-weight: 550; }
.pick { width: 1.875rem; height: 1.875rem; border: 1px solid var(--color-desk-line-strong); border-radius: var(--radius-desk-sm); cursor: pointer; }
.pick[aria-checked=true] { background: var(--color-desk-accent); color: var(--color-desk-on-accent); }
.pick:disabled { cursor: default; opacity: 0.55; }
.pick:focus-visible { outline: 2px solid var(--color-desk-accent); outline-offset: 2px; }
.summary { color: var(--color-desk-accent); }
textarea { width: 100%; resize: vertical; }
[role=alert] { color: var(--color-desk-danger); font-size: 0.75rem; overflow-wrap: anywhere; }
</style>
