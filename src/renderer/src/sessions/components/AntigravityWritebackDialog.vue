<!-- Antigravity 工作区差异预览与写回确认弹窗：展示只读隔离会话生成的候选文件变更，用户确认后由宿主复核信任、边界与磁盘基线再原子写回。 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type {
  AntigravityWorkspaceDiffPreview,
  AntigravityWorkspaceWritebackResult
} from '../../../../shared/antigravity-api'
import AppButton from '../../ui/AppButton.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'

const props = defineProps<{
  readonly open: boolean
  readonly loading: boolean
  readonly applying: boolean
  readonly preview: AntigravityWorkspaceDiffPreview | null
  readonly applied: AntigravityWorkspaceWritebackResult | null
  readonly error: string | null
}>()

const emit = defineEmits<{ close: []; apply: [] }>()

const panel = ref<HTMLElement | null>(null)
const titleId = 'antigravity-writeback-dialog-title'

const operationLabels = {
  create: '新建',
  modify: '修改',
  delete: '删除（移入废纸篓）'
} as const

const canApply = computed(() => (
  !props.loading && !props.applying && props.preview !== null
    && props.preview.entries.length > 0 && props.applied === null
))

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && !props.applying) emit('close')
}

useDialogFocus(() => props.open, panel)

function detach(): void {
  window.removeEventListener('keydown', onKeydown)
}

watch(() => props.open, open => {
  if (open) window.addEventListener('keydown', onKeydown)
  else detach()
})

onBeforeUnmount(detach)
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="open" class="dialog-overlay" @click.self="!applying && emit('close')">
        <Transition name="dialog-panel-motion" appear>
          <div
            ref="panel"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            tabindex="-1"
            class="dialog-panel max-w-3xl"
          >
            <div class="dialog-header">
              <h2 :id="titleId" class="dialog-title">Antigravity 工作区变更预览</h2>
              <button
                type="button"
                class="dialog-close-button"
                :disabled="applying"
                aria-label="关闭"
                @click="emit('close')"
              />
            </div>

            <div class="dialog-body scroll-area space-y-3">
              <p v-if="loading" role="status" class="text-sm text-secondary">正在生成差异预览…</p>
              <p v-else-if="error !== null" role="alert" class="status-notice status-notice-error">{{ error }}</p>

              <p v-if="applied !== null" role="status" class="status-notice status-notice-success">
                已写回 {{ applied.appliedPaths.length }} 个文件：{{ applied.appliedPaths.join('、') }}
              </p>

              <template v-if="preview !== null && preview.entries.length > 0">
                <div
                  v-for="entry in preview.entries"
                  :key="entry.relativePath"
                  class="rounded-lg border border-edge bg-surface-muted/40 p-3 space-y-2"
                >
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-mono font-medium text-primary break-all">{{ entry.relativePath }}</span>
                    <span class="shrink-0 text-secondary">
                      {{ operationLabels[entry.operation] }} · +{{ entry.addedLines }} / -{{ entry.removedLines }}
                    </span>
                  </div>
                  <pre
                    v-if="entry.afterContent !== null"
                    class="max-h-56 overflow-auto rounded bg-surface p-2 text-xs font-mono text-primary whitespace-pre-wrap break-words"
                  >{{ entry.afterContent }}</pre>
                  <p v-else class="text-xs text-secondary">该文件将在确认后移入系统废纸篓。</p>
                </div>
              </template>
            </div>

            <div class="dialog-footer">
              <AppButton variant="default" :disabled="applying" @click="emit('close')">
                {{ applied !== null ? '关闭' : '取消' }}
              </AppButton>
              <AppButton
                v-if="applied === null"
                variant="primary"
                :disabled="!canApply"
                :loading="applying"
                @click="emit('apply')"
              >
                确认写回项目
              </AppButton>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
