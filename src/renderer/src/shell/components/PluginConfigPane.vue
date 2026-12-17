<!--
  设置页插件分节的配置面板：渲染左侧选中的那个插件自己的设置组件。

  「哪个插件用哪个组件」只在这里声明一次，设置页不再按插件堆 v-if 分支；
  插件的图标、名称、状态与摘要由本面板的身份头统一给出，内容组件只保留自己的分区标题与控件，
  状态处理也不重复，不加面包屑——当前选中项由左侧列表表达，面板只区分读到了、还在读、读失败与清单里没有这一项。
  依赖缺席时补一行原因：窄栏列表放不下这句话，而它决定用户改完设置会不会生效。
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import PluginIcon from './PluginIcon.vue'
import { pluginStatusClass, pluginStatusLabel } from '../plugin-status'
import type { PluginEntryView } from '../../../../shared/plugin-api'
import FileSettingsSection from '../../editor/components/FileSettingsSection.vue'
import QuickCommandsSection from '../../preferences/components/QuickCommandsSection.vue'
import QuickSendSection from '../../preferences/components/QuickSendSection.vue'
import TerminalSettingsSection from '../../workspace/components/TerminalSettingsSection.vue'
import GitSettingsSection from '../../git/components/GitSettingsSection.vue'
import LanRemoteSettingsSection from '../../lan-remote/components/LanRemoteSettingsSection.vue'
import MemorySettingsSection from '../../memory/components/MemorySettingsSection.vue'
import UsageStatsSection from '../../sessions/components/UsageStatsSection.vue'

interface Props {
  /** 目标插件标识；由设置状态给出，可能来自旧分节 id 的别名解析。 */
  readonly pluginId: string
  /** 该插件在清单里的条目；读取中、读取失败或标识已失效时为 null。 */
  readonly entry: PluginEntryView | null
  /** 清单读取阶段：区分「还在读」「读失败」与「确实没有这一项」。 */
  readonly phase: 'idle' | 'loading' | 'ready' | 'error'
  readonly error: string | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  reload: []
}>()

/** 一项插件的配置入口：设置组件与面板宽度档位同表声明，新增可配置插件只改这一处。 */
interface PluginSettingsEntry {
  readonly view: Component
  /** 内容密集的插件收紧右侧面板宽度，避免宽行扫视距离过长。 */
  readonly compact: boolean
}

/** 插件标识到设置组件与紧凑档位的唯一映射。 */
const PLUGIN_SETTINGS: Readonly<Record<string, PluginSettingsEntry>> = {
  files: { view: FileSettingsSection, compact: true },
  'quick-commands': { view: QuickCommandsSection, compact: false },
  terminal: { view: TerminalSettingsSection, compact: true },
  git: { view: GitSettingsSection, compact: true },
  'lan-remote': { view: LanRemoteSettingsSection, compact: false },
  memory: { view: MemorySettingsSection, compact: false },
  usage: { view: UsageStatsSection, compact: false },
  'quick-send': { view: QuickSendSection, compact: true },
}

const settings = computed<PluginSettingsEntry | null>(() => (
  // `Object.hasOwn` 已在运行时收窄，但索引签名仍可能给出 undefined；缺失与未登记同按「没有视图」处理。
  Object.hasOwn(PLUGIN_SETTINGS, props.pluginId) ? PLUGIN_SETTINGS[props.pluginId] ?? null : null
))
const settingsView = computed<Component | null>(() => settings.value?.view ?? null)
const isCompact = computed(() => settings.value?.compact === true)
</script>

<template>
  <div
    class="plugin-pane"
    :class="{ 'plugin-pane--compact': isCompact }"
  >
    <div v-if="phase === 'error'" class="plugin-pane-notice">
      <p role="alert" class="text-xs text-desk-danger">{{ error ?? '插件清单读取失败。' }}</p>
      <AppButton variant="compact" class="mt-2" @click="emit('reload')">重试</AppButton>
    </div>

    <p v-else-if="entry === null && (phase === 'idle' || phase === 'loading')" role="status" class="plugin-pane-notice">
      正在读取插件清单…
    </p>

    <p v-else-if="entry === null && pluginId === ''" role="status" class="plugin-pane-notice">
      尚未选择插件。
    </p>

    <p v-else-if="entry === null" role="status" class="plugin-pane-notice">
      当前清单里没有「{{ pluginId }}」这项插件，可能已被移除或来自更早的版本。
    </p>

    <template v-else>
      <header class="plugin-pane-header">
        <span class="plugin-pane-icon"><PluginIcon :id="entry.id" /></span>
        <div class="plugin-pane-identity">
          <div class="plugin-pane-title-row">
            <h2 class="plugin-pane-title">{{ entry.name }}</h2>
            <span class="plugin-pane-status" :class="pluginStatusClass(entry)">
              <span class="plugin-pane-status-dot"></span>{{ pluginStatusLabel(entry) }}
            </span>
          </div>
          <p class="plugin-pane-summary">{{ entry.summary }}</p>
        </div>
      </header>
      <p v-if="entry.unavailableReason" role="status" class="plugin-pane-warning">
        {{ entry.unavailableReason }}
      </p>
      <component :is="settingsView" v-if="settingsView !== null" />
      <p v-else class="plugin-pane-notice">这项插件没有可配置的设置项。</p>
    </template>
  </div>
</template>
