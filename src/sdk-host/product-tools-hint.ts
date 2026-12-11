/**
 * 产品级工具使用分段：只在本应用内注入，说明记忆、子代理与后台命令三类工具的主动使用时机。
 *
 * 这些能力随应用打包，其他 Agent 环境没有对应工具；规则写进系统提示分段，
 * 不写进全局 AGENTS.md，避免在缺少工具的宿主里产生「有规范无工具」的偏置。
 *
 * 分工：何时使用只在本文件维护，Skill 只写能力域与写入边界，工具描述只写参数契约与责任边界。
 * 例外：独立 CLI 没有本分段，检索时机由 `memory/SKILL.md` 正文承担。
 */

/** 分段键同时是提示里的 XML 包裹名，保持短且不与既有分段重名。 */
export const PRODUCT_TOOLS_SECTION_KEY = 'product-tools'

const MEMORY_SECTION = `记忆工具（memory_search / memory_rules / memory_read）是背景来源，按需主动查询，不等用户开口：
- 新任务涉及设计取舍、用户偏好、既有约定或反复出现的问题时先查；
- 需要知道某个现有实现为什么这样做时查 rules；
- 只有用户明确指向某个项目时才传 scope（current-project 或 project + 项目名），其余不传，默认全库；
- 查到的摘要需要完整正文时按记录 ID 读原文。
- 记忆实际影响了本次任务的判断或产出时，用 memory_reinforce 按记录 ID 标注；读取和命中本身不是标注理由。
- 写作或表达类任务需要像用户本人那样提要求、写评审意见与决策记录时，风格的要点与全部原句已在本背景的「语气风格」段里，直接模仿即可；需要按 ID 复核或背景里被预算挡下时，用 style_list／style_read 读取。用户要求提炼自己的表达风格时，先 style_sample 取样看语料规模，再蒸馏并 style_save 保存——同场景复用同一名称即自动合并，不新建重复条目。风格只用于工作表达，不用于对外文案与私人消息。
背景中已注入的约定优先于通用习惯与个人偏好：产出文档、清单、索引、规范前，先用 memory_rules 按 rule_key 核对该族最新约定。`

const SUBAGENT_SECTION = `委派工具 delegate_subagent 用于结构化批量产出，不是 read/ffgrep 的替代：
- query：需要读多处文件才能回答、或把检索过程放进主会话会挤占上下文时（典型是 3 个以上符号或跨多个模块），用 query 批量并行；同步注释与文档前确认受影响位置也走这条；
- research：需要外部资料（官方文档、开源仓库、论文）作依据、做多方案对比或核查结论来源时，用 research；
- review：需要按安全、性能、规范、逻辑多维度审查代码时，用 review；项目有适用规范 skill 时，把要核对的条款写进 payload.standards，子代理不会自己加载规范；
- document：需要创建或按小节更新 2 个以上文档时，用 document 并声明 write_scope。
单点定位、单文件小改、需要边讨论边改的工作直接用 read / ffgrep / edit，不要委派；仓库内的符号定位仍用 query，不因要查词就派 research。`

const BACKGROUND_SECTION = `后台命令工具 run_background / read_background_output / stop_background 用于常驻进程，不是 bash 的替代：
- 前端 dev server、后端服务、watch 构建这类不会自己退出的命令放后台；短命令、一次性检查仍用 bash。
- 启动后必须用 read_background_output 看输出尾部，确认端口与报错再向用户下结论，不要凭「已启动」的返回值宣布就绪。
- 服务不再需要、端口要释放或启动卡住时用 stop_background；停止是整棵进程树，不要用 bash 里的杀进程命令绕开登记。
- 会话关闭会自动终止这些进程；不要假设它们跨会话存活。`

/**
 * 记忆插件停用时记忆工具整组不存在，注入记忆指引会让模型去找不存在的工具，因此只保留其余段。
 * 全部停用时返回空串，由调用方决定不写分段。
 */
export function productToolsSection(
  options: { readonly memory?: boolean } = {}
): string {
  const memory = options.memory === false ? '' : MEMORY_SECTION
  return [memory, SUBAGENT_SECTION, BACKGROUND_SECTION].filter(part => part !== '').join('\n\n')
}
