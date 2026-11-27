/**
 * 一轮对话的产物视图：把「这条回答做了什么、产出了什么、查了什么」归拢成四组，
 * 供画布右侧的产物块直接渲染，正文不再重复统计同一份信息。
 *
 * 数据只有两处来源：本轮消息的块（用户消息里的技能块、工具执行的子智能体与参数摘要）与宿主按轮归组的
 * 写入事实（`SessionActivity.turns` 里与该轮同一 `turnEntryId` 的条目）。会话累计的
 * `activity.files/skills/mcp/plugins` 不参与——那是整段会话的统计，挂到某一轮上就是错的。
 *
 * 本模块是纯函数：不读磁盘、不发请求、不推测缺失字段；投影没给的就不展示。调用方在 computed 里使用，
 * 依赖未变化时自然不会重算，因此这里不再另建缓存层。
 */
import type { SessionTurnFiles, ToolExecution } from '../../../shared/runtime/projection'
import type { ChatMessageView } from './chat-view'
import { toolLocalName } from '../../../shared/tool-operation'

/** 子智能体行：任务模式加目标摘要，够识别这是哪项工作即可。 */
export interface RoundAgent {
  readonly taskId: string
  readonly label: string
}

/** 技能行：只给名称，调用次数不进产物块。 */
export interface RoundSkill {
  readonly name: string
}

/** MCP 行：服务器与工具拆开，界面按「server:tool」拼一行。 */
export interface RoundMcp {
  readonly server: string
  readonly tool: string
}

/** 产出文件行：`key` 是项目内相对路径，点击直接交给编辑器打开。 */
export interface RoundArtifact {
  readonly key: string
  readonly label: string
}

/** 网页查阅行：页面地址或检索式。检索式没有地址，不拼成假链接也不可点。 */
export interface RoundLink {
  /** 去重与渲染用的稳定键：页面用地址，检索用检索式。 */
  readonly key: string
  /** 页面地址；检索记录为 null。 */
  readonly url: string | null
  readonly label: string
}

export interface RoundArtifactsView {
  readonly agents: readonly RoundAgent[]
  readonly skills: readonly RoundSkill[]
  readonly mcp: readonly RoundMcp[]
  readonly artifacts: readonly RoundArtifact[]
  readonly links: readonly RoundLink[]
  /** 本轮最后一条回答的首段纯文本；没有正文时为 null，不拿标题冒充摘要。 */
  readonly summary: string | null
  /** 本轮结束时刻；缺失时为 null，界面不编造时间。 */
  readonly updatedAt: number | null
  /** 四组与摘要都为空：产物块据此整块不渲染。 */
  readonly empty: boolean
}

/** 本模块的轮次输入：消息列表只提供本轮的边界与成员，不依赖消息列表组件内部构造的轮视图。 */
export interface RoundTurnInput {
  readonly user: ChatMessageView | null
  readonly responses: readonly ChatMessageView[]
  /** 本轮结束时刻；由调用方从最后一条回答的生成计时取。 */
  readonly endedAt: number | null
}

/** 摘要与子任务目标的截断长度：产物块是窄栏，超出的部分不带进渲染。 */
const SUMMARY_CHARS = 160
const OBJECTIVE_CHARS = 48

const EMPTY_ARTIFACTS: RoundArtifactsView = {
  agents: [],
  skills: [],
  mcp: [],
  artifacts: [],
  links: [],
  summary: null,
  updatedAt: null,
  empty: true
}

/** 取一轮的产物视图；没有该轮（例如还在新建草稿）时返回空视图。 */
export function roundArtifactsOf(
  turn: RoundTurnInput | null,
  files: SessionTurnFiles | null
): RoundArtifactsView {
  if (turn === null) return EMPTY_ARTIFACTS

  const agents: RoundAgent[] = []
  const agentIds = new Set<string>()
  const mcp: RoundMcp[] = []
  const mcpKeys = new Set<string>()
  const links: RoundLink[] = []
  const linkKeys = new Set<string>()
  let summary: string | null = null
  let updatedAt = turn.endedAt

  for (const message of turn.responses) {
    for (const block of message.blocks) {
      if (block.kind === 'toolcall') {
        collectSubAgents(block.execution, agents, agentIds)
        collectMcp(block.toolName, mcp, mcpKeys)
        collectLinks(block.toolName, block.execution, links, linkKeys)
      }
    }
    // 连续的工具往返之后还会有新的正文段：后到的回答覆盖前一段，摘要始终描述本轮的结论。
    const tail = message.role === 'assistant' ? lastParagraph(message) : null
    if (tail !== null) summary = tail
    const ended = message.generation?.endedAt ?? null
    if (ended !== null) updatedAt = Math.max(updatedAt ?? 0, ended)
  }

  const skills: RoundSkill[] = []
  for (const block of turn.user?.blocks ?? []) {
    if (block.kind === 'text' && block.skill !== null) skills.push({ name: block.skill.name })
  }

  const artifacts: RoundArtifact[] = (files?.files ?? []).map(file => ({ key: file.key, label: file.label }))

  return {
    agents,
    skills,
    mcp,
    artifacts,
    links,
    summary,
    updatedAt,
    empty: agents.length === 0 && skills.length === 0 && mcp.length === 0
      && artifacts.length === 0 && links.length === 0 && summary === null
  }
}

/** 委派工具的快照里每个子任务各自一行；同一 taskId 的重复快照只保留一条。 */
function collectSubAgents(
  execution: ToolExecution | null,
  agents: RoundAgent[],
  seen: Set<string>
): void {
  for (const agent of execution?.subAgents ?? []) {
    if (seen.has(agent.taskId)) continue
    seen.add(agent.taskId)
    const objective = clip(agent.objective.replace(/\s+/g, ' ').trim(), OBJECTIVE_CHARS)
    agents.push({ taskId: agent.taskId, label: objective === '' ? agent.taskType : `${agent.taskType} · ${objective}` })
  }
}

/** MCP 工具名形如 `mcp__<server>__<tool>`；不符合该形状的不当 MCP 处理。 */
function collectMcp(toolName: string, mcp: RoundMcp[], seen: Set<string>): void {
  if (!toolName.startsWith('mcp__')) return
  const parts = toolName.split('__')
  const server = parts[1] ?? ''
  if (server === '') return
  const tool = parts.slice(2).join('__') || toolName
  const key = `${server}:${tool}`
  if (seen.has(key)) return
  seen.add(key)
  mcp.push({ server, tool })
}

/** 有地址的调用落成一条链接；检索式只记成「搜索 …」，不当链接。 */
const PAGE_TOOLS: ReadonlySet<string> = new Set(['fetch_content', 'browser_navigate'])

function collectLinks(
  toolName: string,
  execution: ToolExecution | null,
  links: RoundLink[],
  seen: Set<string>
): void {
  const local = toolLocalName(toolName)
  if (PAGE_TOOLS.has(local)) {
    const url = inlineArg(execution, 'url')
    if (url === null || !/^https?:\/\//i.test(url) || seen.has(url)) return
    seen.add(url)
    links.push({ key: url, url, label: linkLabel(url) })
    return
  }
  if (local === 'web_search') {
    const query = inlineArg(execution, 'query')
    if (query === null) return
    const key = `search:${query}`
    if (seen.has(key)) return
    seen.add(key)
    links.push({ key, url: null, label: `搜索 ${clip(query, OBJECTIVE_CHARS)}` })
  }
}

/** 取参数摘要里的内联字符串；长文本与非内联值都不算可展示内容。 */
function inlineArg(execution: ToolExecution | null, key: string): string | null {
  const value = execution?.argsSummary?.find(item => item.key === key)?.value
  if (value === undefined || value.kind !== 'inline') return null
  const text = value.text.trim()
  return text === '' ? null : text
}

/** 链接标签：去掉协议与结尾斜杠，保留域名与路径，窄栏里一眼能认出是哪一页。 */
function linkLabel(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
}

/** 一条消息里最后一段非空正文（同一消息可能先工具后结论）。 */
function lastParagraph(message: ChatMessageView): string | null {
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
