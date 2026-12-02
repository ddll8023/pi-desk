<!-- Antigravity 订阅额度列表：按上游返回的模型分组渲染窗口行，只展示百分比与重置时间，不推算金额。
     设置页插件面板与「用量与额度」弹窗共用这一份实现，空分组如实提示而不留空白占位。 -->
<script setup lang="ts">
import type { AntigravityQuotaGroup } from '../../../../shared/antigravity-api'

const props = defineProps<{
  /** 上游额度分组；空数组表示接口成功但没有返回任何窗口。 */
  readonly groups: readonly AntigravityQuotaGroup[]
}>()

/** 重置时间用本地绝对时间展示，不把未刷新的快照包装成实时倒计时。 */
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

/** 上游通常只给剩余比例；缺剩余时按已用比例反推条宽，两者都缺则不给条宽。 */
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
</script>

<template>
  <p v-if="props.groups.length === 0" class="usage-note">上游未返回额度分组。</p>
  <div v-for="group in props.groups" :key="group.id" class="space-y-2">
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
</template>
