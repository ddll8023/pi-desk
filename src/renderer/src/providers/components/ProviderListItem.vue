<!-- 供应商导航项：只展示身份、配置状态与模型数量；配置和模型级操作由工作区的抽屉及检视面板承载。 -->
<script lang="ts">
import type { AuthProviderStatus } from '../../../../shared/auth-api'
import type { ModelsConfigProvider } from '../../../../shared/models-config-api'
import type { ModelSummary } from '../../../../shared/runtime-api'

/** 供应商身份及其认证、目录和显示摘要。 */
export interface ProviderRow {
  readonly id: string
  readonly name: string
  readonly status: string
  readonly modelCount: number
  readonly hiddenCount: number
  readonly custom: boolean
  readonly hasApiKey: boolean
  readonly configured: boolean
  readonly authStatus: AuthProviderStatus
  readonly entry: ModelsConfigProvider | null
  readonly models: readonly ModelSummary[]
  readonly hiddenIds: ReadonlySet<string>
  readonly extensionProvided?: boolean
}
</script>

<script setup lang="ts">
import AppButton from '../../ui/AppButton.vue'
import AppTooltip from '../../ui/AppTooltip.vue'

defineProps<{
  readonly row: ProviderRow
  readonly selected: boolean
}>()

const emit = defineEmits<{
  select: []
  configure: []
}>()
</script>

<template>
  <li class="provider-nav-item" :data-provider-id="row.id">
    <button
      type="button"
      class="provider-nav-item__select"
      :class="{ 'is-selected': selected }"
      :aria-pressed="selected"
      @click="emit('select')"
    >
      <span class="provider-nav-item__status" :class="{ 'is-configured': row.configured }" aria-hidden="true" />
      <span class="provider-nav-item__identity">
        <span class="provider-nav-item__name">{{ row.name }}</span>
        <span class="provider-nav-item__id">{{ row.id }}</span>
      </span>
      <span class="provider-nav-item__count">{{ row.modelCount }}</span>
      <span v-if="row.hiddenCount > 0" class="provider-nav-item__hidden">隐藏 {{ row.hiddenCount }}</span>
    </button>
    <!-- 供应商列表是窄滚动容器，气泡必须脱离容器坐标系，否则会随 overflow-x 裁剪成断字。 -->
    <AppTooltip mode="floating" :label="`配置 ${row.name}`">
      <AppButton
        variant="icon"
        class="provider-nav-item__configure"
        :aria-label="`配置 ${row.name}`"
        @click.stop="emit('configure')"
      >
        <span aria-hidden="true">···</span>
      </AppButton>
    </AppTooltip>
  </li>
</template>

<style scoped>
.provider-nav-item{display:grid;min-width:0;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.125rem .25rem}
.provider-nav-item__select{display:grid;min-width:0;grid-template-columns:.5rem minmax(0,1fr) auto;align-items:center;gap:.375rem .5rem;border:1px solid transparent;border-radius:var(--radius-desk-sm);background:transparent;padding:.5rem;color:var(--color-desk-ink);text-align:left;cursor:pointer}
.provider-nav-item__select:hover{background:var(--color-desk-surface-subtle)}
.provider-nav-item__select.is-selected{border-color:color-mix(in srgb,var(--color-desk-accent) 28%,var(--color-desk-line));background:var(--color-desk-accent-soft)}
.provider-nav-item__select:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:1px}
.provider-nav-item__status{width:.4375rem;height:.4375rem;border:1px solid var(--color-desk-line-strong);border-radius:50%}
.provider-nav-item__status.is-configured{border-color:var(--color-desk-success);background:var(--color-desk-success)}
.provider-nav-item__identity{display:grid;min-width:0;gap:.0625rem}
.provider-nav-item__name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.provider-nav-item__name{font-size:var(--text-xs);font-weight:600}
.provider-nav-item__id{overflow-wrap:anywhere;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}
.provider-nav-item__count{white-space:nowrap;color:var(--color-desk-muted);font-size:var(--text-2xs);font-variant-numeric:tabular-nums}
.provider-nav-item__hidden{grid-column:2 / -1;color:var(--color-desk-muted);font-size:var(--text-2xs)}
.provider-nav-item__configure{width:1.75rem;height:1.75rem;opacity:.72}
.provider-nav-item__configure:hover,.provider-nav-item__configure:focus-visible{opacity:1}
</style>
