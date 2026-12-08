<!-- 用量与额度浮层：保留本会话统计，按需查询独立的 Codex、OpenCode Go 与 Antigravity 账户额度；缺失数据只显示占位，不推算额度或换算金额。
     Codex 没有可用账户凭据（未登录、仅 API Key 或凭据缺账户信息）、OpenCode Go 没有可用 API Key、Antigravity 未登录时整块不展示，加载中同样不占位。
     Antigravity 区段与另两段不同源：只在当前会话使用 `antigravity-acp` 模型时出现，额度经 antigravity 服务直连本机 `agy` CLI，不经 `auth-helper`。 -->
<script setup lang="ts">
import { computed, onUnmounted, ref, useId, watch } from 'vue'
import type { OutputRate, SessionUsage } from '../../../../shared/runtime-api'
import type { AuthError, CodexUsageSnapshot, OpencodeUsageSnapshot, OpencodeUsageWindowId } from '../../../../shared/auth-api'
import type { AntigravityQuotaView } from '../../../../shared/antigravity-api'
import { getAuthCodexUsage, getAuthOpencodeUsage } from '../../providers/services/auth'
import { getAntigravityQuota } from '../../providers/services/antigravity'
import { cacheHitRate, formatCost, formatTokens } from '../usage-format'
import AppButton from '../../ui/AppButton.vue'
import AntigravityQuotaList from '../../providers/components/AntigravityQuotaList.vue'
import { usePluginsStore } from '../../shell/stores/plugins'
import { useDialogFocus } from '../../ui/use-dialog-focus'

const props = defineProps<{
  /** 常驻挂载，`open` 控制进入/退出与焦点、快捷键生命周期。 */
  readonly open: boolean
  /** 会话累计统计；主进程尚未取到或形状不符时为 null。 */
  readonly usage: SessionUsage | null
  readonly rate: OutputRate
  /** 当前会话是否在跑 `antigravity-acp` 模型；为 true 时才请求 Antigravity 订阅额度。 */
  readonly antigravityInUse: boolean
}>()

const emit = defineEmits<{ close: [] }>()
const pluginsStore = usePluginsStore()
const antigravityEnabled = computed(() => !pluginsStore.isDisabled('antigravity'))

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
const quota = ref<CodexUsageSnapshot | null>(null)
const quotaLoading = ref(false)
const quotaError = ref<AuthError | null>(null)
let quotaRequest = 0
const opencodeQuota = ref<OpencodeUsageSnapshot | null>(null)
const opencodeLoading = ref(false)
const opencodeError = ref<AuthError | null>(null)
let opencodeRequest = 0
const antigravityQuota = ref<AntigravityQuotaView | null>(null)
const antigravityLoading = ref(false)
const antigravityError = ref<string | null>(null)
let antigravityRequest = 0

/** 关闭、重新打开与卸载均换代，迟到的桥接结果不能覆盖另一轮弹窗。 */
async function loadQuota(refresh: boolean): Promise<void> {
  if (!props.open || quotaLoading.value) return
  const request = ++quotaRequest
  quotaLoading.value = true
  quotaError.value = null
  const result = await getAuthCodexUsage(refresh)
  if (request !== quotaRequest || !props.open) return
  quotaLoading.value = false
  if (result.ok) {
    quota.value = result.data
  } else {
    // 失败可能意味着凭据已切换或退出；不继续展示上一账户的额度。
    quota.value = null
    // 没有可用账户凭据是预期状态而不是故障：不写错误，额度区整块不展示。
    quotaError.value = result.error.code === 'AUTH_CODEX_NOT_LOGGED_IN' ? null : result.error
  }
}

/** OpenCode Go 额度与 Codex 相互独立：没有可用 API Key 时同样不占位、不写错误。 */
async function loadOpencodeQuota(refresh: boolean): Promise<void> {
  if (!props.open || opencodeLoading.value) return
  const request = ++opencodeRequest
  opencodeLoading.value = true
  opencodeError.value = null
  const result = await getAuthOpencodeUsage(refresh)
  if (request !== opencodeRequest || !props.open) return
  opencodeLoading.value = false
  if (result.ok) {
    opencodeQuota.value = result.data
  } else {
    // 配置可能已被删除；不继续展示上一账户的额度。
    opencodeQuota.value = null
    opencodeError.value = result.error.code === 'AUTH_OPENCODE_NOT_CONFIGURED' ? null : result.error
  }
}

/** Antigravity 额度与另两段完全不同源：只在本会话正在跑 antigravity-acp 模型且插件未停用时读取。 */
async function loadAntigravityQuota(refresh: boolean): Promise<void> {
  if (!props.open || !props.antigravityInUse || !antigravityEnabled.value || antigravityLoading.value) return
  const request = ++antigravityRequest
  antigravityLoading.value = true
  antigravityError.value = null
  const result = await getAntigravityQuota(refresh)
  if (request !== antigravityRequest || !props.open) return
  antigravityLoading.value = false
  if (result.ok) {
    antigravityQuota.value = result.data
    return
  }
  // 未登录是预期状态而不是故障：与另两段一致，不写错误也不占位。
  antigravityQuota.value = null
  antigravityError.value = result.error.code === 'ANTIGRAVITY_NOT_LOGGED_IN' ? null : result.error.message
}

/** 当前模型不是 antigravity-acp 或插件已停用时整段不存在，不向本机 agy CLI 发起查询。 */
const antigravityVisible = computed(() => props.antigravityInUse
  && antigravityEnabled.value
  && (antigravityQuota.value !== null || antigravityError.value !== null))

const antigravityUpdated = computed(() => antigravityQuota.value === null ? null
  : new Date(antigravityQuota.value.fetchedAt).toLocaleTimeString('zh-CN', { hour12: false }))

function windowLabel(seconds: number): string {
  if (seconds % 604800 === 0) return `${seconds / 604800} 周`
  if (seconds % 86400 === 0) return `${seconds / 86400} 天`
  if (seconds % 3600 === 0) return `${seconds / 3600} 小时`
  if (seconds % 60 === 0) return `${seconds / 60} 分钟`
  return `${seconds} 秒`
}

/** 展示本地绝对时间，不把未刷新的快照包装成实时倒计时。 */
function resetText(at: number | null): string {
  if (at === null) return '重置时间未知'
  return `${new Date(at).toLocaleString('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
  })} 重置`
}

const quotaRows = computed(() => (quota.value?.windows ?? []).map((window) => ({
  ...window,
  label: windowLabel(window.seconds),
  reset: resetText(window.resetAt),
  level: window.remainingPercent <= 10 ? 'usage-fill-danger' : window.remainingPercent <= 30 ? 'usage-fill-warn' : ''
})))

const quotaUpdated = computed(() => quota.value === null ? null : new Date(quota.value.fetchedAt)
  .toLocaleTimeString('zh-CN', { hour12: false }))

/** 额度区只在已取到快照或存在真实错误时渲染；加载中与无可用账户凭据都不占位。 */
const quotaVisible = computed(() => quota.value !== null || quotaError.value !== null)

/** OpenCode Go 只给已用比例，窗口标签按固定语义展示，不换算金额。 */
const OPENCODE_WINDOW_LABELS: Record<OpencodeUsageWindowId, string> = {
  rolling: '5 小时',
  weekly: '每周',
  monthly: '每月'
}

const opencodeRows = computed(() => (opencodeQuota.value?.windows ?? []).map((window) => ({
  ...window,
  label: OPENCODE_WINDOW_LABELS[window.id],
  reset: resetText(window.resetAt),
  level: window.usedPercent >= 90 ? 'usage-fill-danger' : window.usedPercent >= 70 ? 'usage-fill-warn' : ''
})))

const opencodeUpdated = computed(() => opencodeQuota.value === null ? null : new Date(opencodeQuota.value.fetchedAt)
  .toLocaleTimeString('zh-CN', { hour12: false }))

const opencodeVisible = computed(() => opencodeQuota.value !== null || opencodeError.value !== null)

/** 一条指标：淡色标签 + 实色数值，`title` 是悬停图例。 */
interface UsageMetric {
  readonly tag: string
  readonly value: string
  readonly title: string
}

/** token 分项、缓存命中率与费用；没有统计时返回空数组，由模板显示占位。 */
const metrics = computed<readonly UsageMetric[]>(() => {
  const current = props.usage
  if (current === null) return []
  const hit = cacheHitRate(current)
  return [
    { tag: '↑', value: formatTokens(current.input), title: '输入 tokens' },
    { tag: '↓', value: formatTokens(current.output), title: '输出 tokens' },
    { tag: 'R', value: formatTokens(current.cacheRead), title: '缓存读 tokens' },
    { tag: 'W', value: formatTokens(current.cacheWrite), title: '缓存写 tokens' },
    { tag: '缓存', value: hit === null ? '?' : `${(hit * 100).toFixed(1)}%`, title: '缓存命中率：缓存读 /（输入 + 缓存读 + 缓存写）' },
    { tag: '$', value: formatCost(current.cost), title: '本会话累计费用' }
  ]
})

/** 子代理开销行：只在真正发生过委派时出现，未知用量如实标为 —。 */
const subAgentText = computed<string | null>(() => {
  const totals = props.usage?.subAgents ?? null
  if (totals === null || totals.calls === 0) return null
  const tokens = totals.totalTokens === null ? '—' : formatTokens(totals.totalTokens)
  return `${totals.calls} 次 · ${tokens}`
})

/** 上下文占用行：文本、进度条宽度与档位色；未知百分比不给条也不给语义色。 */
const contextRow = computed<{ readonly text: string; readonly level: string; readonly width: string } | null>(() => {
  const context = props.usage?.context ?? null
  if (context === null) return null
  const percent = context.percent
  return {
    text: `${percent === null ? '?' : `${percent.toFixed(1)}%`} / ${formatTokens(context.contextWindow)}`,
    level: percent === null ? '' : percent >= 90 ? 'usage-fill-danger' : percent >= 70 ? 'usage-fill-warn' : '',
    width: percent === null ? '0%' : `${Math.min(100, Math.max(0, percent))}%`
  }
})

const averageText = computed(() => (props.rate.average === null ? null : `${props.rate.average.toFixed(1)} t/s`))

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('close')
}

// 只读弹窗的初始落点是面板本身：Tab 循环、背景隔离与关闭后的焦点归还由底座统一处理。
useDialogFocus(() => props.open, panel, () => panel.value)

// 打开时重新拉额度并接管 Escape；关闭时立即移除，避免与其他弹层重复响应同一个按键。
watch(
  () => props.open,
  (open) => {
    if (open) {
      quotaError.value = null
      opencodeError.value = null
      antigravityError.value = null
      void loadQuota(false)
      void loadOpencodeQuota(false)
      void loadAntigravityQuota(false)
      window.addEventListener('keydown', onKeydown)
    } else {
      quotaRequest += 1
      quotaLoading.value = false
      quota.value = null
      quotaError.value = null
      opencodeRequest += 1
      opencodeLoading.value = false
      opencodeQuota.value = null
      opencodeError.value = null
      antigravityRequest += 1
      antigravityLoading.value = false
      antigravityQuota.value = null
      antigravityError.value = null
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  quotaRequest += 1
  opencodeRequest += 1
  antigravityRequest += 1
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <!-- 弹层经 Teleport 渲染到 body：输入坞的层叠上下文与 contain 不再约束遮罩和面板。 -->
  <Teleport to="body">
  <Transition name="dialog-fade">
    <div
      v-if="props.open"
      class="dialog-overlay"
      @click.self="emit('close')"
    >
      <Transition name="dialog-panel-motion" appear>
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          class="dialog-panel max-w-md"
        >
          <div class="dialog-header">
            <h2 :id="titleId" class="dialog-title">用量与额度</h2>
          </div>
          <div class="dialog-body">
            <section class="space-y-4" aria-label="本会话用量">
              <h3 class="text-xs font-semibold text-desk-ink">本会话</h3>
              <div v-if="metrics.length > 0" class="usage-metrics">
                <span v-for="item in metrics" :key="item.tag" class="usage-metric" :title="item.title">
                  {{ item.tag }}<b>{{ item.value }}</b>
                </span>
              </div>

              <template v-if="contextRow !== null">
                <div class="usage-row">
                  <span class="usage-label">上下文</span>
                  <span class="usage-bar">
                    <span class="usage-fill" :class="contextRow.level" :style="{ width: contextRow.width }"></span>
                  </span>
                  <span class="usage-value">{{ contextRow.text }}</span>
                </div>
              </template>
              <p v-else class="usage-note">
                用量 —（尚未取到会话统计）
              </p>

              <div v-if="subAgentText !== null" class="usage-row"
                title="委派子代理产生的独立模型调用：不计入上方父会话累计">
                <span class="usage-label">子代理</span>
                <span class="usage-value">{{ subAgentText }}</span>
              </div>

              <div class="usage-metrics">
                <span
                  v-if="averageText !== null"
                  class="usage-metric usage-metric-rate"
                  title="上一轮模型调用的平均速率：按模型上报的输出 token 与生成时长计算"
                >平均<b>{{ averageText }}</b></span>
                <span v-else class="usage-note">速率 —</span>
              </div>
            </section>

            <section v-if="quotaVisible" class="space-y-3 border-t border-desk-line pt-4" aria-label="Codex 账户额度" :aria-busy="quotaLoading">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-xs font-semibold text-desk-ink">Codex 账户额度</h3>
                <AppButton variant="compact" :disabled="quotaLoading" @click="loadQuota(true)">
                  {{ quotaLoading ? '读取中…' : '刷新额度' }}
                </AppButton>
              </div>
              <p class="usage-note">已登录 Codex 账户的总额度，不是本会话用量。</p>
              <p v-if="quotaLoading" role="status" class="usage-note">正在读取账户额度…</p>
              <template v-if="quota !== null">
                <p v-if="quotaRows.length === 0" class="usage-note">接口没有返回额度窗口。</p>
                <div v-for="row in quotaRows" :key="row.id" class="space-y-1.5">
                  <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span class="text-xs text-desk-muted">{{ row.label }}</span>
                    <span class="usage-note">{{ row.reset }}</span>
                  </div>
                  <div class="usage-row">
                    <span
                      class="usage-bar"
                      role="meter"
                      :aria-label="`${row.label}剩余额度`"
                      :aria-valuenow="row.remainingPercent"
                      :aria-valuemin="0"
                      :aria-valuemax="100"
                    >
                      <span class="usage-fill" :class="row.level" :style="{ width: `${row.remainingPercent}%` }"></span>
                    </span>
                    <span class="usage-value">剩余 {{ row.remainingPercent.toFixed(1) }}%</span>
                  </div>
                </div>
                <p v-if="quota.unlimited || quota.credits !== null" class="usage-note">
                  可用 credits：{{ quota.unlimited ? '不限量' : quota.credits }}
                </p>
                <p v-if="quota.limitReached" class="text-2xs text-desk-danger">当前窗口额度已用尽</p>
                <p class="usage-note">更新于 {{ quotaUpdated }} · 缓存 60 秒</p>
              </template>
              <div v-else-if="quotaError !== null" role="status" class="space-y-2">
                <p class="usage-note">{{ quotaError.message }}</p>
                <details v-if="quotaError.detail !== null" class="text-2xs text-desk-muted">
                  <summary class="cursor-pointer">技术细节</summary>
                  <pre class="mt-2 whitespace-pre-wrap break-words font-mono">{{ quotaError.detail }}</pre>
                </details>
              </div>
            </section>

            <section v-if="opencodeVisible" class="space-y-3 border-t border-desk-line pt-4" aria-label="OpenCode Go 额度" :aria-busy="opencodeLoading">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-xs font-semibold text-desk-ink">OpenCode Go 额度</h3>
                <AppButton variant="compact" :disabled="opencodeLoading" @click="loadOpencodeQuota(true)">
                  {{ opencodeLoading ? '读取中…' : '刷新额度' }}
                </AppButton>
              </div>
              <p class="usage-note">已配置 OpenCode Go 订阅的账户额度，不是本会话用量；百分比是已用比例。</p>
              <p v-if="opencodeLoading" role="status" class="usage-note">正在读取账户额度…</p>
              <template v-if="opencodeQuota !== null">
                <p v-if="opencodeRows.length === 0" class="usage-note">接口没有返回额度窗口。</p>
                <div v-for="row in opencodeRows" :key="row.id" class="space-y-1.5">
                  <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span class="text-xs text-desk-muted">{{ row.label }}</span>
                    <span class="usage-note">{{ row.reset }}</span>
                  </div>
                  <div class="usage-row">
                    <span
                      class="usage-bar"
                      role="meter"
                      :aria-label="`${row.label}已用额度`"
                      :aria-valuenow="row.usedPercent"
                      :aria-valuemin="0"
                      :aria-valuemax="100"
                    >
                      <span class="usage-fill" :class="row.level" :style="{ width: `${row.usedPercent}%` }"></span>
                    </span>
                    <span class="usage-value">已用 {{ row.usedPercent.toFixed(1) }}%</span>
                  </div>
                </div>
                <p class="usage-note">更新于 {{ opencodeUpdated }} · 缓存 60 秒</p>
              </template>
              <div v-else-if="opencodeError !== null" role="status" class="space-y-2">
                <p class="usage-note">{{ opencodeError.message }}</p>
                <details v-if="opencodeError.detail !== null" class="text-2xs text-desk-muted">
                  <summary class="cursor-pointer">技术细节</summary>
                  <pre class="mt-2 whitespace-pre-wrap break-words font-mono">{{ opencodeError.detail }}</pre>
                </details>
              </div>
            </section>

            <section
              v-if="antigravityVisible"
              class="space-y-3 border-t border-desk-line pt-4"
              aria-label="Antigravity 订阅额度"
              :aria-busy="antigravityLoading"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <h3 class="text-xs font-semibold text-desk-ink">Antigravity 订阅额度</h3>
                  <span v-if="antigravityQuota?.stale" class="chip">上次结果</span>
                </div>
                <AppButton variant="compact" :disabled="antigravityLoading" @click="loadAntigravityQuota(true)">
                  {{ antigravityLoading ? '读取中…' : '刷新额度' }}
                </AppButton>
              </div>
              <p class="usage-note">当前会话使用 Antigravity 模型；额度由本机 agy CLI 查询，不是本会话用量。</p>
              <p v-if="antigravityLoading" role="status" class="usage-note">正在读取账户额度…</p>
              <template v-if="antigravityQuota !== null">
                <AntigravityQuotaList :groups="antigravityQuota.groups" />
                <p class="usage-note">更新于 {{ antigravityUpdated }} · 缓存 60 秒</p>
              </template>
              <p v-else-if="antigravityError !== null" role="status" class="usage-note">{{ antigravityError }}</p>
            </section>
          </div>
          <div class="dialog-footer">
            <AppButton @click="emit('close')">
              关闭
            </AppButton>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
  </Teleport>
</template>
