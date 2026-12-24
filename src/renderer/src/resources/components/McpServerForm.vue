<!-- MCP 服务器共享表单体：编辑抽屉与「手动配置」页共用同一份字段、校验与错误定位，草稿由外层持有。
     首屏只放服务器名称与单一启动命令（或服务地址），降低压迫感：
     - 传输方式用卡片式单选组，与顶部的分段标签在视觉上区分，不出现两层分段控件嵌套；
     - 「查看/编辑命令与参数拆分」默认折叠，展开后与单行命令双向同步，可逐条增删参数；
     - 环境变量保留「添加」与「批量粘贴」，批量粘贴是行内折叠区，不弹第二层窗口；
     - 工作目录、超时、说明与工具使用方式收进默认折叠的「高级配置」。
     不做保存与关闭：外层根据 toRequest 的结果决定提交，并把字段错误交回 focusIssue 定位。 -->
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import AppRadioGroup from '../../ui/AppRadioGroup.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import {
  exposureDescriptions, exposureOptions, joinCommand, pairIssue, splitCommand, type Draft, type Issue, type Scene
} from '../services/mcp-server-form'

const props = withDefaults(defineProps<{
  /** 外层持有的草稿；本组件直接修改它（reactive 对象），不另存一份。 */
  readonly draft: Draft
  /** 编辑既有条目时锁定名称。 */
  readonly lockName?: boolean
  /** 新建时允许切换传输方式；编辑时沿用条目自己的方式，避免把既有配置改写成另一种传输。 */
  readonly allowTransportSwitch?: boolean
  /** 是否显示高级配置里的「工具使用方式」——检视面板已能直出切换时，编辑表单仍保留它以便一并保存。 */
  readonly showExposure?: boolean
}>(), {
  lockName: false,
  allowTransportSwitch: true,
  showExposure: true
})

const emit = defineEmits<{ 'update:scene': [scene: Scene] }>()

const root = ref<HTMLElement | null>(null)
const error = ref<Issue | null>(null)
const reveal = ref(false)
const bulkOpen = ref(Boolean(props.draft.bulk))
const argsOpen = ref(false)

const form = computed(() => props.draft)
const http = computed(() => form.value.scene === 'http')
const preset = computed(() => form.value.scene === 'github' || form.value.scene === 'feishu' || form.value.scene === 'miniskydive')
const keyLabel = computed(() => http.value ? '请求头' : '环境变量')
const parts = computed(() => splitCommand(form.value.line))

/** 切换传输方式只换场景，草稿其余字段保留；名称由外层决定是否锁定。 */
function onTransportChange(value: string): void {
  const next: Scene = value === 'http' ? 'http' : 'stdio'
  if (next === form.value.scene) return
  emit('update:scene', next)
  resetFeedback()
}

function resetFeedback(): void {
  error.value = null
  reveal.value = false
  bulkOpen.value = Boolean(form.value.bulk)
}

/** 错误紧随对应字段；先展开所在分组，再把错误控件移入可视区。供外层在 toRequest 返回 Issue 时调用。 */
async function focusIssue(issue: Issue): Promise<void> {
  error.value = issue
  await nextTick()
  const scope = root.value
  if (scope === null) return
  const field = issue.field ? scope.querySelector<HTMLElement>('[data-field="' + issue.field + '"]') : null
  const group = field?.closest('details')
  if (group instanceof HTMLDetailsElement) group.open = true
  const target = field?.querySelector<HTMLElement>('input, textarea, button') ?? scope.querySelector<HTMLElement>('[role="alert"]')
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'nearest' })
}
function clearError(): void { error.value = null }
function message(field: string): string {
  return error.value?.field === field ? error.value.message : ''
}

function updatePart(index: number, event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) return
  const next = [...(parts.value ?? [])]
  next[index] = event.target.value
  form.value.line = joinCommand(next)
}
function removePart(index: number): void {
  form.value.line = joinCommand((parts.value ?? []).filter((_, i) => i !== index))
}
function addPart(): void {
  form.value.line = joinCommand([...(parts.value ?? []), ''])
}

function applyBulk(): void {
  const rows = [...form.value.pairs]
  for (const line of form.value.bulk.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const i = line.indexOf('=')
    if (i < 1) return void focusIssue({ field: 'bulk', message: '每行按 KEY=VALUE 填写。' })
    rows.push({ key: line.slice(0, i).trim(), value: line.slice(i + 1) })
  }
  const issue = pairIssue(rows, http.value)
  if (issue) return void focusIssue({ field: 'bulk', message: issue.message })
  form.value.pairs = rows
  form.value.bulk = ''
  bulkOpen.value = false
}

const sceneOptions = [
  { id: 'stdio', label: '本地命令 (stdio)', description: '通过 npx / uvx 或可执行文件在本机启动' },
  { id: 'http', label: '远程服务 (streamable HTTP)', description: '连接云端或局域网端点' }
] as const

defineExpose({ focusIssue, clearError, bulkOpen })
</script>

<template>
  <div ref="root" class="mcp-form" @input="clearError">
    <AppRadioGroup
      v-if="allowTransportSwitch && !preset"
      id="mcp-transport"
      label="传输方式"
      :options="sceneOptions"
      :model-value="http ? 'http' : 'stdio'"
      @update:model-value="onTransportChange"
    />
    <p v-else-if="preset" class="hint-text">{{
      form.scene === 'github' ? 'GitHub 官方本地服务，首次调用工具时在浏览器完成授权。'
        : form.scene === 'miniskydive' ? 'MiniSkydive 桌面操控；需先克隆上游仓库并执行 install.sh 安装，再把下方命令中的目录占位符替换为实际路径。桌面键鼠输入不可回滚。'
          : '飞书开放平台官方包；App ID 与 Secret 将明文写入全局 mcp.json。'
    }}</p>

    <div data-field="name">
      <label for="mcp-name" class="field-label">服务器名称</label>
      <input
        id="mcp-name"
        v-model="form.name"
        class="text-control mt-1"
        :disabled="lockName"
        placeholder="my-server"
        spellcheck="false"
        autocomplete="off"
        :aria-invalid="!!message('name')"
        @input="clearError"
      >
      <p v-if="message('name')" role="alert" class="mcp-form-error">{{ message('name') }}</p>
    </div>

    <template v-if="form.scene === 'feishu'">
      <div data-field="appId">
        <label for="mcp-appId" class="field-label">App ID</label>
        <input id="mcp-appId" v-model="form.appId" class="text-control mt-1" placeholder="cli_xxxxx" spellcheck="false" autocomplete="off" :aria-invalid="!!message('appId')">
        <p v-if="message('appId')" role="alert" class="mcp-form-error">{{ message('appId') }}</p>
      </div>
      <div data-field="secret">
        <label for="mcp-secret" class="field-label">App Secret</label>
        <div class="mcp-form-line mt-1">
          <input id="mcp-secret" v-model="form.secret" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off" placeholder="填写应用密钥" spellcheck="false" :aria-invalid="!!message('secret')">
          <AppButton variant="compact" @click="reveal = !reveal">{{ reveal ? '隐藏' : '显示' }}</AppButton>
        </div>
        <p v-if="message('secret')" role="alert" class="mcp-form-error">{{ message('secret') }}</p>
      </div>
    </template>

    <template v-else-if="form.scene === 'github' || form.scene === 'miniskydive' || form.scene === 'stdio'">
      <div data-field="line">
        <div class="mcp-form-line">
          <label for="mcp-line" class="field-label">启动命令</label>
          <AppButton variant="unstyled" class="mcp-form-fold-toggle ml-auto" :aria-expanded="argsOpen" @click="argsOpen = !argsOpen">
            <span class="disclosure" :class="{ 'is-open': argsOpen }" aria-hidden="true" />
            {{ argsOpen ? '收起参数拆分' : parts ? `查看拆分（1 命令 + ${Math.max(parts.length - 1, 0)} 参数）` : '查看拆分' }}
          </AppButton>
        </div>
        <input id="mcp-line" v-model="form.line" class="text-control mt-1 font-mono" placeholder="npx -y example-server" spellcheck="false" autocomplete="off" :aria-invalid="!!message('line')">
        <p v-if="message('line')" role="alert" class="mcp-form-error">{{ message('line') }}</p>
        <p v-if="form.scene === 'miniskydive'" class="hint-text mt-1.5">把 &lt;MiniSkydive 仓库目录&gt; 替换为本机克隆仓库的路径后才能保存；上游工具面与系统权限说明见预设卡「前置」。</p>
        <div v-if="argsOpen" class="mcp-form-fold mt-2">
          <p v-if="!parts" class="hint-text">引号未闭合，请先修正启动命令。</p>
          <div v-else class="mcp-form-stack">
            <div v-for="(arg, i) in parts.length ? parts : ['']" :key="i" class="mcp-form-line">
              <span class="mcp-form-part-label">{{ i ? '参数 ' + i : '命令' }}</span>
              <input class="text-control font-mono" :value="arg" :aria-label="i ? '参数 ' + i : '命令'" @input="updatePart(i, $event)">
              <AppButton v-if="i" variant="quiet-danger" @click="removePart(i)">删除</AppButton>
            </div>
            <AppButton v-if="parts.length" variant="compact" @click="addPart">添加参数</AppButton>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div data-field="url">
        <label for="mcp-url" class="field-label">服务地址</label>
        <input id="mcp-url" v-model="form.url" class="text-control mt-1 font-mono" placeholder="https://example.com/mcp" spellcheck="false" autocomplete="off" :aria-invalid="!!message('url')">
        <p v-if="message('url')" role="alert" class="mcp-form-error">{{ message('url') }}</p>
      </div>
      <div data-field="auth">
        <span class="field-label">认证方式</span>
        <AppSegmented id="mcp-auth" v-model="form.auth" class="mt-1" label="认证方式" :options="[{ value: 'auto', label: '自动识别' }, { value: 'bearer', label: 'Bearer Token' }]" />
        <p v-if="message('auth')" role="alert" class="mcp-form-error">{{ message('auth') }}</p>
      </div>
      <template v-if="form.auth === 'bearer'">
        <div>
          <span class="field-label">令牌来源</span>
          <AppSegmented id="mcp-source" v-model="form.source" class="mt-1" label="令牌来源" :options="[{ value: 'env', label: '环境变量' }, { value: 'token', label: '直接填写' }]" />
        </div>
        <div v-if="form.source === 'env'" data-field="variable">
          <label for="mcp-variable" class="field-label">环境变量名</label>
          <input id="mcp-variable" v-model="form.variable" class="text-control mt-1" placeholder="GITHUB_TOKEN" spellcheck="false" autocomplete="off" :aria-invalid="!!message('variable')">
          <p v-if="message('variable')" role="alert" class="mcp-form-error">{{ message('variable') }}</p>
        </div>
        <template v-else>
          <div data-field="token">
            <label for="mcp-token" class="field-label">访问令牌</label>
            <div class="mcp-form-line mt-1">
              <input id="mcp-token" v-model="form.token" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off" placeholder="只填写令牌值" spellcheck="false" :aria-invalid="!!message('token')">
              <AppButton variant="compact" @click="reveal = !reveal">{{ reveal ? '隐藏' : '显示' }}</AppButton>
            </div>
            <p v-if="message('token')" role="alert" class="mcp-form-error">{{ message('token') }}</p>
          </div>
          <p class="hint-text">令牌将明文写入全局 mcp.json。</p>
        </template>
      </template>
      <details v-else :open="form.registration !== 'auto' || !!form.port" class="fold-group">
        <summary><span class="disclosure" aria-hidden="true" /><span>高级 OAuth 配置</span></summary>
        <div class="fold-group-body">
          <AppSegmented id="mcp-registration" v-model="form.registration" label="客户端注册方式" :options="[{ value: 'auto', label: '自动' }, { value: 'cimd', label: 'CIMD' }, { value: 'dcr', label: 'DCR' }, { value: 'registered', label: '预注册' }]" />
          <template v-if="form.registration === 'registered'">
            <div data-field="clientId">
              <label for="mcp-clientId" class="field-label">Client ID</label>
              <input id="mcp-clientId" v-model="form.clientId" class="text-control mt-1" spellcheck="false" autocomplete="off" :aria-invalid="!!message('clientId')">
              <p v-if="message('clientId')" role="alert" class="mcp-form-error">{{ message('clientId') }}</p>
            </div>
            <div data-field="secretEnv">
              <label for="mcp-secretEnv" class="field-label">Client Secret 环境变量（选填）</label>
              <input id="mcp-secretEnv" v-model="form.secretEnv" class="text-control mt-1" placeholder="OAUTH_CLIENT_SECRET" spellcheck="false" autocomplete="off" :aria-invalid="!!message('secretEnv')">
              <p v-if="message('secretEnv')" role="alert" class="mcp-form-error">{{ message('secretEnv') }}</p>
            </div>
          </template>
          <div data-field="port">
            <label for="mcp-port" class="field-label">回调端口（选填）</label>
            <input id="mcp-port" v-model="form.port" class="text-control mt-1" placeholder="1–65535" spellcheck="false" autocomplete="off" inputmode="numeric" :aria-invalid="!!message('port')">
            <p v-if="message('port')" role="alert" class="mcp-form-error">{{ message('port') }}</p>
          </div>
        </div>
      </details>
    </template>

    <div class="mcp-form-section">
      <div class="mcp-form-line">
        <span class="field-label">{{ keyLabel }}<span v-if="form.pairs.length" class="ml-1 text-desk-muted">{{ form.pairs.length }}</span></span>
        <span class="ml-auto flex items-center gap-1">
          <AppButton variant="ghost" :aria-expanded="bulkOpen" @click="bulkOpen = !bulkOpen">批量粘贴</AppButton>
          <AppButton variant="compact" @click="form.pairs.push({ key: '', value: '' })">＋ 添加</AppButton>
        </span>
      </div>
      <div v-if="bulkOpen || form.bulk" data-field="bulk" class="mcp-form-fold mt-2">
        <textarea v-model="form.bulk" class="text-control font-mono" :aria-label="'批量粘贴' + keyLabel" placeholder="每行一个 KEY=VALUE" />
        <p v-if="message('bulk')" role="alert" class="mcp-form-error">{{ message('bulk') }}</p>
        <div class="mcp-form-line mt-2">
          <AppButton variant="compact" @click="applyBulk">填入列表</AppButton>
          <AppButton variant="ghost" @click="bulkOpen = false; form.bulk = ''">取消</AppButton>
        </div>
      </div>
      <div v-for="(pair, i) in form.pairs" :key="i" :data-field="'pair-' + i" class="mcp-form-line mt-2">
        <input v-model="pair.key" class="text-control font-mono" :aria-label="keyLabel + '名称 ' + (i + 1)" placeholder="KEY" spellcheck="false" autocomplete="off">
        <input v-model="pair.value" class="text-control font-mono" :aria-label="keyLabel + '值 ' + (i + 1)" placeholder="VALUE" autocomplete="off" spellcheck="false">
        <AppButton variant="quiet-danger" @click="form.pairs.splice(i, 1)">删除</AppButton>
      </div>
      <p v-if="message('pair-' + (form.pairs.length - 1))" role="alert" class="mcp-form-error">{{ message('pair-' + (form.pairs.length - 1)) }}</p>
    </div>

    <details class="fold-group">
      <summary><span class="disclosure" aria-hidden="true" /><span>高级配置</span><span class="ml-auto text-2xs font-normal text-desk-muted">工作目录、超时、说明与工具使用方式</span></summary>
      <div class="fold-group-body mcp-form-stack">
        <div v-if="!http" data-field="cwd">
          <label for="mcp-cwd" class="field-label">工作目录（选填）</label>
          <input id="mcp-cwd" v-model="form.cwd" class="text-control mt-1" placeholder="相对路径以会话目录为基准" spellcheck="false" autocomplete="off" :aria-invalid="!!message('cwd')">
          <p v-if="message('cwd')" role="alert" class="mcp-form-error">{{ message('cwd') }}</p>
        </div>
        <div data-field="timeout">
          <label for="mcp-timeout" class="field-label">超时时间 timeout（秒，选填）</label>
          <input id="mcp-timeout" v-model="form.timeoutInput" class="text-control mt-1" placeholder="留空用 Pi 默认（60 秒）" inputmode="numeric" spellcheck="false" autocomplete="off" :aria-invalid="!!message('timeout')">
          <p v-if="message('timeout')" role="alert" class="mcp-form-error">{{ message('timeout') }}</p>
        </div>
        <div data-field="description">
          <label for="mcp-description" class="field-label">说明（选填）</label>
          <input id="mcp-description" v-model="form.description" class="text-control mt-1" placeholder="这套工具能做什么" spellcheck="false" autocomplete="off" :aria-invalid="!!message('description')">
          <p v-if="message('description')" role="alert" class="mcp-form-error">{{ message('description') }}</p>
        </div>
        <template v-if="showExposure">
          <div>
            <span class="field-label">工具使用方式</span>
            <AppSegmented id="mcp-exposure" v-model="form.exposure" class="mt-1" label="工具使用方式" :options="exposureOptions" />
            <p class="hint-text mt-1.5">{{ exposureDescriptions[form.exposure] ?? '' }}</p>
          </div>
        </template>
      </div>
    </details>
  </div>
</template>

<style scoped>
.mcp-form {
  display: grid;
  gap: 1rem;
}
.mcp-form-stack {
  display: grid;
  gap: 0.75rem;
}
.mcp-form-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.mcp-form-line > input {
  min-width: 0;
  flex: 1;
}
.mcp-form-section {
  border-top: 1px solid var(--color-desk-line);
  padding-top: 0.875rem;
}
.mcp-form-fold {
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface-subtle);
  padding: 0.75rem;
}
.mcp-form-fold > textarea {
  width: 100%;
  resize: vertical;
}
.mcp-form-part-label {
  flex: none;
  width: 3rem;
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
.mcp-form-fold-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: var(--color-desk-accent);
  font-size: var(--text-2xs);
  font-weight: 500;
}
.mcp-form-fold-toggle:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 2px;
}
.mcp-form-error {
  margin-top: 0.375rem;
  color: var(--color-desk-danger);
  font-size: var(--text-2xs);
  overflow-wrap: anywhere;
}
</style>
