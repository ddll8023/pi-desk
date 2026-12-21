/** 动态角色只从会话已加载的 Skill 或本次临时职责中取得，不接受工具配置。 */
import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { isUnderSkillDirectory } from '../../shared-process/skill-sources'
import { normalizeRoleName, type CustomPayload } from '../../shared/sub-agent-types'

/** 角色标识是 agents 下的文件基名，不是路径。 */
export function customProblem(input: Record<string, unknown>): string | null {
  const { role_name: name, skill, role, instructions, web, background } = input
  if (normalizeRoleName(name) === null) return '请提供单行 role_name'
  if (web !== undefined && typeof web !== 'boolean') return 'web 必须是布尔值'
  if (background !== undefined && typeof background !== 'string') return 'background 必须是文本'
  if (instructions !== undefined) {
    return typeof instructions === 'string' && instructions.trim() && skill === undefined && role === undefined
      ? null : '临时职责 instructions 不能为空或与 Skill 角色混用'
  }
  if (typeof skill !== 'string' || !skill.trim() || typeof role !== 'string'
    || !/^[a-zA-Z0-9_-]{1,100}$/.test(role) || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(role)) {
    return '请提供 skill 和 role（agents 下不含 .md 的角色名）'
  }
  return null
}

/** 以 SDK 选中的入口为准，拒绝通过链接跳出技能或替换角色文件。 */
export function resolveCustomRole(input: CustomPayload, entry: string | undefined, roots: readonly string[]): string {
  if (input.instructions !== undefined) return input.instructions
  if (!entry || basename(entry) !== 'SKILL.md' || !isUnderSkillDirectory(entry, roots)) {
    throw new Error('当前会话没有来自受信目录的该 Skill')
  }
  const base = realpathSync(dirname(entry))
  const trusted = roots.some(root => isUnderSkillDirectory(entry, [root])
    && isUnderSkillDirectory(base, [realpathSync(root)]))
  const agents = join(base, 'agents')
  const file = join(agents, input.role + '.md')
  if (!trusted || !lstatSync(entry).isFile() || !lstatSync(agents).isDirectory()) {
    throw new Error('角色目录或技能入口不受信')
  }
  const stat = lstatSync(file)
  if (!stat.isFile() || stat.size > 16384) throw new Error('角色须为不超过 16 KiB 的普通文件')
  const body = readFileSync(file, 'utf8').trim()
  if (!body) throw new Error('角色文件为空')
  return '角色引用的资料相对于技能目录：' + base + '\n' + body
}
