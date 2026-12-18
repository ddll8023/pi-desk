<!-- 会话诊断弹窗：绑定项目、配置文件路径与信任状态、待重载的服务器、逐服务器的 /mcp 状态回执，以及重载或打开会话的入口。
     数据只来自 resource Store 已持有的会话状态（mcpView / mcpSessionServers / mcpConfigView），不另开通道、不拼原始通知；
     解析器对无法识别的回试行只计 complete=false，弹窗据此补一句提示，不让用户误以为清单完整。
     焦点循环、背景 inert 与关闭归还由 useDialogFocus 提供；不可逆确认不在此发生。 -->
<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'
import type { ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  readonly open: boolean
  /** 传入全部服务器的展示模型（未应用搜索与筛选），用于列出会话里每一台的状态行。 */
  readonly rows: readonly ServerDisplay[]
  readonly projectPath: string | null
  readonly globalConfigPath: string | null
  readonly projectConfigPath: string | null
  readonly projectConfigTrusted: boolean
  readonly statusPhase: 'idle' | 'requesting' | 'ready' | 'error'
  readonly statusError: string | null
  /** 逐服务器的原始状态行（已由解析器确认是 Pi 的状态行）。 */
  readonly rawLines: readonly string[]
  /** 解析器遇到了无法识别的行，清单不完整。 */
  readonly incomplete: boolean
  readonly adapterConflict: boolean
  readonly sessionAvailable: boolean
  readonly pendingReload: readonly string[]
  readonly busy: boolean
}>()
const emit = defineEmits<{ close: []; refresh: []; reload: [] }>()

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
const descriptionId = useId()
useDialogFocus(() => props.open, panel, () => panel.value, { preventScroll: true })

const configLine = computed(() => {
  if (props.globalConfigPath === null) return '配置尚未读取。'
  const project = props.projectConfigPath === null
    ? '当前项目没有 .pi/mcp.json'
    : props.projectConfigTrusted ? '项目配置已受信任' : '项目配置未受信任，不会生效'
  return `${props.globalConfigPath} · ${project}`
})
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div v-if="open" class="dialog-overlay" @click.self="emit('close')">
        <Transition name="dialog-panel-motion" appear>
          <div
            ref="panel"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            :aria-describedby="descriptionId"
            tabindex="-1"
            class="dialog-panel max-w-[36rem]"
            @keydown.esc.stop.prevent="emit('close')"
          >
            <div class="dialog-header">
              <div class="min-w-0">
                <h2 :id="titleId" class="dialog-title">当前会话 MCP 诊断</h2>
                <p :id="descriptionId" class="dialog-subtitle">状态数据仅来自当前运行会话的 /mcp 输出；没有会话时不会在后台探测。</p>
              </div>
              <button type="button" class="dialog-close-button" aria-label="关闭诊断" @click="emit('close')" />
            </div>

            <div class="dialog-body scroll-area">
              <dl class="mcp-diag-kv">
                <div><dt>绑定项目</dt><dd><code v-if="projectPath !== null" class="mcp-diag-mono">{{ projectPath }}</code><span v-else>—</span></dd></div>
                <div><dt>配置文件</dt><dd><code class="mcp-diag-mono">{{ configLine }}</code></dd></div>
              </dl>

              <p v-if="adapterConflict" role="status" class="status-notice status-notice-error">
                pi-mcp-adapter 接管了当前会话的 /mcp 命令，内置登录与重连不可用。请停用该扩展、启用内置 MCP 后重新加载会话。
              </p>
              <p v-if="statusPhase === 'error'" role="alert" class="status-notice status-notice-error">
                {{ statusError ?? '暂时无法读取当前会话状态。' }}
              </p>
              <p v-else-if="!sessionAvailable" role="status" class="status-notice status-notice-warn">
                当前没有运行中的会话。打开会话后，连接状态由它的 /mcp 报告。
              </p>

              <section class="mcp-diag-block" aria-label="最新 /mcp 状态回执">
                <div class="mcp-diag-head">
                  <h3 class="text-xs font-semibold">最新 /mcp 状态回执</h3>
                  <AppButton variant="compact" :disabled="busy || !sessionAvailable" @click="emit('refresh')">
                    {{ statusPhase === 'requesting' ? '正在读取…' : '刷新' }}
                  </AppButton>
                </div>
                <p v-if="incomplete" class="hint-text">存在无法解析的回试行，以下只是可识别的部分。</p>
                <pre v-if="rawLines.length" class="technical-detail-text mcp-diag-pre">{{ rawLines.join('\n') }}</pre>
                <p v-else class="hint-text">{{ statusPhase === 'requesting' ? '正在读取…' : '还没有状态回执。' }}</p>
              </section>

              <section v-if="pendingReload.length" class="mcp-diag-block" aria-label="待重载的服务器">
                <h3 class="text-xs font-semibold">待重载后生效</h3>
                <p class="hint-text">{{ pendingReload.join('、') }}</p>
              </section>
            </div>

            <div class="dialog-footer">
              <AppButton @click="emit('close')">关闭</AppButton>
              <AppButton
                v-if="sessionAvailable"
                variant="primary"
                :disabled="busy"
                @click="emit('reload')"
              >重载当前会话</AppButton>
              <AppButton v-else variant="primary" :disabled="busy || rows.length === 0" @click="emit('reload')">打开会话</AppButton>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mcp-diag-kv {
  display: grid;
  gap: 0.5rem;
  margin: 0;
}
.mcp-diag-kv > div {
  display: grid;
  gap: 0.125rem;
}
.mcp-diag-kv dt {
  color: var(--color-desk-muted);
  font-size: var(--text-2xs);
}
.mcp-diag-kv dd {
  margin: 0;
}
.mcp-diag-mono {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  overflow-wrap: anywhere;
}
.mcp-diag-block {
  display: grid;
  gap: 0.5rem;
}
.mcp-diag-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.mcp-diag-pre {
  max-height: none;
  margin: 0;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
}
</style>
