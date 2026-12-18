/**
 * 记忆能力注册的工具名清单：装配期用它核对内联扩展是否真的装上了整组工具。
 *
 * 与 `tools.ts` 的 `registerMemoryTools` 注册面必须一致：漏一个名字会让装配校验形同虚设，
 * 多一个名字会让正常装配被判为失败。清单独立成文件是为了让装配侧不必引入记忆运行时的依赖。
 */
export const MEMORY_TOOL_NAMES: readonly string[] = [
  'memory_status',
  'memory_control',
  'memory_profiles',
  'memory_rules',
  'memory_recall',
  'memory_search',
  'memory_read',
  'memory_month_read',
  'memory_month_save',
  'memory_reinforce',
  'memory_save',
  'memory_profile_save',
  'memory_delete',
  'style_sample',
  'style_list',
  'style_read',
  'style_save'
]
