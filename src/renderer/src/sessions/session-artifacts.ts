/**
 * 会话快照：结合运行快照、最新轮次和工具执行派生当前状态，按整个会话整理右侧索引。
 * 计划、文件读写记录、技能、扩展工具、MCP 与来源取自宿主累计的 `SessionActivity`，
 * 子智能体取自全量工具执行。这里负责文件分组、展示排序和同名路径区分，不读磁盘、不发请求。
 *
 * 子智能体、MCP 与检索记录有锚点时可定位到对应轮的用户消息；网页由内置浏览器打开。
 * 文件只作索引，不提供跳转。
 */
import type { SessionActivity, SessionTodoItem, ToolExecution } from '../../../shared/runtime/projection'
import type { ChatTurnView } from './chat-view'

/** 子智能体目标在窄栏中的展示长度。 */
const LABEL_CHARS = 56

/** 当前执行状态与动作，不摘录回答正文。 */
export interface SessionStatusView {
  readonly label: '进行中' | '已完成' | '已停止' | '已失败'
  readonly action: string | null
}

/** 文件索引行：读写次数按会话累计；写入过的文件只列入文件变更，同名时用目录后缀区分。 */
export interface SessionArtifactFile {
  readonly key: string
  readonly label: string
  readonly writes: number
  readonly reads: number
  readonly directory: string | null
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
  readonly changes: readonly SessionArtifactFile[]
  readonly reads: readonly SessionArtifactFile[]
  readonly skills: readonly SessionSkillRow[]
  readonly plugins: readonly SessionPluginRow[]
  readonly mcp: readonly SessionMcpRow[]
  readonly agents: readonly SessionAgentRow[]
  readonly sources: readonly SessionSourceRow[]
  /** 无当前轮次、运行活动与索引：面板据此不渲染。 */
  readonly empty: boolean
}

export interface SessionArtifactsInput {
  readonly streaming: boolean
  readonly compacting: boolean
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

  const status = statusOf(input)
  const plan: SessionPlanView = {
    items: activity?.plan?.items ?? [],
    turnEntryId: activity?.plan?.turnEntryId ?? null
  }
  const { changes, reads } = filesOf(activity?.files ?? [], turnOrder)
  const skills: SessionSkillRow[] = (activity?.skills ?? [])
    .map(skill => ({ name: skill.name, source: skill.source, count: skill.count }))
    .sort((left, right) => right.count - left.count)
  const mcp = mcpOf(activity, anchors)
  const agents = agentsOf(tools, anchors)
  const plugins: SessionPluginRow[] = (activity?.plugins ?? [])
    .map(plugin => ({ toolName: plugin.toolName, count: plugin.count }))
    .sort((left, right) => right.count - left.count)
  const sources = sourcesOf(activity, turnAnchors)

  const empty = plan.items.length === 0 && changes.length === 0 && reads.length === 0 && skills.length === 0 && plugins.length === 0
    && mcp.length === 0 && agents.length === 0 && sources.length === 0 && turns.length === 0 && status.label !== '进行中'

  return { status, plan, changes, reads, skills, plugins, mcp, agents, sources, empty }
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

/** 将轮次条目 ID 映射为序号，文件变更按最近写入轮次倒序，同轮按写入次数降序。 */
function buildTurnOrder(turns: readonly ChatTurnView[]): Map<string, number> {
  const order = new Map<string, number>()
  turns.forEach((turn, index) => {
    const entryId = turn.user?.entryId ?? null
    if (entryId !== null) order.set(entryId, index)
  })
  return order
}

/** 流式执行覆盖同轮重试前的错误；结束后只认最新助手消息，不让旧工具覆盖终态。 */
function statusOf({ turns, tools, streaming, compacting }: SessionArtifactsInput): SessionStatusView {
  const responses = turns.at(-1)?.responses ?? []
  const latest = [...responses].reverse().find(message => message.role === 'assistant')
  if (compacting) return { label: '进行中', action: '正在压缩上下文' }
  const tool = tools.find(item => item.phase === 'running' && latest?.blocks.some(block =>
    block.kind === 'toolcall' && block.toolCallId === item.toolCallId))
  if (streaming || latest?.generation?.phase === 'running' || (tool && latest?.stopReason === 'toolUse')) {
    return { label: '进行中', action: tool ? `正在执行 ${tool.toolName}` : '正在生成回答' }
  }
  if (latest?.stopReason === 'aborted') return { label: '已停止', action: null }
  if (latest?.failure != null || latest?.stopReason === 'error') return { label: '已失败', action: null }
  if (!latest || latest.generation?.phase === 'interrupted') return { label: '已停止', action: null }
  return { label: '已完成', action: null }
}

/** 同一文件只出现一次；同名时逐级补足能区分路径的最短目录后缀。 */
function filesOf(
  files: SessionActivity['files'],
  turnOrder: ReadonlyMap<string, number>
): Pick<SessionArtifactsView, 'changes' | 'reads'> {
  const rank = (turn: string | null): number => (turn === null ? -1 : turnOrder.get(turn) ?? -1)
  const paths = new Map<string, string[]>()
  const counts = new Map<string, number>()
  for (const file of files) {
    const parts = file.key.split(/[\\/]/)
    paths.set(file.key, parts)
    for (let i = parts.length - 1; i >= 0; i--) {
      const suffix = parts.slice(i).join('/')
      counts.set(suffix, (counts.get(suffix) ?? 0) + 1)
    }
  }
  const changes: SessionArtifactFile[] = []
  const reads: SessionArtifactFile[] = []
  for (const file of [...files].sort((a, b) => rank(b.lastWriteTurn) - rank(a.lastWriteTurn)
    || b.writes - a.writes || a.label.localeCompare(b.label, 'zh-Hans-CN'))) {
    const parts = paths.get(file.key) ?? [file.label]
    let start = parts.length - 1
    while (start > 0 && counts.get(parts.slice(start).join('/')) !== 1) start--
    const directory = start === parts.length - 1 ? null : parts.slice(start, -1).join('/') || '/'
    const row = { key: file.key, label: parts.at(-1) || file.label, directory, reads: file.reads, writes: file.writes }
    if (file.writes > 0) changes.push(row)
    else if (file.reads > 0) reads.push(row)
  }
  return { changes, reads }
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

function clip(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, limit)}…`
}
