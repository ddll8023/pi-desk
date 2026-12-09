/**
 * 会话内卡片工具：模型提交一份结构化卡片载荷，由渲染层按随包枚举渲染固定外壳。
 *
 * 模型只能选卡片类型与动作白名单里的 ID，不能描述布局、样式或可执行内容；载荷在这里先过
 * 一遍共享契约的解析器，形状或枚举不符就直接拒绝，不产出半成品卡片。工具只负责递交，
 * 不写盘也不改清单——按钮的落点由渲染层转发到既有业务通道（如 `desktop:memory-save-candidates`）。
 *
 * 交给模型的只有一句结论，正文与字段只放进 `details.card` 供界面展示，
 * 因此长正文不会在上下文里重复出现（边界见 docs/modules/sessions-chat.md）。
 *
 * 记忆候选卡片是「已落库记录的展示面」：模型先用 memory_save 直接提交，再按回执里的
 * new_record_ids 发卡片，候选把这些 ID 作为 supersede 目标，用户在卡片上改完保存就只是
 * 一条替代链，而不是第二次新增。缺少替代目标的候选在装配期即被拒绝，写入路径只有一条。
 *
 * 记忆插件停用时本工具也随之拒绝 memory.candidates：卡片按钮写记忆走的是主进程通道，
 * 放开它等于给裁剪留出第二条写入路径。
 */
import { Type } from '@earendil-works/pi-ai'
import type { ExtensionFactory } from '@earendil-works/pi-coding-agent'
import { MEMORY_RECORD_TYPES } from '../shared/memory-api'
import {
  PRESENT_CARD_ACTIONS, PRESENT_CARD_LIMITS, parsePresentCardView
} from '../shared/present-card-view'
import type { PresentCardActionId, PresentCardType, PresentCardView } from '../shared/present-card-view'
import type { MemorySaveCandidate } from '../shared/memory-api'

const TOOL_NAME = 'present_card'

/** 引擎引用名单的参数形状：真实记录 ID，一次最多 50 条。 */
/** 记录标识的形状；候选来源与替代目标共用同一份，避免两处正则漂移。 */
const RECORD_ID_PATTERN = '^m_[0-9A-HJKMNP-TV-Z]{26}$'
const CANDIDATE_IDS = Type.Array(Type.String({ pattern: RECORD_ID_PATTERN }), { maxItems: 50 })

/** 可选记录 ID 列表：`Type.Optional` 只接受一个参数，描述必须写在数组 schema 上。 */
function optionalCandidateIds(description: string) {
  return Type.Optional(Type.Array(Type.String({ pattern: RECORD_ID_PATTERN }), { maxItems: 50, description }))
}

/** 一次工具调用的参数形状；与注册时给模型的 schema 一一对应。 */
interface CardParams {
  readonly card_type: PresentCardType
  readonly title: string
  readonly subtitle?: string
  readonly fields?: readonly { readonly label: string; readonly value: string }[]
  readonly body?: string
  /** 交付汇总文件段：三组项目内相对路径；只用于 session.summary，其余类型带这些参数直接拒绝。 */
  readonly changed_files?: readonly string[]
  readonly deleted_files?: readonly string[]
  readonly affected_files?: readonly string[]
  /** 记忆候选段：已写入记录的清单；只用于 memory.candidates，每条以 supersede 目标指回刚保存的记录。 */
  readonly candidates?: readonly MemorySaveCandidate[]
  readonly primary_action_id: PresentCardActionId
  readonly primary_action_label: string
  readonly secondary_action_id?: PresentCardActionId
  readonly secondary_action_label?: string
}

/**
 * 由参数组装卡片并复用共享解析器校验；返回字符串表示拒绝原因。
 * 交付汇总要求至少一个文件且按钮只允许复制：它是只读卡片，没有写入落点可绑定。
 * 记忆候选要求至少一条候选、每条都带 supersede 目标且主按钮只能保存：卡片只展示已写入的记录，
 * 用户在卡片上改完保存即替代原记录，缺目标的候选等于走第二次新增，因此直接拒绝。
 */
function buildCard(params: CardParams, memoryEnabled: boolean): PresentCardView | string {
  const subtitle = params.subtitle?.trim() === '' ? undefined : params.subtitle
  const body = params.body?.trim() === '' ? undefined : params.body
  // 记忆插件停用时，卡片按钮不能再当成绕过裁剪的写入路径。
  if (params.card_type === 'memory.candidates' && !memoryEnabled) {
    return '「记忆」插件已停用：本会话没有记忆工具，也没有写入通道，不用提交记忆候选卡片。需要保存记忆时提示用户先在设置页启用插件。'
  }
  if (params.card_type === 'session.summary') {
    const fileCount = (params.changed_files ?? []).length + (params.deleted_files ?? []).length
      + (params.affected_files ?? []).length
    if (fileCount === 0) return '交付汇总卡片至少要给一个文件；没有文件产出时不要用卡片，直接用文本说明。'
    if (params.primary_action_id !== 'copy.text'
      || (params.secondary_action_id !== undefined && params.secondary_action_id !== 'copy.text')) {
      return '交付汇总卡片是只读的，主次按钮只能用 copy.text。'
    }
  }
  if (params.card_type === 'memory.candidates') {
    if ((params.candidates ?? []).length === 0) {
      return '记忆候选卡片至少要给一条候选；没有值得保存的内容时不要用卡片，直接用文本说明。'
    }
    if (params.primary_action_id !== 'memory.save'
      || (params.secondary_action_id !== undefined && params.secondary_action_id !== 'copy.text')) {
      return '记忆候选卡片的主按钮只能是保存（memory.save），次按钮只能是复制（copy.text）。'
    }
    // 未写入就上卡片等于退回「先确认再保存」的旧路径，与卡片现在的展示语义冲突，必须拦下。
    const missingTarget = (params.candidates ?? []).some(candidate => candidate.supersede_record_ids === undefined
      || candidate.supersede_record_ids.length === 0)
    if (missingTarget) {
      return '记忆候选卡片只展示已经写入的记录：先用 memory_save 保存，再把回执里的 new_record_ids 填进对应候选的'
        + ' supersede_record_ids（并给出 supersession_reason），卡片上的保存才是修订而不是第二次新增。'
    }
  } else if (params.candidates !== undefined) {
    return '候选清单参数只用于 memory.candidates（记忆候选）卡片。'
  }
  if (params.secondary_action_id !== undefined && params.secondary_action_label === undefined) {
    return '给了次要动作 ID 时也要给次要动作文案。'
  }
  const candidate = {
    cardType: params.card_type,
    title: params.title,
    subtitle: subtitle ?? null,
    fields: params.fields ?? [],
    body: body ?? null,
    files: params.changed_files === undefined && params.deleted_files === undefined && params.affected_files === undefined
      ? null
      : {
          changed: params.changed_files ?? [],
          deleted: params.deleted_files ?? [],
          affected: params.affected_files ?? []
        },
    candidates: params.candidates === undefined ? null : params.candidates,
    primaryAction: { id: params.primary_action_id, label: params.primary_action_label },
    secondaryAction: params.secondary_action_id === undefined
      ? null
      : {
          id: params.secondary_action_id,
          label: params.secondary_action_label ?? ''
        }
  }
  const parsed = parsePresentCardView(candidate)
  if (parsed === null) {
    return '载荷不符合卡片契约：检查类型与动作 ID 是否在枚举内、主次动作是否重复、文件路径写法与候选条目是否合规，以及各字段是否超长。'
  }
  return parsed
}

/** 工具结果：文本只给一句结论，卡片数据只走 `details.card`。 */
function result(text: string, card: PresentCardView | null): {
  content: Array<{ type: 'text'; text: string }>
  details: { card: PresentCardView | null }
} {
  return { content: [{ type: 'text', text }], details: { card } }
}

/**
 * 卡片工具工厂：无外部依赖，装配时直接注册。
 *
 * `memoryEnabled` 只用于记忆候选的类型级门控：记忆插件停用时没有写入通道，
 * 交付汇总卡片与它无关。
 */
export function createPresentCardExtension(memoryEnabled: boolean): ExtensionFactory {
  return pi => {
    pi.registerTool({
      name: TOOL_NAME,
      label: '会话内卡片',
      description: '把需要用户点一下才落地或需要一键操作的成果做成一张固定外壳卡片：只提交卡片类型、纯文本字段与动作 ID，界面按随包枚举渲染，不接受布局与样式描述。'
        + '卡片上的按钮由产品已登记的动作执行：交付汇总是只读文件清单（复制与逐行定位）'
        + (memoryEnabled ? '，记忆候选展示本轮已写入的记忆并允许就地修订。' : '。'),
      promptSnippet: '把成果做成带按钮的卡片（复制或定位）',
      promptGuidelines: [
        '只在成果需要用户点一下才落地或需要一键操作时使用（会话交付汇总、记忆候选）：普通说明、进度汇报与追问继续用文本。',
        `card_type 目前有 session.summary（会话交付汇总）${memoryEnabled ? '与 memory.candidates（记忆候选）' : ''}。fields 只放需要展示的说明行，不放正文。`,
        'session.summary 用在一轮有文件产出之后：changed_files／deleted_files／affected_files 只给项目内相对路径（用 / 分隔，不用绝对路径，不写目录），三组至少一个文件；删除的文件照实提交，定位时会提示已不存在。',
        '交付汇总卡片是只读的：主次按钮只能用 copy.text；文件三组合计上限 40 条，超限整张卡片会被拒绝而不是截断。',
        ...(memoryEnabled ? [
          'memory.candidates 是已写入记录的展示面，不用做事前确认：本轮产出后续仍会用的结论、约束或未决状态时，先直接用 memory_save 提交（纯流水用 archived；用户明确认可的非显然做法与取舍同样保存，认可的理由写进 content），拿到回执里的 new_record_ids 之后，再用卡片把这些记录逐条展示给用户事后修改。candidates 每条给 type、topic（单行标题）与 content，规则类（decision／constraint）必须带 rule_key，progress 必须显式 status（active 只表示仍待推进的未决状态）；每条还必须带 supersede_record_ids＝回执里对应的 new_record_id 与 supersession_reason（如「用户在卡片上修订本轮保存的记录」），缺替代目标的候选会被整张拒绝。',
          '卡片的 title 写成「已保存的记忆」这类陈述，主按钮文案写「保存修改」：用户什么都不做也不影响已写入的内容，只有改了才点。与库内完全重复的候选会被引擎拒绝、部分重复被跳过，所以保存前先确认这批内容确实值得留，不要把流水为凑卡片保存一遍。'
        ] : []),
        '动作只能取白名单 ID：copy.text 复制正文到剪贴板，memory.save 把卡片上改过的记录保存为对原记录的替代；不要按文案自行发明动作，也不要声称按钮会执行未登记的操作。',
        'body 不进入工具结果文本，长正文不受上下文成本影响，但仍受长度上限约束；超过上限整张卡片会被拒绝而不是截断。',
        '不要用它提交代码、命令、凭据或链接：卡片只承载纯文本与已登记动作。',
        '卡片放出去后等用户点击即可，不要再把同一份正文重复输出成对话文本。'
      ],
      exposure: 'model-only',
      parameters: Type.Object({
        card_type: Type.Union([
          Type.Literal('session.summary', { description: '会话交付汇总：只读文件清单，按钮只能复制' }),
          Type.Literal('memory.candidates', { description: '记忆候选：展示本轮已写入的记录，允许用户就地修订' })
        ], { description: '卡片类型；类型即场景契约，按成果选择' }),
        title: Type.String({ minLength: 1, maxLength: PRESENT_CARD_LIMITS.title,
          description: '卡片标题' }),
        subtitle: Type.Optional(Type.String({ maxLength: PRESENT_CARD_LIMITS.subtitle,
          description: '一句话说明' })),
        fields: Type.Optional(Type.Array(Type.Object({
          label: Type.String({ minLength: 1, maxLength: PRESENT_CARD_LIMITS.fieldLabel }),
          value: Type.String({ maxLength: PRESENT_CARD_LIMITS.fieldValue })
        }), { maxItems: PRESENT_CARD_LIMITS.fields, description: '字段行，只放说明，不放正文' })),
        body: Type.Optional(Type.String({ maxLength: PRESENT_CARD_LIMITS.body,
          description: '卡片正文；只在「查看正文」里展示，不进工具结果文本' })),
        changed_files: Type.Optional(Type.Array(Type.String({ maxLength: PRESENT_CARD_LIMITS.summaryPath }),
          { maxItems: PRESENT_CARD_LIMITS.summaryFiles,
            description: '本轮改动文件的相对路径；仅 session.summary 使用，`/` 分隔，不用绝对路径' })),
        deleted_files: Type.Optional(Type.Array(Type.String({ maxLength: PRESENT_CARD_LIMITS.summaryPath }),
          { maxItems: PRESENT_CARD_LIMITS.summaryFiles,
            description: '本轮删除文件的相对路径；仅 session.summary 使用，照实提交，定位时会提示已不存在' })),
        affected_files: Type.Optional(Type.Array(Type.String({ maxLength: PRESENT_CARD_LIMITS.summaryPath }),
          { maxItems: PRESENT_CARD_LIMITS.summaryFiles,
            description: '受本轮影响但未直接修改的文件相对路径；仅 session.summary 使用' })),
        candidates: Type.Optional(Type.Array(Type.Object({
          type: Type.Union(MEMORY_RECORD_TYPES.map(value => Type.Literal(value)),
            { description: '记忆类型；decision／constraint 是规则类，须带 rule_key' }),
          topic: Type.String({ minLength: 1, maxLength: 200, description: '候选标题，单行' }),
          content: Type.String({ minLength: 1, maxLength: 20_000, description: '候选正文' }),
          rule_key: Type.Optional(Type.String({ minLength: 1, maxLength: 200,
            description: '规则键；规则类（decision／constraint）必填' })),
          status: Type.Optional(Type.Union([Type.Literal('active'), Type.Literal('resolved'), Type.Literal('archived')],
            { description: '非规则类状态；progress 必须显式给出' })),
          source_record_ids: optionalCandidateIds('引用的来源记录 ID'),
          supersede_record_ids: optionalCandidateIds('本候选替代的有效规则记录 ID'),
          supersession_reason: Type.Optional(Type.String({ minLength: 1, maxLength: 2_000, description: '替代理由' }))
        }, { additionalProperties: false }),
          { maxItems: PRESENT_CARD_LIMITS.memoryCandidates,
            description: '已写入记录清单；仅 memory.candidates 使用，每条须带指向刚保存记录的 supersede_record_ids' })),
        primary_action_id: Type.Union(PRESENT_CARD_ACTIONS.map(action => Type.Literal(action)),
          { description: '主按钮动作 ID' }),
        primary_action_label: Type.String({ minLength: 1, maxLength: PRESENT_CARD_LIMITS.actionLabel,
          description: '主按钮文案' }),
        secondary_action_id: Type.Optional(Type.Union(PRESENT_CARD_ACTIONS.map(action => Type.Literal(action)),
          { description: '次按钮动作 ID；省略即没有次按钮' })),
        secondary_action_label: Type.Optional(Type.String({ maxLength: PRESENT_CARD_LIMITS.actionLabel,
          description: '次按钮文案；给了次按钮动作 ID 时必填' }))
      }, { additionalProperties: false }),
      async execute(_toolCallId, params) {
        const card = buildCard(params, memoryEnabled)
        if (typeof card === 'string') return result(`卡片未生成：${card}`, null)
        return result(`已在对话中放置卡片「${card.title}」；等用户点击卡片上的按钮，不要重复输出卡片正文。`, card)
      }
    })
  }
}
