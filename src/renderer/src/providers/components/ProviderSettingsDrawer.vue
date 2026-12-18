<!-- 右侧抽屉壳：模型目录的供应商设置、供应商条目编辑与 MCP 服务器编辑共用，表单内容由调用方经默认插槽提供。
     这是全应用唯一的抽屉壳——三段式骨架（头部 / 可滚动主体 / 固定页脚），右对齐贴边、平移进入，
     焦点移入、Tab 循环、背景 inert 与关闭归还由 use-dialog-focus 统一提供。
     `subtitle` 是头部的一句话边界说明；页脚插槽不渲染时抽屉只有两段，供纯查看场景使用。
     关闭请求只发事件，保存期间的拦截与脏表单确认由调用方在自己那一层完成，不在壳里叠加第二层弹窗。 -->
<script setup lang="ts">
import { ref, useId } from 'vue'
import { useDialogFocus } from '../../ui/use-dialog-focus'

const props = withDefaults(defineProps<{
  readonly open: boolean
  readonly title: string
  readonly subtitle?: string | null
  /** 关闭按钮的可访问名称；各调用方按自己的场景给出。 */
  readonly closeLabel?: string
  /** 宽档：承载多字段长表单时用 48rem，默认 32rem。 */
  readonly wide?: boolean
}>(), {
  subtitle: null,
  closeLabel: '关闭',
  wide: false
})
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()
useDialogFocus(() => props.open, panel, () => panel.value, { preventScroll: true })
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div
        v-if="open"
        class="dialog-overlay settings-drawer-overlay"
        @click.self="emit('close')"
        @keydown.esc.stop.prevent="emit('close')"
      >
        <Transition name="settings-drawer-slide" appear>
          <section
            ref="panel"
            class="dialog-panel settings-drawer"
            :class="{ 'settings-drawer--wide': wide }"
            role="dialog"
            aria-modal="true"
            :aria-labelledby="titleId"
            tabindex="-1"
          >
            <header class="dialog-header">
              <div class="min-w-0">
                <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
                <p v-if="subtitle" class="dialog-subtitle">{{ subtitle }}</p>
              </div>
              <button type="button" class="dialog-close-button" :aria-label="closeLabel" @click="emit('close')" />
            </header>
            <div class="dialog-body scroll-area"><slot /></div>
            <div v-if="$slots.footer" class="dialog-footer"><slot name="footer" /></div>
          </section>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.settings-drawer-overlay {
  justify-content: flex-end;
  padding: 0;
}
.settings-drawer {
  width: min(100%, 32rem);
  height: 100%;
  max-height: none;
  border-color: var(--color-desk-line-strong);
  border-radius: 0;
}
.settings-drawer--wide {
  width: min(100%, 48rem);
}
.dialog-title {
  min-width: 0;
  overflow-wrap: anywhere;
}
/* 平移进入：只驱动 transform，长尾缓动让落位几乎不可察觉；退场由 dialog-fade 承担，不再重复位移。 */
@media (prefers-reduced-motion: no-preference) {
  .settings-drawer-slide-enter-active {
    transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
  }
  .settings-drawer-slide-enter-from {
    transform: translateX(100%);
  }
}
</style>
