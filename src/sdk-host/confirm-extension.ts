/**
 * 流程门禁确认工具：把方案确认、执行清单批准、运行与高影响授权交给桌面输入坞停靠卡。
 *
 * 与需求澄清问答（`ask_user_question`）职责分离：后者处理多方案与歧义选择，本工具只处理
 * 「是否允许继续」类门禁，并保留完整正文不截断及「带意见退回」。
 * 优先走宿主扩展方法 `piDeskRequestApproval`；不具备该能力的宿主回退到标准 `ctx.ui.confirm`，
 * 无交互界面时明确拒绝放行，绝不把缺失 UI 或异常当作已获批准。
 */
import { Type } from '@earendil-works/pi-ai'
import type { ExtensionContext, ExtensionFactory } from '@earendil-works/pi-coding-agent'
import { EXTENSION_CONFIRM_MESSAGE_MAX_CHARS } from '../shared/extension-ui-api'
import type {
  ExtensionApprovalImpact,
  ExtensionApprovalItem,
  ExtensionApprovalItemOp,
  ExtensionApprovalRisk,
  ExtensionApprovalView
} from '../shared/extension-ui-api'
import type { DesktopApprovalOutcome } from './extension-ui-bridge'

export const CONFIRM_EXTENSION_NAME = 'request-confirmation'
const TOOL_NAME = 'request_confirmation'

const OP_LABELS: Readonly<Record<ExtensionApprovalItemOp, string>> = {
  add: '新增',
  edit: '修改',
  delete: '删除',
  run: '运行',
  info: '说明'
}

interface ConfirmParams {
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly risk?: ExtensionApprovalRisk
  readonly items?: readonly ExtensionApprovalItem[]
  readonly command?: string
  readonly impact?: readonly ExtensionApprovalImpact[]
  readonly approve_label?: string
  readonly reject_label?: string
  readonly allow_revise?: boolean
}

type DesktopConfirmUi = ExtensionContext['ui'] & {
  piDeskRequestApproval?: (
    request: {
      readonly title: string
      readonly message: string
      readonly approval: ExtensionApprovalView
    },
    opts?: { readonly signal?: AbortSignal }
  ) => Promise<DesktopApprovalOutcome>
}

/** 构造完整纯文本确认正文：用于手机端与非桌面宿主回退，避免结构化字段丢失。 */
function buildFallbackMessage(approval: ExtensionApprovalView): string {
  const sections: string[] = [
    `[${approval.category}]`,
    `风险：${approval.risk === 'high' ? '高' : '普通'}`,
    approval.summary.trim()
  ]
  if (approval.items.length > 0) {
    sections.push(
      '变更/执行项：',
      ...approval.items.map(item =>
        `- [${OP_LABELS[item.op]}] ${item.path}${item.description.trim() === '' ? '' : `：${item.description.trim()}`}`
      )
    )
  }
  if (approval.command !== null && approval.command.trim() !== '') {
    sections.push(`命令：\n${approval.command.trim()}`)
  }
  if (approval.impact.length > 0) {
    sections.push(...approval.impact.map(entry => `${entry.label}：${entry.value}`))
  }
  return sections.filter(part => part !== '').join('\n\n')
}

function outcomeText(outcome: DesktopApprovalOutcome, approval: ExtensionApprovalView): string {
  switch (outcome.kind) {
    case 'approved':
      return `用户已批准（${approval.approveLabel}）。可继续按已确认范围推进。`
    case 'revise':
      return `用户已退回并附带修改意见，当前尚未批准，请先按意见调整后再重新请求确认：\n${outcome.feedback}`
    case 'rejected':
      return `用户已拒绝（${approval.rejectLabel}）。当前未获批准，请停止推进本步骤。`
    case 'cancelled':
      return '用户已取消本次确认（未批准）。请暂停推进本步骤，等待用户指示。'
  }
}

function textResult(text: string): { content: Array<{ type: 'text'; text: string }>; details: { outcome: string } } {
  return { content: [{ type: 'text', text }], details: { outcome: text } }
}

/**
 * 流程门禁确认工具工厂：装配时直接注册，无外部持久化或副作用。
 */
export function createConfirmExtension(): ExtensionFactory {
  return pi => {
    pi.registerTool({
      name: TOOL_NAME,
      label: '请求确认',
      description: '在输入坞上方弹出结构化确认停靠卡，请求用户批准方案、执行清单或运行/高影响操作，支持批准、带意见退回、拒绝与取消。',
      promptSnippet: 'request_confirmation — 方案确认、执行清单批准、运行与高影响操作授权弹窗',
      promptGuidelines: [
        '需要用户批准方案、审核通过执行清单、或授权运行命令／测试／构建／高影响操作时，优先调用 request_confirmation 弹窗等待用户点击，不要仅输出纯文本让用户手打「确认」。',
        '分工边界：需求澄清、多方案选型或存在歧义需要用户挑选项时，继续使用 ask_user_question；只有「是否批准继续执行」类门禁才调用 request_confirmation。',
        '调用时须把待批准的范围、关键文件／命令与预期副作用如实填入 summary、items、command 和 impact，不隐瞒风险；高影响操作（删除、迁移、命令/验证运行、依赖变更）将 risk 设为 high。',
        '若返回「已退回并附带修改意见」，先按用户意见修订后再重新请求确认；若返回「已拒绝」或「已取消」，立即停止该受门禁步骤，不要自行继续。'
      ],
      exposure: 'model-only',
      parameters: Type.Object({
        category: Type.String({
          minLength: 1,
          maxLength: 40,
          description: '确认类别标签，如「方案确认」「执行清单」「运行授权」「高影响操作」'
        }),
        title: Type.String({
          minLength: 1,
          maxLength: 200,
          description: '一句话确认问题，直接说清要批准什么'
        }),
        summary: Type.String({
          minLength: 1,
          maxLength: EXTENSION_CONFIRM_MESSAGE_MAX_CHARS,
          description: '核心说明与范围边界（完整展示，不截断）'
        }),
        risk: Type.Optional(Type.Union([Type.Literal('normal'), Type.Literal('high')], {
          description: '风险级别：运行授权、删除或不可逆变更传 high；普通方案/清单传 normal'
        })),
        items: Type.Optional(Type.Array(Type.Object({
          op: Type.Union([
            Type.Literal('add'),
            Type.Literal('edit'),
            Type.Literal('delete'),
            Type.Literal('run'),
            Type.Literal('info')
          ]),
          path: Type.String({ minLength: 1, maxLength: 1_024, description: '文件路径或步骤对象' }),
          description: Type.String({ maxLength: 1_000, description: '具体改动或影响说明' })
        }, { additionalProperties: false }), {
          maxItems: 64,
          description: '可选：结构化执行清单项'
        })),
        command: Type.Optional(Type.String({
          maxLength: 8_192,
          description: '可选：待授权执行的准确命令文本'
        })),
        impact: Type.Optional(Type.Array(Type.Object({
          label: Type.String({ minLength: 1, maxLength: 40 }),
          value: Type.String({ maxLength: 1_000 })
        }, { additionalProperties: false }), {
          maxItems: 12,
          description: '可选：工作目录、预期副作用、可逆性等键值说明'
        })),
        approve_label: Type.Optional(Type.String({
          minLength: 1,
          maxLength: 40,
          description: '批准按钮文案，如「批准方案」「批准执行」「允许本次运行」'
        })),
        reject_label: Type.Optional(Type.String({
          minLength: 1,
          maxLength: 40,
          description: '拒绝按钮文案，如「拒绝」「暂不执行」「跳过不运行」'
        })),
        allow_revise: Type.Optional(Type.Boolean({
          description: '是否允许用户点击「带意见退回」，默认 true'
        }))
      }, { additionalProperties: false }),
      async execute(_toolCallId, params: ConfirmParams, signal, _onUpdate, ctx) {
        if (!ctx.hasUI) {
          return textResult('未弹出确认：当前运行环境没有交互界面，未批准本次操作。')
        }
        const approval: ExtensionApprovalView = {
          category: params.category.trim(),
          risk: params.risk ?? 'normal',
          summary: params.summary,
          items: params.items ?? [],
          command: params.command !== undefined && params.command.trim() !== '' ? params.command : null,
          impact: params.impact ?? [],
          approveLabel: params.approve_label?.trim() || '批准',
          rejectLabel: params.reject_label?.trim() || '拒绝',
          allowRevise: params.allow_revise ?? true
        }
        const message = buildFallbackMessage(approval)
        if (message.length > EXTENSION_CONFIRM_MESSAGE_MAX_CHARS) {
          return textResult('未弹出确认：确认正文超过完整展示上限，未截断放行。请精简内容后重试。')
        }
        const desktopUi = ctx.ui as DesktopConfirmUi
        if (typeof desktopUi.piDeskRequestApproval === 'function') {
          try {
            const outcome = await desktopUi.piDeskRequestApproval(
              { title: params.title.trim(), message, approval },
              signal === undefined ? undefined : { signal }
            )
            return textResult(outcomeText(outcome, approval))
          } catch {
            return textResult('未弹出确认：当前交互通道不可用，未批准本次操作。')
          }
        }
        const confirmed = await ctx.ui.confirm(
          params.title.trim(),
          message,
          signal === undefined ? undefined : { signal }
        )
        return textResult(outcomeText({ kind: confirmed ? 'approved' : 'rejected' }, approval))
      }
    })
  }
}
