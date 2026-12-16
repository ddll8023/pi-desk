<!-- 单模型设置弹窗：展示目录定义、运行参数和测试反馈，不改目录的显示状态。 -->
<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import AppSelect from '../../ui/AppSelect.vue'
import { useModelTuningStore } from '../stores/model-tuning'
import type { ModelSummary } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import ProviderContextWindowSection from './ProviderContextWindowSection.vue'
import type { ProviderRow } from './ProviderListItem.vue'

const props = defineProps<{
  readonly model: ModelSummary | null
  readonly provider: ProviderRow | null
  readonly testState: { readonly phase: 'pending' | 'success' | 'error'; readonly message: string } | null
  readonly testDisabled: boolean
}>()

const tuning = useModelTuningStore()
const inherit = 'inherit'
const levels = computed(() => props.model?.availableThinkingLevels)
const savedThinking = computed(() => props.model === null ? undefined
  : tuning.thinkingDefaults[`${props.model.provider}/${props.model.id}`])
const thinkingOptions = computed(() => [{ options: [
  { value: inherit, label: '不覆盖默认' },
  ...((levels.value?.length ?? 0) > 1 ? levels.value ?? [] : [])
    .map(level => ({ value: level, label: level }))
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

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
const isOpen = () => props.model !== null
useDialogFocus(isOpen, panel, () => panel.value, { preventScroll: true })
watch(isOpen, open => { if (open) void tuning.refreshThinking() })

const emit = defineEmits<{
  close: []
  configureProvider: []
  test: []
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="model !== null" class="dialog-overlay" @click.self="emit('close')" @keydown.esc.stop.prevent="emit('close')">
      <section ref="panel" class="dialog-panel model-inspector" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1">
      <header class="model-inspector__header">
        <div class="model-inspector__identity">
          <span class="model-inspector__provider">{{ provider?.name ?? model.provider }}</span>
          <h2 :id="titleId">{{ model.name ?? model.id }}</h2>
          <code>{{ model.id }}</code>
        </div>
        <div class="model-inspector__actions">
          <AppButton v-if="provider !== null && !provider.extensionProvided" variant="compact" @click="emit('configureProvider')">供应商设置</AppButton>
          <button type="button" class="dialog-close-button" aria-label="关闭模型设置" @click="emit('close')" />
        </div>
      </header>

      <div class="model-inspector__body scroll-area">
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
              :trigger-label="savedThinking !== undefined && (thinkingInvalid || (levels?.length ?? 0) <= 1) ? savedThinking : undefined"
              :disabled="tuning.thinkingSaving"
              @update:model-value="chooseThinking"
            />
            <p v-if="tuning.thinkingSaveError" role="alert" class="hint-text">{{ tuning.thinkingSaveError }}</p>
          </template>
        </section>

        <section class="model-inspector__section" aria-label="模型测试">
          <p v-if="provider?.extensionProvided" class="hint-text">扩展模型不支持在此测试。</p>
          <template v-else>
            <AppButton variant="compact" :aria-disabled="testDisabled" @click="!testDisabled && emit('test')">
              {{ testState?.phase === 'pending' ? '测试中…' : testState?.phase === 'error' ? '重试模型测试' : '测试此模型' }}
            </AppButton>
            <p class="hint-text">使用已保存的配置发起一次真实请求，可能计费。</p>
            <p role="status" :class="testState?.phase === 'error' ? 'status-notice status-notice-error' : 'hint-text'">{{ testState?.message }}</p>
          </template>
        </section>
      </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.model-inspector{max-width:42rem;min-width:0}
.model-inspector__actions{display:flex;align-items:center;gap:.375rem}
.model-inspector__header{display:flex;flex-shrink:0;align-items:flex-start;justify-content:space-between;gap:.75rem;border-bottom:1px solid var(--color-desk-line);padding:.875rem}
.model-inspector__identity{display:grid;min-width:0;gap:.125rem}
.model-inspector__provider{color:var(--color-desk-accent);font-size:var(--text-2xs);font-weight:650}
.model-inspector__identity h2{overflow-wrap:anywhere;margin:0;font-size:var(--text-sm);font-weight:650}
.model-inspector__identity code,.model-inspector__facts code{overflow-wrap:anywhere;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}
.model-inspector__body{min-height:0;overflow-y:auto;padding:0 .875rem}
.model-inspector__section{padding:.75rem 0;border-bottom:1px solid var(--color-desk-line)}
.model-inspector__section:last-child{border-bottom:0}
.model-inspector__section-heading{display:flex;align-items:baseline;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}
.model-inspector__section-heading h3{margin:0;font-size:var(--text-xs);font-weight:650}
.model-inspector__section-heading>span{color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-inspector__facts{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin:0}
.model-inspector__facts>div{display:grid;min-width:0;gap:.125rem}
.model-inspector__facts dt{color:var(--color-desk-muted);font-size:var(--text-2xs)}
.model-inspector__facts dd{overflow-wrap:anywhere;margin:0;font-size:var(--text-2xs);font-variant-numeric:tabular-nums}
.model-inspector__hint{margin:.5rem 0 0;color:var(--color-desk-muted);font-size:var(--text-2xs);line-height:1.5}
</style>
