<!-- 供应商设置抽屉：集中凭据状态、认证入口和端点摘要；复杂 JSON 编辑仍由专用编辑器承载。 -->
<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import type { AuthMethod, AuthProviderStatus } from '../../../../shared/auth-api'
import type { ModelsConfigProvider } from '../../../../shared/models-config-api'
import AppButton from '../../ui/AppButton.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import ProviderCredentialSection from './ProviderCredentialSection.vue'
import ProviderEntrySummary from './ProviderEntrySummary.vue'
import type { ProviderRow } from './ProviderListItem.vue'

const props = defineProps<{
  readonly open: boolean
  readonly row: ProviderRow | null
  readonly runtimeModelProviders: ReadonlySet<string> | null
  readonly configLoading: boolean
  readonly parseError: string | null
  readonly busy: boolean
  readonly actionError: string | null
  readonly refreshingModels: boolean
  readonly hasOverlay: boolean
}>()

const emit = defineEmits<{
  close: []
  edit: []
  create: []
  removeEntry: []
  requestRemoveCredential: [provider: AuthProviderStatus]
  login: [method: AuthMethod]
  resumeAuth: []
  refreshModels: []
  editOverlay: []
}>()

const panel = ref<HTMLElement | null>(null)
useDialogFocus(() => props.open, panel, () => panel.value)

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !props.open) return
  event.preventDefault()
  event.stopPropagation()
  emit('close')
}

watch(() => props.open, open => {
  if (open) window.addEventListener('keydown', onKeydown, true)
  else window.removeEventListener('keydown', onKeydown, true)
}, { immediate: true })

onUnmounted(() => window.removeEventListener('keydown', onKeydown, true))
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="open && row !== null" class="provider-settings-backdrop" @click.self="emit('close')">
        <Transition name="dialog-panel-motion" appear>
          <section
            ref="panel"
            class="provider-settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label="供应商设置"
            tabindex="-1"
            :data-provider-detail="row.id"
            :aria-busy="configLoading"
          >
            <header class="provider-settings-panel__header">
              <div class="provider-settings-panel__identity">
                <span class="provider-settings-panel__eyebrow">供应商设置</span>
                <h2>{{ row.name }}</h2>
                <code>{{ row.id }}</code>
              </div>
              <AppButton variant="icon" aria-label="关闭供应商设置" @click="emit('close')">×</AppButton>
            </header>

            <div class="provider-settings-panel__body">
              <p v-if="actionError !== null" role="alert" class="status-notice status-notice-error">{{ actionError }}</p>
              <p v-if="parseError !== null" role="alert" class="status-notice status-notice-error">
                models.json 无法解析，已暂停写入：{{ parseError }}
              </p>

              <section v-if="!row.extensionProvided" class="provider-settings-panel__section">
                <div class="provider-settings-panel__section-heading">
                  <h3>凭据</h3>
                  <span>{{ row.status }}</span>
                </div>
                <ProviderCredentialSection
                  :provider="row.authStatus"
                  :runtime-model-providers="runtimeModelProviders"
                  @request-remove="emit('requestRemoveCredential', row.authStatus)"
                  @login="emit('login', $event)"
                  @resume="emit('resumeAuth')"
                />
              </section>

              <section v-if="!row.extensionProvided" class="provider-settings-panel__section">
                <div class="provider-settings-panel__section-heading">
                  <h3>连接与模型目录</h3>
                  <span v-if="row.custom" class="chip">自定义</span>
                </div>
                <ProviderEntrySummary
                  :entry="row.entry"
                  :loading="configLoading"
                  :parse-error="parseError"
                  :busy="busy"
                  :refreshing="refreshingModels"
                  @edit="emit('edit')"
                  @create="emit('create')"
                  @refresh-models="emit('refreshModels')"
                />
                <AppButton
                  v-if="hasOverlay"
                  variant="ghost"
                  class="mt-2"
                  :disabled="busy"
                  @click="emit('editOverlay')"
                >编辑模型覆盖 JSON</AppButton>
              </section>

              <section v-else class="provider-settings-panel__section">
                <div class="provider-settings-panel__section-heading"><h3>扩展供应商</h3><span class="chip">只读</span></div>
                <p class="hint-text">凭据与模型目录由扩展管理；此处可在模型目录中控制模型显示。</p>
              </section>

              <section v-if="row.entry !== null" class="provider-settings-panel__danger">
                <div><h3>移除自定义定义</h3><p>只从 models.json 移除此供应商条目，不删除已保存凭据。</p></div>
                <AppButton variant="quiet-danger" :disabled="busy" @click="emit('removeEntry')">删除供应商定义</AppButton>
              </section>
            </div>

            <footer class="provider-settings-panel__footer">
              <span>已保存凭据不会回显；配置更改在重新加载会话后生效。</span>
              <AppButton variant="compact" @click="emit('close')">关闭</AppButton>
            </footer>
          </section>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.provider-settings-backdrop{position:fixed;inset:0;z-index:40;display:flex;justify-content:flex-end;background:color-mix(in srgb,var(--color-desk-ink) 24%,transparent)}
.provider-settings-panel{display:flex;width:min(34rem,94vw);height:100%;min-height:0;flex-direction:column;border-left:1px solid var(--color-desk-line);background:var(--color-desk-surface);box-shadow:var(--shadow-desk-pop)}
.provider-settings-panel:focus-visible{outline:none}
.provider-settings-panel__header{display:flex;flex:none;align-items:flex-start;justify-content:space-between;gap:1rem;border-bottom:1px solid var(--color-desk-line);padding:1.125rem 1.25rem}
.provider-settings-panel__identity{display:grid;min-width:0;gap:.125rem}
.provider-settings-panel__eyebrow{color:var(--color-desk-accent);font-size:var(--text-2xs);font-weight:650}
.provider-settings-panel__identity h2{overflow-wrap:anywhere;margin:0;font-size:var(--text-base);font-weight:650}
.provider-settings-panel__identity code{overflow-wrap:anywhere;color:var(--color-desk-muted);font-family:var(--font-mono);font-size:var(--text-2xs)}
.provider-settings-panel__body{min-height:0;flex:1;overflow:auto;padding:.875rem 1.25rem}
.provider-settings-panel__section{padding:.75rem 0;border-bottom:1px solid var(--color-desk-line)}
.provider-settings-panel__section-heading{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}
.provider-settings-panel__section-heading h3,.provider-settings-panel__danger h3{margin:0;font-size:var(--text-xs);font-weight:650}
.provider-settings-panel__section-heading>span{color:var(--color-desk-muted);font-size:var(--text-2xs)}
.provider-settings-panel__danger{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:1rem 0}
.provider-settings-panel__danger p{margin:.25rem 0 0;color:var(--color-desk-muted);font-size:var(--text-2xs)}
.provider-settings-panel__footer{display:flex;flex:none;align-items:center;justify-content:space-between;gap:.75rem;border-top:1px solid var(--color-desk-line);background:var(--color-desk-surface);padding:.75rem 1.25rem}
.provider-settings-panel__footer>span{color:var(--color-desk-muted);font-size:var(--text-2xs);line-height:1.45}
@media(max-width:560px){.provider-settings-panel{width:100%}.provider-settings-panel__header,.provider-settings-panel__body,.provider-settings-panel__footer{padding-inline:.875rem}.provider-settings-panel__danger{align-items:flex-start;flex-direction:column}}
</style>
