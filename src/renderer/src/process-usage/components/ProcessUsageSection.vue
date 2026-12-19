<!-- 设置页的占用分节：展示本应用各进程的内存与 CPU、整机内存对照与内存口径标注；
     只在分节挂载且页面可见时每 2 秒轮询一次，离开或页面隐藏即停，不保存历史，也不提供结束或重启进程的操作。 -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import type { ProcessUsageEntry, ProcessUsageRole, ProcessUsageSample } from '../../../../shared/process-usage-api'
import AppButton from '../../ui/AppButton.vue'
import { getProcessUsage } from '../services/process-usage'

/** 可见期间的刷新间隔；首次进入另由加载态显示，不依赖该定时器触发。 */
const POLL_INTERVAL_MS = 2_000

const ROLE_LABELS: Record<ProcessUsageRole, string> = {
  main: '主进程',
  renderer: '渲染器',
  gpu: 'GPU',
  network: '网络',
  'sdk-host': '会话宿主',
  'terminal-daemon': '终端守护',
  'auth-helper': '认证辅助',
  helper: '辅助进程'
}

type SortKey = 'memory' | 'cpu' | 'uptime'

const sample = shallowRef<ProcessUsageSample | null>(null)
const loading = ref(true)
const refreshing = ref(false)
const errorMessage = ref<string | null>(null)
const staleMessage = ref<string | null>(null)
const sortKey = ref<SortKey>('memory')
const sortDescending = ref(true)

let timer: ReturnType<typeof setInterval> | null = null
let requestSerial = 0
let disposed = false
let inFlight = false

const accountingLabel = computed(() =>
  sample.value?.memoryAccounting === 'summed-working-set' ? '求和 working set' : '求和 RSS')

const rows = computed<readonly ProcessUsageEntry[]>(() => {
  const entries = sample.value?.processes ?? []
  const direction = sortDescending.value ? -1 : 1
  return [...entries].sort((left, right) => {
    const leftValue = sortKey.value === 'memory' ? left.memoryBytes
      : sortKey.value === 'cpu' ? left.cpuPercent : (left.uptimeMs ?? -1)
    const rightValue = sortKey.value === 'memory' ? right.memoryBytes
      : sortKey.value === 'cpu' ? right.cpuPercent : (right.uptimeMs ?? -1)
    return (leftValue - rightValue) * direction
  })
})

const updatedLabel = computed(() => {
  const current = sample.value
  if (current === null) return ''
  return `更新于 ${new Date(current.capturedAt).toLocaleTimeString('zh-CN', { hour12: false })}`
})

const appSharePercent = computed<number | null>(() => {
  const current = sample.value
  const total = current?.systemMemory?.totalBytes ?? 0
  if (current === null || total <= 0) return null
  return (current.appMemoryBytes / total) * 100
})

const appShareLabel = computed(() => {
  const share = appSharePercent.value
  return share === null ? '未取得整机内存，无法计算占比' : `占整机内存 ${formatPercent(share)}`
})

const systemUsedPercent = computed<number | null>(() => {
  const system = sample.value?.systemMemory ?? null
  if (system === null || system.totalBytes <= 0) return null
  return (system.usedBytes / system.totalBytes) * 100
})

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB'
  const mb = bytes / (1024 * 1024)
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${Math.round(mb)} MB`
}

function formatPercent(value: number): string {
  return `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`
}

function formatDuration(milliseconds: number | null): string {
  if (milliseconds === null || !Number.isFinite(milliseconds) || milliseconds < 0) return '—'
  const totalSeconds = Math.floor(milliseconds / 1_000)
  const hours = Math.floor(totalSeconds / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return `${hours} 小时 ${String(minutes).padStart(2, '0')} 分`
  if (minutes > 0) return `${minutes} 分 ${String(seconds).padStart(2, '0')} 秒`
  return `${seconds} 秒`
}

function clampPercent(percent: number): number {
  return Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0))
}

function barWidth(percent: number): string {
  return `${clampPercent(percent).toFixed(2)}%`
}

function rowShare(entry: ProcessUsageEntry): number {
  const total = sample.value?.appMemoryBytes ?? 0
  return total > 0 ? (entry.memoryBytes / total) * 100 : 0
}

function toggleSort(key: SortKey): void {
  if (sortKey.value === key) sortDescending.value = !sortDescending.value
  else {
    sortKey.value = key
    sortDescending.value = true
  }
}

function ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
  if (sortKey.value !== key) return 'none'
  return sortDescending.value ? 'descending' : 'ascending'
}

function sortArrow(key: SortKey): string {
  if (sortKey.value !== key) return ''
  return sortDescending.value ? '↓' : '↑'
}

/** 只接受最新一次采样：旧响应迟到或组件已卸载都不写入状态。 */
async function load(): Promise<void> {
  if (inFlight || disposed) return
  inFlight = true
  const serial = ++requestSerial
  try {
    const result = await getProcessUsage()
    if (disposed || serial !== requestSerial) return
    if (result.ok) {
      sample.value = result.data
      loading.value = false
      errorMessage.value = null
      staleMessage.value = null
    } else if (sample.value === null) {
      loading.value = false
      errorMessage.value = result.error.message
    } else {
      staleMessage.value = result.error.message
    }
  } finally {
    inFlight = false
  }
}

async function refresh(): Promise<void> {
  if (inFlight || disposed) return
  refreshing.value = true
  try {
    await load()
  } finally {
    if (!disposed) refreshing.value = false
  }
}

function startPolling(): void {
  if (timer !== null || disposed || document.hidden) return
  timer = setInterval(() => { void load() }, POLL_INTERVAL_MS)
}

function stopPolling(): void {
  if (timer === null) return
  clearInterval(timer)
  timer = null
}

function onVisibilityChange(): void {
  if (document.hidden) {
    stopPolling()
    return
  }
  void load()
  startPolling()
}

onMounted(() => {
  void load()
  startPolling()
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  disposed = true
  requestSerial += 1
  stopPolling()
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <header class="mb-6">
    <h1 class="text-xl font-semibold tracking-tight">占用</h1>
    <p class="mt-1 text-xs text-desk-muted">本应用的进程与内存占用；仅在打开本页且窗口可见时每 2 秒刷新。</p>
  </header>

  <div class="settings-section-stack">
    <section class="settings-section" aria-labelledby="process-usage-overview-title">
      <div class="settings-section-heading">
        <div>
          <h2 id="process-usage-overview-title" class="settings-section-title">概览</h2>
        </div>
        <div class="flex items-center gap-3">
          <span v-if="sample !== null" class="text-2xs tabular-nums text-desk-muted">{{ updatedLabel }}</span>
          <AppButton variant="compact" :disabled="refreshing || loading" @click="refresh">
            {{ refreshing ? '刷新中…' : '刷新' }}
          </AppButton>
        </div>
      </div>

      <p v-if="loading" class="mt-3 text-xs text-desk-muted" role="status">正在读取占用信息…</p>

      <template v-else-if="errorMessage !== null && sample === null">
        <p class="mt-3 text-xs text-desk-danger" role="alert">{{ errorMessage }}</p>
        <div class="mt-3">
          <AppButton variant="compact" :disabled="refreshing" @click="refresh">重试</AppButton>
        </div>
      </template>

      <template v-else-if="sample !== null">
        <p v-if="staleMessage !== null" class="mt-3 text-xs text-desk-warning" role="status">
          上次刷新失败，以下为上次成功读取的数据：{{ staleMessage }}
        </p>
        <p v-if="sample.probeFailed" class="mt-3 text-xs text-desk-warning" role="status">
          部分外部进程读取失败，本应用合计可能偏低。
        </p>

        <div class="process-usage-overview mt-4">
          <div>
            <p class="text-2xs text-desk-muted">本应用进程合计（{{ accountingLabel }}）</p>
            <dl class="mt-2 grid grid-cols-3 gap-4">
              <div>
                <dt class="text-2xs text-desk-muted">内存</dt>
                <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ formatBytes(sample.appMemoryBytes) }}</dd>
              </div>
              <div>
                <dt class="text-2xs text-desk-muted">CPU</dt>
                <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ formatPercent(sample.appCpuPercent) }}</dd>
              </div>
              <div>
                <dt class="text-2xs text-desk-muted">进程数</dt>
                <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ sample.processCount }}</dd>
              </div>
            </dl>
            <div class="mt-3">
              <div
                class="process-usage-bar"
                role="progressbar"
                :aria-valuenow="Math.round(clampPercent(appSharePercent ?? 0))"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-label="appShareLabel"
              >
                <span class="process-usage-bar-fill" :style="{ width: barWidth(appSharePercent ?? 0) }"></span>
              </div>
              <p class="mt-1.5 text-2xs tabular-nums text-desk-muted">{{ appShareLabel }}</p>
            </div>
          </div>

          <div>
            <p class="text-2xs text-desk-muted">整机内存</p>
            <template v-if="sample.systemMemory !== null">
              <dl class="mt-2 grid grid-cols-3 gap-4">
                <div>
                  <dt class="text-2xs text-desk-muted">已用</dt>
                  <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ formatBytes(sample.systemMemory.usedBytes) }}</dd>
                </div>
                <div>
                  <dt class="text-2xs text-desk-muted">总量</dt>
                  <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ formatBytes(sample.systemMemory.totalBytes) }}</dd>
                </div>
                <div>
                  <dt class="text-2xs text-desk-muted">已用占比</dt>
                  <dd class="mt-1 text-xl font-semibold leading-none tabular-nums">{{ formatPercent(systemUsedPercent ?? 0) }}</dd>
                </div>
              </dl>
              <div class="mt-3">
                <div
                  class="process-usage-bar"
                  role="progressbar"
                  :aria-valuenow="Math.round(clampPercent(systemUsedPercent ?? 0))"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  :aria-label="`整机内存已用 ${formatPercent(systemUsedPercent ?? 0)}`"
                >
                  <span class="process-usage-bar-fill is-muted" :style="{ width: barWidth(systemUsedPercent ?? 0) }"></span>
                </div>
              </div>
            </template>
            <p v-else class="mt-2 text-xs text-desk-muted">未取得整机内存数据。</p>
          </div>
        </div>
      </template>
    </section>

    <section class="settings-section" aria-labelledby="process-usage-processes-title">
      <div class="settings-section-heading">
        <div>
          <h2 id="process-usage-processes-title" class="settings-section-title">进程</h2>
        </div>
      </div>

      <template v-if="sample !== null && rows.length > 0">
        <div class="process-usage-table-scroll mt-4">
          <table class="process-usage-table w-full border-collapse text-xs">
            <caption class="sr-only">本应用进程占用列表</caption>
            <thead>
              <tr class="text-2xs text-desk-muted">
                <th scope="col" class="py-1.5 pr-2 text-left font-medium">角色</th>
                <th scope="col" class="process-usage-owner px-2 py-1.5 text-left font-medium">归属</th>
                <th scope="col" class="px-2 py-1.5 text-right font-medium">PID</th>
                <th scope="col" class="px-2 py-1.5 text-right font-medium" :aria-sort="ariaSort('memory')">
                  <button
                    type="button" class="process-usage-sort" :class="sortKey === 'memory' ? 'is-active' : ''"
                    @click="toggleSort('memory')"
                  >
                    内存<span aria-hidden="true">{{ sortArrow('memory') }}</span>
                  </button>
                </th>
                <th scope="col" class="px-2 py-1.5 text-right font-medium" :aria-sort="ariaSort('cpu')">
                  <button
                    type="button" class="process-usage-sort" :class="sortKey === 'cpu' ? 'is-active' : ''"
                    @click="toggleSort('cpu')"
                  >
                    CPU<span aria-hidden="true">{{ sortArrow('cpu') }}</span>
                  </button>
                </th>
                <th
                  scope="col" class="process-usage-uptime py-1.5 pl-2 text-right font-medium"
                  :aria-sort="ariaSort('uptime')"
                >
                  <button
                    type="button" class="process-usage-sort" :class="sortKey === 'uptime' ? 'is-active' : ''"
                    @click="toggleSort('uptime')"
                  >
                    运行时长<span aria-hidden="true">{{ sortArrow('uptime') }}</span>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="entry in rows" :key="entry.pid"
                class="border-t border-desk-line align-middle hover:bg-desk-surface-subtle"
              >
                <th scope="row" class="py-2 pr-2 text-left font-normal">
                  <span class="inline-flex items-center gap-2">
                    <span class="process-usage-dot" aria-hidden="true"></span>
                    {{ ROLE_LABELS[entry.role] }}
                  </span>
                </th>
                <td class="process-usage-owner px-2 py-2 text-left text-desk-muted">{{ entry.owner ?? '—' }}</td>
                <td class="px-2 py-2 text-right tabular-nums text-desk-muted">{{ entry.pid }}</td>
                <td class="px-2 py-2 text-right">
                  <div class="flex flex-col items-end gap-1">
                    <span class="tabular-nums">{{ formatBytes(entry.memoryBytes) }}</span>
                    <span class="process-usage-share-bar" aria-hidden="true">
                      <span class="process-usage-share-fill" :style="{ width: barWidth(rowShare(entry)) }"></span>
                    </span>
                  </div>
                </td>
                <td class="px-2 py-2 text-right tabular-nums">{{ formatPercent(entry.cpuPercent) }}</td>
                <td class="process-usage-uptime py-2 pl-2 text-right tabular-nums text-desk-muted">
                  {{ formatDuration(entry.uptimeMs) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="border-t border-desk-line-strong font-semibold">
                <th scope="row" class="py-2 pr-2 text-left">合计</th>
                <td class="process-usage-owner px-2 py-2"></td>
                <td class="px-2 py-2 text-right tabular-nums">{{ sample.processCount }} 个进程</td>
                <td class="px-2 py-2 text-right tabular-nums">{{ formatBytes(sample.appMemoryBytes) }}</td>
                <td class="px-2 py-2 text-right tabular-nums">{{ formatPercent(sample.appCpuPercent) }}</td>
                <td class="process-usage-uptime py-2 pl-2"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </template>
      <p v-else-if="sample !== null" class="mt-3 text-xs text-desk-muted">未取得进程占用数据。</p>
    </section>
  </div>
</template>

<style scoped>
.process-usage-overview {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem 2rem;
}

.process-usage-bar {
  height: 6px;
  border-radius: 999px;
  background-color: var(--color-desk-line);
  overflow: hidden;
}

.process-usage-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background-color: var(--color-desk-accent);
  transition: width var(--motion-duration-base) var(--motion-ease-entrance);
}

.process-usage-bar-fill.is-muted {
  background-color: var(--color-desk-muted);
}

.process-usage-table-scroll {
  overflow-x: auto;
}

.process-usage-table th,
.process-usage-table td {
  white-space: nowrap;
}

.process-usage-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 999px;
  background-color: var(--color-desk-muted);
}

.process-usage-share-bar {
  display: block;
  width: 56px;
  height: 3px;
  border-radius: 999px;
  background-color: var(--color-desk-line);
  overflow: hidden;
}

.process-usage-share-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background-color: var(--color-desk-accent);
}

.process-usage-sort {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  border-radius: var(--radius-desk-sm);
  padding: 0 2px;
  font-weight: 500;
  color: inherit;
}

.process-usage-sort:hover {
  color: var(--color-desk-accent);
}

.process-usage-sort.is-active {
  color: var(--color-desk-ink);
}

.process-usage-sort:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 1px;
}

.process-usage-owner,
.process-usage-uptime {
  display: none;
}

@container settings-content (width >= 48rem) {
  .process-usage-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container settings-content (width >= 56rem) {
  .process-usage-owner,
  .process-usage-uptime {
    display: table-cell;
  }
}
</style>
