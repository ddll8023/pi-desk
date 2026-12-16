<!-- 供应商设置抽屉：在模型目录上方承载当前供应商的凭据与端点操作，写入仍由页面处理。 -->
<script setup lang="ts">
import { ref, useId } from 'vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'

const props = defineProps<{ readonly open: boolean; readonly name: string }>()
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()
useDialogFocus(() => props.open, panel, () => panel.value, { preventScroll: true })
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-overlay provider-settings-overlay" @click.self="emit('close')" @keydown.esc.stop.prevent="emit('close')">
      <section ref="panel" class="dialog-panel provider-settings-drawer" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1">
        <header class="dialog-header">
          <h2 :id="titleId" class="dialog-title">供应商设置 · {{ name }}</h2>
          <button type="button" class="dialog-close-button" aria-label="关闭供应商设置" @click="emit('close')" />
        </header>
        <div class="dialog-body scroll-area"><slot /></div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.provider-settings-overlay{justify-content:flex-end;padding:0}
.provider-settings-drawer{width:min(100%,32rem);height:100%;max-height:none;border-radius:0}
.dialog-title{min-width:0;overflow-wrap:anywhere}
</style>
