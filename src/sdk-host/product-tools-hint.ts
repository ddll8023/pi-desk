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

const MEMORY_SECTION = `当前上下文并不包含全部历史。记忆只提供依据，不授予操作权限；遵守用户停用或跳过记忆的要求。
- 新的实质性任务默认先用 memory_recall，不等用户提及历史；用户纠正、任务转向、问题复现或压缩后缺依据时补查，同一任务依据充分时复用。闲聊、独立知识问答及无历史依赖的机械操作可跳过。
- 精确约定用 memory_rules，深入查历史用 memory_search，读原文用 memory_read，截断的月摘要来源用 memory_month_read（指定 position），个人偏好用 memory_profiles，模仿工作表达用 style_list／style_read。
- 只有用户明确指向项目时才传 scope（current-project 或 project + 项目名），默认全库；记忆实际影响判断时用 memory_reinforce 标注。未命中不代表没有约定。`

const SUBAGENT_SECTION = `委派工具 delegate_subagent 用于独立任务与专业角色委派，不是 read/ffgrep 的替代：
- query：需要读多处文件才能回答、或把检索过程放进主会话会挤占上下文时（典型是 3 个以上符号或跨多个模块），用 query 批量并行；同步注释与文档前确认受影响位置也走这条；
- research：需要外部资料（官方文档、开源仓库、论文）作依据、做多方案对比或核查结论来源时，用 research；
- review：需要按安全、性能、规范、逻辑多维度审查代码时，用 review；子代理可自行加载可用规范 Skill，需要额外强调或补充特定条款时再传 payload.standards；
- document：需要创建或按小节更新 2 个以上文档时，用 document 并声明 write_scope。
- custom：用户点名专业代理或 Skill 要求实际委派、独立评审时，必须委派对应角色，即使只做局部设计。优先指定 Skill 和角色，缺少既有角色才临时定义。独立评审另派新实例，等待并读取真实结果；点名角色不可用或失败时说明原因，不自行接管，保留其他成功成果。仅加载 Skill 不等于委派。
未要求角色委派时，单点定位、单文件小改、需要边讨论边改的工作直接用 read / ffgrep / edit，不要委派；仓库内的符号定位仍用 query，不因要查词就派 research。`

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
