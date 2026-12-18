<!-- 供应商条目编辑抽屉：承载 models.json 条目的新增与编辑，表单由 ProviderDefinitionSection 提供。
     抽屉壳（贴边、平移进入、焦点循环与背景 inert）复用 ProviderSettingsDrawer，本文件只负责
     放弃未保存改动的确认（在抽屉内完成，不叠加第二层弹窗）、保存期间的关闭拦截与页脚操作。
     确认视图与表单同层切换：表单始终挂载，避免「继续编辑」丢掉已填内容。 -->
<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useModelsConfigStore } from '../stores/models-config'
import AppButton from '../../ui/AppButton.vue'
import ProviderSettingsDrawer from './ProviderSettingsDrawer.vue'
import ProviderDefinitionSection from './ProviderDefinitionSection.vue'
const props = defineProps<{
  /** 弹层由父级常驻挂载，`open` 控制进入/退出与焦点、快捷键生命周期。 */
  readonly open: boolean
  /** 新建还是编辑既有条目；编辑时供应商 ID 被锁定。 */
  readonly mode: 'create' | 'edit'
  /** 供应商 ID；编辑时是既有条目的 ID，新建时是初始值。 */
  readonly providerId: string
  /** 条目的初始 JSON 文本；新建时由父级给出初始模板。 */
  readonly initialRawText: string
  /** 从供应商设置直接进入模型候选列表。 */
  readonly pullOnOpen?: boolean
  /** models.json 里已存在的供应商 ID；新建时用它拦下重名。 */
  readonly existingProviderIds: readonly string[]
}>()

const emit = defineEmits<{
  (event: 'saved', providerId: string): void
  (event: 'cancel'): void
}>()

const store = useModelsConfigStore()
const { busy, actionError } = storeToRefs(store)

const panel = ref<HTMLElement | null>(null)
const section = ref<InstanceType<typeof ProviderDefinitionSection> | null>(null)
/** 未保存确认视图：与表单同层切换，不产生第二层焦点陷阱。 */
const confirmingDiscard = ref(false)
let editorFocusBeforeDiscard: HTMLElement | null = null

const title = computed(() => {
  if (confirmingDiscard.value) return '放弃未保存的改动？'
  return props.mode === 'create' ? '新增供应商' : `编辑供应商 ${props.providerId}`
})

const subtitle = computed(() => (
  confirmingDiscard.value
    ? '关闭后这次编辑的内容不会写入 models.json。'
    : '保存后，此供应商的配置才会生效。'
))

const canSave = computed(() => section.value?.canSave === true)
const saveBlockReason = computed(() => section.value?.saveBlockReason ?? null)
const submitLabel = '保存供应商'

/** 有关闭请求时先确认未保存的改动；确认视图内按 Escape 回到编辑，不直接关闭。 */
function requestClose(): void {
  if (busy.value) return
  if (section.value?.dirty === true) {
    if (confirmingDiscard.value) return
    const active = document.activeElement
    editorFocusBeforeDiscard = active instanceof HTMLElement && panel.value?.contains(active) ? active : null
    confirmingDiscard.value = true
    void nextTick(() => panel.value?.querySelector<HTMLElement>('.dialog-footer button')?.focus({ preventScroll: true }))
    return
  }
  emit('cancel')
}

function continueEditing(): void {
  confirmingDiscard.value = false
  const target = editorFocusBeforeDiscard
  editorFocusBeforeDiscard = null
  void nextTick(() => {
    // 本地 ref 指向抽屉主体内部的容器；无历史焦点时回到主体内第一个可交互元素。
    if (target?.isConnected) target.focus()
    else panel.value?.querySelector<HTMLElement>('input, textarea, button:not([disabled])')?.focus({ preventScroll: true })
  })
}

function submit(): void {
  void section.value?.submit()
}

// 打开时重置确认视图并接管 Escape；关闭时解绑，避免同一页面多个实例重复响应。
watch(
  () => props.open,
  (open) => {
    if (open) {
      confirmingDiscard.value = false
      editorFocusBeforeDiscard = null
      return
    }
    editorFocusBeforeDiscard = null
  },
  { immediate: true }
)

onUnmounted(() => { editorFocusBeforeDiscard = null })
</script>

<template>
  <ProviderSettingsDrawer
    :open="props.open"
    :title="title"
    :subtitle="subtitle"
    close-label="关闭供应商编辑"
    wide
    @close="requestClose"
  >
    <div ref="panel" class="provider-editor-body">
      <p v-if="confirmingDiscard" class="provider-editor-confirmation" role="alert">
        这个条目的改动还没有保存；放弃后表单会回到上次读取到的内容。
      </p>
      <!-- 表单始终挂载：确认视图只是把它藏起来，避免「继续编辑」丢掉已填内容。 -->
      <div v-show="!confirmingDiscard">
        <ProviderDefinitionSection
          ref="section"
          :key="`${mode}-${providerId}`"
          :mode="mode"
          :provider-id="providerId"
          :initial-raw-text="initialRawText"
          :pull-on-open="pullOnOpen ?? false"
          :existing-provider-ids="existingProviderIds"
          @saved="emit('saved', $event)"
        />
      </div>
    </div>
    <template v-if="confirmingDiscard" #footer>
      <AppButton @click="continueEditing">继续编辑</AppButton>
      <AppButton variant="danger" @click="emit('cancel')">放弃改动</AppButton>
    </template>
    <template v-else #footer>
      <p v-if="actionError !== null" role="alert" class="mr-auto text-xs text-desk-danger">
        {{ actionError.message }}
      </p>
      <p v-else-if="saveBlockReason !== null" class="mr-auto hint-text">{{ saveBlockReason }}</p>
      <AppButton :disabled="busy" @click="requestClose">取消</AppButton>
      <AppButton variant="primary" :disabled="!canSave" @click="submit">
        {{ busy ? '正在保存…' : submitLabel }}
      </AppButton>
    </template>
  </ProviderSettingsDrawer>
</template>

<style scoped>
.provider-editor-body {
  display: grid;
  gap: 0.875rem;
}
.provider-editor-confirmation {
  max-width: 40rem;
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.6;
}
</style>
