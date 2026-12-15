<!-- 网络代理设置：按模式（自动检测 / 手动 HTTP 代理 / 不使用代理）读取与保存 Desktop 偏好，
     并可用当前填写内容测试到指定地址的连接。运行中的会话沿用启动快照，新建或重新加载后使用新配置。 -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  isNetworkProxyMode,
  normalizeHttpProxyUrl,
  normalizeHttpTestUrl
} from '../../../../shared/network-api'
import type { NetworkProxyMode, NetworkProxyPreference } from '../../../../shared/network-api'
import AppButton from '../../ui/AppButton.vue'
import AppRadioGroup from '../../ui/AppRadioGroup.vue'

const MODE_OPTIONS = [
  { id: 'auto', label: '自动检测代理设置', description: '优先使用 HTTP(S)_PROXY 环境变量，其次读取系统代理设置（含 PAC）。' },
  { id: 'manual', label: '手动配置 HTTP 代理', description: '指定代理服务器以及不走代理的地址。' },
  { id: 'off', label: '不使用代理', description: '直接连接，忽略系统代理设置。' }
] as const

const DEFAULT_CHECK_URL = 'https://chatgpt.com'
const PROXY_URL_ERROR = '请输入 http:// 或 https:// 开头的代理地址（不含账号密码）。'
const MAX_NO_PROXY_ENTRIES = 64
const MAX_NO_PROXY_ENTRY_CHARS = 253

type Phase = 'loading' | 'ready' | 'error'

const phase = ref<Phase>('loading')
const loadError = ref('')
const mode = ref<NetworkProxyMode>('auto')
const proxyUrl = ref('')
const noProxyText = ref('')
const saving = ref(false)
const checking = ref(false)
const saveMessage = ref('')
const formError = ref('')
const proxyUrlError = ref('')
const checkPanelOpen = ref(false)
const checkUrl = ref(DEFAULT_CHECK_URL)
const checkResult = ref<{ readonly tone: 'success' | 'error'; readonly text: string } | null>(null)
const proxyUrlInput = ref<HTMLInputElement | null>(null)
const checkUrlInput = ref<HTMLInputElement | null>(null)

let alive = true

const busy = computed(() => saving.value || checking.value)

function networkBridge(): NonNullable<Window['desktop']> | null {
  return window.desktop ?? null
}

/** 逗号或空白分隔多个条目；与保存侧的规范化保持同样的小写、去重与上限口径。 */
function parseNoProxyText(text: string): string[] {
  const accepted: string[] = []
  const seen = new Set<string>()
  for (const raw of text.split(/[\s,，]+/)) {
    const entry = raw.trim().toLowerCase().slice(0, MAX_NO_PROXY_ENTRY_CHARS)
    if (entry === '' || seen.has(entry)) continue
    seen.add(entry)
    accepted.push(entry)
    if (accepted.length >= MAX_NO_PROXY_ENTRIES) break
  }
  return accepted
}

function applyPreference(preference: NetworkProxyPreference): void {
  mode.value = preference.mode
  proxyUrl.value = preference.proxyUrl
  noProxyText.value = preference.noProxy.join(', ')
}

/** 输入改动后旧的成功或错误反馈不再成立，统一清掉。 */
function clearFeedback(): void {
  saveMessage.value = ''
  formError.value = ''
  proxyUrlError.value = ''
  checkResult.value = null
}

function onModeChange(value: string): void {
  if (!isNetworkProxyMode(value)) return
  mode.value = value
  clearFeedback()
}

/** 按当前表单组装保存载荷；手动模式地址非法时在字段下报错并聚焦，其他模式保留已填的有效地址。 */
function buildPreference(): NetworkProxyPreference | null {
  const noProxy = parseNoProxyText(noProxyText.value)
  const validUrl = normalizeHttpProxyUrl(proxyUrl.value) ?? ''
  if (mode.value === 'manual') {
    if (validUrl === '') {
      proxyUrlError.value = PROXY_URL_ERROR
      void nextTick(() => proxyUrlInput.value?.focus())
      return null
    }
    return { mode: 'manual', proxyUrl: validUrl, noProxy }
  }
  return { mode: mode.value, proxyUrl: validUrl, noProxy }
}

async function load(): Promise<void> {
  phase.value = 'loading'
  loadError.value = ''
  const bridge = networkBridge()
  if (bridge === null) {
    phase.value = 'error'
    loadError.value = '当前环境没有桌面网络代理接口。'
    return
  }
  try {
    const result = await bridge.getNetworkProxy()
    if (!alive) return
    if (!result.ok) {
      phase.value = 'error'
      loadError.value = result.error.message
      return
    }
    applyPreference(result.data)
    clearFeedback()
    phase.value = 'ready'
  } catch (error) {
    if (!alive) return
    phase.value = 'error'
    loadError.value = error instanceof Error ? error.message : '读取网络代理设置失败。'
  }
}

async function save(): Promise<void> {
  if (busy.value) return
  clearFeedback()
  const preference = buildPreference()
  if (preference === null) return
  const bridge = networkBridge()
  if (bridge === null) {
    formError.value = '当前环境没有桌面网络代理接口。'
    return
  }
  saving.value = true
  try {
    const result = await bridge.setNetworkProxy(preference)
    if (!alive) return
    if (!result.ok) {
      formError.value = result.error.message
      return
    }
    applyPreference(result.data)
    saveMessage.value = '已保存'
  } catch (error) {
    if (!alive) return
    formError.value = error instanceof Error ? error.message : '保存网络代理设置失败。'
  } finally {
    if (alive) saving.value = false
  }
}

function toggleCheckPanel(): void {
  checkPanelOpen.value = !checkPanelOpen.value
  checkResult.value = null
  if (checkPanelOpen.value) void nextTick(() => checkUrlInput.value?.focus())
}

async function runCheck(): Promise<void> {
  if (busy.value) return
  clearFeedback()
  const preference = buildPreference()
  if (preference === null) return
  const targetUrl = normalizeHttpTestUrl(checkUrl.value)
  if (targetUrl === null) {
    checkResult.value = { tone: 'error', text: '请输入 http:// 或 https:// 开头的测试地址。' }
    return
  }
  const bridge = networkBridge()
  if (bridge === null) {
    checkResult.value = { tone: 'error', text: '当前环境没有桌面网络代理接口。' }
    return
  }
  checking.value = true
  try {
    const result = await bridge.testNetworkProxy({ preference, targetUrl })
    if (!alive) return
    if (!result.ok) {
      checkResult.value = { tone: 'error', text: result.error.message }
      return
    }
    const via = result.data.proxyUrl === null ? '直接连接' : `经 ${result.data.proxyUrl}`
    checkResult.value = {
      tone: 'success',
      text: `连接成功：HTTP ${result.data.status} · ${result.data.elapsedMs} ms · ${via}`
    }
  } catch (error) {
    if (!alive) return
    checkResult.value = {
      tone: 'error',
      text: error instanceof Error ? error.message : '连接测试失败。'
    }
  } finally {
    if (alive) checking.value = false
  }
}

onMounted(() => {
  void load()
})

onBeforeUnmount(() => {
  alive = false
})
</script>

<template>
  <div class="settings-section-stack">
    <header>
      <h1 class="text-xl font-semibold tracking-tight">网络</h1>
    </header>

    <section class="settings-section" aria-labelledby="settings-network-proxy-title">
      <h2 id="settings-network-proxy-title" class="settings-section-title">网络代理</h2>

      <p v-if="phase === 'loading'" role="status" class="mt-4 text-xs text-desk-muted">正在读取网络代理设置…</p>

      <div v-else-if="phase === 'error'" class="network-proxy-error mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="alert" class="text-xs text-desk-danger">{{ loadError }}</p>
        <AppButton variant="compact" @click="load">重试</AppButton>
      </div>

      <template v-else>
        <AppRadioGroup
          id="network-proxy-mode"
          class="network-proxy-modes"
          label="代理模式"
          :options="MODE_OPTIONS"
          :model-value="mode"
          :disabled="busy"
          @update:model-value="onModeChange"
        />

        <div v-if="mode === 'manual'" class="network-proxy-manual">
          <div>
            <label class="field-label" for="network-proxy-url">代理地址</label>
            <input
              id="network-proxy-url"
              ref="proxyUrlInput"
              v-model="proxyUrl"
              class="text-control network-proxy-input"
              :class="{ 'is-invalid': proxyUrlError !== '' }"
              type="url"
              inputmode="url"
              placeholder="http://127.0.0.1:7897"
              autocomplete="off"
              spellcheck="false"
              :disabled="busy"
              :aria-invalid="proxyUrlError !== '' ? 'true' : undefined"
              aria-describedby="network-proxy-url-hint network-proxy-url-error"
              @input="clearFeedback"
            >
            <p id="network-proxy-url-hint" class="mt-1.5 text-2xs text-desk-muted">仅支持 HTTP(S) 代理，地址不含账号密码。</p>
            <p
              v-if="proxyUrlError !== ''"
              id="network-proxy-url-error"
              role="alert"
              class="mt-1.5 text-2xs text-desk-danger"
            >{{ proxyUrlError }}</p>
          </div>
          <div>
            <label class="field-label" for="network-proxy-no-proxy">不使用代理的地址</label>
            <input
              id="network-proxy-no-proxy"
              v-model="noProxyText"
              class="text-control network-proxy-input"
              type="text"
              placeholder="localhost, 127.0.0.1, .internal.example.com"
              autocomplete="off"
              spellcheck="false"
              :disabled="busy"
              aria-describedby="network-proxy-no-proxy-hint"
              @input="clearFeedback"
            >
            <p id="network-proxy-no-proxy-hint" class="mt-1.5 text-2xs text-desk-muted">多个地址用逗号分隔。</p>
          </div>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2.5">
          <AppButton :disabled="busy" :aria-expanded="checkPanelOpen" @click="toggleCheckPanel">检查连接…</AppButton>
          <AppButton variant="primary" :disabled="busy" :loading="saving" @click="save">
            {{ saving ? '正在保存…' : '保存' }}
          </AppButton>
          <span v-if="saveMessage !== ''" role="status" class="text-xs text-desk-muted">{{ saveMessage }}</span>
        </div>
        <p v-if="formError !== ''" role="alert" class="mt-3 text-xs text-desk-danger">{{ formError }}</p>

        <div v-if="checkPanelOpen" id="network-proxy-check" class="network-proxy-check">
          <label class="field-label" for="network-proxy-check-url">测试地址</label>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <input
              id="network-proxy-check-url"
              ref="checkUrlInput"
              v-model="checkUrl"
              class="text-control network-proxy-input network-proxy-check-input"
              type="url"
              inputmode="url"
              placeholder="https://chatgpt.com"
              autocomplete="off"
              spellcheck="false"
              :disabled="busy"
              @input="clearFeedback"
            >
            <AppButton :disabled="busy" :loading="checking" @click="runCheck">
              {{ checking ? '正在检查…' : '检查' }}
            </AppButton>
          </div>
          <p
            v-if="checkResult !== null"
            class="network-proxy-result"
            :data-tone="checkResult.tone"
            :role="checkResult.tone === 'error' ? 'alert' : 'status'"
          >{{ checkResult.text }}</p>
        </div>

        <p class="mt-4 max-w-[60ch] text-xs leading-relaxed text-desk-muted">
          保存后，新启动的会话与后续请求使用新配置；运行中的会话重新加载后生效。
        </p>
      </template>
    </section>
  </div>
</template>

<style scoped>
.network-proxy-modes {
  margin-top: 18px;
}

.network-proxy-error {
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface-subtle);
  padding: 8px 12px;
}

.network-proxy-manual {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--color-desk-line);
  display: grid;
  gap: 16px;
  max-width: 26rem;
}

.network-proxy-input {
  max-width: 26rem;
  font-family: var(--font-mono);
  font-size: 13px;
}

.network-proxy-check {
  margin-top: 16px;
  max-width: 26rem;
  padding: 12px;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface-subtle);
}

.network-proxy-check-input {
  height: 34px;
  flex: 1 1 12rem;
  width: auto;
  min-width: 0;
}

.network-proxy-result {
  margin: 8px 0 0;
  font-size: var(--text-2xs);
  line-height: 1.5;
  color: var(--color-desk-muted);
  overflow-wrap: anywhere;
}

.network-proxy-result[data-tone='success'] {
  color: var(--color-desk-success);
}

.network-proxy-result[data-tone='error'] {
  color: var(--color-desk-danger);
}
</style>
