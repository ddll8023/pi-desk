<!-- Google Antigravity 插件设置面板：展示扩展与 agy CLI 就绪状态、登录输出与授权链接，以及订阅额度。
     凭据由本机官方 agy CLI 持有，不进入 Pi 的 auth.json；组件只在本次启动插件未停用时调用桌面桥接，
     不提供模型选择器（模型切换仍在会话输入区的既有选择器完成）。 -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import {
  ANTIGRAVITY_MIN_EXTENSION_VERSION,
  type AntigravityQuotaView,
  type AntigravityStatusView
} from '../../../../shared/antigravity-api'
import { usePluginsStore } from '../../shell/stores/plugins'
import { copyText } from '../../ui/clipboard'
import AppButton from '../../ui/AppButton.vue'
import {
  cancelAntigravityLogin,
  getAntigravityQuota,
  getAntigravityStatus,
  openAntigravityAuthUrl,
  startAntigravityLogin,
  subscribeAntigravityLoginDone,
  subscribeAntigravityLoginOutput
} from '../services/antigravity'

const MAX_LOG_LINES = 200
const INSTALL_CLI_CMD_WIN = 'irm https://antigravity.google/cli/install.ps1 | iex'
const INSTALL_CLI_CMD_POSIX = 'curl -fsSL https://antigravity.google/cli/install.sh | bash'

const pluginsStore = usePluginsStore()
const disabledAtStartup = computed(() => pluginsStore.isDisabled('antigravity'))
const installCliCommand = computed(() => (
  navigator.platform.toLowerCase().includes('win') ? INSTALL_CLI_CMD_WIN : INSTALL_CLI_CMD_POSIX
))

const status = shallowRef<AntigravityStatusView | null>(null)
const statusLoading = ref(false)
const statusError = ref<string | null>(null)

const quota = shallowRef<AntigravityQuotaView | null>(null)
const quotaLoading = ref(false)
const quotaError = ref<string | null>(null)

const loginSessionId = ref<string | null>(null)
const loginPhase = ref<'idle' | 'starting' | 'running' | 'cancelling'>('idle')
const loginLines = ref<string[]>([])
const loginAuthUrls = ref<string[]>([])
const loginNotice = ref<string | null>(null)
const loginError = ref<string | null>(null)

const copiedKey = ref<string | null>(null)
const copyErrorKey = ref<string | null>(null)

let unmounted = false
let statusSeq = 0
let quotaSeq = 0
let stopOutputSub: () => void = () => {}
let stopDoneSub: () => void = () => {}

const extensionState = computed(() => status.value?.extension ?? null)
/** `outdated` 也算就绪：扩展已经加载，只是版本低于应用要求的下限。 */
const extensionReady = computed(() => extensionState.value !== null && extensionState.value.state !== 'missing')
const cliReady = computed(() => status.value?.cli.state === 'ready')
const signedIn = computed(() => status.value?.login === 'signed-in')
const loginBusy = computed(() => loginPhase.value !== 'idle')
const showQuotaSection = computed(() => (
  !disabledAtStartup.value && extensionReady.value && cliReady.value && (signedIn.value || quota.value !== null)
))

const EXTENSION_STATE_TEXT = {
  installed: '已就绪',
  outdated: '版本过低',
  missing: '未安装'
} as const

const extensionSourceText = computed(() => {
  const extension = extensionState.value
  if (extension === null || extension.source === null) return ''
  return extension.source === 'declared' ? 'Pi 包' : '随包内置'
})

const extensionStateText = computed(() => {
  const extension = extensionState.value
  if (extension === null) return '—'
  const state = EXTENSION_STATE_TEXT[extension.state]
  const version = extension.version === null ? null : `v${extension.version}`
  const head = [extensionSourceText.value, state].filter(Boolean).join('·')
  if (version === null) return head
  if (extension.state === 'outdated') return `${head}（${version}，需 ≥ ${ANTIGRAVITY_MIN_EXTENSION_VERSION}）`
  return `${head}（${version}）`
})

const cliStateText = computed(() => {
  const cli = status.value?.cli
  if (!cli) return '—'
  if (cli.state === 'ready') return `就绪（v${cli.version ?? '未知'}）`
  if (cli.state === 'outdated') return `版本过低（${cli.version ?? '未知'}，需 >= 1.5.18）`
  return '未找到 agy CLI'
})

const loginStateText = computed(() => {
  const login = status.value?.login
  if (login === 'signed-in') return '已登录'
  if (login === 'signed-out') return '未登录'
  if (login === 'unknown') return '状态未知（未能确认）'
  return '—'
})

function formatResetTime(iso: string | null): string {
  if (iso === null) return '重置时间未知'
  const time = Date.parse(iso)
  if (Number.isNaN(time)) return '重置时间未知'
  return `${new Date(time).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })} 重置`
}

function formatFetchedTime(iso: string): string {
  const time = Date.parse(iso)
  if (Number.isNaN(time)) return iso
  return new Date(time).toLocaleTimeString('zh-CN', { hour12: false })
}

function windowPercent(remaining: number | null, used: number | null): number {
  if (remaining !== null) return remaining
  if (used !== null) return Math.max(0, 100 - used)
  return 0
}

function windowDisplayText(remaining: number | null, used: number | null): string {
  if (remaining !== null) return `剩余 ${remaining.toFixed(1)}%`
  if (used !== null) return `已用 ${used.toFixed(1)}%`
  return '—'
}

async function copyCommand(key: string, text: string): Promise<void> {
  const ok = await copyText(text)
  copiedKey.value = ok ? key : null
  copyErrorKey.value = ok ? null : key
}

function copyLabel(key: string): string {
  if (copiedKey.value === key) return '已复制'
  return copyErrorKey.value === key ? '复制失败' : '复制'
}

async function loadQuota(force: boolean): Promise<void> {
  if (disabledAtStartup.value || quotaLoading.value) return
  const seq = ++quotaSeq
  quotaLoading.value = true
  quotaError.value = null
  const result = await getAntigravityQuota(force)
  if (unmounted || seq !== quotaSeq) return
  quotaLoading.value = false
  if (result.ok) {
    quota.value = result.data
    return
  }
  if (result.error.code === 'ANTIGRAVITY_NOT_LOGGED_IN') {
    quota.value = null
    return
  }
  quotaError.value = result.error.message
}

async function loadStatus(withQuota = true): Promise<void> {
  if (disabledAtStartup.value) return
  const seq = ++statusSeq
  statusLoading.value = true
  statusError.value = null
  const result = await getAntigravityStatus()
  if (unmounted || seq !== statusSeq) return
  statusLoading.value = false
  if (!result.ok) {
    statusError.value = result.error.message
    return
  }
  status.value = result.data
  if (withQuota && result.data.extension.state !== 'missing' && result.data.cli.state === 'ready' && result.data.login === 'signed-in') {
    void loadQuota(false)
  } else if (result.data.login === 'signed-out') {
    quota.value = null
  }
}

async function beginLogin(): Promise<void> {
  if (disabledAtStartup.value || loginBusy.value) return
  loginPhase.value = 'starting'
  loginError.value = null
  loginNotice.value = null
  loginLines.value = []
  loginAuthUrls.value = []
  const result = await startAntigravityLogin()
  if (unmounted) return
  if (!result.ok) {
    loginPhase.value = 'idle'
    loginError.value = result.error.message
    return
  }
  loginSessionId.value = result.data.sessionId
  loginPhase.value = 'running'
}

async function stopLogin(): Promise<void> {
  const sessionId = loginSessionId.value
  if (sessionId === null || loginPhase.value !== 'running') return
  loginPhase.value = 'cancelling'
  const result = await cancelAntigravityLogin(sessionId)
  if (unmounted) return
  if (!result.ok) {
    loginPhase.value = 'running'
    loginError.value = result.error.message
  }
}

async function openUrl(url: string): Promise<void> {
  const result = await openAntigravityAuthUrl(url)
  if (!result.ok) {
    loginError.value = result.message
  }
}

onMounted(async () => {
  await pluginsStore.initialize()
  if (unmounted || disabledAtStartup.value) return

  stopOutputSub = subscribeAntigravityLoginOutput((event) => {
    if (event.sessionId !== loginSessionId.value) return
    const next = [...loginLines.value, event.line]
    loginLines.value = next.length > MAX_LOG_LINES ? next.slice(next.length - MAX_LOG_LINES) : next
    if (event.authUrl !== null && !loginAuthUrls.value.includes(event.authUrl)) {
      loginAuthUrls.value = [...loginAuthUrls.value, event.authUrl]
    }
  })

  stopDoneSub = subscribeAntigravityLoginDone((event) => {
    if (event.sessionId !== loginSessionId.value) return
    loginSessionId.value = null
    loginPhase.value = 'idle'
    if (event.outcome === 'signed-in') {
      loginError.value = null
      loginNotice.value = event.message
      void loadStatus(true)
      return
    }
    if (event.outcome === 'cancelled') {
      loginNotice.value = event.message
      return
    }
    loginError.value = event.message
  })

  void loadStatus(true)
})

onUnmounted(() => {
  unmounted = true
  statusSeq += 1
  quotaSeq += 1
  stopOutputSub()
  stopDoneSub()
})
</script>

<template>
  <section class="settings-section space-y-4" aria-labelledby="antigravity-settings-title">
    <div class="settings-section-heading">
      <div>
        <h2 id="antigravity-settings-title" class="panel-section-title">Google Antigravity</h2>
        <p class="mt-1 max-w-prose text-xs leading-5 text-desk-muted">
          使用 Google Antigravity 订阅额度运行会话模型；能力由 Antigravity 帐户与 agy CLI 提供，不经 Pi 认证存储，模型切换仍在对话输入区完成。
        </p>
      </div>
      <AppButton
        v-if="!disabledAtStartup"
        variant="compact"
        :disabled="statusLoading"
        @click="loadStatus(true)"
      >
        {{ statusLoading ? '检测中…' : '重新检测' }}
      </AppButton>
    </div>

    <p v-if="disabledAtStartup" role="status" class="status-notice status-notice-warn">
      Google Antigravity 插件在本次启动时处于停用状态，未装配后台通道与会话扩展；如需使用请打开左侧开关并重启应用。
    </p>

    <template v-else>
      <p v-if="statusError !== null" role="alert" class="status-notice status-notice-error">
        {{ statusError }}
      </p>

      <div class="space-y-2">
        <div class="settings-row">
          <span class="text-sm font-medium">Pi 扩展</span>
          <span class="text-xs text-desk-muted">{{ extensionStateText }}</span>
        </div>
        <div class="settings-row">
          <span class="text-sm font-medium">官方 CLI（agy）</span>
          <span class="text-xs text-desk-muted">{{ cliStateText }}</span>
        </div>
        <div class="settings-row">
          <span class="text-sm font-medium">登录状态</span>
          <div class="flex items-center gap-2">
            <span class="text-xs text-desk-muted">{{ loginStateText }}</span>
            <AppButton
              v-if="cliReady && !loginBusy"
              variant="compact"
              @click="beginLogin"
            >
              {{ signedIn ? '重新登录' : '登录 Antigravity' }}
            </AppButton>
            <AppButton
              v-else-if="loginBusy"
              variant="compact"
              :disabled="loginPhase === 'starting' || loginPhase === 'cancelling'"
              @click="stopLogin"
            >
              {{ loginPhase === 'cancelling' ? '取消中…' : '取消登录' }}
            </AppButton>
          </div>
        </div>
      </div>

      <p v-if="status !== null && !extensionReady" role="alert" class="status-notice status-notice-error">
        <code>pi-agy-acp</code> 扩展不可用：随包副本缺失且没有可用的 Pi 包声明，请重新安装或构建应用。
      </p>

      <div v-if="status !== null && !cliReady" class="status-notice status-notice-warn space-y-2">
        <p>
          {{ status.cli.state === 'outdated' ? '当前 agy CLI 版本低于 1.5.18，请升级后重试：' : '未检测到可用的 agy CLI，请先完成安装：' }}
        </p>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <code class="text-2xs break-all">{{ installCliCommand }}</code>
          <AppButton variant="compact" @click="copyCommand('cli', installCliCommand)">
            {{ copyLabel('cli') }}
          </AppButton>
        </div>
      </div>

      <p v-if="loginNotice !== null" role="status" class="status-notice status-notice-info">
        {{ loginNotice }}
      </p>
      <p v-if="loginError !== null" role="alert" class="status-notice status-notice-error">
        {{ loginError }}
      </p>

      <div v-if="loginAuthUrls.length > 0" class="space-y-2 rounded-desk-sm border border-desk-line bg-desk-surface p-3">
        <p class="text-xs font-medium text-desk-ink">浏览器授权链接</p>
        <div v-for="url in loginAuthUrls" :key="url" class="flex flex-wrap items-center justify-between gap-2">
          <span class="min-w-0 flex-1 truncate font-mono text-2xs text-desk-muted">{{ url }}</span>
          <AppButton variant="compact" @click="openUrl(url)">打开授权页</AppButton>
        </div>
      </div>

      <details v-if="loginLines.length > 0 || loginBusy" :open="loginBusy" class="text-2xs text-desk-muted">
        <summary class="cursor-pointer select-none">登录进程输出（{{ loginLines.length }} 行）</summary>
        <pre class="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-desk-sm border border-desk-line bg-desk-canvas-sunken p-2 font-mono">{{ loginLines.join('\n') || '等待 agy 输出…' }}</pre>
      </details>

      <section v-if="showQuotaSection" class="space-y-3 border-t border-desk-line pt-4" aria-label="Antigravity 订阅额度" :aria-busy="quotaLoading">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <h3 class="text-xs font-semibold text-desk-ink">订阅额度</h3>
            <span v-if="quota?.stale" class="chip">上次结果</span>
          </div>
          <AppButton variant="compact" :disabled="quotaLoading" @click="loadQuota(true)">
            {{ quotaLoading ? '刷新中…' : '刷新额度' }}
          </AppButton>
        </div>

        <p v-if="quotaError !== null" role="alert" class="status-notice status-notice-error">
          {{ quotaError }}
        </p>

        <template v-if="quota !== null">
          <p v-if="quota.groups.length === 0" class="usage-note">上游未返回额度分组。</p>
          <div v-for="group in quota.groups" :key="group.id" class="space-y-2">
            <p class="text-xs font-medium text-desk-ink">{{ group.label }}</p>
            <div v-for="win in group.windows" :key="`${group.id}:${win.label}`" class="space-y-1">
              <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span class="text-xs text-desk-muted">{{ win.label }}</span>
                <span class="usage-note">{{ formatResetTime(win.resetsAt) }}</span>
              </div>
              <div class="usage-row">
                <span
                  class="usage-bar"
                  role="meter"
                  :aria-label="`${group.label} ${win.label} 额度`"
                  :aria-valuenow="win.remainingPercent ?? undefined"
                  :aria-valuemin="0"
                  :aria-valuemax="100"
                >
                  <span
                    class="usage-fill"
                    :style="{ width: `${windowPercent(win.remainingPercent, win.usedPercent)}%` }"
                  ></span>
                </span>
                <span class="usage-value">{{ windowDisplayText(win.remainingPercent, win.usedPercent) }}</span>
              </div>
            </div>
          </div>
          <p class="usage-note">更新于 {{ formatFetchedTime(quota.fetchedAt) }} · 缓存 60 秒</p>
        </template>
      </section>
    </template>
  </section>
</template>
