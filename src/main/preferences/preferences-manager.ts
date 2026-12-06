/**
 * 界面偏好、模型展示与子代理模型策略、快捷发送短语、快捷命令与扩展自动更新开关的读写入口：
 * 把同一配置存储的独立字段转换为页面契约，不写 Pi 配置。
 * 界面偏好含侧栏折叠状态、主题、界面字号（12–20px 整数）、侧栏展开的项目路径列表、右侧面板的开合状态、宽度和当前页签、
 * Markdown 文件新标签的默认视图、终端点击链接打开模式、文件树排除规则与显隐模式，
 * 以及两个 Git 清理策略（合入后默认清理工作树、删除会话时清理关联工作树），作为一份载荷整体保存与读取。
 *
 * 不直接访问文件，也不管理窗口状态；窗口尺寸与位置由 window-state.ts 独占。读写失败只回传
 * 错误：界面偏好已在页面本地生效，不阻断其他操作；模型展示偏好、快捷发送短语、快捷命令与扩展自动更新开关
 * 则在保存成功后提交。
 * 五类偏好共用错误码。
 * IPC 契约与响应校验在 shared/preferences-api.ts，请求参数与调用者校验在 main/index.ts。
 */
import type { AutoUpdatePreference, AutoUpdateResult, ExecutionModePreference, ExecutionModeResult, ModelDisplayPreference, ModelDisplayResult, PreferencesError, PreferencesResult, QuickSendPreference, QuickSendResult, SubAgentModelPreference, SubAgentModelResult, UiPreferences } from '../../shared/preferences-api'
import type { QuickCommandsPreference, QuickCommandsResult } from '../../shared/quick-commands-api'
import type { DesktopConfigStore } from '../config/desktop-config-store'
import { DesktopConfigStorageError } from '../config/desktop-config-store'

export interface PreferencesManagerOptions {
  /** 配置文件的唯一读写者；界面偏好与项目、窗口状态共用同一份文件。 */
  readonly store: DesktopConfigStore
}

export class PreferencesManager {
  constructor(private readonly options: PreferencesManagerOptions) {}

  /** 读取界面偏好；失败时页面按默认值展示，不把读取失败当作阻断。 */
  async get(): Promise<PreferencesResult> {
    try {
      return { ok: true, data: await this.options.store.readUiPreferences() }
    } catch (error) {
      return this.failure(error, '读取界面偏好时发生未预期的内部错误。')
    }
  }

  /** 保存界面偏好；返回值是主进程确认后的状态。 */
  async setUi(ui: UiPreferences): Promise<PreferencesResult> {
    try {
      return { ok: true, data: await this.options.store.saveUiPreferences(ui) }
    } catch (error) {
      return this.failure(error, '保存界面偏好时发生未预期的内部错误。')
    }
  }

  /** 读取对话页模型展示偏好；空列表表示全部显示。 */
  async getModelDisplay(): Promise<ModelDisplayResult> {
    try {
      return { ok: true, data: await this.options.store.readModelDisplay() }
    } catch (error) {
      return this.failure(error, '读取对话页模型展示偏好时发生未预期的内部错误。')
    }
  }

  /** 保存对话页模型展示偏好；只影响输入坞模型选择器，不修改 Pi 配置。 */
  async setModelDisplay(preference: ModelDisplayPreference): Promise<ModelDisplayResult> {
    try {
      return { ok: true, data: await this.options.store.saveModelDisplay(preference) }
    } catch (error) {
      return this.failure(error, '保存对话页模型展示偏好时发生未预期的内部错误。')
    }
  }

  /** 读取子代理策略；存储中缺失或非法时跟随当前会话模型，档位由 Pi 决定。 */
  async getSubAgentModel(): Promise<SubAgentModelResult> {
    try {
      return { ok: true, data: await this.options.store.readSubAgentModelPreference() }
    } catch (error) {
      return this.failure(error, '读取子代理模型策略时发生未预期的内部错误。')
    }
  }

  /** 保存子代理的模型和思考程度策略；只影响新建或重新加载后的 SDK 会话。 */
  async setSubAgentModel(preference: SubAgentModelPreference): Promise<SubAgentModelResult> {
    try {
      return { ok: true, data: await this.options.store.saveSubAgentModelPreference(preference) }
    } catch (error) {
      return this.failure(error, '保存子代理模型策略时发生未预期的内部错误。')
    }
  }

  /** 读取快捷发送短语；缺失或非法时为默认列表。 */
  async getQuickSend(): Promise<QuickSendResult> {
    try {
      return { ok: true, data: await this.options.store.readQuickSend() }
    } catch (error) {
      return this.failure(error, '读取快捷发送短语时发生未预期的内部错误。')
    }
  }

  /** 保存快捷发送短语；返回存储层规范化后的列表，只影响输入坞的下拉候选。 */
  async setQuickSend(preference: QuickSendPreference): Promise<QuickSendResult> {
    try {
      return { ok: true, data: await this.options.store.saveQuickSend(preference) }
    } catch (error) {
      return this.failure(error, '保存快捷发送短语时发生未预期的内部错误。')
    }
  }

  /**
   * 读取快捷命令清单；缺失或非法条目已在存储层过滤。
   * 全局与项目范围用同一个清单表达，页面自己按当前项目筛选，因此这里只有一次读取。
   */
  async getQuickCommands(): Promise<QuickCommandsResult> {
    try {
      return { ok: true, data: await this.options.store.readQuickCommands() }
    } catch (error) {
      return this.failure(error, '读取快捷命令时发生未预期的内部错误。')
    }
  }

  /** 保存快捷命令清单；返回存储层规范化后的清单，只影响菜单与设置页。 */
  async setQuickCommands(preference: QuickCommandsPreference): Promise<QuickCommandsResult> {
    try {
      return { ok: true, data: await this.options.store.saveQuickCommands(preference) }
    } catch (error) {
      return this.failure(error, '保存快捷命令时发生未预期的内部错误。')
    }
  }

  /**
   * 读取扩展自动更新开关；缺失或非法时为关闭。
   * 主进程启动检查完成后按它决定要不要自动执行一次扩展更新，因此这里同时给页面与启动流程用。
   */
  async getExtensionAutoUpdate(): Promise<AutoUpdateResult> {
    try {
      return { ok: true, data: await this.options.store.readExtensionAutoUpdate() }
    } catch (error) {
      return this.failure(error, '读取扩展自动更新开关时发生未预期的内部错误。')
    }
  }

  /** 保存扩展自动更新开关；只改本应用启动时的行为，不写 Pi 配置。 */
  async setExtensionAutoUpdate(preference: AutoUpdatePreference): Promise<AutoUpdateResult> {
    try {
      return { ok: true, data: await this.options.store.saveExtensionAutoUpdate(preference) }
    } catch (error) {
      return this.failure(error, '保存扩展自动更新开关时发生未预期的内部错误。')
    }
  }

  /** 读取执行模式；缺失或非法时为主进程回落的标准模式。 */
  async getExecutionMode(): Promise<ExecutionModeResult> {
    try {
      return { ok: true, data: await this.options.store.readExecutionMode() }
    } catch (error) {
      return this.failure(error, '读取执行模式时发生未预期的内部错误。')
    }
  }

  /** 保存执行模式；只影响新建会话加载的 Skill 集合，不写 Pi 配置。 */
  async setExecutionMode(preference: ExecutionModePreference): Promise<ExecutionModeResult> {
    try {
      return { ok: true, data: await this.options.store.saveExecutionMode(preference) }
    } catch (error) {
      return this.failure(error, '保存执行模式时发生未预期的内部错误。')
    }
  }

  /** 存储故障与内部错误使用同一错误码，只保留可展示的原因文本。 */
  private failure(error: unknown, fallback: string): { ok: false; error: PreferencesError } {
    if (error instanceof DesktopConfigStorageError) {
      return { ok: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
    }
    return { ok: false, error: { code: 'INTERNAL_ERROR', message: fallback } }
  }
}
