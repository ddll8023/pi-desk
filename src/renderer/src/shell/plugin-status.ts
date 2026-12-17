/**
 * 插件启停状态的唯一读数映射：插件列表行与配置面板身份头共用同一套文案与样式类。
 * 停用与依赖缺席是两件事：前者来自配置开关，后者来自按依赖计算的装配结果；
 * 两处各自推导时改文案或配色容易只改一处而漂移。
 */
import type { PluginEntryView } from '../../../shared/plugin-api'

/** 状态胶囊允许的样式类；模板按它切换 on/off/warn 三种配色。 */
export type PluginStatusClass = 'is-on' | 'is-off' | 'is-warn'

/** 状态胶囊文案。 */
export function pluginStatusLabel(plugin: PluginEntryView): string {
  if (!plugin.enabled) return '已停用'
  return plugin.active ? '已启用' : '依赖缺席'
}

/** 状态胶囊样式类，与文案同源判定。 */
export function pluginStatusClass(plugin: PluginEntryView): PluginStatusClass {
  if (!plugin.enabled) return 'is-off'
  return plugin.active ? 'is-on' : 'is-warn'
}
