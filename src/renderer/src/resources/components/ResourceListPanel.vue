<!-- 资源清单双栏面板：左侧紧凑列表过滤与选择，右侧检视栏展示完整描述、来源与路径。 -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PiResourceEntry, PiResourceKind, RuntimeError } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import AppSegmented, { type SegmentedOption } from '../../ui/AppSegmented.vue'
import { copyText } from '../../ui/clipboard'

const props = defineProps<{
  readonly runtimeReady: boolean
  readonly resourcesPhase: 'idle' | 'loading' | 'ready' | 'error'
  readonly resourcesError: RuntimeError | null
  readonly resourcesTruncated: boolean
  readonly previewing: boolean
  readonly previewNotice: { readonly tone: 'info' | 'error'; readonly text: string } | null
  readonly skills: readonly PiResourceEntry[]
  readonly prompts: readonly PiResourceEntry[]
  readonly commands: readonly PiResourceEntry[]
}>()

type KindFilter = 'all' | PiResourceKind

const kindFilter = ref<KindFilter>('all')
const filter = ref('')
const selectedKey = ref<string | null>(null)
const copiedKey = ref<string | null>(null)
const failedKey = ref<string | null>(null)

/** 磁盘预读只含 Skill；切到非 Skill 过滤时若当前未就绪，自动回到全部。 */
watch(() => props.runtimeReady, (ready) => {
  if (!ready && kindFilter.value !== 'all' && kindFilter.value !== 'skill') {
    kindFilter.value = 'all'
  }
})

const allEntries = computed<readonly PiResourceEntry[]>(() => [
  ...props.skills,
  ...props.prompts,
  ...props.commands
])

const kindOptions = computed<readonly SegmentedOption[]>(() => [
  { value: 'all', label: `全部 (${allEntries.value.length})` },
  { value: 'skill', label: `Skills (${props.skills.length})` },
  { value: 'prompt', label: `模板 (${props.prompts.length})` },
  { value: 'extension', label: `扩展命令 (${props.commands.length})` }
])

function setKindFilter(value: string): void {
  if (value === 'skill' || value === 'prompt' || value === 'extension') {
    kindFilter.value = value
    return
  }
  kindFilter.value = 'all'
}

const filteredEntries = computed(() => {
  const keyword = filter.value.trim().toLowerCase()
  return allEntries.value.filter((entry) => {
    if (kindFilter.value !== 'all' && entry.kind !== kindFilter.value) return false
    if (keyword === '') return true
    return entry.name.toLowerCase().includes(keyword)
      || (entry.description ?? '').toLowerCase().includes(keyword)
  })
})

function entryKey(entry: PiResourceEntry): string {
  return `${entry.kind}-${entry.name}`
}

const selectedEntry = computed<PiResourceEntry | null>(() => {
  const list = filteredEntries.value
  const first = list[0]
  if (first === undefined) return null
  return list.find((entry) => entryKey(entry) === selectedKey.value) ?? first
})

watch(filteredEntries, (list) => {
  const first = list[0]
  if (first === undefined) {
    selectedKey.value = null
    return
  }
  if (selectedKey.value === null || !list.some((entry) => entryKey(entry) === selectedKey.value)) {
    selectedKey.value = entryKey(first)
  }
}, { immediate: true })

const listVisible = computed(() => (
  props.runtimeReady ? props.resourcesPhase === 'ready' : props.previewing
))

function invocation(entry: PiResourceEntry): string {
  return `/${entry.name}`
}

function kindLabel(kind: PiResourceKind): string {
  switch (kind) {
    case 'skill': return 'Skill'
    case 'prompt': return '模板'
    case 'extension': return '扩展命令'
  }
}

function scopeLabel(scope: string | null): string {
  switch (scope) {
    case 'user': return '用户级'
    case 'project': return '项目级'
    case 'temporary': return '本次运行'
    default: return '来源未知'
  }
}

function originLabel(entry: PiResourceEntry): string {
  if (entry.origin === 'package') {
    return entry.baseDir === null ? '来自包' : `来自包 ${entry.baseDir}`
  }
  if (entry.origin === 'top-level') return '直接加载'
  return '归属未知'
}

async function copy(key: string, text: string): Promise<void> {
  const ok = await copyText(text)
  copiedKey.value = ok ? key : null
  failedKey.value = ok ? null : key
  if (ok) {
    window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = null
    }, 1500)
  }
}

function copyLabel(key: string, defaultLabel = '复制'): string {
  if (copiedKey.value === key) return '已复制'
  return failedKey.value === key ? '复制失败' : defaultLabel
}
</script>

<template>
  <section class="resource-panel" aria-label="资源清单">
    <div class="resource-toolbar">
      <AppSegmented
        id="resource-kind-filter"
        label="按资源类型筛选"
        :options="kindOptions"
        :model-value="kindFilter"
        @update:model-value="setKindFilter"
      />
      <input
        v-model="filter"
        type="search"
        placeholder="过滤名称或描述"
        aria-label="过滤资源"
        autocomplete="off"
        spellcheck="false"
        class="text-control resource-search"
      >
    </div>

    <p
      v-if="props.previewNotice !== null"
      :role="props.previewNotice.tone === 'error' ? 'alert' : 'status'"
      class="resource-banner"
      :class="props.previewNotice.tone === 'error' ? 'is-error' : ''"
    >
      {{ props.previewNotice.text }}
    </p>

    <p
      v-if="props.runtimeReady && props.resourcesPhase === 'error' && props.resourcesError !== null"
      role="alert"
      class="resource-banner is-error"
    >
      {{ props.resourcesError.message }}
    </p>

    <p
      v-if="!props.runtimeReady && props.previewing"
      role="status"
      class="resource-banner"
    >
      当前为磁盘预读，仅展示 Skill；模板与扩展命令需启动 Runtime 后读取。
    </p>

    <div v-if="listVisible" class="resource-split">
      <div class="resource-list-pane scroll-area">
        <p v-if="filteredEntries.length === 0" class="resource-empty">
          {{ filter.trim() !== '' ? '没有匹配的资源条目。' : '当前分类下没有可用资源。' }}
        </p>
        <ul v-else class="resource-list">
          <li
            v-for="entry in filteredEntries"
            :key="entryKey(entry)"
            class="resource-row"
            :class="{ 'is-selected': selectedEntry !== null && entryKey(selectedEntry) === entryKey(entry) }"
          >
            <button
              type="button"
              class="resource-row-select"
              :aria-pressed="selectedEntry !== null && entryKey(selectedEntry) === entryKey(entry)"
              @click="selectedKey = entryKey(entry)"
            >
              <span class="resource-row-head">
                <span class="resource-cmd">{{ invocation(entry) }}</span>
                <span class="scope-badge" :class="entry.scope === 'project' ? 'is-project' : 'is-global'">
                  {{ scopeLabel(entry.scope) }}
                </span>
                <span class="resource-kind">{{ kindLabel(entry.kind) }}</span>
              </span>
              <span v-if="entry.description !== null" class="resource-desc">
                {{ entry.description }}
              </span>
            </button>
            <div class="resource-row-action">
              <AppButton
                variant="compact"
                @click="copy(`row-${entryKey(entry)}`, invocation(entry))"
              >
                {{ copyLabel(`row-${entryKey(entry)}`) }}
              </AppButton>
            </div>
          </li>
        </ul>
      </div>

      <aside class="resource-inspector scroll-area" aria-label="资源详情">
        <template v-if="selectedEntry !== null">
          <div class="inspector-header">
            <div class="min-w-0">
              <h2 class="inspector-title">{{ invocation(selectedEntry) }}</h2>
              <div class="inspector-meta">
                <span class="scope-badge" :class="selectedEntry.scope === 'project' ? 'is-project' : 'is-global'">
                  {{ scopeLabel(selectedEntry.scope) }}
                </span>
                <span class="text-2xs text-desk-muted">
                  {{ kindLabel(selectedEntry.kind) }} · {{ originLabel(selectedEntry) }}
                </span>
              </div>
            </div>
            <AppButton
              variant="primary"
              @click="copy(`insp-cmd-${entryKey(selectedEntry)}`, invocation(selectedEntry))"
            >
              {{ copyLabel(`insp-cmd-${entryKey(selectedEntry)}`, '复制命令') }}
            </AppButton>
          </div>

          <p v-if="selectedEntry.description !== null" class="inspector-desc">
            {{ selectedEntry.description }}
          </p>
          <p v-else class="text-xs text-desk-muted">该资源未提供描述。</p>

          <div v-if="selectedEntry.path !== null" class="inspector-path-block">
            <div class="inspector-path-head">
              <span class="text-2xs font-medium text-desk-muted">文件路径</span>
              <AppButton
                variant="unstyled"
                class="copy-button"
                @click="copy(`insp-path-${entryKey(selectedEntry)}`, selectedEntry.path)"
              >
                {{ copyLabel(`insp-path-${entryKey(selectedEntry)}`, '复制路径') }}
              </AppButton>
            </div>
            <p class="inspector-path-value">{{ selectedEntry.path }}</p>
          </div>
        </template>
        <p v-else class="resource-empty">选择左侧条目查看完整说明与路径。</p>
      </aside>
    </div>

    <p v-if="props.runtimeReady && props.resourcesTruncated" class="resource-banner">
      清单超过展示上限，这里只显示前一部分；完整的资源加载结果以 Pi 侧为准。
    </p>
  </section>
</template>

<style scoped>
.resource-panel {
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-lg);
  background: var(--color-desk-surface);
  box-shadow: var(--shadow-desk-raise);
  overflow: hidden;
}

.resource-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-desk-line);
}

.resource-search {
  width: 15rem;
  max-width: 100%;
}

.resource-banner {
  padding: 0.55rem 1rem;
  border-bottom: 1px solid var(--color-desk-line);
  background: var(--color-desk-surface-subtle);
  font-size: var(--text-xs);
  color: var(--color-desk-muted);
}

.resource-banner.is-error {
  background: var(--color-desk-danger-soft);
  color: var(--color-desk-danger);
}

.resource-split {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(17.5rem, 1fr);
  min-height: 26rem;
}

.resource-list-pane {
  border-right: 1px solid var(--color-desk-line);
  max-height: 36rem;
  overflow-y: auto;
}

.resource-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.resource-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-bottom: 1px solid var(--color-desk-line);
  padding-right: 0.75rem;
  transition: background-color 120ms var(--ease-desk-out);
}

.resource-row:last-child {
  border-bottom: 0;
}

.resource-row:hover {
  background: var(--color-desk-surface-subtle);
}

.resource-row.is-selected {
  background: var(--color-desk-accent-soft);
  box-shadow: inset 2px 0 0 0 var(--color-desk-accent);
}

.resource-row-select {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border: 0;
  background: transparent;
  padding: 0.65rem 0.5rem 0.65rem 1rem;
  text-align: left;
  cursor: pointer;
}

.resource-row-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.resource-cmd {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-desk-ink);
  word-break: break-all;
}

.resource-kind {
  font-size: var(--text-2xs);
  color: var(--color-desk-muted);
}

.resource-desc {
  font-size: var(--text-xs);
  color: var(--color-desk-muted);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.resource-row-action {
  flex: none;
}

.resource-inspector {
  background: var(--color-desk-surface-subtle);
  padding: 1.25rem;
  max-height: 36rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.inspector-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.inspector-title {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-desk-ink);
  word-break: break-all;
}

.inspector-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.4rem;
}

.inspector-desc {
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.6;
  color: var(--color-desk-ink);
  white-space: pre-wrap;
  word-break: break-word;
}

.inspector-path-block {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.inspector-path-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.inspector-path-value {
  margin: 0;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  padding: 0.5rem 0.65rem;
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  color: var(--color-desk-muted);
  word-break: break-all;
}

.resource-empty {
  margin: 0;
  padding: 2.25rem 1rem;
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-desk-muted);
}

@media (max-width: 820px) {
  .resource-split {
    grid-template-columns: 1fr;
  }

  .resource-list-pane {
    border-right: 0;
    border-bottom: 1px solid var(--color-desk-line);
    max-height: 18rem;
  }

  .resource-inspector {
    max-height: none;
  }
}
</style>
