<!-- 单模型检视栏：并列展示目录定义、本地容量/压缩参数与对话页可见性；配置写入仍交给各自 Store。 -->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AppSelect from '../../ui/AppSelect.vue'
import { THINKING_LABELS, useModelTuningStore } from '../stores/model-tuning'
import type { ModelSummary } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import ProviderContextWindowSection from './ProviderContextWindowSection.vue'
import type { ProviderRow } from './ProviderListItem.vue'

const props = defineProps<{
  readonly model: ModelSummary | null
  readonly provider: ProviderRow | null
  readonly hidden: boolean
  readonly canToggle: boolean
  readonly displayLoading: boolean
  readonly displayError: string | null
  readonly configBusy: boolean
}>()

const tuning = useModelTuningStore()
const inherit = 'inherit'
const levels = computed(() => props.model?.availableThinkingLevels)
const savedThinking = computed(() => props.model === null ? undefined
  : tuning.thinkingDefaults[`${props.model.provider}/${props.model.id}`])
const thinkingOptions = computed(() => [{ options: [
  { value: inherit, label: '不覆盖默认' },
  ...((levels.value?.length ?? 0) > 1 ? levels.value ?? [] : [])
    .map(level => ({ value: level, label: THINKING_LABELS[level] }))
] }])
const thinkingInvalid = computed(() => savedThinking.value !== undefined && levels.value !== undefined
  && !levels.value.includes(savedThinking.value))

function chooseThinking(value: string): void {
  const model = props.model
  if (model === null) return
  const level = value === inherit ? null : levels.value?.find(item => item === value)
  if (level === undefined) return
  void tuning.saveThinking({ provider: model.provider, modelId: model.id, level })
}

onMounted(() => void tuning.refreshThinking())

const emit = defineEmits<{
  toggleVisibility: []
  configureProvider: []
  editProvider: []
  login: []
}>()
</script>

<template>
  <aside class="model-inspector" aria-label="模型配置检视面板">
    <template v-if="model !== null">
      <header class="model-inspector__header">
        <div class="model-inspector__identity">
          <span class="model-inspector__provider">{{ provider?.name ?? model.provider }}</span>
          <h2>{{ model.name ?? model.id }}</h2>
          <code>{{ model.id }}</code>
        </div>
        <AppButton variant="compact" :disabled="configBusy || provider === null" @click="emit('configureProvider')">
          供应商设置
        </AppButton>
      </header>

      <div class="model-inspector__body">
        <section class="model-inspector__section">
          <div class="model-inspector__section-heading"><h3>模型定义</h3><span>{{ provider?.custom ? 'models.json' : provider?.extensionProvided ? '扩展提供' : 'Pi 模型目录' }}</span></div>
          <dl class="model-inspector__facts">
            <div><dt>供应商</dt><dd>{{ provider?.name ?? model.provider }}</dd></div>
            <div><dt>模型 ID</dt><dd><code>{{ model.id }}</code></dd></div>
            <div><dt>目录上下文窗口</dt><dd>{{ model.contextWindow === null ? '未提供' : `${model.contextWindow.toLocaleString()} token` }}</dd></div>
            <div><dt>图片输入</dt><dd>{{ model.imageInput === null ? '未知' : model.imageInput ? '支持' : '不支持' }}</dd></div>
          </dl>
          <p v-if="provider?.custom" class="model-inspector__hint">自定义模型的 API 类型、端点与模型定义在供应商设置中编辑。</p>
        </section>

        <section v-if="provider !== null && !provider.custom && !provider.extensionProvided" class="model-inspector__section">
          <div class="model-inspector__section-heading"><h3>本地运行参数</h3><span>不改变服务端限制</span></div>
          <ProviderContextWindowSection :provider="model.provider" :models="[model]" />
        </section>

        <section class="model-inspector__section">
          <div class="model-inspector__section-heading"><h3>默认思考设置</h3></div>
          <p v-if="tuning.thinkingView.phase === 'error'" role="alert" class="hint-text">{{ tuning.thinkingView.message }}</p>
          <AppButton v-if="tuning.thinkingView.phase === 'error'" variant="compact" @click="tuning.refreshThinking">重试</AppButton>
          <p v-else-if="tuning.thinkingView.phase !== 'ready'" role="status" class="hint-text">正在读取思考设置…</p>
          <template v-else>
            <p v-if="!levels?.length" class="hint-text">暂无法读取思考选项。</p>
            <p v-else-if="levels.length <= 1" class="hint-text">当前模型不支持独立调整。</p>
            <p v-if="thinkingInvalid" role="status" class="hint-text">已保存的档位不可用。</p>
            <AppSelect
              v-if="(levels?.length ?? 0) > 1 || savedThinking !== undefined"
              id="model-default-thinking"
              label="默认思考设置"
              :groups="thinkingOptions"
              :model-value="savedThinking ?? inherit"
              :trigger-label="savedThinking !== undefined && (thinkingInvalid || (levels?.length ?? 0) <= 1) ? THINKING_LABELS[savedThinking] : undefined"
              :disabled="tuning.thinkingSaving"
              @update:model-value="chooseThinking"
            />
            <p v-if="tuning.thinkingSaveError" role="alert" class="hint-text">{{ tuning.thinkingSaveError }}</p>
          </template>
        </section>

        <section class="model-inspector__section">
          <div class="model-inspector__section-heading"><h3>对话页显示</h3><span>仅影响模型选择器</span></div>
          <p v-if="displayError !== null" role="alert" class="status-notice status-notice-error">{{ displayError }}</p>
          <p v-else-if="displayLoading" role="status" class="hint-text">正在读取显示偏好…</p>
          <button
            v-else
            type="button"
            role="switch"
            class="model-inspector__visibility"
            :aria-checked="!hidden"
            :disabled="!canToggle"
            @click="emit('toggleVisibility')"
          >
            <span class="model-inspector__switch" :class="{ 'is-on': !hidden }" aria-hidden="true"><span /></span>
            <span><strong>{{ hidden ? '已隐藏' : '在对话页显示' }}</strong><small>只控制模型选择器中的候选项</small></span>
          </button>
        </section>

        <section v-if="provider !== null" class="model-inspector__section">
          <div class="model-inspector__section-heading"><h3>供应商状态</h3><span>{{ provider.status }}</span></div>
          <div class="model-inspector__provider-actions">
            <AppButton v-if="provider.custom" variant="compact" :disabled="configBusy" @click="emit('editProvider')">编辑自定义定义</AppButton>
            <AppButton v-else-if="!provider.configured && provider.authStatus.authTypes.length > 0" variant="compact" @click="emit('login')">配置凭据</AppButton>
            <AppButton v-else variant="compact" @click="emit('configureProvider')">查看供应商设置</AppButton>
          </div>
        </section>
      </div>
    </template>
    <div v-else class="model-inspector__empty">
      <h2>选择一个模型</h2>
      <p>模型定义、本地参数与显示状态会在此处并列呈现。</p>
    </div>
  </aside>
</template>

<style scoped>
.model-inspector{min-width:0;max-height:calc(100vh - 10rem);overflow:auto;border:1px solid var(--color-desk-line);border-radius:var(--radius-desk-md);background:var(--color-desk-surface)}
.model-inspector__header{display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem;border-bottom:1px solid var(--color-desk-line);padding:.875rem}
.model-inspector__identity{display:grid;min-width:0;gap:.125rem}
.model-inspector__provider{color:var(--color-desk-accent);font-size:var(--text-2xs);font-weight:650}
.model-inspector__identity h2{overflow-wrap:anywhere;margin:0;font-size:var(--text-sm);font-weight:650}
.model-inspector__identity code,.model-inspector__facts code{overflow-wrap:anywhere;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}
.model-inspector__body{padding:0 .875rem}
.model-inspector__section{padding:.75rem 0;border-bottom:1px solid var(--color-desk-line)}
.model-inspector__section:last-child{border-bottom:0}
.model-inspector__section-heading{display:flex;align-items:baseline;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}
.model-inspector__section-heading h3,.model-inspector__empty h2{margin:0;font-size:var(--text-xs);font-weight:650}
.model-inspector__section-heading>span{color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-inspector__facts{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin:0}
.model-inspector__facts>div{display:grid;min-width:0;gap:.125rem}
.model-inspector__facts dt{color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-inspector__facts dd{overflow-wrap:anywhere;margin:0;font-size:var(--text-2xs);font-variant-numeric:tabular-nums}
.model-inspector__hint,.model-inspector__empty p{margin:.5rem 0 0;color:var(--color-desk-muted);font-size:var(--text-2xs);line-height:1.5}
.model-inspector__visibility{display:flex;width:100%;align-items:center;gap:.625rem;border:0;border-radius:var(--radius-desk-sm);background:transparent;padding:.375rem 0;text-align:left;cursor:pointer}
.model-inspector__visibility:focus-visible{outline:2px solid var(--color-desk-accent);outline-offset:2px}
.model-inspector__visibility:disabled{cursor:not-allowed;opacity:.55}
.model-inspector__visibility strong,.model-inspector__visibility small{display:block}
.model-inspector__visibility strong{font-size:var(--text-xs);font-weight:600}
.model-inspector__visibility small{margin-top:.125rem;color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-inspector__switch{display:flex;width:2rem;height:1.125rem;flex:none;align-items:center;border-radius:99px;background:var(--color-desk-line-strong);padding:2px;transition:background-color var(--default-transition-duration) ease}
.model-inspector__switch>span{width:.875rem;height:.875rem;border-radius:50%;background:var(--color-desk-surface);transition:transform var(--default-transition-duration) ease}
.model-inspector__switch.is-on{background:var(--color-desk-accent)}
.model-inspector__switch.is-on>span{transform:translateX(.875rem)}
.model-inspector__provider-actions{display:flex;flex-wrap:wrap;gap:.375rem}
.model-inspector__empty{padding:1rem}
@media(max-width:760px){.model-inspector{max-height:none}.model-inspector__facts{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:reduce){.model-inspector__switch,.model-inspector__switch>span{transition:none}}
</style>
