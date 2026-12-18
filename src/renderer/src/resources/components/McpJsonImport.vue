<!-- JSON 导入预览：上方原文输入，下方实时解析预览；原文与逐条草稿限本次弹窗使用。
     列表只展示名称、连接方式、处理结果与警告——重名冲突支持行内直接改名，改名解除冲突后自动恢复勾选；
     不支持字段以警告呈现（导入时剥离），只有结构错误与 timeout 仍是硬错误，需经「修正」改原文。
     仅新增不覆盖：逐项勾选、写入进度、停止与失败项重试都保留，停止只影响尚未提交的项。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { McpAddRequest } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import { useResourceStore } from '../stores/resource'
import { importConfig, nameIssue, parseImport, renameImportRow, type ImportRow } from '../services/mcp-json-import'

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
/** 行内改名的输入值；按键即提交到行，失焦时若仍冲突则保留文本供继续修改。 */
const renaming = ref<ImportRow | null>(null)
const renameText = ref('')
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
  renaming.value = null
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

/** 行内改名：按名替换当前行，配置体保持原样；名称合法且不冲突时自动勾选。 */
function startRename(row: ImportRow): void {
  if (running.value || row.phase === 'success') return
  renaming.value = row
  renameText.value = row.name
}
function commitRename(): void {
  const row = renaming.value
  if (row === null) return
  const name = renameText.value.trim()
  const next = renameImportRow(row, name)
  const index = rows.value.indexOf(row)
  if (index >= 0) rows.value.splice(index, 1, next)
  const issue = nameIssue(name, rows.value, existing.value, next)
  next.selected = next.request !== null && !issue
  // 仍然冲突时保持行内编辑态并指向新行对象，让用户继续改；只有解除冲突才退出。
  renaming.value = issue ? next : null
}
function cancelRename(): void {
  renaming.value = null
}

function cancelEdit(): void {
  editing.value = null
}

function edit(row: ImportRow): void {
  if (running.value || row.phase === 'success') return
  cancelEdit()
  renaming.value = null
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
  Object.assign(row, { name: request.name, config: importConfig(request), request, issue: '', warnings: row.warnings, selected: true, failure: '', phase: 'pending' })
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
      <label for="mcp-repair" class="field-label">修正单条配置（含名称）</label>
      <textarea id="mcp-repair" v-model="repairText" rows="10" class="text-control font-mono" spellcheck="false" @input="repairError = ''" />
      <p v-if="repairError" role="alert" class="text-xs text-desk-danger">{{ repairError }}</p>
      <div class="line">
        <AppButton variant="compact" @click="repairing = null; repairText = ''">返回预览</AppButton>
        <AppButton variant="primary" @click="repair">应用修改</AppButton>
      </div>
    </template>
    <template v-else>
      <template v-if="showSource">
        <label for="mcp-json" class="field-label">粘贴 JSON（单条配置、名称映射或 mcpServers）</label>
        <textarea id="mcp-json" :value="source" class="text-control font-mono" :rows="rows.length ? 4 : 8" spellcheck="false" @input="parse" />
        <p v-if="syntax" role="alert" class="text-xs text-desk-danger">{{ syntax }}</p>
      </template>
      <template v-if="rows.length">
        <div class="line">
          <strong class="text-xs">识别到 {{ rows.length }} 个服务器</strong>
          <AppButton v-if="!processed" variant="compact" @click="showSource = !showSource">{{ showSource ? '收起原文' : '修改 JSON' }}</AppButton>
        </div>
        <div v-if="processed" role="status" class="summary">
          <p v-if="running">{{ active ? '正在导入 ' + active.name + '（' + (queue.indexOf(active) + 1) + ' / ' + queue.length + '）' : '正在刷新配置…' }}</p>
          成功 {{ succeeded }} · 失败 {{ failed }} · 未写入 {{ rows.length - succeeded - failed }}
        </div>
        <div class="line">
          <AppButton variant="compact" :disabled="running || !eligible.length" @click="selectAll">{{ allSelected ? '取消全选' : '全选可导入项' }}</AppButton>
          <span class="text-2xs text-desk-muted">已选 {{ selected.length }} 项 · 仅新增，不覆盖已有配置</span>
        </div>
        <div v-for="(item, index) in rows" :key="index" class="entry" :class="{ 'entry--conflict': !!issues.get(item) }">
          <div class="line">
            <button type="button" class="pick" role="checkbox" :aria-label="'选择 ' + item.name"
              :aria-checked="item.selected && !issues.get(item)" :disabled="running || item.phase === 'success' || !!issues.get(item)"
              @click="item.selected = !item.selected">{{ item.selected && !issues.get(item) ? '✓' : '' }}</button>
            <template v-if="renaming === item">
              <input
                v-model="renameText"
                class="text-control-inline rename"
                aria-label="修改服务器名称"
                spellcheck="false"
                autocomplete="off"
                @keydown.enter.prevent="commitRename"
                @keydown.esc.prevent="cancelRename"
                @blur="commitRename"
              >
              <AppButton variant="compact" @click="commitRename">确定</AppButton>
            </template>
            <template v-else>
              <span class="name">{{ item.name || '未命名' }}</span>
              <span class="hint-text">{{ item.request ? item.request.transport.kind === 'http' ? '远程服务' : '本地命令' : '配置无效' }}</span>
            </template>
            <span v-if="issues.get(item)" class="text-2xs text-desk-warning">{{ issues.get(item) }}</span>
            <span v-else>{{ labels[item.phase] }}</span>
            <span v-if="item.warnings.length" class="text-2xs text-desk-warning">{{ item.warnings.join('；') }}</span>
            <AppButton v-if="item.phase !== 'success' && renaming !== item" variant="compact" :disabled="running" @click="item.request && nameIssue(item.name, rows, existing, item) ? startRename(item) : edit(item)">
              {{ item.request && nameIssue(item.name, rows, existing, item) ? '改名' : item.request ? '编辑' : '修正' }}
            </AppButton>
          </div>
          <p v-if="item.failure" role="alert" class="text-xs text-desk-danger">{{ item.failure }}</p>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.import { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; }
.line { display: flex; align-items: center; justify-content: space-between; gap: 0.625rem; flex-wrap: wrap; }
.entry { border-top: 1px solid var(--color-desk-line); padding-top: 0.75rem; }
.entry--conflict { border-top-color: color-mix(in srgb, var(--color-desk-warning) 45%, transparent); }
.name { flex: 1; min-width: 5rem; overflow-wrap: anywhere; font-weight: 550; font-size: var(--text-xs); }
.rename { flex: 1; min-width: 5rem; height: 1.75rem; padding: 0 0.5rem; font-size: var(--text-xs); }
.pick { width: 1.875rem; height: 1.875rem; border: 1px solid var(--color-desk-line-strong); border-radius: var(--radius-desk-sm); cursor: pointer; flex: none; }
.pick[aria-checked=true] { background: var(--color-desk-accent); color: var(--color-desk-on-accent); }
.pick:disabled { cursor: default; opacity: 0.55; }
.pick:focus-visible { outline: 2px solid var(--color-desk-accent); outline-offset: 2px; }
.summary { color: var(--color-desk-accent); font-size: var(--text-xs); }
.summary p { margin: 0 0 0.25rem; }
textarea { width: 100%; resize: vertical; }
</style>
