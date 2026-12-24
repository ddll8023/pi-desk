<!-- 添加 MCP 服务器弹窗：居中三标签（常用预设 / 手动配置 / JSON 批量导入），顶部一层导航，不再嵌套分段控件。
     常用预设：双列卡片，展示分类、传输方式、认证前置条件与说明；默认值完整的预设可「一键添加」（直接以预设草稿提交），
     其余只提供「自定义」带入草稿并切到手动配置；已存在的预设禁用一键添加并标明「已添加」。
     手动配置：复用 McpServerForm（传输方式用卡片单选，与顶部标签视觉区分）。
     JSON 批量导入：复用 McpJsonImport，逐条编辑时切到表单页，应用后回到预览。
     预设清单为内置三项（GitHub、飞书、MiniSkydive），这是 src/shared/mcp-catalog.ts 的既定收录范围，不在界面层扩充。 -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, useId, watch } from 'vue'
import { MCP_CATALOG, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import type { McpAddRequest } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import { useResourceStore } from '../stores/resource'
import { fromRequest, isScene, newDraft, toRequest, type Draft, type Scene } from '../services/mcp-server-form'
import McpJsonImport from './McpJsonImport.vue'
import McpServerForm from './McpServerForm.vue'

const props = defineProps<{ readonly open: boolean }>()
const emit = defineEmits<{ close: []; added: [name: string] }>()

const store = useResourceStore()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()
useDialogFocus(() => props.open, panel, () => panel.value, { preventScroll: true })

type Tab = 'catalog' | 'manual' | 'json'
const tab = ref<Tab>('catalog')
const presetQuery = ref('')
const manualScene = ref<Scene>('stdio')
const manual = ref<Draft>(reactive(newDraft('stdio')))
const manualBaseline = ref(JSON.stringify(manual.value))
const form = ref<InstanceType<typeof McpServerForm> | null>(null)
const importer = ref<InstanceType<typeof McpJsonImport> | null>(null)
/** 逐条编辑导入条目时的独立副本，不占用手动配置的草稿。 */
const importDraft = ref<Draft | null>(null)
const saving = ref(false)
const discard = ref(false)
const importing = computed(() => store.mcpMutateAction === 'import')
const blocked = computed(() => saving.value || store.mcpMutateAction !== null || store.mcpActionBusy
  || store.mcpCommandView.phase === 'uncertain')
const names = computed(() => new Map(store.mcpServers.map(row => [row.name, row])))

const modes = [
  { value: 'catalog', label: '常用预设' },
  { value: 'manual', label: '手动配置' },
  { value: 'json', label: 'JSON 批量导入' }
]
const categoryLabels: Record<string, string> = {
  files: '文件与本地', browser: '浏览器', web: '网页', search: '检索', reasoning: '推理',
  data: '数据', platform: '平台', design: '设计', desktop: '桌面操控'
}

/** 预设卡片：默认值能否直接提交（toRequest 不返回 Issue）决定是否提供一键添加。 */
const presets = computed(() => MCP_CATALOG.flatMap(entry => {
  // 目录 id 是 string，不是合法 Scene 的预设不参与（当前内置三项都是）。
  if (!isScene(entry.id)) return []
  const draft = newDraft(entry.id)
  const request = toRequest(draft)
  // 只读只针对「已存在且不可写」的条目；尚未添加的预设必须能进自定义。
  const existingRow = names.value.get(entry.name)
  return [{
    entry,
    ready: !('field' in request),
    exists: existingRow !== undefined,
    readonly: existingRow !== undefined && (existingRow.scope !== 'global' || existingRow.authReadOnly),
    label: categoryLabels[entry.category] ?? '其它'
  }]
}).filter(item => {
  const q = presetQuery.value.trim().toLowerCase()
  return !q || [item.entry.name, item.label, item.entry.description, item.entry.requires ?? ''].join(' ').toLowerCase().includes(q)
}))

const title = computed(() => importDraft.value ? '编辑待导入配置' : '添加 MCP 服务器')
const activeDraft = computed(() => importDraft.value ?? manual.value)
const dirty = computed(() => Boolean(importer.value?.dirty) || JSON.stringify(manual.value) !== manualBaseline.value)

/** 每次打开重置为预设页与干净草稿。 */
watch(() => props.open, (open) => {
  if (!open) return
  tab.value = 'catalog'
  presetQuery.value = ''
  manual.value = reactive(newDraft('stdio'))
  manualScene.value = 'stdio'
  manualBaseline.value = JSON.stringify(manual.value)
  importDraft.value = null
  discard.value = false
  saving.value = false
}, { immediate: true })

onBeforeUnmount(() => {
  if (importing.value) store.stopMcpImport()
})

function switchTab(value: string): void {
  const next = value === 'manual' || value === 'json' ? value : 'catalog'
  if (next === tab.value) return
  importDraft.value = null
  tab.value = next
}

function switchManualScene(next: Scene): void {
  manual.value.scene = next
  manualScene.value = next
}

/** 一键添加：以预设默认草稿直接提交，不经表单。 */
async function addPreset(id: string): Promise<void> {
  if (!isScene(id)) return
  const request = toRequest(newDraft(id))
  if ('field' in request || blocked.value) return
  saving.value = true
  try {
    const ok = await store.submitMcpServer({ ...request, createOnly: true })
    if (ok) await finish(request.name)
  } finally {
    saving.value = false
  }
}

/** 自定义：带入预设草稿并切到手动配置页；已存在同名时名称追加序号，避免一进去就冲突。 */
function customize(id: string): void {
  if (!isScene(id)) return
  const entry = findMcpCatalogEntry(id)
  if (entry === null) return
  const draft = reactive(newDraft(id)) as Draft
  if (names.value.has(draft.name)) draft.name = draft.name + '-2'
  manual.value = draft
  manualScene.value = draft.scene
  manualBaseline.value = JSON.stringify(draft)
  tab.value = 'manual'
  void nextTick(() => panel.value?.querySelector<HTMLElement>('.dialog-body')?.scrollTo(0, 0))
}

async function finish(added?: string): Promise<void> {
  emit('close')
  await nextTick()
  if (added) emit('added', added)
}

function cancel(): void {
  if (saving.value || importing.value) return
  if (discard.value) { discard.value = false; return }
  if (dirty.value) { discard.value = true; return }
  void finish()
}
watch(discard, async (value) => {
  if (!value) return
  await nextTick()
  panel.value?.querySelector<HTMLElement>('.dialog-footer button')?.focus({ preventScroll: true })
})

async function fail(issue: { field: string; message: string }): Promise<void> {
  await form.value?.focusIssue(issue)
}

async function save(): Promise<void> {
  if (blocked.value) return
  const request = toRequest(activeDraft.value)
  if ('field' in request) return fail(request)
  if (importDraft.value) {
    const problem = importer.value?.apply(request) ?? '预览已关闭。'
    if (problem) return fail({ field: 'name', message: problem })
    importDraft.value = null
    tab.value = 'json'
    return
  }
  if (names.value.has(request.name)) return fail({ field: 'name', message: '同名服务器已存在，请更名或从列表编辑。' })
  saving.value = true
  try {
    const ok = await store.submitMcpServer({ ...request, createOnly: true })
    if (ok) await finish(request.name)
    else await fail({ field: '', message: store.mcpMutateError?.message ?? '写入失败，请重试。' })
  } finally {
    saving.value = false
  }
}

function editImport(request: McpAddRequest): void {
  const draft = reactive(fromRequest(request)) as Draft
  importDraft.value = draft
  tab.value = 'manual'
}
function returnToPreview(): void {
  importer.value?.cancelEdit()
  importDraft.value = null
  tab.value = 'json'
}

const cancelLabel = computed(() => tab.value === 'json' && importer.value?.processed ? '完成' : tab.value === 'catalog' ? '关闭' : '取消')
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="open" class="dialog-overlay" @click.self="cancel">
        <Transition name="dialog-panel-motion" appear>
          <div
            ref="panel"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            tabindex="-1"
            class="dialog-panel max-w-[40rem]"
            @keydown.esc.stop.prevent="cancel"
          >
            <header class="dialog-header">
              <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
              <button type="button" class="dialog-close-button" aria-label="关闭" :disabled="saving || importing" @click="cancel" />
            </header>
            <div class="add-tabs">
              <AppSegmented v-if="!importDraft" id="mcp-tabs" :model-value="tab" label="添加方式" :options="modes" :disabled="discard || importing" @update:model-value="switchTab" />
              <p v-else class="hint-text">正在修改导入预览里的一条配置；应用后回到预览。</p>
            </div>

            <div class="dialog-body scroll-area" :inert="saving || discard || undefined">
              <div v-if="tab === 'catalog'" class="preset-grid-wrap">
                <input v-model="presetQuery" type="search" class="text-control" placeholder="搜索预设" aria-label="搜索常用预设" autocomplete="off" spellcheck="false">
                <div class="preset-grid">
                  <article v-for="item in presets" :key="item.entry.id" class="preset-card">
                    <div class="preset-card-head">
                      <h3 class="preset-card-title">{{ item.entry.id === 'github' ? 'GitHub' : item.entry.id === 'miniskydive' ? 'MiniSkydive' : '飞书' }}</h3>
                      <span class="chip">{{ item.label }}</span>
                    </div>
                    <p class="preset-card-desc">{{ item.entry.description }}</p>
                    <dl class="preset-card-meta">
                      <div><dt>传输</dt><dd>{{ item.entry.transport === 'stdio' ? '本地命令 (stdio)' : '远程服务' }}</dd></div>
                      <div><dt>前置</dt><dd>{{ item.entry.requires ?? '无需额外配置' }}</dd></div>
                    </dl>
                    <div class="preset-card-actions">
                      <span class="text-2xs text-desk-muted font-mono">{{ item.entry.id }}</span>
                      <span class="ml-auto flex items-center gap-1.5">
                        <AppButton variant="compact" :disabled="item.readonly" @click="customize(item.entry.id)">自定义</AppButton>
                        <AppButton v-if="item.exists" variant="compact" disabled>已添加</AppButton>
                        <AppButton v-else-if="item.ready" variant="primary" :disabled="blocked" @click="addPreset(item.entry.id)">一键添加</AppButton>
                        <span v-else class="text-2xs text-desk-muted">需补充信息</span>
                      </span>
                    </div>
                  </article>
                </div>
                <p v-if="presets.length === 0" class="hint-text">没有匹配的预设。</p>
              </div>

              <McpJsonImport v-if="!importDraft" v-show="tab === 'json'" ref="importer" @edit="editImport" />

              <div v-if="tab === 'manual'" :key="activeDraft.scene" class="stack">
                <McpServerForm
                  ref="form"
                  :draft="activeDraft"
                  :allow-transport-switch="!importDraft"
                  @update:scene="switchManualScene"
                />
              </div>
            </div>

            <footer class="dialog-footer">
              <p v-if="store.mcpMutateError && tab !== 'json'" role="alert" tabindex="-1" class="mr-auto text-xs text-desk-danger w-full">{{ store.mcpMutateError.message }}</p>
              <template v-if="discard">
                <span class="grow" role="alert">放弃未保存的修改？已导入的配置不会撤销。</span>
                <AppButton @click="discard = false">继续填写</AppButton>
                <AppButton @click="finish()">放弃修改</AppButton>
              </template>
              <template v-else-if="importing">
                <AppButton :disabled="store.importStopping" @click="store.stopMcpImport()">{{ store.importStopping ? '当前项完成后停止' : '停止导入' }}</AppButton>
              </template>
              <template v-else>
                <AppButton v-if="importDraft" @click="returnToPreview">← 返回预览</AppButton>
                <AppButton :disabled="saving" @click="cancel">{{ cancelLabel }}</AppButton>
                <template v-if="tab === 'json'">
                  <AppButton v-if="importer?.retries" :disabled="blocked || !!importer.repairing" @click="importer?.run(true)">重试失败项（{{ importer.retries }}）</AppButton>
                  <AppButton v-if="importer?.pending" variant="primary" :disabled="blocked || !!importer.repairing" @click="importer?.run(false)">导入 {{ importer.pending }} 项</AppButton>
                </template>
                <AppButton v-else-if="tab === 'manual'" variant="primary" :disabled="blocked" @click="save">{{ importDraft ? '应用修改' : saving ? '正在保存…' : '保存并添加' }}</AppButton>
              </template>
            </footer>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.add-tabs {
  padding: 0.75rem 1.25rem 0;
}
.stack { display: grid; gap: 0.875rem; }
.preset-grid-wrap { display: grid; gap: 0.875rem; }
.preset-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 0.75rem; }
.preset-card { display: flex; flex-direction: column; gap: 0.5rem; border: 1px solid var(--color-desk-line); border-radius: var(--radius-desk-md); background: var(--color-desk-surface); padding: 0.875rem; }
.preset-card-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.preset-card-title { margin: 0; font-size: var(--text-sm); font-weight: 650; }
.preset-card-desc { margin: 0; color: var(--color-desk-muted); font-size: var(--text-xs); line-height: 1.55; }
.preset-card-meta { display: grid; gap: 0.25rem; margin: 0; font-size: var(--text-2xs); }
.preset-card-meta > div { display: flex; gap: 0.5rem; }
.preset-card-meta dt { flex: none; width: 2.5rem; color: var(--color-desk-muted); }
.preset-card-meta dd { margin: 0; overflow-wrap: anywhere; }
.preset-card-actions { display: flex; align-items: center; gap: 0.5rem; border-top: 1px solid var(--color-desk-line); padding-top: 0.625rem; }
.dialog-footer { align-items: center; }
</style>
