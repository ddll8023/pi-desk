<!-- 设置页：左栏是按分组排列的分节导航，右栏是当前分节的内容；两栏各自滚动，页面本身不滚动。
     导航由 settings-navigation 定义。MCP 服务器分节首次访问时挂载独立滚动容器，
     切换分节时保留列表状态，切换项目时重建或卸载，避免沿用上一项目的筛选和位置。
     能力自己的设置项不占分节：它们收在「插件」分节，分节内部再分两栏——左边是插件列表，右边直接渲染选中项
     自己的设置组件，选中即切换，没有独立的详情页与返回路径。本页仍是插件清单的唯一持有者，两栏不会各读一份
     而出现状态分叉；进入分节时若还没有选中项，清单读成后自动选中第一项，右侧始终有内容。
     设置导航标题在左栏顶部，各分节共用右侧可用宽度与内边距；外观卡片按实际内容区宽度在单列和双列间切换。 -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { isPluginListResult } from '../../../../shared/plugin-api'
import type { PluginEntryView } from '../../../../shared/plugin-api'
import { UI_FONT_SIZES } from '../../../../shared/preferences-api'
import type { SelectGroup } from '../../ui/AppSelectList.vue'
import AppSelect from '../../ui/AppSelect.vue'
import { usePreferencesStore } from '../../preferences/stores/preferences'
import { useSettingsStore } from '../stores/settings'
import { SETTINGS_NAV_GROUPS } from '../settings-navigation'
import AppButton from '../../ui/AppButton.vue'
import NotificationSettingsSection from '../../preferences/components/NotificationSettingsSection.vue'
import ModelSettingsView from '../../providers/components/ModelSettingsView.vue'
import { useProjectStore } from '../../projects/stores/project'
import McpServersSection from '../../resources/components/McpServersSection.vue'
import ResourceView from '../../resources/components/ResourceView.vue'
import NetworkProxySection from '../../network/components/NetworkProxySection.vue'
import SettingsNavIcon from './SettingsNavIcon.vue'
import PluginListPane from './PluginListPane.vue'
import PluginConfigPane from './PluginConfigPane.vue'
import VersionUpdateSection from '../../updates/components/VersionUpdateSection.vue'
import ProcessUsageSection from '../../process-usage/components/ProcessUsageSection.vue'

const preferencesStore = usePreferencesStore()
const settingsStore = useSettingsStore()
const { theme, fontSize, defaultExpandProcess } = storeToRefs(preferencesStore)
const { activeSection, activePluginId } = storeToRefs(settingsStore)

const projectStore = useProjectStore()
// 首次进入才挂载，切换分节时保留列表与滚动容器；项目变更后不沿用旧页面。
// 项目变化必须先于「停在 MCP 分节」判定：否则停在 MCP 时切项目，访问标记不会重置，与 :key 重建的事实不一致。
const mcpVisited = ref(false)
watch([activeSection, () => projectStore.currentProjectId], ([section, project], previous) => {
  if (project !== previous?.[1]) mcpVisited.value = false
  if (section === 'mcp') mcpVisited.value = true
}, { immediate: true })

const themeOptions = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' }
] as const

const processExpandOptions = [
  { value: false, label: '默认收起' },
  { value: true, label: '默认展开' }
] as const

const fontSizeGroups: readonly SelectGroup[] = [{
  options: UI_FONT_SIZES.map(size => ({ value: String(size), label: `${size} px` }))
}]

function onFontSizeChange(value: string): void {
  void preferencesStore.setFontSize(Number(value))
}

/** 插件域桥接直接按 `PluginApi` 调用，不再本地声明一份弱化类型：契约改名时这里能看到编译报错。 */
const pluginEntries = ref<readonly PluginEntryView[]>([])
const pluginPhase = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const pluginError = ref<string | null>(null)
/** 正在切换的插件标识：过程中整表禁用开关，避免并发请求被静默丢弃。 */
const togglingPluginId = ref<string | null>(null)

/** 详情面板的插件标识；清单未读成时为空串，由面板组件按读取阶段给出原因。 */
const detailPluginId = computed(() => activePluginId.value ?? '')

/** 当前详情的清单条目；清单未读到或标识已失效时为 null，由详情组件按状态给出原因。 */
const activePlugin = computed<PluginEntryView | null>(() => {
  if (activePluginId.value === null) return null
  return pluginEntries.value.find(plugin => plugin.id === activePluginId.value) ?? null
})

/** 请求序号：响应回来时只采用最后一次请求的结果，避免先发后至的响应覆盖新状态。 */
let requestSeq = 0
/** 清单是否已经读过：只在进入插件分节时读一次，不为其它分节付跨进程开销。 */
const pluginLoaded = ref(false)

function pluginBridge(): NonNullable<typeof window.desktop> | null {
  return window.desktop ?? null
}

function invalidPluginResponse(): string {
  return '插件接口返回了不符合契约的结果。'
}

/** 读取清单；失败保留错误文本，不把旧清单当成功结果继续展示。 */
async function loadPlugins(): Promise<void> {
  const target = pluginBridge()
  if (target === null) {
    pluginPhase.value = 'error'
    pluginError.value = '当前环境没有桌面插件接口。'
    return
  }
  const seq = ++requestSeq
  pluginLoaded.value = true
  pluginPhase.value = 'loading'
  try {
    const response: unknown = await target.listPlugins()
    if (seq !== requestSeq) return
    if (!isPluginListResult(response)) {
      pluginPhase.value = 'error'
      pluginError.value = invalidPluginResponse()
      return
    }
    if (!response.ok) {
      pluginPhase.value = 'error'
      pluginError.value = response.error.message
      return
    }
    applyPluginList(response)
  } catch (error) {
    if (seq !== requestSeq) return
    pluginPhase.value = 'error'
    pluginError.value = error instanceof Error ? error.message : '插件清单读取失败。'
  }
}

/** 切换启停：响应带回整份清单，状态与依赖缺席原因因此始终同源。 */
async function togglePlugin(id: string, enabled: boolean): Promise<void> {
  const target = pluginBridge()
  if (target === null) return
  const seq = ++requestSeq
  togglingPluginId.value = id
  try {
    const response: unknown = await target.setPluginEnabled(id, enabled)
    if (seq !== requestSeq) return
    if (!isPluginListResult(response)) {
      pluginPhase.value = 'error'
      pluginError.value = invalidPluginResponse()
      return
    }
    if (!response.ok) {
      pluginPhase.value = 'error'
      pluginError.value = response.error.message
      return
    }
    applyPluginList(response)
  } catch (error) {
    if (seq !== requestSeq) return
    pluginPhase.value = 'error'
    pluginError.value = error instanceof Error ? error.message : '插件启停状态保存失败。'
  } finally {
    if (seq === requestSeq) togglingPluginId.value = null
  }
}

/**
 * 插件分节里没有选中项时补一个默认值：右侧面板始终有内容，用户不必先点一下。
 * 深链已经给出标识时不覆盖；清单读成后由 `applyPluginList` 调用。
 */
function selectDefaultPlugin(plugins: readonly PluginEntryView[]): void {
  if (activeSection.value !== 'plugins' || activePluginId.value !== null) return
  const first = plugins.find(plugin => plugin.enabled) ?? plugins[0]
  if (first !== undefined) settingsStore.openPlugin(first.id)
}

function applyPluginList(result: { readonly ok: true; readonly data: { readonly plugins: readonly PluginEntryView[] } }): void {
  pluginEntries.value = result.data.plugins
  pluginError.value = null
  pluginPhase.value = 'ready'
  selectDefaultPlugin(result.data.plugins)
}

/**
 * 进入插件分节或深链落到某个插件时才读清单；读过就不再重复请求。
 * 已经读过清单再回到本分节时没有选中项（点侧栏「插件」会清掉选中），这时直接补默认项，不等下一次请求。
 */
watch(
  () => [activeSection.value, activePluginId.value] as const,
  () => {
    if (activeSection.value !== 'plugins') return
    if (activePluginId.value === null && pluginPhase.value === 'ready') {
      selectDefaultPlugin(pluginEntries.value)
      return
    }
    if (!pluginLoaded.value) void loadPlugins()
  },
  { immediate: true }
)
</script>

<template>
  <section class="settings-page">
    <nav class="settings-nav" aria-label="设置分节">
      <div class="settings-nav-scroll scroll-area">
        <p class="settings-nav-header">设置</p>
        <div v-for="group in SETTINGS_NAV_GROUPS" :key="group.id" class="settings-nav-group">
          <p class="settings-nav-group-label">{{ group.label }}</p>
          <AppButton
            v-for="item in group.items"
            :key="item.id"
            variant="unstyled"
            class="settings-nav-item"
            :class="{ 'is-selected': activeSection === item.id }"
            :aria-current="activeSection === item.id ? 'page' : undefined"
            @click="settingsStore.setActiveSection(item.id)"
          >
            <SettingsNavIcon :name="item.icon" />
            <span class="settings-nav-label">{{ item.label }}</span>
          </AppButton>
        </div>
      </div>
    </nav>

    <div
      v-if="mcpVisited"
      v-show="activeSection === 'mcp'"
      :key="projectStore.currentProjectId ?? 'mcp-global'"
      class="settings-content settings-content--fill scroll-area"
    >
      <McpServersSection :active="activeSection === 'mcp'" />
    </div>
    <div v-if="activeSection !== 'mcp'" class="settings-content scroll-area">
      <div v-if="activeSection === 'plugins'" class="settings-page-content settings-page-content--plugins">
        <header class="mb-6">
          <h1 class="text-xl font-semibold tracking-tight">插件</h1>
        </header>
        <div class="plugin-split">
          <PluginListPane
            :plugins="pluginEntries"
            :selected-id="activePluginId"
            :phase="pluginPhase"
            :error="pluginError"
            :toggling-id="togglingPluginId"
            @select="settingsStore.openPlugin"
            @toggle="togglePlugin"
            @reload="loadPlugins"
          />
          <PluginConfigPane
            :plugin-id="detailPluginId"
            :entry="activePlugin"
            :phase="pluginPhase"
            :error="pluginError"
            @reload="loadPlugins"
          />
        </div>
      </div>

      <div
        v-else
        class="settings-page-content"
        :class="{
          'settings-page-content--appearance': activeSection === 'appearance',
          'settings-page-content--reading': activeSection !== 'model' && activeSection !== 'resources' && activeSection !== 'process-usage'
        }"
      >
        <template v-if="activeSection === 'appearance'">
          <header>
            <h1 class="text-xl font-semibold tracking-tight">外观</h1>
          </header>

          <section class="settings-section" aria-labelledby="settings-theme-title">
            <div class="settings-section-heading">
              <div>
                <h2 id="settings-theme-title" class="settings-section-title">主题</h2>
              </div>
            </div>
            <div class="settings-row">
              <span class="text-sm font-medium">颜色主题</span>
              <div class="segment w-full sm:w-80" role="group" aria-label="主题">
                <AppButton
                  v-for="option in themeOptions"
                  :key="option.value"
                  variant="unstyled"
                  class="segment-option"
                  :class="theme === option.value ? 'is-selected' : ''"
                  :aria-pressed="theme === option.value"
                  :disabled="!preferencesStore.ready"
                  @click="preferencesStore.setTheme(option.value)"
                >
                  {{ option.label }}
                </AppButton>
              </div>
            </div>
            <p v-if="preferencesStore.actionError" role="alert" class="mt-3 text-xs text-desk-danger">
              {{ preferencesStore.actionError.message }}
            </p>
          </section>

          <section class="settings-section" aria-labelledby="settings-font-title">
            <div class="settings-section-heading">
              <div>
                <h2 id="settings-font-title" class="settings-section-title">字体大小</h2>
              </div>
            </div>
            <div class="settings-row">
              <span class="text-sm font-medium">界面字号</span>
              <div class="w-full sm:w-40">
                <AppSelect
                  id="settings-font-size"
                  label="界面字号"
                  :groups="fontSizeGroups"
                  :model-value="String(fontSize)"
                  :disabled="!preferencesStore.ready"
                  @update:model-value="onFontSizeChange"
                />
              </div>
            </div>
            <p class="mt-3 text-xs text-desk-muted">编辑器、终端与 Markdown 预览使用独立字号。</p>
          </section>

          <section class="settings-section" aria-labelledby="settings-process-title">
            <div class="settings-section-heading">
              <div>
                <h2 id="settings-process-title" class="settings-section-title">对话展示</h2>
              </div>
            </div>
            <div class="settings-row">
              <span class="text-sm font-medium">执行过程默认状态</span>
              <div class="segment w-full sm:w-56" role="group" aria-label="执行过程默认状态">
                <AppButton
                  v-for="option in processExpandOptions"
                  :key="String(option.value)"
                  variant="unstyled"
                  class="segment-option"
                  :class="defaultExpandProcess === option.value ? 'is-selected' : ''"
                  :aria-pressed="defaultExpandProcess === option.value"
                  :disabled="!preferencesStore.ready"
                  @click="preferencesStore.setDefaultExpandProcess(option.value)"
                >
                  {{ option.label }}
                </AppButton>
              </div>
            </div>
            <p class="mt-3 text-xs text-desk-muted">控制会话中工作过程（思考与工具调用）在未手动切换时的默认展开状态。</p>
          </section>
        </template>

        <NotificationSettingsSection v-else-if="activeSection === 'notifications'" />
        <ModelSettingsView v-else-if="activeSection === 'model'" />
        <ResourceView v-else-if="activeSection === 'resources'" />
        <NetworkProxySection v-else-if="activeSection === 'network'" />
        <ProcessUsageSection v-else-if="activeSection === 'process-usage'" />

        <VersionUpdateSection v-else />
      </div>
    </div>
  </section>
</template>
