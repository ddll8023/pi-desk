<!-- Pi 资源排障面板：展示 SDK 启动诊断输出与 Extension 运行时错误。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { ExtensionErrorEntry, RuntimeError } from '../../../../shared/runtime-api'
import AppButton from '../../ui/AppButton.vue'
import { copyText } from '../../ui/clipboard'

const props = defineProps<{
  readonly runtimeReady: boolean
  readonly diagnosticsLoading: boolean
  readonly diagnosticsError: RuntimeError | null
  readonly diagnostics: readonly string[]
  readonly extensionErrors: readonly ExtensionErrorEntry[]
}>()

const emit = defineEmits<{ refresh: [] }>()

const copied = ref(false)
const copyFailed = ref(false)

async function copyDiagnostics(): Promise<void> {
  const ok = await copyText(props.diagnostics.join('\n'))
  copied.value = ok
  copyFailed.value = !ok
  if (ok) {
    window.setTimeout(() => {
      copied.value = false
    }, 1500)
  }
}
</script>

<template>
  <div class="settings-section-stack">
    <section class="settings-section space-y-3" aria-labelledby="diag-ext-title">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="diag-ext-title" class="panel-section-title">Extension 运行时错误</h2>
        <AppButton
          variant="compact"
          :disabled="!props.runtimeReady || props.diagnosticsLoading"
          @click="emit('refresh')"
        >
          {{ props.diagnosticsLoading ? '正在读取…' : '重新读取' }}
        </AppButton>
      </div>
      <p v-if="props.extensionErrors.length === 0" class="hint-text">没有 Extension 运行时错误。</p>
      <ul v-else class="space-y-2">
        <li
          v-for="(entry, index) in props.extensionErrors"
          :key="`ext-error-${index}`"
          class="status-notice status-notice-error"
        >
          <p class="break-all font-mono text-2xs text-desk-ink">
            {{ entry.path ?? '来源未知' }} · {{ entry.event ?? '事件未知' }}
          </p>
          <p class="mt-1 break-words text-xs">{{ entry.error }}</p>
        </li>
      </ul>
    </section>

    <section class="settings-section space-y-3" aria-labelledby="diag-sdk-title">
      <h2 id="diag-sdk-title" class="panel-section-title">启动诊断</h2>
      <p v-if="props.diagnosticsError !== null" role="alert" class="status-notice status-notice-error">
        {{ props.diagnosticsError.message }}
      </p>
      <p v-else-if="!props.runtimeReady" class="hint-text">启动 Runtime 后可查看 SDK 会话诊断。</p>
      <p v-else-if="props.diagnostics.length === 0" class="hint-text">没有诊断输出。</p>
      <div v-else class="technical-detail">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-2xs text-desk-muted">SDK 会话诊断</span>
          <AppButton
            variant="unstyled"
            class="copy-button"
            @click="copyDiagnostics"
          >
            {{ copied ? '已复制' : copyFailed ? '复制失败' : '复制' }}
          </AppButton>
        </div>
        <pre class="technical-detail-text">{{ props.diagnostics.join('\n') }}</pre>
      </div>
    </section>
  </div>
</template>
