<!-- 供应商模型可见性区块：按单个模型控制它是否出现在输入坞模型选择器里。
     只写桌面端的展示偏好，不读取也不修改 Pi 的模型与认证配置；
     开关是乐观更新——界面先变，落盘失败由 store 回滚，因此勾选期间不禁用；
     显示与隐藏同时用复选框、文字和行样式区分，不把隐藏误表达为模型不可用。 -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ModelSummary } from '../../../../shared/runtime-api'
import { useRuntimeStore } from '../../sessions/stores/runtime'

const props = defineProps<{
  /** 这些模型所属的 Provider。 */
  readonly provider: string
  /** 该 Provider 在当前模型目录下的模型。 */
  readonly models: readonly ModelSummary[]
  /** 已被隐藏的模型 id；隐藏中的模型在界面上为未勾选。 */
  readonly hiddenModelIds: ReadonlySet<string>
  /** 偏好尚未加载时禁用勾选；写入失败不禁用，用户再点一次即为重试。 */
  readonly disabled: boolean
}>()

const runtimeStore = useRuntimeStore()

/** 过滤词；只作用于展示集合，不改变勾选结果。 */
const query = ref('')

/** 单个供应商可能有上百个模型，按 id 与显示名过滤。 */
const filteredModels = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase()
  if (keyword === '') return props.models
  return props.models.filter((model) => (
    model.id.toLocaleLowerCase().includes(keyword)
    || (model.name ?? '').toLocaleLowerCase().includes(keyword)
  ))
})

/** 当前目录里被隐藏的模型数；历史残留的偏好 id 不计入。 */
const hiddenCount = computed(() => props.models.filter((model) => props.hiddenModelIds.has(model.id)).length)

/** 单个模型开关：隐藏中的模型改为显示，其余改为隐藏。 */
function toggle(model: ModelSummary): void {
  if (props.disabled) return
  runtimeStore.setModelsVisibility(
    [{ provider: props.provider, modelId: model.id }],
    props.hiddenModelIds.has(model.id)
  )
}
</script>

<template>
  <div class="provider-visibility">
    <div class="provider-visibility__toolbar">
      <input
        v-model="query"
        type="search"
        placeholder="按模型 id 或显示名过滤"
        aria-label="搜索这个供应商的模型"
        class="text-control provider-visibility__search"
      >
      <span class="provider-visibility__count">已隐藏 <strong>{{ hiddenCount }}</strong> / {{ models.length }}</span>
    </div>
    <p v-if="filteredModels.length === 0" class="provider-visibility__empty">
      没有匹配的模型；清空过滤可以看到这个供应商的全部模型。
    </p>
    <ul v-else class="provider-visibility__list">
      <li v-for="model in filteredModels" :key="model.id">
        <button
          type="button"
          role="checkbox"
          class="provider-visibility__row"
          :class="{ 'is-hidden': hiddenModelIds.has(model.id), 'is-disabled': disabled }"
          :aria-checked="!hiddenModelIds.has(model.id)"
          :disabled="disabled"
          @click="toggle(model)"
        >
          <span class="check-mark" :class="{ 'is-on': !hiddenModelIds.has(model.id) }" aria-hidden="true">
            <svg v-if="!hiddenModelIds.has(model.id)" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
          </span>
          <span class="provider-visibility__model">
            <span class="provider-visibility__name">{{ model.name ?? model.id }}</span>
            <span class="provider-visibility__id">{{ model.id }}</span>
          </span>
          <span class="provider-visibility__state">{{ hiddenModelIds.has(model.id) ? '隐藏' : '显示' }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.provider-visibility {
  display: grid;
  gap: 0.625rem;
}

.provider-visibility__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem 0.875rem;
}

.provider-visibility__search {
  width: min(100%, 22rem);
}

.provider-visibility__count {
  color: var(--color-desk-muted);
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
}

.provider-visibility__count strong {
  color: var(--color-desk-ink);
  font-weight: 650;
}

.provider-visibility__empty {
  margin: 0;
  color: var(--color-desk-muted);
  font-size: 0.75rem;
  line-height: 1.55;
}

.provider-visibility__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.provider-visibility__list > li {
  min-width: 0;
}

.provider-visibility__row {
  display: grid;
  height: 100%;
  min-width: 0;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.625rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-surface);
  padding: 0.75rem;
  cursor: pointer;
  /* 整行是 role="checkbox" 的按钮：重置按钮默认字形与对齐，内部布局仍由 grid 控制。 */
  font: inherit;
  text-align: left;
  transition: background-color var(--default-transition-duration) ease, border-color var(--default-transition-duration) ease;
}

.provider-visibility__row.is-hidden {
  background: var(--color-desk-surface-subtle);
}

.provider-visibility__row:not(.is-disabled):hover {
  border-color: var(--color-desk-line-strong);
  background: var(--color-desk-accent-soft);
}

.provider-visibility__row:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 1px;
}

.provider-visibility__row.is-disabled {
  border-style: dashed;
  cursor: not-allowed;
}

.provider-visibility__model {
  display: grid;
  min-width: 0;
  gap: 0.125rem;
}

.provider-visibility__name {
  overflow-wrap: anywhere;
  color: var(--color-desk-ink);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.45;
}

.is-hidden .provider-visibility__name {
  color: var(--color-desk-muted);
  font-weight: 400;
}

.provider-visibility__id {
  overflow-wrap: anywhere;
  color: var(--color-desk-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1.45;
}

.provider-visibility__state {
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-accent-soft);
  padding: 0.125rem 0.375rem;
  color: var(--color-desk-accent);
  font-size: 0.6875rem;
  white-space: nowrap;
}

.is-hidden .provider-visibility__state {
  background: var(--color-desk-canvas-sunken);
  color: var(--color-desk-muted);
}

.is-disabled .provider-visibility__state {
  background: var(--color-desk-canvas);
  color: var(--color-desk-muted);
}

@media (max-width: 700px) {
  .provider-visibility__list {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .provider-visibility__row {
    transition: none;
  }
}
</style>
