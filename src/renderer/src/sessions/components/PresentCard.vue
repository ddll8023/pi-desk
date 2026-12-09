<!-- 会话内卡片：present_card 工具交付的载荷，按随包枚举渲染固定外壳（标题、字段、正文、文件清单、记忆候选、主次按钮）。
     卡片只是数据展示与动作转发：按钮按动作 ID 调既有业务通道（复制走剪贴板，记忆候选修订走 desktop:memory-save-candidates），
     不在渲染层拼装写入规则、不写文件；动作是否成立仍由主进程判定，失败原因就地显示。
     所在位置由 ChatMessageItem 定为独立展示行，宽度占满消息列：不做限宽居中，也不套进执行记录面板。
     交付汇总的文件段带行级「定位」：这是类型段的宿主固定行为、不进动作白名单，复用既有 desktop:project-entry-reveal
     通道；工作区目标由当前项目与运行实例推导，日志视图等没有绑定工作区时禁用并说明原因。
     记忆候选段同样是类型段的宿主固定行为：候选默认全选、可编辑（类型、标题、正文、规则键、状态）后再保存；
     保存前的编辑是确认面的一部分，已入库记录的编辑不在这里。 -->
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { MEMORY_CONTENT_MAX, MEMORY_RECORD_TYPES, MEMORY_RULE_KEY_MAX, MEMORY_TOPIC_MAX } from '../../../../shared/memory-api'
import type { MemoryRecordType, MemorySaveCandidate } from '../../../../shared/memory-api'
import type { PresentCardView } from '../../../../shared/present-card-view'
import type { WorkspaceTarget } from '../../../../shared/workspace-api'
import { copyText } from '../../ui/clipboard'
import { revealProjectEntry } from '../../editor/services/project-file'
import AppSelect from '../../ui/AppSelect.vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import { saveMemoryCandidates } from '../../memory/services/memory'
import { useProjectStore } from '../../projects/stores/project'
import { useRuntimeStore } from '../stores/runtime'
import { useSessionRunsStore } from '../stores/session-runs'

const props = defineProps<{
  /** 一份已通过跨进程契约校验的卡片；字段都是纯文本，界面不解析 Markdown。 */
  readonly card: PresentCardView
}>()

/** 展开正文时上报，让消息列表停止粘底；收起不上报。 */
const emit = defineEmits<{ userExpand: [] }>()

const runtimeStore = useRuntimeStore()
const sessionRunsStore = useSessionRunsStore()
const projectStore = useProjectStore()

/** 行级定位错误：路径 → 可展示原因；删除组定位已不存在的文件是常见失败，就地显示不弹窗。 */
const rowErrors = ref<Record<string, string>>({})
const revealingPath = ref<string | null>(null)

/** 主次动作共享一个终态：已保存或已复制后不再重复提交，失败可重试。 */
const phase = ref<'idle' | 'busy' | 'saved' | 'copied' | 'failed'>('idle')
const notice = ref('')
const errorText = ref('')

/** 候选保存成功条数；有值时说明这张卡片已经写库，勾选与编辑一并锁定。 */
const savedMemoryCount = ref<number | null>(null)

/**
 * 记忆候选的编辑副本：卡片上的条目标是已落库记录，编辑值只是待修订的草稿。
 * 勾选默认全选；替代链引用（supersede／source ID）不开放编辑，保存时按原候选透传给引擎校验。
 */
interface CandidateEdit {
  readonly index: number
  checked: boolean
  type: MemoryRecordType
  topic: string
  content: string
  ruleKey: string
  status: 'active' | 'resolved' | 'archived'
}

type MemoryCandidateStatus = CandidateEdit['status']

/** 记忆类型六档：候选浮层里按标识列出，标识本身就是确认面要看的文字。 */
const MEMORY_TYPE_GROUPS = [{ options: MEMORY_RECORD_TYPES.map(type => ({ value: type, label: type })) }]

/** 状态三档短标签：平铺成分段控制器，不再多一次展开点击。 */
const MEMORY_STATUS_OPTIONS = [
  { value: 'active', label: 'active' },
  { value: 'resolved', label: 'resolved' },
  { value: 'archived', label: 'archived' }
] as const

const candidateEdits = ref<readonly CandidateEdit[]>(
  (props.card.candidates ?? []).map((candidate, index) => toCandidateEdit(candidate, index))
)

function toCandidateEdit(candidate: MemorySaveCandidate, index: number): CandidateEdit {
  return {
    index,
    checked: true,
    type: candidate.type,
    topic: candidate.topic,
    content: candidate.content,
    ruleKey: candidate.rule_key ?? '',
    status: candidate.status ?? 'active'
  }
}

/** 规则类（decision／constraint）恒为 active 且需要规则键；其余类型在界面上显式选状态。 */
function isRuleType(type: MemoryRecordType): boolean {
  return type === 'decision' || type === 'constraint'
}

/** 单条是否可保存：只做形式校验（标题、正文、规则键非空），业务组合由引擎判定。 */
function candidateComplete(edit: CandidateEdit): boolean {
  if (edit.topic.trim() === '' || edit.content.trim() === '') return false
  return !(isRuleType(edit.type) && edit.ruleKey.trim() === '')
}

/** 编辑值与卡片初值是否一致：一致的条目已落库，不生成替代记录，只有真正改过的才进保存请求。 */
function candidateUnchanged(source: MemorySaveCandidate, edit: CandidateEdit): boolean {
  const sameStatus = isRuleType(edit.type) || (source.status ?? 'active') === edit.status
  return source.type === edit.type && source.topic === edit.topic.trim() && source.content === edit.content.trim()
    && (isRuleType(edit.type) ? (source.rule_key ?? '') === edit.ruleKey.trim() : true) && sameStatus
}

/** 勾选、形式完整且有改动的候选才会进保存请求；一条都不满足时保存按钮禁用（不改不写）。 */
const savableCandidates = computed<readonly MemorySaveCandidate[]>(() => candidateEdits.value
  .filter(edit => edit.checked && candidateComplete(edit))
  .filter(edit => {
    const source = props.card.candidates?.[edit.index]
    return source === undefined || !candidateUnchanged(source, edit)
  })
  .map(edit => {
    const source = props.card.candidates?.[edit.index]
    return {
      type: edit.type,
      topic: edit.topic.trim(),
      content: edit.content.trim(),
      ...(isRuleType(edit.type) ? { rule_key: edit.ruleKey.trim() } : {}),
      ...(!isRuleType(edit.type) ? { status: edit.status } : {}),
      ...(source?.source_record_ids === undefined ? {} : { source_record_ids: source.source_record_ids }),
      ...(source?.supersede_record_ids === undefined ? {} : { supersede_record_ids: source.supersede_record_ids }),
      ...(source?.supersession_reason === undefined ? {} : { supersession_reason: source.supersession_reason })
    }
  }))

const hasBody = computed(() => props.card.body !== null && props.card.body !== '')
const busy = computed(() => phase.value === 'busy')
/** 记忆候选保存：把改过的条目替代原记录；可保存集合为空（全不改或全不完整）时禁用。 */
const memorySaveDisabled = computed(() => busy.value || savedMemoryCount.value !== null || savableCandidates.value.length === 0)

const { view: runtimeView } = storeToRefs(runtimeStore)

/** 当前会话标识：运行态未就绪或未绑定会话时为 null（只看日志的视图也在这一列）。 */
const sessionId = computed(() => (
  runtimeView.value.phase === 'ready' ? runtimeView.value.snapshot.info?.sessionId ?? null : null
))

/**
 * 定位用的工作区目标：项目路径来自当前项目，工作区标识来自该会话绑定的运行实例。
 * 推导不出（日志视图、会话尚未建立、运行实例未带工作区）时定位按钮禁用并说明原因。
 */
const revealTarget = computed<WorkspaceTarget | null>(() => {
  const projectPath = projectStore.currentProject?.path ?? null
  const id = sessionId.value
  if (projectPath === null || id === null) return null
  const run = sessionRunsStore.runOfSession(projectPath, id)
  return run === null || run.workspaceId === null ? null : { projectPath, workspaceId: run.workspaceId }
})

/** 交付汇总的文件组：只渲染非空组，组序与交付语义一致（改动、删除、受影响）。 */
const fileGroups = computed(() => {
  const files = props.card.files
  if (files === null) return []
  return [
    { label: '改动', paths: files.changed },
    { label: '删除', paths: files.deleted },
    { label: '受影响', paths: files.affected }
  ].filter(group => group.paths.length > 0)
})

function onToggle(event: Event): void {
  const target = event.target
  if (target instanceof HTMLDetailsElement && target.open) emit('userExpand')
}

/** 复制内容：带文件段的卡片给文本化清单（组名 + 路径，附正文），带候选段的给候选清单，其余卡片维持只复制正文。 */
function copyContent(): string {
  const files = props.card.files
  if (files !== null) {
    const blocks: string[] = []
    const appendGroup = (label: string, paths: readonly string[]): void => {
      if (paths.length === 0) return
      blocks.push([`${label}：`, ...paths.map(path => `- ${path}`)].join('\n'))
    }
    appendGroup('改动', files.changed)
    appendGroup('删除', files.deleted)
    appendGroup('受影响', files.affected)
    if (props.card.body !== null && props.card.body !== '') blocks.push(props.card.body)
    return blocks.join('\n\n')
  }
  const candidates = props.card.candidates
  if (candidates !== null) {
    const blocks = candidates.map(candidate => `【${candidate.type}】${candidate.topic}\n${candidate.content}`)
    if (props.card.body !== null && props.card.body !== '') blocks.push(props.card.body)
    return blocks.join('\n\n')
  }
  return props.card.body ?? ''
}

async function copyBody(): Promise<void> {
  if (busy.value) return
  phase.value = 'busy'
  errorText.value = ''
  const copied = await copyText(copyContent())
  if (!copied) {
    phase.value = 'failed'
    errorText.value = '复制失败，请手动选中内容复制。'
    return
  }
  phase.value = 'copied'
  notice.value = props.card.files !== null
    ? '清单已复制到剪贴板。'
    : props.card.candidates !== null ? '候选清单已复制到剪贴板。' : '正文已复制到剪贴板。'
}

/**
 * 保存修订后的记忆候选：只转发真正改过的条目，归属与计划由主进程处理。
 * 未关联项目的会话传空路径，主进程按全局记忆落库并在回执里说明；没改过的条目由可保存集合滤掉，不生成替代链。
 */
async function saveCardCandidates(): Promise<void> {
  if (memorySaveDisabled.value) return
  phase.value = 'busy'
  errorText.value = ''
  notice.value = ''
  const projectPath = projectStore.currentProject?.path ?? ''
  const result = await saveMemoryCandidates({ projectPath, candidates: savableCandidates.value })
  if (!result.ok) {
    phase.value = 'failed'
    errorText.value = result.error.message
    return
  }
  savedMemoryCount.value = result.data.savedCount
  phase.value = 'saved'
  const globalNote = projectPath === '' ? '；未关联项目，已按全局记忆保存' : ''
  notice.value = `已更新 ${result.data.savedCount} 条记忆（原记录已由新版本替代）${globalNote}。`
}

/** 定位一行文件：复用既有「在文件管理器中显示」通道；路径是否可达由主进程解析判定。 */
async function revealFile(path: string): Promise<void> {
  if (revealingPath.value !== null) return
  const target = revealTarget.value
  if (target === null) {
    rowErrors.value = { ...rowErrors.value, [path]: '当前视图没有绑定工作区，无法定位。' }
    return
  }
  revealingPath.value = path
  const result = await revealProjectEntry(path, target)
  revealingPath.value = null
  if (!result.ok) {
    rowErrors.value = { ...rowErrors.value, [path]: result.error.message }
    return
  }
  // 成功后清掉该行的旧错误；其余行保留各自的状态。
  const rest = { ...rowErrors.value }
  delete rest[path]
  rowErrors.value = rest
}

function runAction(id: PresentCardView['primaryAction']['id']): void {
  if (id === 'memory.save') {
    void saveCardCandidates()
    return
  }
  void copyBody()
}

function actionDisabled(id: PresentCardView['primaryAction']['id']): boolean {
  if (id === 'memory.save') return memorySaveDisabled.value
  return busy.value
}
</script>

<template>
  <section class="present-card" :aria-label="`卡片：${card.title}`">
    <header class="present-card-head">
      <h3 class="present-card-title">{{ card.title }}</h3>
      <p v-if="card.subtitle !== null" class="present-card-subtitle">{{ card.subtitle }}</p>
    </header>

    <div class="present-card-content">
      <dl v-if="card.fields.length > 0" class="present-card-fields">
        <div v-for="field in card.fields" :key="field.label" class="present-card-field">
          <dt>{{ field.label }}</dt>
          <dd>{{ field.value }}</dd>
        </div>
      </dl>

      <div v-if="fileGroups.length > 0" class="present-card-files">
        <section v-for="group in fileGroups" :key="group.label" class="present-card-file-group">
          <h4 class="present-card-file-group-title">{{ group.label }}（{{ group.paths.length }}）</h4>
          <ul class="present-card-file-list">
            <li v-for="path in group.paths" :key="path" class="present-card-file-row">
              <div class="present-card-file-line">
                <code class="present-card-file-path" :title="path">{{ path }}</code>
                <button
                  type="button"
                  class="present-card-file-reveal"
                  :disabled="revealingPath !== null || revealTarget === null"
                  :title="revealTarget === null ? '当前视图没有绑定工作区，无法定位。' : undefined"
                  :aria-label="`在文件管理器中定位 ${path}`"
                  @click="revealFile(path)"
                >定位</button>
              </div>
              <p v-if="rowErrors[path]" class="present-card-file-error" role="alert">{{ rowErrors[path] }}</p>
            </li>
          </ul>
        </section>
      </div>

      <!-- 记忆候选段：卡片上的条目标是已落库记录。勾选与编辑只是修订草稿，
           保存时只提交真正改过的条目并替代原记录；写库后（savedMemoryCount 有值）全部控件锁定。 -->
      <div v-if="candidateEdits.length > 0" class="present-card-candidates">
        <p class="present-card-candidates-title">已保存记忆（{{ candidateEdits.length }} 条{{ savableCandidates.length > 0 ? `，${savableCandidates.length} 条待更新` : '' }}）</p>
        <p class="present-card-candidates-note">下面内容已经写入记忆库；改完点保存会用新版本替代原记录，不改不用点。</p>
        <div
          v-for="edit in candidateEdits"
          :key="edit.index"
          class="present-card-candidate"
          :class="{ 'is-incomplete': !candidateComplete(edit) }"
        >
          <div class="present-card-candidate-head">
            <button
              type="button"
              role="checkbox"
              class="present-card-candidate-check"
              :aria-checked="edit.checked"
              :disabled="busy || savedMemoryCount !== null"
              :aria-label="`更新候选 ${edit.index + 1}`"
              @click="edit.checked = !edit.checked"
            >
              <span class="check-mark" :class="{ 'is-on': edit.checked }" aria-hidden="true">
                <svg v-if="edit.checked" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 4.9 8.8 9.5 3.6" /></svg>
              </span>
            </button>
            <AppSelect
              :id="`present-card-candidate-type-${edit.index}`"
              class="present-card-candidate-type"
              :label="`候选 ${edit.index + 1} 的记忆类型`"
              :groups="MEMORY_TYPE_GROUPS"
              :model-value="edit.type"
              :disabled="busy || savedMemoryCount !== null"
              @update:model-value="edit.type = $event as MemoryRecordType"
            />
            <input
              v-if="isRuleType(edit.type)"
              v-model="edit.ruleKey"
              type="text"
              class="text-control-inline present-card-candidate-rulekey"
              placeholder="规则键（如 chat.present-card-mechanism）"
              :maxlength="MEMORY_RULE_KEY_MAX"
              :disabled="busy || savedMemoryCount !== null"
              :aria-label="`候选 ${edit.index + 1} 的规则键`"
            />
          </div>
          <input
            v-model="edit.topic"
            type="text"
            class="text-control-inline present-card-candidate-topic"
            :maxlength="MEMORY_TOPIC_MAX"
            :disabled="busy || savedMemoryCount !== null"
            :aria-label="`候选 ${edit.index + 1} 的标题`"
          />
          <textarea
            v-model="edit.content"
            class="text-control-inline present-card-candidate-content"
            :maxlength="MEMORY_CONTENT_MAX"
            rows="3"
            :disabled="busy || savedMemoryCount !== null"
            :aria-label="`候选 ${edit.index + 1} 的正文`"
          ></textarea>
          <div v-if="!isRuleType(edit.type)" class="present-card-candidate-status">
            <span class="present-card-candidate-status-label">状态</span>
            <AppSegmented
              :id="`present-card-candidate-status-${edit.index}`"
              class="present-card-candidate-status-select"
              :label="`候选 ${edit.index + 1} 的状态`"
              :options="MEMORY_STATUS_OPTIONS"
              :model-value="edit.status"
              :disabled="busy || savedMemoryCount !== null"
              @update:model-value="edit.status = $event as MemoryCandidateStatus"
            />
            <span v-if="edit.type === 'progress' && edit.status === 'active'" class="present-card-candidate-hint">
              active 的 progress 不能含提交号或改动行数，否则保存会被拒绝。
            </span>
          </div>
          <p v-if="!candidateComplete(edit)" class="present-card-file-error" role="alert">
            这条缺少{{ isRuleType(edit.type) && edit.ruleKey.trim() === '' ? '标题、正文或规则键' : '标题或正文' }}，不会包含在保存里。
          </p>
        </div>
      </div>

      <details v-if="hasBody" class="present-card-body" @toggle="onToggle">
        <summary>查看正文</summary>
        <pre class="present-card-body-text">{{ card.body }}</pre>
      </details>
    </div>

    <div class="present-card-actions">
      <button
        type="button"
        class="present-card-button is-primary"
        :disabled="actionDisabled(card.primaryAction.id)"
        @click="runAction(card.primaryAction.id)"
      >{{ phase === 'busy' ? '处理中…' : card.primaryAction.label }}</button>
      <button
        v-if="card.secondaryAction !== null"
        type="button"
        class="present-card-button"
        :disabled="actionDisabled(card.secondaryAction.id)"
        @click="runAction(card.secondaryAction.id)"
      >{{ card.secondaryAction.label }}</button>
    </div>

    <p v-if="notice !== ''" class="present-card-notice" role="status">{{ notice }}</p>
    <p v-if="errorText !== ''" class="present-card-error" role="alert">{{ errorText }}</p>
  </section>
</template>

<style scoped>
/* 外壳固定：场景只换标题、字段、正文、能力段与按钮文案，视觉与留白不随场景分叉。
   位置与宽度由消息列决定：卡片是成果，占满整列，不靠限宽居中。 */
.present-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-md);
  background: var(--color-desk-surface);
}
.present-card-head {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  padding: 0.625rem 0.875rem;
  border-bottom: 1px solid var(--color-desk-line);
  background: var(--color-desk-panel);
}
.present-card-title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-desk-ink);
}
.present-card-subtitle {
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.5;
  color: var(--color-desk-muted);
}
.present-card-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
}
.present-card-fields {
  display: grid;
  grid-template-columns: 5.5rem minmax(0, 1fr);
  column-gap: 0.75rem;
  row-gap: 0.375rem;
  margin: 0;
  font-size: var(--text-xs);
}
/* 行包装盒不参与布局，让 dt / dd 直接对齐到两列网格。 */
.present-card-field {
  display: contents;
}
.present-card-field dt {
  color: var(--color-desk-muted);
  line-height: 1.6;
}
.present-card-field dd {
  margin: 0;
  color: var(--color-desk-ink);
  line-height: 1.6;
  overflow-wrap: anywhere;
}
/* 文件段只保留交付清单本身：组间一条分隔线，行内路径截断展示、全文进 title。 */
/* 文件段与能力段同一面板基调；组间一条分隔线，行内路径截断展示、全文进 title。 */
.present-card-files {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.625rem;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-panel);
}
.present-card-file-group + .present-card-file-group {
  padding-top: 0.625rem;
  border-top: 1px solid var(--color-desk-line);
}
.present-card-file-group-title {
  margin: 0 0 0.25rem;
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-desk-ink);
}
.present-card-file-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.present-card-file-row + .present-card-file-row {
  margin-top: 0.25rem;
}
.present-card-file-line {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.present-card-file-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  line-height: 1.6;
  color: var(--color-desk-ink);
}
.present-card-file-reveal {
  flex: none;
  min-height: 1.5rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: transparent;
  color: var(--color-desk-ink);
  font: inherit;
  font-size: var(--text-2xs);
  line-height: 1.4;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.present-card-file-reveal:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.present-card-file-reveal:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 2px;
}
.present-card-file-error {
  margin: 0.125rem 0 0;
  font-size: var(--text-2xs);
  line-height: 1.5;
  color: var(--color-desk-danger);
  overflow-wrap: anywhere;
}
.present-card-body {
  font-size: var(--text-xs);
  color: var(--color-desk-muted);
}
/* 记忆候选段：与文件段同一面板基调；条目内是可编辑表单，勾选与编辑在写库后锁定。 */
.present-card-candidates {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.625rem;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-panel);
}
.present-card-candidates-title {
  margin: 0;
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-desk-ink);
}
.present-card-candidates-note {
  margin: 0;
  font-size: var(--text-2xs);
  line-height: 1.5;
  color: var(--color-desk-muted);
}
.present-card-candidate + .present-card-candidate {
  padding-top: 0.5rem;
  border-top: 1px solid var(--color-desk-line);
}
.present-card-candidate {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
.present-card-candidate.is-incomplete {
  border-left: 2px solid var(--color-desk-danger);
  padding-left: 0.5rem;
}
.present-card-candidate-head {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.present-card-candidate-check {
  display: inline-flex;
  flex: none;
  align-items: center;
  margin: 0;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
}
.present-card-candidate-type {
  flex: none;
  width: 8.5rem;
}
/* 卡片内联区是紧凑表单：选择器触发键跟着卡片字段收窄到 24px 高，表面与状态仍由 .text-control 提供。 */
.present-card-candidate-head :deep(.app-select-trigger) {
  min-height: 1.5rem;
  padding-inline: 0.375rem;
  font-size: var(--text-2xs);
}
/* 状态是三档短标签，平铺后跟卡片字段同一行。 */
.present-card-candidate-status-select {
  flex: none;
}
.present-card-candidate-rulekey {
  flex: 1;
  min-width: 0;
  min-height: 1.5rem;
  padding: 0.125rem 0.375rem;
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  line-height: 1.4;
}
.present-card-candidate-topic {
  width: 100%;
  box-sizing: border-box;
  min-height: 1.5rem;
  padding: 0.125rem 0.375rem;
  font: inherit;
  font-size: var(--text-xs);
  line-height: 1.5;
}
.present-card-candidate-content {
  width: 100%;
  box-sizing: border-box;
  padding: 0.25rem 0.375rem;
  font: inherit;
  font-size: var(--text-xs);
  line-height: 1.6;
  resize: vertical;
  min-height: 3.5rem;
}
.present-card-candidate-topic:focus-visible,
.present-card-candidate-content:focus-visible,
.present-card-candidate-rulekey:focus-visible,
.present-card-candidate-check:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 1px;
}
.present-card-candidate-topic:disabled,
.present-card-candidate-content:disabled,
.present-card-candidate-rulekey:disabled,
.present-card-candidate-check:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.present-card-candidate-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--text-2xs);
  color: var(--color-desk-muted);
}
.present-card-candidate-status-label {
  flex: none;
  color: var(--color-desk-muted);
}
.present-card-candidate-hint {
  font-size: var(--text-2xs);
  color: var(--color-desk-muted);
  overflow-wrap: anywhere;
}
.present-card-body summary {
  cursor: pointer;
  color: var(--color-desk-ink);
  list-style: none;
}
.present-card-body summary::-webkit-details-marker {
  display: none;
}
.present-card-body summary::before {
  content: '▸';
  margin-right: 0.375rem;
}
.present-card-body[open] summary::before {
  content: '▾';
}
.present-card-body-text {
  margin: 0.375rem 0 0;
  padding: 0.5rem 0.625rem;
  max-height: 20rem;
  overflow: auto;
  border-radius: var(--radius-desk-sm);
  background: var(--color-desk-panel);
  color: var(--color-desk-ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.present-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.625rem 0.875rem;
  border-top: 1px solid var(--color-desk-line);
}
.present-card-button {
  min-height: 1.75rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--color-desk-line);
  border-radius: var(--radius-desk-sm);
  background: transparent;
  color: var(--color-desk-ink);
  font: inherit;
  font-size: var(--text-xs);
  line-height: 1.4;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.present-card-button.is-primary {
  border-color: var(--color-desk-accent);
  background: var(--color-desk-accent);
  color: var(--color-desk-surface);
}
.present-card-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.present-card-button:focus-visible {
  outline: 2px solid var(--color-desk-accent);
  outline-offset: 2px;
}
.present-card-notice {
  margin: 0;
  padding: 0 0.875rem 0.625rem;
  font-size: var(--text-xs);
  color: var(--color-desk-muted);
}
.present-card-error {
  margin: 0;
  padding: 0 0.875rem 0.625rem;
  font-size: var(--text-xs);
  color: var(--color-desk-danger);
}
/* 窄容器下字段改为纵向堆叠，标签与值不抢固定列宽。 */
@media (max-width: 640px) {
  .present-card-fields {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.125rem;
  }
  .present-card-field dd {
    margin-bottom: 0.375rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .present-card-button,
  .present-card-file-reveal {
    transition: none;
  }
}
</style>
