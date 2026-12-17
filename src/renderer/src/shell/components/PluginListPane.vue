<!--
  设置页插件分节的窄栏列表：搜索、条目选中与启停开关。

  只负责展示与派发意图：清单加载、切换与错误处理由设置页持有，本组件不直接调用桌面桥接，
  因此列表与右侧配置面板看到的是同一份数据。选中即切换右侧面板，所以这里没有单独的「配置」入口；
  启停需重启才完全生效，这条约束集中在列表底部一行，本次访问内发生过启停时改为待重启提示。
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import PluginIcon from './PluginIcon.vue'
import { pluginStatusClass, pluginStatusLabel } from '../plugin-status'
import type { PluginEntryView } from '../../../../shared/plugin-api'

interface Props {
  readonly plugins: readonly PluginEntryView[]
  /** 当前在右侧面板展示的插件标识；由设置页持有，本组件只用于标出选中行。 */
  readonly selectedId: string | null
  readonly phase: 'idle' | 'loading' | 'ready' | 'error'
  readonly error: string | null
  /** 正在切换的插件标识；期间整表开关禁用，避免并发请求被丢弃。 */
  readonly togglingId: string | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [id: string]
  toggle: [id: string, enabled: boolean]
  reload: []
}>()

/** 搜索词：只匹配名称、说明与标识，匹配在 computed 里完成，模板不叠加过滤条件。 */
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

/** 最近一次成功读取清单时的启停基线；重试重新读取会重置基线，底部提示据此判断是否有未重启的变更。 */
const initialEnabled = ref<ReadonlyMap<string, boolean>>(new Map())
watch(
  () => props.phase,
  (phase) => {
    // 每次成功读取都重建基线：重试拉到的新清单才是比较「是否已变更」的起点。
    if (phase === 'ready') {
      initialEnabled.value = new Map(props.plugins.map(plugin => [plugin.id, plugin.enabled]))
    }
  },
  { immediate: true }
)

const dirty = computed(() => props.phase === 'ready' && props.plugins.some((plugin) => {
  const before = initialEnabled.value.get(plugin.id)
  return before !== undefined && before !== plugin.enabled
}))

function clearQuery(): void {
  query.value = ''
  searchInput.value?.focus()
}

/** 徽标只数启用项：它与列表的过滤结果无关，搜索时也不该被改写。 */
const enabledCount = computed(() => props.plugins.filter(plugin => plugin.enabled).length)

const visiblePlugins = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (keyword === '') return props.plugins
  return props.plugins.filter(plugin => (
    plugin.name.toLowerCase().includes(keyword)
    || plugin.summary.toLowerCase().includes(keyword)
    || plugin.id.includes(keyword)
  ))
})
</script>

<template>
  <div class="plugin-list-pane">
    <div class="plugin-list-head">
      <h2 class="plugin-list-title">插件</h2>
      <span class="plugin-list-count">已启用 {{ enabledCount }} / {{ plugins.length }}</span>
    </div>

    <div class="plugin-list-search">
      <input
        ref="searchInput"
        v-model="query"
        type="search"
        class="text-control w-full"
        placeholder="搜索插件名称或说明"
        aria-label="搜索插件"
        autocomplete="off"
      >
      <button
        v-if="query.length > 0"
        type="button"
        class="plugin-search-clear"
        aria-label="清空搜索"
        @click="clearQuery"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <p v-if="phase === 'loading' || phase === 'idle'" role="status" class="plugin-list-note">正在读取插件清单…</p>

    <div v-else-if="phase === 'error'" class="plugin-list-error mt-3">
      <p role="alert" class="text-xs text-desk-danger">{{ error ?? '插件清单读取失败。' }}</p>
      <AppButton variant="compact" class="mt-2" @click="emit('reload')">重试</AppButton>
    </div>

    <p v-else-if="plugins.length === 0" class="plugin-list-note">当前没有可用的能力插件。</p>

    <p v-else-if="visiblePlugins.length === 0" class="plugin-list-note">
      没有匹配「{{ query.trim() }}」的插件。
    </p>

    <ul v-else class="plugin-list mt-2">
      <li v-for="plugin in visiblePlugins" :key="plugin.id">
        <div
          class="plugin-list-row"
          :class="{ 'is-selected': plugin.id === selectedId, 'is-off': !plugin.enabled }"
        >
          <button
            type="button"
            class="plugin-list-main"
            :aria-current="plugin.id === selectedId ? 'true' : undefined"
            :title="plugin.summary"
            @click="emit('select', plugin.id)"
          >
            <PluginIcon :id="plugin.id" class="plugin-list-icon" />
            <span class="plugin-list-text">
              <span class="plugin-list-name">{{ plugin.name }}</span>
              <span v-if="plugin.enabled && !plugin.active" class="plugin-list-warning">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                  <path d="M12 9v4M12 17h.01" />
                </svg>
                依赖缺席
              </span>
              <span v-else class="plugin-chip" :class="pluginStatusClass(plugin)">{{ pluginStatusLabel(plugin) }}</span>
            </span>
          </button>
          <button
            type="button"
            role="switch"
            class="plugin-switch"
            :aria-checked="plugin.enabled"
            :aria-label="`启用 ${plugin.name}`"
            :disabled="togglingId !== null"
            @click="emit('toggle', plugin.id, !plugin.enabled)"
          >
            <span></span>
          </button>
        </div>
      </li>
    </ul>

    <p v-if="phase === 'ready' && plugins.length > 0" class="plugin-list-footer" :class="{ 'is-pending': dirty }" role="status">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
      {{ dirty ? '状态已变更，重启后生效' : '启停需要重启应用才完全生效' }}
    </p>
  </div>
</template>
