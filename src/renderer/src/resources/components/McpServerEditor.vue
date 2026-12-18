<!-- MCP 统一编辑弹窗：草稿只在本次打开期间持有；配置由资源 Store 写入。 -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { LEGACY_GITHUB_MCP_URL, MCP_CATALOG, findMcpCatalogEntry } from '../../../../shared/mcp-catalog'
import McpJsonImport from './McpJsonImport.vue'
import type { McpAddRequest } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import { useResourceStore, type McpServerRow } from '../stores/resource'
import {
  exposureOptions, fromRequest, fromServer, joinCommand, newDraft,
  pairIssue, splitCommand, toRequest, type Draft, type Issue, type Scene
} from '../services/mcp-server-form'

const props = defineProps<{ row: McpServerRow | null }>()
const emit = defineEmits<{ close: []; added: [name: string] }>()
const store = useResourceStore()
const panel = ref<HTMLElement | null>(null)
const open = ref(true)
useDialogFocus(() => open.value, panel, undefined, { preventScroll: true })
let disposed = false
onBeforeUnmount(() => {
  disposed = true
  if (importing.value) store.stopMcpImport()
  store.clearDraftCheck()
})
const modes = [{ value: 'catalog', label: '常用预设' }, { value: 'manual', label: '手动配置' }, { value: 'json', label: 'JSON 导入' }]
const kinds = [{ value: 'stdio', label: '本地命令' }, { value: 'http', label: '远程服务' }]
const registrations = [{ value: 'auto', label: '自动' }, { value: 'cimd', label: 'CIMD' }, { value: 'dcr', label: 'DCR' }, { value: 'registered', label: '预注册' }]
const authOptions = [{ value: 'auto', label: '自动识别' }, { value: 'bearer', label: 'Bearer Token' }]
const sources = [{ value: 'env', label: '环境变量' }, { value: 'token', label: '直接填写' }]
const drafts = reactive<Record<Scene, Draft>>({
  github: newDraft('github'), feishu: newDraft('feishu'), http: newDraft('http'), stdio: newDraft('stdio')
})
const tab = ref(props.row ? 'form' : 'catalog')
const manual = ref<Scene>('stdio')
const scene = ref<Scene>('stdio')
const editing = reactive<Partial<Record<Scene, string>>>({})
const initialized = new Set<Scene>()
const importer = ref<InstanceType<typeof McpJsonImport> | null>(null)
const importDraft = ref<Draft | null>(null)
const importing = computed(() => store.mcpMutateAction === 'import')
const form = computed(() => importDraft.value ?? drafts[scene.value])
const preset = computed(() => findMcpCatalogEntry(scene.value))
const http = computed(() => scene.value === 'http')
const legacyGithub = computed(() => http.value && form.value.url.trim() === LEGACY_GITHUB_MCP_URL)
const error = ref<Issue | null>(null)
const reveal = ref(false)
const bulkOpen = ref(false)
const saving = ref(false)
const discard = ref(false)
const snapshots = reactive(new Map<Scene, string>())
const dirty = computed(() => Boolean(importer.value?.dirty) || Object.values(drafts).some(d => JSON.stringify(d) !== snapshots.get(d.scene)))
const names = computed(() => new Map(store.mcpServers.map(row => [row.name, row])))
const parts = computed(() => splitCommand(form.value.line))
const title = computed(() => importDraft.value ? '编辑待导入配置' : editing[scene.value] && tab.value === 'form' ? '编辑 ' + editing[scene.value] : '添加 MCP 服务器')
const keyLabel = computed(() => http.value ? '请求头' : '环境变量')
const check = computed(() => store.draftCheck)
const editable = computed(() => tab.value === 'manual' || tab.value === 'form')
const blocked = computed(() => saving.value || store.draftBusy || store.mcpMutateAction !== null || store.mcpActionBusy || store.mcpCommandView.phase === 'uncertain')
for (const d of Object.values(drafts)) snapshots.set(d.scene, JSON.stringify(d))

function loadRow(row: McpServerRow): void {
  const draft = fromServer(row)
  scene.value = draft.scene
  drafts[draft.scene] = draft
  initialized.add(draft.scene)
  editing[draft.scene] = row.name
  snapshots.set(draft.scene, JSON.stringify(draft))
}
if (props.row) loadRow(props.row)

function resetFeedback(): void {
  store.clearDraftCheck()
  error.value = null
  reveal.value = false
  bulkOpen.value = Boolean(form.value.bulk)
  void nextTick(() => panel.value?.querySelector('.dialog-body')?.scrollTo(0, 0))
}

function switchTab(value: string): void {
  if (value === 'manual') scene.value = manual.value
  tab.value = value
  resetFeedback()
}
function switchKind(value: string): void {
  const next = value === 'http' ? 'http' : 'stdio'
  if (props.row) {
    editing[next] = props.row.name
    drafts[next].name = props.row.name
    scene.value = next
    resetFeedback()
    return
  }
  manual.value = next
  switchTab('manual')
}

function choose(id: string): void {
  if (id !== 'github' && id !== 'feishu') return
  const row = names.value.get(id)
  if (row && (row.scope !== 'global' || row.authReadOnly)) {
    error.value = { field: '', message: '此配置只读，请在原配置文件中修改。' }
    return
  }
  // JSON 导入可在同一弹窗内新增同名服务器；不能用磁盘值覆盖尚未提交的预设。
  if (row && !editing[id] && JSON.stringify(drafts[id]) !== snapshots.get(id)) {
    error.value = { field: '', message: '该预设已有未保存草稿，请先处理草稿。' }
    return
  }
  if (row && !initialized.has(id)) {
    if (id === 'github' && row.url === LEGACY_GITHUB_MCP_URL) {
      loadRow(row)
      switchTab('form')
      return
    }
    if (fromServer(row).scene !== id) {
      error.value = { field: '', message: '同名配置使用了自定义参数，请从服务器列表编辑。' }
      return
    }
    loadRow(row)
  }
  scene.value = id
  switchTab('form')
}

async function finish(added?: string): Promise<void> {
  open.value = false
  await nextTick()
  if (disposed) return
  if (added) emit('added', added)
  emit('close')
}
function cancel(): void {
  if (saving.value || importing.value) return
  if (store.draftBusy) void store.cancelDraftCheck()
  if (discard.value) discard.value = false
  else if (dirty.value) discard.value = true
  else void finish()
}
watch(discard, async () => {
  await nextTick()
  panel.value?.querySelector<HTMLElement>('.dialog-footer button')?.focus({ preventScroll: true })
})

/** 错误紧随对应字段；先展开所在分组，再将错误控件移入可视区。 */
async function fail(issue: Issue): Promise<void> {
  error.value = issue
  await nextTick()
  const root = panel.value
  if (!root) return
  const field = issue.field ? root.querySelector<HTMLElement>('[data-field="' + issue.field + '"]') : null
  const group = field?.closest('details')
  if (group) group.open = true
  const target = field?.querySelector<HTMLElement>('input, textarea, button') ?? root.querySelector<HTMLElement>('[role="alert"]')
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'nearest' })
}
function message(field: string): string {
  return error.value?.field === field ? error.value.message : ''
}
watch([drafts, importDraft], () => { error.value = null }, { deep: true, flush: 'sync' })

function updatePart(index: number, event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) return
  const next = [...(parts.value ?? [])]
  next[index] = event.target.value
  form.value.line = joinCommand(next)
}
function removePart(index: number): void {
  form.value.line = joinCommand((parts.value ?? []).filter((_, i) => i !== index))
}
function applyBulk(): void {
  const rows = [...form.value.pairs]
  for (const line of form.value.bulk.split(/\r?\n/)) {
    if (!line.trim()) continue
    const i = line.indexOf('=')
    if (i < 1) return void fail({ field: 'bulk', message: '每行按 KEY=VALUE 填写。' })
    rows.push({ key: line.slice(0, i).trim(), value: line.slice(i + 1) })
  }
  const issue = pairIssue(rows, http.value)
  if (issue) return void fail({ field: 'bulk', message: issue.message })
  form.value.pairs = rows
  form.value.bulk = ''
  bulkOpen.value = false
}
/** 将旧版 GitHub 远程端点草稿原地切换为内置浏览器 OAuth 的本地 stdio 草稿。 */
function switchLegacyGithubToOAuth(): void {
  const base = newDraft('github')
  const current = form.value
  const migrated: Draft = {
    ...base,
    name: current.name,
    exposure: current.exposure,
    description: current.description && current.description !== '官方远程端点：访问仓库、议题与 PR'
      ? current.description
      : base.description
  }
  if (importDraft.value) {
    importDraft.value = migrated
  } else {
    if (editing.http) editing.github = editing.http
    drafts.github = migrated
    initialized.add('github')
  }
  scene.value = 'github'
  resetFeedback()
}

// 不让旧连接结果跟随新的参数；说明和工具展示方式不改变连接。
watch(() => {
  const { description, exposure, ...connection } = form.value
  return JSON.stringify(connection)
}, () => store.clearDraftCheck(true), { flush: 'sync' })

async function checkConnection(): Promise<void> {
  if (blocked.value || store.mcpInspectView.phase === 'inspecting') return
  const request = toRequest(form.value)
  if ('field' in request) return fail(request)
  error.value = null
  await store.checkMcpDraft(request)
}

async function save(): Promise<void> {
  if (blocked.value) return
  const request = toRequest(form.value)
  if ('field' in request) return fail(request)
  if (importDraft.value) {
    const problem = importer.value?.apply(request) ?? '预览已关闭。'
    if (problem) return fail({ field: 'name', message: problem })
    return returnToPreview()
  }
  const original = editing[scene.value]
  if (!original && names.value.has(request.name)) return fail({ field: 'name', message: '同名服务器已存在，请更名或从列表编辑。' })
  saving.value = true
  try {
    if (await store.submitMcpServer({ ...request, createOnly: !original })) await finish(original ? undefined : request.name)
    else await fail({ field: '', message: store.mcpMutateError?.message ?? '写入失败，请重试。' })
  } finally { saving.value = false }
}

/** 逐条编辑使用独立副本，不占用同类型的手动配置或预设草稿。 */
function editImport(request: McpAddRequest): void {
  const draft = fromRequest(request)
  importDraft.value = draft
  scene.value = draft.scene
  switchTab('form')
}

function returnToPreview(): void {
  importer.value?.cancelEdit()
  importDraft.value = null
  switchTab('json')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-overlay" @click.self="cancel" @keydown.esc.stop.prevent="cancel">
      <div ref="panel" class="dialog-panel editor" role="dialog" aria-modal="true" aria-labelledby="mcp-editor-title" tabindex="-1">
        <header class="dialog-header">
          <h3 id="mcp-editor-title" class="dialog-title">{{ title }}</h3>
          <button type="button" class="dialog-close-button" aria-label="关闭" :disabled="saving || importing" @click="cancel" />
        </header>
        <div v-if="!row && tab !== 'form'" class="tabs" :inert="saving || discard || store.draftBusy || importing">
          <AppSegmented id="mcp-tabs" :model-value="tab" label="添加方式" :options="modes" @update:model-value="switchTab" />
        </div>
        <div class="dialog-body scroll-area" :inert="saving || discard || store.draftBusy">
          <div v-if="tab === 'catalog'">
            <div v-for="entry in MCP_CATALOG" :key="entry.id" class="line entry">
              <div class="grow">
                <strong>{{ entry.id === 'github' ? 'GitHub' : '飞书' }}</strong>
                <span v-if="names.has(entry.name)" class="chip">已添加</span>
                <p class="hint-text">{{ entry.description }}</p>
              </div>
              <AppButton variant="compact" @click="choose(entry.id)">{{ names.has(entry.name) ? '编辑' : '添加' }}</AppButton>
            </div>
          </div>
          <McpJsonImport v-if="!row" v-show="tab === 'json'" ref="importer" @edit="editImport" />
          <div v-if="editable" :key="scene" class="stack">
            <AppSegmented v-if="tab === 'manual' || (row && !preset)" id="mcp-kind" :model-value="scene"
              label="连接方式" :options="kinds" @update:model-value="switchKind" />
            <div v-if="preset">
              <strong>{{ scene === 'github' ? 'GitHub' : '飞书' }}</strong>
              <p class="hint-text">{{ preset.requires }}</p>
            </div>
            <div data-field="name">
              <label for="mcp-name">服务器名称</label>
              <div class="line">
                <input id="mcp-name" v-model="form.name" class="text-control"  :disabled="!importDraft && !!editing[scene]" placeholder="my-server" spellcheck="false" :aria-invalid="!!message('name')">
                
              </div>
              <p v-if="message('name')" role="alert">{{ message('name') }}</p>
            </div>
            <template v-if="scene === 'feishu'">
              <div data-field="appId">
              <label for="mcp-appId">App ID</label>
              <div class="line">
                <input id="mcp-appId" v-model="form.appId" class="text-control"   placeholder="cli_xxxxx" spellcheck="false" :aria-invalid="!!message('appId')">
                
              </div>
              <p v-if="message('appId')" role="alert">{{ message('appId') }}</p>
            </div>
              <div data-field="secret">
              <label for="mcp-secret">App Secret</label>
              <div class="line">
                <input id="mcp-secret" v-model="form.secret" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="填写应用密钥" spellcheck="false" :aria-invalid="!!message('secret')">
                <AppButton variant="compact" @click="reveal = !reveal">{{ reveal ? '隐藏' : '显示' }}</AppButton>
              </div>
              <p v-if="message('secret')" role="alert">{{ message('secret') }}</p>
            </div>
            </template>
            <template v-else-if="scene === 'stdio' || scene === 'github'">
              <div v-if="scene === 'stdio'" data-field="line">
              <label for="mcp-line">启动命令</label>
              <div class="line">
                <input id="mcp-line" v-model="form.line" class="text-control"   placeholder="npx -y example-server" spellcheck="false" :aria-invalid="!!message('line')">
                
              </div>
              <p v-if="message('line')" role="alert">{{ message('line') }}</p>
            </div>
              <details>
                <summary>查看命令与参数</summary>
                <p v-if="!parts" class="hint-text">引号未闭合，请先修正启动命令。</p>
                <div v-else class="stack">
                  <div v-for="(arg, i) in parts.length ? parts : ['']" :key="i" class="line">
                    <span>{{ i ? '参数 ' + i : '命令' }}</span>
                    <input class="text-control font-mono" :value="arg" :aria-label="i ? '参数 ' + i : '命令'" @input="updatePart(i, $event)">
                    <AppButton v-if="i" variant="compact" @click="removePart(i)">删除</AppButton>
                  </div>
                  <AppButton v-if="parts.length" variant="compact" @click="form.line = joinCommand([...parts, ''])">添加参数</AppButton>
                </div>
              </details>
            </template>
            <template v-else>
              <template v-if="scene === 'http'">
                <div data-field="url">
              <label for="mcp-url">服务地址</label>
              <div class="line">
                <input id="mcp-url" v-model="form.url" class="text-control"   placeholder="https://example.com/mcp" spellcheck="false" :aria-invalid="!!message('url')">
                
              </div>
              <p v-if="message('url')" role="alert">{{ message('url') }}</p>
            </div>
              </template>
              <div data-field="auth">
                <label>认证方式</label>
                <AppSegmented id="mcp-auth" v-model="form.auth" label="认证方式" :options="authOptions" />
                <p v-if="message('auth')" role="alert">{{ message('auth') }}</p>
              </div>
              <template v-if="form.auth === 'bearer'">
                <div>
                  <label>令牌来源</label>
                  <AppSegmented id="mcp-source" v-model="form.source" label="令牌来源" :options="sources" />
                </div>
                <template v-if="form.source === 'env'">
                  <div data-field="variable">
              <label for="mcp-variable">环境变量名</label>
              <div class="line">
                <input id="mcp-variable" v-model="form.variable" class="text-control"   placeholder="GITHUB_TOKEN" spellcheck="false" :aria-invalid="!!message('variable')">
                
              </div>
              <p v-if="message('variable')" role="alert">{{ message('variable') }}</p>
            </div>
                </template>
                <template v-else>
                  <div data-field="token">
              <label for="mcp-token">访问令牌</label>
              <div class="line">
                <input id="mcp-token" v-model="form.token" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="只填写令牌值" spellcheck="false" :aria-invalid="!!message('token')">
                <AppButton variant="compact" @click="reveal = !reveal">{{ reveal ? '隐藏' : '显示' }}</AppButton>
              </div>
              <p v-if="message('token')" role="alert">{{ message('token') }}</p>
            </div>
                  <p class="hint-text">令牌将明文写入全局 mcp.json。</p>
                </template>
                <div v-if="legacyGithub" class="line">
                  <span class="hint-text grow">当前为旧版 GitHub 远程端点，可切换为内置本地服务（浏览器 OAuth，无需维护 PAT）。</span>
                  <AppButton variant="compact" @click="switchLegacyGithubToOAuth">切换为浏览器 OAuth</AppButton>
                </div>
              </template>
              <details v-else :open="form.registration !== 'auto' || !!form.port">
                <summary>高级 OAuth 配置</summary>
                <div class="stack">
                  <AppSegmented id="mcp-registration" v-model="form.registration" label="客户端注册方式" :options="registrations" />
                  <template v-if="form.registration === 'registered'">
                    <div data-field="clientId">
              <label for="mcp-clientId">Client ID</label>
              <div class="line">
                <input id="mcp-clientId" v-model="form.clientId" class="text-control"   placeholder="" spellcheck="false" :aria-invalid="!!message('clientId')">
                
              </div>
              <p v-if="message('clientId')" role="alert">{{ message('clientId') }}</p>
            </div>
                    <div data-field="secretEnv">
              <label for="mcp-secretEnv">Client Secret 环境变量（选填）</label>
              <div class="line">
                <input id="mcp-secretEnv" v-model="form.secretEnv" class="text-control"   placeholder="OAUTH_CLIENT_SECRET" spellcheck="false" :aria-invalid="!!message('secretEnv')">
                
              </div>
              <p v-if="message('secretEnv')" role="alert">{{ message('secretEnv') }}</p>
            </div>
                  </template>
                  <div data-field="port">
              <label for="mcp-port">回调端口（选填）</label>
              <div class="line">
                <input id="mcp-port" v-model="form.port" class="text-control"   placeholder="1–65535" spellcheck="false" :aria-invalid="!!message('port')">
                
              </div>
              <p v-if="message('port')" role="alert">{{ message('port') }}</p>
            </div>
                </div>
              </details>
            </template>
            <details :open="scene === 'stdio' || form.pairs.length > 0 || bulkOpen">
              <summary>{{ keyLabel }}{{ form.pairs.length ? ' · ' + form.pairs.length : '' }}</summary>
              <div class="stack">
                <div class="line">
                  <AppButton variant="compact" @click="bulkOpen = !bulkOpen">批量粘贴</AppButton>
                  <AppButton variant="compact" @click="form.pairs.push({ key: '', value: '' })">＋ 添加</AppButton>
                </div>
                <div v-if="bulkOpen || form.bulk" data-field="bulk">
                  <textarea v-model="form.bulk" class="text-control font-mono" :aria-label="'批量粘贴' + keyLabel" placeholder="每行一个 KEY=VALUE" />
                  <p v-if="message('bulk')" role="alert">{{ message('bulk') }}</p>
                  <AppButton variant="compact" @click="applyBulk">填入列表</AppButton>
                </div>
                <div v-for="(pair, i) in form.pairs" :key="i" :data-field="'pair-' + i">
                  <div class="line">
                    <input v-model="pair.key" class="text-control" :aria-label="keyLabel + '名称 ' + (i + 1)" placeholder="KEY">
                    <input v-model="pair.value" class="text-control" :aria-label="keyLabel + '值 ' + (i + 1)" placeholder="VALUE" autocomplete="off">
                    <AppButton variant="compact" @click="form.pairs.splice(i, 1)">删除</AppButton>
                  </div>
                  <p v-if="message('pair-' + i)" role="alert">{{ message('pair-' + i) }}</p>
                </div>
              </div>
            </details>
            <details>
              <summary>高级配置</summary>
              <div class="stack">
                <template v-if="!http">
                  <div data-field="cwd">
              <label for="mcp-cwd">工作目录（选填）</label>
              <div class="line">
                <input id="mcp-cwd" v-model="form.cwd" class="text-control"   placeholder="相对路径以会话目录为基准" spellcheck="false" :aria-invalid="!!message('cwd')">
                
              </div>
              <p v-if="message('cwd')" role="alert">{{ message('cwd') }}</p>
            </div>
                </template>
                <div data-field="description">
              <label for="mcp-description">说明（选填）</label>
              <div class="line">
                <input id="mcp-description" v-model="form.description" class="text-control"   placeholder="这套工具能做什么" spellcheck="false" :aria-invalid="!!message('description')">
                
              </div>
              <p v-if="message('description')" role="alert">{{ message('description') }}</p>
            </div>
                <label>工具使用方式</label>
                <AppSegmented id="mcp-exposure" v-model="form.exposure" label="工具使用方式" :options="exposureOptions" />
              </div>
            </details>
          </div>
        </div>
        <div v-if="editable && !discard" class="check scroll-area" aria-live="polite">
          <p v-if="check.phase === 'idle'" class="hint-text">
            {{ http ? '检查会访问当前地址，不复用已登录的 OAuth 凭据。' : '检查会在受信项目中实际启动上方命令，请确认来源可信。' }}
          </p>
          <p v-else-if="check.phase === 'running'">{{ check.message ?? '正在连接服务器…' }}</p>
          <p v-else-if="check.phase === 'cancelling'">正在取消检查…</p>
          <p v-else-if="check.phase === 'stale'">配置已修改，请重新检查。</p>
          <p v-else-if="check.phase === 'error'" role="alert">{{ check.message }}</p>
          <template v-else-if="check.report">
            <p :class="{ 'text-desk-danger': !['connected', 'needs-auth'].includes(check.report.state) }">
              {{ check.report.message }} · {{ check.report.elapsedMs }} ms
            </p>
            <details v-if="check.report.tools.length">
              <summary>查看工具（{{ check.report.tools.length }}）</summary>
              <div v-for="(tool, index) in check.report.tools" :key="index" class="font-mono">{{ tool }}</div>
            </details>
            <p v-else-if="check.report.state === 'connected'" class="hint-text">未发现工具</p>
          </template>
        </div>
        <footer class="dialog-footer">
          <p v-if="error && !error.field" role="alert" tabindex="-1" class="w-full">{{ error.message }}</p>
          <template v-if="discard">
            <span class="grow" role="alert">放弃未保存的修改？已导入的配置不会撤销。</span>
            <AppButton @click="discard = false">继续填写</AppButton>
            <AppButton @click="finish()">放弃修改</AppButton>
          </template>
          <template v-else-if="importing">
            <AppButton :disabled="store.importStopping" @click="store.stopMcpImport()">{{ store.importStopping ? '当前项完成后停止' : '停止导入' }}</AppButton>
          </template>
          <template v-else>
            <AppButton v-if="importDraft" :disabled="store.draftBusy" @click="returnToPreview">← 返回预览</AppButton>
            <AppButton v-else-if="!row && tab === 'form'" :disabled="saving || store.draftBusy" @click="switchTab('catalog')">← 返回预设</AppButton>
            <AppButton v-if="editable && store.draftBusy" class="mr-auto" :disabled="check.phase === 'cancelling'" @click="store.cancelDraftCheck()">取消检查</AppButton>
            <AppButton v-else-if="editable" class="mr-auto" :disabled="blocked || store.mcpInspectView.phase === 'inspecting'" @click="checkConnection">
              {{ store.mcpInspectView.phase === 'inspecting' ? '全量探测中' : check.phase === 'idle' ? '检查连接' : '重新检查' }}
            </AppButton>
            <AppButton v-if="!importDraft" :disabled="saving" @click="cancel">{{ tab === 'json' && importer?.processed ? '完成' : tab === 'catalog' ? '关闭' : '取消' }}</AppButton>
            <template v-if="tab === 'json'">
              <AppButton v-if="importer?.retries" :disabled="blocked || !!importer.repairing" @click="importer?.run(true)">重试失败项（{{ importer.retries }}）</AppButton>
              <AppButton v-if="importer?.pending" variant="primary" :disabled="blocked || !!importer.repairing" @click="importer?.run(false)">导入 {{ importer.pending }} 项</AppButton>
            </template>
            <AppButton v-else-if="editable" variant="primary" :disabled="blocked" @click="save">{{ importDraft ? '应用修改' : saving ? '正在保存…' : '保存' }}</AppButton>
          </template>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.editor { max-width: 36rem; overflow: hidden; font-size: 0.8125rem; }
.tabs { padding: 1rem 1.25rem 0; }
.stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.875rem; }
.line { display: flex; gap: 0.5rem; align-items: center; }
.line input { min-width: 0; flex: 1; }
.entry { padding: 0.875rem 0; }
.entry + .entry, details { border-top: 1px solid var(--color-desk-line); }
.entry .chip { margin-left: 0.5rem; }
label { display: block; font-weight: 550; margin-bottom: 0.375rem; }
textarea { width: 100%; resize: vertical; }
summary { padding-top: 0.75rem; color: var(--color-desk-accent); cursor: pointer; }
details > .stack { margin-top: 0.75rem; }
[role="alert"] { color: var(--color-desk-danger); font-size: 0.75rem; overflow-wrap: anywhere; }
.check {
  flex: none;
  max-height: 22vh;
  overflow-y: auto;
  overflow-wrap: anywhere;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid var(--color-desk-line);
}
.check summary { padding-top: 0.25rem; }
.dialog-footer { align-items: center; }
</style>
