/**
 * 会话级产物快照：把散落在多轮里的执行状态、计划、产物与来源抽出来，供画布右侧的常驻面板一次呈现。
 *
 * 数据来源只有两处：宿主按会话累计的 `SessionActivity`（文件、技能、扩展工具、MCP、按轮归组、会话级计划与来源，
 * 随检查点保存，恢复旧会话仍完整）与全量工具执行 `ToolExecution`（子智能体）。
 * 本模块不读磁盘、不发请求：计划、来源、产物排序都由宿主聚合好，这里只排序、给跳转锚点与拼展示文本，
 * 不从某一条回答或工具参数重新推导全局状态——按轮口径只留给左侧回合头。
 *
 * 每条可用条目都带跳转锚点：锚点是该条执行所属轮的用户消息 id，左侧消息区按同一 key 定位，
 * 因此从这里点一条就能回到产生它的那一轮。锚点缺失时条目仍展示，只是不可跳转。
 */
import type { SessionActivity, SessionTodoItem, ToolExecution } from '../../../shared/runtime/projection'
import type { ChatTurnView } from './chat-view'

/** 摘要与命令标签的截断长度：面板是窄栏，超出的部分不带进渲染。 */
const SUMMARY_CHARS = 160
const LABEL_CHARS = 56

/** 会话运行态的展示结论；失败与运行中互斥，优先按失败展示。 */
export interface SessionStatusView {
  readonly label: string
  readonly running: boolean
  readonly failed: boolean
  /** 最近一条回答的首段正文；没有正文时为 null，不拿标题冒充摘要。 */
  readonly summary: string | null
  /** 最近一次结束时刻；缺失时为 null，界面不编造时间。 */
  readonly updatedAt: number | null
}

/** 产物文件行：`writes` 是会话内修改次数，排序以最近写入轮次为主、同轮再按次数。 */
export interface SessionArtifactFile {
  readonly key: string
  readonly label: string
  readonly writes: number
}

export interface SessionSkillRow {
  readonly name: string
  readonly source: string
  readonly count: number
}

export interface SessionMcpRow {
  readonly key: string
  readonly server: string
  readonly tool: string
  readonly count: number
  readonly anchor: string | null
}

export interface SessionAgentRow {
  readonly taskId: string
  readonly label: string
  /** 悬浮提示用的完整目标：窄栏里的 label 会按 `LABEL_CHARS` 截断，这里保留未裁剪原文。 */
  readonly title: string
  readonly anchor: string | null
}

/** 扩展工具行：投影里没有「属于哪个扩展」的信息，只报工具名与次数。 */
export interface SessionPluginRow {
  readonly toolName: string
  readonly count: number
}

/** 来源行：页面有地址可点开，检索式只有文字。 */
export interface SessionSourceRow {
  readonly key: string
  readonly url: string | null
  readonly label: string
  readonly anchor: string | null
}

export interface SessionPlanView {
  /** 宿主保留的会话级计划：跨轮保留，最近一次 `todo_write` 替换。 */
  readonly items: readonly SessionTodoItem[]
  /** 提交该份计划的轮次条目 ID；取不到时为 null，界面不强行标轮次。 */
  readonly turnEntryId: string | null
}

export interface SessionArtifactsView {
  readonly status: SessionStatusView
  readonly plan: SessionPlanView
  readonly files: readonly SessionArtifactFile[]
  readonly skills: readonly SessionSkillRow[]
  readonly plugins: readonly SessionPluginRow[]
  readonly mcp: readonly SessionMcpRow[]
  readonly agents: readonly SessionAgentRow[]
  readonly sources: readonly SessionSourceRow[]
  /** 分组与摘要全空：面板据此不渲染。 */
  readonly empty: boolean
}

export interface SessionArtifactsInput {
  readonly activity: SessionActivity | null
  readonly turns: readonly ChatTurnView[]
  readonly tools: readonly ToolExecution[]
}

/** 取会话级快照；调用方在 computed 里使用，依赖未变化时自然不会重算。 */
export function sessionArtifactsOf(input: SessionArtifactsInput): SessionArtifactsView {
  const { activity, turns, tools } = input
  const anchors = buildToolAnchors(turns)
  const turnAnchors = buildTurnAnchors(turns)
  const turnOrder = buildTurnOrder(turns)

  const status = statusOf(turns, tools)
  const plan: SessionPlanView = {
    items: activity?.plan?.items ?? [],
    turnEntryId: activity?.plan?.turnEntryId ?? null
  }
  const files = filesOf(activity?.files ?? [], turnOrder)
  const skills: SessionSkillRow[] = (activity?.skills ?? [])
    .map(skill => ({ name: skill.name, source: skill.source, count: skill.count }))
    .sort((left, right) => right.count - left.count)
  const mcp = mcpOf(activity, anchors)
  const agents = agentsOf(tools, anchors)
  const plugins: SessionPluginRow[] = (activity?.plugins ?? [])
    .map(plugin => ({ toolName: plugin.toolName, count: plugin.count }))
    .sort((left, right) => right.count - left.count)
  const sources = sourcesOf(activity, turnAnchors)

  const empty = plan.items.length === 0 && files.length === 0 && skills.length === 0 && plugins.length === 0
    && mcp.length === 0 && agents.length === 0 && sources.length === 0 && status.summary === null

  return { status, plan, files, skills, plugins, mcp, agents, sources, empty }
}

/** 工具调用 → 所属轮的用户消息 id：跳转落点与对话导航的轮标识同一口径。 */
function buildToolAnchors(turns: readonly ChatTurnView[]): Map<string, string> {
  const anchors = new Map<string, string>()
  for (const turn of turns) {
    const user = turn.user
    if (user === null) continue
    for (const message of turn.responses) {
      for (const block of message.blocks) {
        if (block.kind === 'toolcall' && block.toolCallId !== null) anchors.set(block.toolCallId, user.id)
      }
    }
  }
  return anchors
}

/** 轮次条目 ID → 用户消息 id：宿主按轮归组的文件事实只给条目 ID。 */
function buildTurnAnchors(turns: readonly ChatTurnView[]): Map<string, string> {
  const anchors = new Map<string, string>()
  for (const turn of turns) {
    const user = turn.user
    if (user === null || user.entryId === null) continue
    anchors.set(user.entryId, user.id)
  }
  return anchors
}

/** 轮次条目 ID → 轮次先后序号：产物按真实写入的先后排序，不按写入次数猜。 */
function buildTurnOrder(turns: readonly ChatTurnView[]): Map<string, number> {
  const order = new Map<string, number>()
  turns.forEach((turn, index) => {
    const entryId = turn.user?.entryId ?? null
    if (entryId !== null) order.set(entryId, index)
  })
  return order
}

/** 运行态：只要有工具或回答仍在跑就算进行中；失败按最后一条回答的终止原因判定。 */
function statusOf(turns: readonly ChatTurnView[], tools: readonly ToolExecution[]): SessionStatusView {
  let summary: string | null = null
  let updatedAt: number | null = null
  let running = tools.some(tool => tool.phase === 'running')
  let failed = false

  const lastTurn = turns[turns.length - 1]
  if (lastTurn !== undefined) {
    for (const message of lastTurn.responses) {
      const ended = message.generation?.endedAt ?? null
      if (ended !== null) updatedAt = Math.max(updatedAt ?? 0, ended)
      if (message.generation?.phase === 'running') running = true
      if (message.role !== 'assistant') continue
      if (message.failure !== null || message.stopReason === 'error') failed = true
      const tail = lastParagraph(message)
      if (tail !== null) summary = tail
    }
  }

  const label = failed ? '已失败' : running ? '进行中' : turns.length === 0 ? '未开始' : '已完成'
  return { label, running, failed, summary, updatedAt }
}

/** 产物：最近写入的轮次靠前排，同轮按写入次数降序；只读过未写过的文件排到后面。 */
function filesOf(
  files: SessionActivity['files'],
  turnOrder: ReadonlyMap<string, number>
): SessionArtifactFile[] {
  const rank = (turn: string | null): number => (turn === null ? -1 : turnOrder.get(turn) ?? -1)
  return files
    .map(file => ({
      key: file.key,
      label: file.label,
      writes: file.writes,
      rank: rank(file.lastWriteTurn)
    }))
    .sort((left, right) => right.rank - left.rank || right.writes - left.writes
      || left.label.localeCompare(right.label, 'zh-Hans-CN'))
    .map(({ rank: _rank, ...file }) => file)
}

/** MCP：宿主已按服务器归并，界面按「server:tool」逐行展开。 */
function mcpOf(activity: SessionActivity | null, anchors: ReadonlyMap<string, string>): SessionMcpRow[] {
  const rows: SessionMcpRow[] = []
  for (const server of activity?.mcp ?? []) {
    for (const tool of server.tools) {
      rows.push({
        key: `${server.server}:${tool.name}`,
        server: server.server,
        tool: tool.name,
        count: tool.count,
        anchor: findMcpAnchor(anchors, server.server, tool.name)
      })
    }
  }
  return rows.sort((left, right) => right.count - left.count)
}

/** MCP 行的锚点：宿主累计计数不带调用身份，只能按「最近一次调用」回溯；缺失时不可跳转。 */
function findMcpAnchor(anchors: ReadonlyMap<string, string>, server: string, tool: string): string | null {
  const target = `mcp__${server}__${tool}`
  let anchor: string | null = null
  for (const [toolCallId, messageId] of anchors) {
    if (toolCallId === target) anchor = messageId
  }
  return anchor
}

/** 子智能体：同一 taskId 的重复快照只留一条，按出现顺序。 */
function agentsOf(tools: readonly ToolExecution[], anchors: ReadonlyMap<string, string>): SessionAgentRow[] {
  const rows: SessionAgentRow[] = []
  const seen = new Set<string>()
  for (const tool of tools) {
    for (const agent of tool.subAgents) {
      if (seen.has(agent.taskId)) continue
      seen.add(agent.taskId)
      // label 供窄栏单行显示，title 给悬浮提示；两者只差是否裁剪，不各自推导。
      const objective = agent.objective.replace(/\s+/g, ' ').trim()
      const visible = clip(objective, LABEL_CHARS)
      rows.push({
        taskId: agent.taskId,
        label: visible === '' ? agent.taskType : `${agent.taskType} · ${visible}`,
        title: objective === '' ? agent.taskType : `${agent.taskType} · ${objective}`,
        anchor: anchors.get(tool.toolCallId) ?? null
      })
    }
  }
  return rows
}

/** 来源：宿主已按地址或检索式去重并带上轮次，这里只映射跳转锚点。 */
function sourcesOf(activity: SessionActivity | null, turnAnchors: ReadonlyMap<string, string>): SessionSourceRow[] {
  return (activity?.sources ?? []).map(source => ({
    key: source.key,
    url: source.url,
    label: source.label,
    anchor: source.turnEntryId === null ? null : turnAnchors.get(source.turnEntryId) ?? null
  }))
}

/** 一条消息里最后一段非空正文（同一消息可能先工具后结论）。 */
function lastParagraph(message: ChatTurnView['responses'][number]): string | null {
  let result: string | null = null
  for (const block of message.blocks) {
    if (block.kind !== 'text') continue
    const text = firstParagraph(block.text)
    if (text !== null) result = text
  }
  return result
}

/** 首段正文：按空行切段，取第一段并压平换行，超长截断。 */
function firstParagraph(text: string): string | null {
  const trimmed = text.trim()
  if (trimmed === '') return null
  const paragraph = trimmed.split(/\n\s*\n/)[0] ?? trimmed
  return clip(paragraph.replace(/\s+/g, ' ').trim(), SUMMARY_CHARS)
}

function clip(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, limit)}…`
}
