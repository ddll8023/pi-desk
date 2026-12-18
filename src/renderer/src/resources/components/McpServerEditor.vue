<!-- MCP 服务器编辑抽屉：承载全局条目的编辑，右侧滑出、保留左侧双栏工作区的上下文。
     表单体复用 McpServerForm；本文件只负责草稿快照与脏检查、放弃确认（在抽屉内完成，不叠加第二层弹窗）、
     保存期间的关闭拦截，以及保存后不自动重载——待重载状态由 Store 标记，右栏吸顶横幅提示。
     项目级条目或认证无法安全回写的条目不会走到这里（入口已按展示模型禁用）；被项目覆盖的全局条目仍可编辑。 -->
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import ProviderSettingsDrawer from '../../providers/components/ProviderSettingsDrawer.vue'
import McpServerForm from './McpServerForm.vue'
import { useResourceStore, type McpServerRow } from '../stores/resource'
import { fromServer, toRequest, type Draft, type Issue, type Scene } from '../services/mcp-server-form'

const props = defineProps<{ readonly open: boolean; readonly row: McpServerRow | null }>()
const emit = defineEmits<{ close: []; saved: [name: string] }>()

const store = useResourceStore()
const form = ref<InstanceType<typeof McpServerForm> | null>(null)
const draft = ref<Draft | null>(null)
const baseline = ref('')
const saving = ref(false)
const discard = ref(false)

/** 每次打开按当前行重建草稿与基线；行数据在抽屉打开期间可能被列表刷新替换，这里只认打开时那份。 */
watch(() => props.open, (open) => {
  if (!open || props.row === null) { draft.value = null; return }
  const next = reactive(fromServer(props.row)) as Draft
  draft.value = next
  baseline.value = JSON.stringify(next)
  saving.value = false
  discard.value = false
}, { immediate: true })

const dirty = computed(() => draft.value !== null && JSON.stringify(draft.value) !== baseline.value)
const blocked = computed(() => saving.value || store.mcpMutateAction !== null || store.mcpActionBusy
  || store.mcpCommandView.phase === 'uncertain')
const title = computed(() => discard.value ? '放弃未保存的修改？' : `编辑 ${props.row?.name ?? ''}`)
const subtitle = computed(() => discard.value
  ? '关闭后这次修改不会写入 mcp.json；已导入的配置不会撤销。'
  : '只写全局 mcp.json 里的这一个条目；保存后需重新加载会话才生效。')

function requestClose(): void {
  if (blocked.value) return
  if (discard.value) { discard.value = false; return }
  if (dirty.value) { discard.value = true; return }
  emit('close')
}
function discardChanges(): void {
  discard.value = false
  emit('close')
}

async function fail(issue: Issue): Promise<void> {
  await form.value?.focusIssue(issue)
}

async function save(): Promise<void> {
  const current = draft.value
  if (blocked.value || current === null || props.row === null) return
  const request = toRequest(current)
  if ('field' in request) return fail(request)
  saving.value = true
  try {
    const ok = await store.submitMcpServer({ ...request, createOnly: false })
    if (ok) emit('saved', props.row.name)
    else await fail({ field: '', message: store.mcpMutateError?.message ?? '写入失败，请重试。' })
  } finally {
    saving.value = false
  }
}

/** 名称在编辑时锁定；传输方式沿用条目自己的，不提供切换。 */
function switchScene(next: Scene): void { if (draft.value !== null) draft.value.scene = next }
</script>

<template>
  <ProviderSettingsDrawer
    :open="open && draft !== null"
    :title="title"
    :subtitle="subtitle"
    close-label="关闭编辑"
    wide
    @close="requestClose"
  >
    <p v-if="discard" role="alert" class="hint-text">这个条目的修改还没有保存。</p>
    <div v-show="!discard && draft !== null">
      <McpServerForm
        ref="form"
        :draft="draft!"
        lock-name
        :allow-transport-switch="false"
        @update:scene="switchScene"
      />
    </div>
    <template #footer>
      <template v-if="discard">
        <AppButton @click="discard = false">继续编辑</AppButton>
        <AppButton variant="danger" @click="discardChanges">放弃修改</AppButton>
      </template>
      <template v-else>
        <AppButton :disabled="blocked" @click="requestClose">取消</AppButton>
        <AppButton variant="primary" :disabled="blocked" @click="save">{{ saving ? '正在保存…' : '保存更改' }}</AppButton>
      </template>
    </template>
  </ProviderSettingsDrawer>
</template>
