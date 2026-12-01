<!-- 用户级全局记忆设置页：概览带（开关与读数）、服务器连接、记忆资产（画像与风格两个列表块）、运行与存储折叠块。
     资产读取、失败原因与刷新序列统一由 use-memory-assets 提供：页面只有一个刷新出口、一处错误条与一行操作反馈；
     权威库在服务器记忆 API——连接配置支持保存与清除服务器地址，令牌存用户级文件（以哨兵回传、留空即不改动，清除连接不删除共用令牌），建库不再是桌面能力。 -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import MemoryProfileSection from './MemoryProfileSection.vue'
import MemoryStyleSection from './MemoryStyleSection.vue'
import { clearMemoryConnection, loadMemoryConnection, loadMemoryStatus, saveMemoryConnection, setMemoryEnabled, testMemoryConnection }
  from '../services/memory'
import { useMemoryAssets } from '../use-memory-assets'
import { MEMORY_API_SECRET_SENTINEL, MEMORY_PROFILE_DOMAINS } from '../../../../shared/memory-api'
import type { MemorySnapshot } from '../../../../shared/memory-api'

const snapshot = ref<MemorySnapshot | null>(null)
const loading = ref(true)
const busy = ref(false)
const error = ref<string | null>(null)
/** 页面级反馈：开关、连接保存与两类资产保存都写这一行，不再分散在各卡片底部。 */
const statusLine = ref<string | null>(null)

/** 连接表单：令牌为哨兵时输入框显示为空，留空表示沿用磁盘上的旧令牌。 */
const connectionUrl = ref('')
const connectionToken = ref('')
const connectionConfigured = ref(false)
const connectionBusy = ref(false)
const connectionLine = ref<string | null>(null)

const {
  profiles, styles, loading: assetsLoading, loaded: assetsLoaded, error: assetsError,
  totals, refresh: refreshAssets
} = useMemoryAssets()

const libraryReady = computed(() => snapshot.value?.library.state === 'ready')

const libraryLabels: Record<MemorySnapshot['library']['state'], string> = {
  ready: '可用', unavailable: '不可用'
}

/** 折叠块收起时的一行摘要：服务器可达状态、记录时区。 */
const runtimeSummary = computed(() => {
  const value = snapshot.value
  if (value === null) return ''
  const parts = [`库${libraryLabels[value.library.state]}`]
  if (value.library.timezone !== null) parts.push(value.library.timezone)
  return parts.join(' · ')
})

/** 体检项只展示非通过项：全部通过时给一行结论，不把十行 ok 铺在设置页。 */
const storeChecks = computed(() => (snapshot.value?.library.checks ?? []).filter(check => !check.ok))
/** 已被用户忽略的归属不再提示：忽略动作在服务端查看器完成，桌面只读结果。 */
const unregisteredProjects = computed(() =>
  (snapshot.value?.library.unregisteredProjects ?? []).filter(project => !project.dismissed))
const unregisteredRecords = computed(() =>
  unregisteredProjects.value.reduce((sum, project) => sum + project.records, 0))
const unregisteredNames = computed(() => {
  const names = unregisteredProjects.value.slice(0, 3).map(project => project.name).join('、')
  return unregisteredProjects.value.length > 3 ? `${names} 等` : names
})
/** 服务端是否返回过体检字段：缺失与「全通过」不是同一件事，不能都渲染成通过。 */
const storeHealthKnown = computed(() => snapshot.value?.library.checks !== undefined
  || snapshot.value?.library.unregisteredProjects !== undefined)
const storeHealthy = computed(() => storeHealthKnown.value
  && storeChecks.value.length === 0 && unregisteredProjects.value.length === 0)

/** 资产只对可用库有意义：连接保存之后都按同一个条件决定是否触发读取。 */
async function loadAssets(): Promise<void> {
  if (snapshot.value?.library.state === 'ready') await refreshAssets()
}

async function refresh(): Promise<void> {
  loading.value = true
  const result = await loadMemoryStatus()
  loading.value = false
  if (!result.ok) { error.value = result.error.message; return }
  error.value = null
  snapshot.value = result.data
  await loadAssets()
}

async function loadConnection(): Promise<void> {
  const result = await loadMemoryConnection()
  if (!result.ok) return
  connectionUrl.value = result.data.url
  connectionConfigured.value = result.data.configured
  // 哨兵不放进输入框：显示为空，留空提交即表示沿用旧令牌。
  connectionToken.value = result.data.token === MEMORY_API_SECRET_SENTINEL ? '' : result.data.token
}

/** 连接表单的令牌取值：已配置且留空即沿用旧令牌（发哨兵）；未配置时必须填写。 */
function resolvedToken(): string {
  return connectionToken.value === '' && connectionConfigured.value ? MEMORY_API_SECRET_SENTINEL : connectionToken.value
}

async function saveConnection(): Promise<void> {
  const url = connectionUrl.value.trim()
  const token = resolvedToken()
  if (connectionBusy.value || url === '' || token === '') return
  connectionBusy.value = true
  statusLine.value = null
  const result = await saveMemoryConnection({ url, token })
  connectionBusy.value = false
  if (!result.ok) { error.value = result.error.message; return }
  error.value = null
  snapshot.value = result.data
  connectionConfigured.value = true
  connectionToken.value = ''
  statusLine.value = '服务器连接已保存；会话在重新装配后使用新配置。'
  await loadAssets()
}

/** 清除已保存的服务器地址配置（共用令牌文件保留），并同步刷新状态与表单。 */
async function clearConnection(): Promise<void> {
  if (connectionBusy.value || !connectionConfigured.value) return
  connectionBusy.value = true
  statusLine.value = null
  connectionLine.value = null
  const result = await clearMemoryConnection()
  connectionBusy.value = false
  if (!result.ok) { error.value = result.error.message; return }
  error.value = null
  snapshot.value = result.data
  connectionUrl.value = ''
  connectionToken.value = ''
  connectionConfigured.value = false
  statusLine.value = '已清除服务器连接配置；共用令牌文件仍然保留。'
}

/** 用表单当前值直接探测服务器：不落盘；令牌为空且已配置时按哨兵还原磁盘旧值。 */
async function testConnection(): Promise<void> {
  const url = connectionUrl.value.trim()
  if (connectionBusy.value || url === '' || resolvedToken() === '') return
  connectionBusy.value = true
  connectionLine.value = null
  const result = await testMemoryConnection({ url, token: resolvedToken() })
  connectionBusy.value = false
  if (!result.ok) { connectionLine.value = result.error.message; return }
  connectionLine.value = result.data.state === 'ready'
    ? '连接成功，服务器记忆库可用。'
    : result.data.message ?? '连接失败。'
}

async function toggle(enabled: boolean): Promise<void> {
  if (busy.value || snapshot.value === null || snapshot.value.enabled === enabled) return
  busy.value = true
  statusLine.value = null
  const result = await setMemoryEnabled(enabled)
  busy.value = false
  if (!result.ok) { error.value = result.error.message; return }
  error.value = null
  snapshot.value = result.data
  statusLine.value = enabled ? '已开启全局记忆。' : '已停用全局记忆；服务器上的记录仍然保留。'
}

/** 资产保存后的反馈由列表块给出（两类的说法不同），页面只负责转述并重读。 */
async function onAssetSaved(message: string): Promise<void> {
  statusLine.value = message
  await refreshAssets()
}

onMounted(() => {
  void refresh()
  void loadConnection()
})
</script>

<template>
  <div class="settings-section-stack">
    <header>
      <h1 class="text-xl font-semibold tracking-tight">记忆</h1>
      <p class="mt-1 text-sm text-desk-muted">
        记忆的权威库保存在服务器记忆 API，所有项目与设备共用，不写入项目目录。
      </p>
    </header>

    <p v-if="loading" role="status" class="text-xs text-desk-muted">读取记忆状态…</p>
    <p v-else-if="error !== null" role="alert" class="status-notice status-notice-error">{{ error }}</p>

    <template v-if="snapshot !== null">
      <!-- 概览带：开关与读数同属一处页面级状态，所以它不是卡片，也不用阴影强调。 -->
      <section class="memory-overview" aria-labelledby="settings-memory-overview">
        <div class="memory-overview-head">
          <h2 id="settings-memory-overview" class="flex items-center gap-1.5 text-sm font-semibold">
            <span
              class="status-dot"
              :class="snapshot.enabled ? 'status-dot-ok' : 'status-dot-idle'"
              aria-hidden="true"
            ></span>
            {{ snapshot.enabled ? '已开启' : '已停用' }}
          </h2>
          <p class="min-w-0 flex-1 text-xs leading-5 text-desk-muted">
            回答前可读取历史记录与偏好；关闭只停用这项能力，服务器上已保存的记录仍然保留。
          </p>
          <div class="segment w-full sm:w-48" role="group" aria-label="全局记忆开关">
            <AppButton
              variant="unstyled"
              class="segment-option"
              :class="snapshot.enabled === true ? 'is-selected' : ''"
              :aria-pressed="snapshot.enabled === true"
              :disabled="busy"
              @click="toggle(true)"
            >
              开启
            </AppButton>
            <AppButton
              variant="unstyled"
              class="segment-option"
              :class="snapshot.enabled === false ? 'is-selected' : ''"
              :aria-pressed="snapshot.enabled === false"
              :disabled="busy"
              @click="toggle(false)"
            >
              关闭
            </AppButton>
          </div>
        </div>

        <dl v-if="libraryReady" class="memory-metrics">
          <div class="memory-metric">
            <dt class="text-2xs text-desk-muted">个人画像</dt>
            <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
              <span class="text-xl font-semibold tabular-nums">{{ totals.profiles }}</span>
              <span class="text-2xs text-desk-muted">
                条 · 覆盖 {{ totals.domains }}/{{ MEMORY_PROFILE_DOMAINS.length }} 领域
              </span>
            </dd>
          </div>
          <div class="memory-metric">
            <dt class="text-2xs text-desk-muted">语气风格</dt>
            <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
              <span class="text-xl font-semibold tabular-nums">{{ totals.styles }}</span>
              <span class="text-2xs text-desk-muted">条</span>
            </dd>
          </div>
          <div class="memory-metric">
            <dt class="text-2xs text-desk-muted">原句样本</dt>
            <dd class="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
              <span class="text-xl font-semibold tabular-nums">{{ totals.samples }}</span>
              <span class="text-2xs text-desk-muted">句</span>
            </dd>
          </div>
        </dl>
      </section>

      <p v-if="snapshot.notice !== null" role="status" class="status-notice status-notice-warn">
        {{ snapshot.notice }}
      </p>
      <p v-if="statusLine !== null" role="status" class="text-xs text-desk-muted">{{ statusLine }}</p>

      <!-- 服务器连接：地址与令牌是仅有的两个配置项；库不可用时默认展开，可用时收成一行。 -->
      <details class="fold-group" :open="!libraryReady">
        <summary>
          <span class="disclosure" aria-hidden="true"></span>
          <span>服务器连接</span>
          <span class="ml-auto text-2xs font-normal tabular-nums text-desk-muted">
            {{ connectionConfigured ? connectionUrl : '未配置' }}
          </span>
        </summary>
        <div class="fold-group-body">
          <label class="block space-y-1">
            <span class="field-label">服务器地址</span>
            <input
              v-model="connectionUrl"
              class="text-control"
              type="url"
              autocomplete="off"
              spellcheck="false"
              placeholder="http://服务器地址:端口"
              :disabled="connectionBusy"
            >
          </label>
          <label class="mt-3 block space-y-1">
            <span class="field-label">访问令牌</span>
            <input
              v-model="connectionToken"
              class="text-control"
              type="password"
              autocomplete="off"
              :placeholder="connectionConfigured ? '已保存，留空表示不修改' : 'Bearer 访问令牌'"
              :disabled="connectionBusy"
            >
          </label>
          <p class="mt-2 text-2xs leading-5 text-desk-muted">
            记忆记录、画像与风格都保存在这台服务器上；令牌由服务器管理员发放。
          </p>
          <div class="mt-3 flex items-center gap-2">
            <AppButton
              variant="compact"
              :disabled="connectionBusy || connectionUrl.trim() === '' || (connectionToken === '' && !connectionConfigured)"
              @click="testConnection"
            >
              {{ connectionBusy ? '测试中…' : '测试连接' }}
            </AppButton>
            <AppButton
              variant="primary"
              :disabled="connectionBusy || connectionUrl.trim() === '' || (connectionToken === '' && !connectionConfigured)"
              @click="saveConnection"
            >
              {{ connectionBusy ? '处理中…' : '保存连接' }}
            </AppButton>
            <AppButton
              v-if="connectionConfigured"
              variant="compact"
              :disabled="connectionBusy"
              @click="clearConnection"
            >
              清除连接
            </AppButton>
          </div>
          <p v-if="connectionLine !== null" role="status" class="mt-2 text-xs text-desk-muted">{{ connectionLine }}</p>
        </div>
      </details>

      <!-- 记忆资产：画像与风格同在一张卡内分层，页面只有一个刷新入口与一处错误条。 -->
      <section v-if="libraryReady" class="settings-section" aria-labelledby="settings-memory-assets">
        <div class="settings-section-heading">
          <h2 id="settings-memory-assets" class="settings-section-title">记忆资产</h2>
          <AppButton variant="compact" :disabled="assetsLoading" @click="refreshAssets">
            {{ assetsLoading ? '读取中…' : '重新读取' }}
          </AppButton>
        </div>

        <p v-if="assetsError !== null" role="alert" class="status-notice status-notice-error mt-3">
          {{ assetsError }}
        </p>
        <!-- 读取失败时保留上一次成功的列表：错误条只说原因，不用空列表冒充「没有内容」。 -->
        <p v-if="!assetsLoaded" role="status" class="mt-3 text-xs text-desk-muted">
          {{ assetsLoading ? '读取记忆资产…' : '尚未读取到资产。' }}
        </p>
        <template v-else>
          <MemoryProfileSection :records="profiles" class="mt-4" @saved="onAssetSaved" />
          <MemoryStyleSection :records="styles" @saved="onAssetSaved" />
        </template>
      </section>

      <!-- 运行与存储：库不可用时默认展开（要看原因），可用时收成一行摘要。 -->
      <details class="fold-group" :open="!libraryReady">
        <summary>
          <span class="disclosure" aria-hidden="true"></span>
          <span>运行与存储</span>
          <span class="ml-auto text-2xs font-normal tabular-nums text-desk-muted">{{ runtimeSummary }}</span>
        </summary>
        <div class="fold-group-body">
          <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span class="text-sm font-medium">记忆库</span>
            <span class="text-2xs text-desk-muted">
              {{ libraryLabels[snapshot.library.state] }}
              <template v-if="snapshot.library.timezone !== null">· 时区 {{ snapshot.library.timezone }}</template>
            </span>
          </div>
          <p class="break-all font-mono text-2xs leading-5 text-desk-muted">{{ snapshot.library.path }}</p>
          <p v-if="snapshot.library.message !== null" role="status" class="status-notice status-notice-warn">
            {{ snapshot.library.message }}
          </p>
          <!-- 体检与归属解析都来自服务端健康端点：只展示非通过项，通过时只留一行结论。 -->
          <template v-if="libraryReady">
            <p v-if="storeHealthy" role="status" class="text-2xs text-desk-muted">库体检通过</p>
            <p v-else-if="!storeHealthKnown" role="status" class="text-2xs text-desk-muted">服务器未返回体检信息</p>
            <p v-for="check in storeChecks" :key="check.id" role="status" class="status-notice"
               :class="check.level === 'error' ? 'status-notice-error' : 'status-notice-warn'">
              {{ check.label }} · {{ check.detail }}
            </p>
            <p v-if="unregisteredProjects.length > 0" role="status" class="status-notice status-notice-warn">
              未登记归属：{{ unregisteredNames }}，共 {{ unregisteredRecords }} 条记录
            </p>
          </template>
        </div>
      </details>
    </template>
  </div>
</template>
