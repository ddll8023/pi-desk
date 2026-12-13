<!-- MCP 自适应列表行：保留名称按钮作为滚动锚点，窄容器将状态与快捷操作移到第二行。 -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import McpServerMenu from './McpServerMenu.vue'
import McpServerDetail from './McpServerDetail.vue'
import type { ServerAction, ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  item: ServerDisplay
  expanded: boolean
  active: boolean
  blocked: boolean
  checkingBlocked: boolean
  commandBlocked: boolean
}>()
const emit = defineEmits<{ expand: []; toggle: []; action: [id: ServerAction] }>()
const showTools = ref(false)
const menuItems = computed(() => props.item.menu.filter(action => !disabled(action.id)))
watch(() => props.expanded, expanded => { if (!expanded) showTools.value = false })

function dispatch(action: ServerAction): void {
  if (action === 'tools') {
    showTools.value = true
    if (!props.expanded) emit('expand')
  } else emit('action', action)
}
function disabled(action: ServerAction): boolean {
  if (action === 'tools' || action === 'cancel' || action === 'refresh') return false
  if (action === 'check') return props.checkingBlocked
  return action === 'edit' ? props.blocked : props.commandBlocked
}
</script>

<template>
  <article :class="{ expanded }">
    <div class="row" @click="emit('expand')">
      <button :id="'mcp-server-' + item.name" type="button" class="identity" :aria-expanded="expanded" @click.stop="emit('expand')">
        <svg class="chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 5 5-5 5" /></svg>
        <span class="mark" :class="item.icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="item.icon === 'github'" d="M9 21v-3q0-1 1-2c-4-.4-7-2-7-6 0-2 .7-3 2-4q-.6-2 0-4l4 2q3-1 6 0l4-2q.6 2 0 4c1.3 1 2 2 2 4 0 4-3 5.6-7 6q1 1 1 2v3M9 19c-5 1-4-3-7-3"/>
            <g v-else-if="item.icon === 'feishu'" stroke="none">
              <path fill="currentColor" d="M2 6c6 5 12 5 20 0L12 21Z"/>
              <path fill="var(--color-desk-success)" d="M3 3c7 6 12 6 19 3C14 16 6 12 3 3"/>
            </g>
            <g v-else-if="item.icon === 'web'"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></g>
            <g v-else><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/></g>
          </svg>
        </span>
        <span class="name"><strong>{{ item.name }}</strong><small>{{ item.kind }}{{ item.scope.startsWith('项目') ? ' · 项目' : '' }}</small></span>
      </button>
      <div class="state" :class="item.tone" aria-live="polite">
        {{ item.label }}
        <small v-if="item.count != null && !item.checking">· {{ item.count }} 个工具</small>
      </div>
      <div class="quick" @click.stop>
        <AppButton v-if="item.quick" variant="compact" :disabled="disabled(item.quick.id)" @click="dispatch(item.quick.id)">{{ item.quick.label }}</AppButton>
      </div>
      <button v-if="item.switchable" type="button" class="switch" role="switch" :aria-checked="item.enabled"
        :aria-label="'启用 ' + item.name" :disabled="blocked" @click.stop="emit('toggle')"><span /></button>
      <small v-else class="readonly">只读</small>
      <div class="menu-slot" @click.stop>
        <McpServerMenu v-if="active && menuItems.length" :name="item.name" :items="menuItems" :disabled="blocked || commandBlocked" @action="dispatch" />
      </div>
    </div>
    <McpServerDetail v-if="expanded" :item="item" v-model:show-tools="showTools" :blocked="blocked" :checking-blocked="checkingBlocked" @action="dispatch" />
  </article>
</template>

<style scoped>
article { border-top: 1px solid var(--color-desk-line); font-size: 0.8125rem; }
.expanded, .row:hover { background: var(--color-desk-surface-subtle); }
.row { display: grid; grid-template-columns: minmax(0,1.25fr) minmax(0,1fr) 6.5rem 2.5rem 2rem; gap: 0.625rem; align-items: center; padding: 0.875rem 0.625rem; cursor: pointer; }
.identity, .state { display: flex; align-items: center; min-width: 0; gap: 0.5rem; text-align: left; overflow-wrap: anywhere; }
.identity { cursor: pointer; }
.name { min-width: 0; }
.name strong { font-size: 0.875rem; font-weight: 610; display: block; }
small { font-size: 0.75rem; color: var(--color-desk-muted); }
svg { width: 1.25rem; height: 1.25rem; flex: none; stroke: currentColor; stroke-width: 1.7; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.chevron { width: 0.875rem; color: var(--color-desk-muted); transition: transform 150ms; }
.expanded .chevron { transform: rotate(90deg); }
.mark { flex: none; width: 2.25rem; height: 2.25rem; display: grid; place-items: center; border-radius: 0.625rem; background: var(--color-desk-accent-soft); color: var(--color-desk-accent); }
.github { color: var(--color-desk-surface); background: var(--color-desk-ink); }
.state { flex-wrap: wrap; gap: 0.375rem; color: var(--color-desk-muted); }
.state::before { content: ''; width: 0.4375rem; height: 0.4375rem; border-radius: 50%; background: currentColor; }
.success { color: var(--color-desk-success); }
.warning { color: var(--color-desk-warning); }
.danger { color: var(--color-desk-danger); }
.accent { color: var(--color-desk-accent); }
.quick { justify-self: end; }
.switch, .readonly { justify-self: center; }
.switch { display: grid; place-items: center; width: 2.5rem; height: 2rem; cursor: pointer; }
.switch span { width: 2.125rem; height: 1.25rem; border-radius: 1rem; background: color-mix(in srgb,var(--color-desk-muted) 60%,var(--color-desk-surface)); padding: 2px; }
.switch span::after { content: ''; display: block; width: calc(1.25rem - 4px); height: 100%; border-radius: 50%; background: white; transition: transform 150ms; }
.switch[aria-checked=true] span { background: var(--color-desk-accent); }
.switch[aria-checked=true] span::after { transform: translateX(0.875rem); }
button:focus-visible { outline: 2px solid var(--color-desk-accent); outline-offset: 2px; }
button:disabled { opacity: 0.5; cursor: default; }
@container mcp-list (width < 42rem) {
  .row { grid-template-columns: minmax(0,1fr) auto 2.5rem 2rem; gap: 0.375rem; padding: 0.75rem 0.25rem; }
  .identity { grid-area: 1 / 1 / 2 / 3; }
  .state { grid-area: 2 / 1; padding-left: 1.375rem; }
  .quick { grid-area: 2 / 2 / 3 / 5; }
  .switch, .readonly { grid-area: 1 / 3; }
  .menu-slot { grid-area: 1 / 4; }
}
@media (prefers-reduced-motion: reduce) { .chevron, .switch span::after { transition: none; } }
</style>
