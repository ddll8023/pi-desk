<!--
  设置页的文件插件配置：管理右侧文件树的隐藏与排除规则，以及 Markdown 打开默认视图。
  所有改动通过 preferencesStore 持久化到本地配置文件中，切换项目或重启后保持。
  两组配置各为一张分组卡，组内行用发丝线分隔；插件标题与状态由配置面板的身份头统一承担。
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import {
  DEFAULT_FILE_EXCLUDE_PATTERNS,
  MAX_FILE_EXCLUDE_PATTERNS,
  MAX_FILE_EXCLUDE_PATTERN_LENGTH
} from '../../../../shared/preferences-api'
import type { MarkdownDefaultView } from '../../../../shared/preferences-api'
import { usePreferencesStore } from '../../preferences/stores/preferences'
import AppButton from '../../ui/AppButton.vue'

const preferencesStore = usePreferencesStore()
const {
  showHiddenFiles,
  fileExcludePatterns,
  markdownDefaultView,
  ready
} = storeToRefs(preferencesStore)

/** 常见预设排除项列表：提供快捷一键启闭。 */
const PRESET_PATTERNS = DEFAULT_FILE_EXCLUDE_PATTERNS

/** 自定义规则输入框内容。 */
const newPattern = ref('')
const inputError = ref<string | null>(null)

/** 是否显示隐藏条目的切换选项。 */
const showHiddenOptions = [
  { value: false, label: '隐藏已排除项' },
  { value: true, label: '显示已排除项（淡色）' }
] as const

/** Markdown 打开视图选项。 */
const markdownViewOptions = [
  { value: 'preview', label: '预览' },
  { value: 'code', label: '源码' }
] as const

/** 自定义规则：排除预设规则之后由用户手动添加的模式。 */
const customPatterns = computed(() => (
  fileExcludePatterns.value.filter((p) => !PRESET_PATTERNS.includes(p))
))

const atLimit = computed(() => fileExcludePatterns.value.length >= MAX_FILE_EXCLUDE_PATTERNS)

function isPresetEnabled(pattern: string): boolean {
  return fileExcludePatterns.value.includes(pattern)
}

async function togglePreset(pattern: string): Promise<void> {
  inputError.value = null
  // 启用新预设前先按真实上限拦截：否则 store 静默拒绝，用户只会觉得按钮失灵。
  if (!isPresetEnabled(pattern) && atLimit.value) {
    inputError.value = `最多添加 ${MAX_FILE_EXCLUDE_PATTERNS} 条排除规则`
    return
  }
  await preferencesStore.toggleFileExcludePattern(pattern)
}

async function addCustomPattern(): Promise<void> {
  inputError.value = null
  const trimmed = newPattern.value.trim()
  if (trimmed === '') return
  if (trimmed.length > MAX_FILE_EXCLUDE_PATTERN_LENGTH) {
    inputError.value = `规则长度不能超过 ${MAX_FILE_EXCLUDE_PATTERN_LENGTH} 个字符`
    return
  }
  if (fileExcludePatterns.value.includes(trimmed)) {
    inputError.value = '该规则已存在'
    return
  }
  if (atLimit.value) {
    inputError.value = `最多添加 ${MAX_FILE_EXCLUDE_PATTERNS} 条排除规则`
    return
  }
  const ok = await preferencesStore.addFileExcludePattern(trimmed)
  if (ok) {
    newPattern.value = ''
  } else {
    inputError.value = '添加规则失败'
  }
}

async function removePattern(pattern: string): Promise<void> {
  await preferencesStore.removeFileExcludePattern(pattern)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    void addCustomPattern()
  }
}
</script>

<template>
  <div class="settings-section-stack">
    <!-- 1. 显示与默认视图：两行同卡，用分隔线代替两张独立卡片的边框噪音。 -->
    <section class="plugin-card" aria-labelledby="settings-display-title">
      <h3 id="settings-display-title" class="plugin-card-label">显示与默认视图</h3>
      <div class="plugin-card-body divide-y divide-desk-line">
        <div class="plugin-card-row">
          <span class="text-sm font-medium">已排除项显示</span>
          <div class="segment w-full sm:w-80" role="group" aria-label="已排除项显示模式">
            <AppButton
              v-for="option in showHiddenOptions"
              :key="String(option.value)"
              variant="unstyled"
              class="segment-option"
              :class="showHiddenFiles === option.value ? 'is-selected' : ''"
              :aria-pressed="showHiddenFiles === option.value"
              :disabled="!ready"
              @click="preferencesStore.setShowHiddenFiles(option.value)"
            >
              {{ option.label }}
            </AppButton>
          </div>
        </div>

        <div class="plugin-card-row">
          <span class="text-sm font-medium">默认打开视图（已打开的标签不变）</span>
          <div class="segment w-full sm:w-80" role="group" aria-label="Markdown 默认视图">
            <AppButton
              v-for="option in markdownViewOptions"
              :key="option.value"
              variant="unstyled"
              class="segment-option"
              :class="markdownDefaultView === option.value ? 'is-selected' : ''"
              :aria-pressed="markdownDefaultView === option.value"
              :disabled="!ready"
              @click="preferencesStore.setMarkdownDefaultView(option.value)"
            >
              {{ option.label }}
            </AppButton>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. 文件排除规则：预设与自定义同卡分层，计数分母与实际约束集合一致。 -->
    <section class="plugin-card" aria-labelledby="settings-rules-title">
      <div class="plugin-card-label-row">
        <h3 id="settings-rules-title" class="plugin-card-label">文件排除规则</h3>
        <span class="plugin-card-meta">已启用 {{ fileExcludePatterns.length }} / {{ MAX_FILE_EXCLUDE_PATTERNS }}</span>
      </div>
      <div class="plugin-card-body divide-y divide-desk-line">
        <div class="plugin-card-zone">
          <div class="plugin-card-row-title">常见预设规则</div>
          <div class="mt-3 flex flex-wrap gap-2">
            <AppButton
              v-for="pattern in PRESET_PATTERNS"
              :key="pattern"
              variant="unstyled"
              class="file-preset-badge"
              :class="{ 'is-active': isPresetEnabled(pattern) }"
              :aria-pressed="isPresetEnabled(pattern)"
              :title="isPresetEnabled(pattern) ? `点击禁用 ${pattern}` : `点击启用 ${pattern}`"
              @click="togglePreset(pattern)"
            >
              <span class="file-preset-dot"></span>
              <span>{{ pattern }}</span>
            </AppButton>
          </div>
        </div>

        <div class="plugin-card-zone">
          <div class="plugin-card-row-title">自定义排除规则</div>
          <div class="mt-3 flex gap-2">
            <input
              v-model="newPattern"
              type="text"
              class="text-control flex-1"
              placeholder="例如：*.tmp、temp/ 或 debug.log"
              aria-label="新增排除规则"
              :maxlength="MAX_FILE_EXCLUDE_PATTERN_LENGTH"
              :disabled="atLimit"
              @keydown="onKeydown"
            >
            <AppButton
              variant="primary"
              :disabled="newPattern.trim() === '' || atLimit"
              @click="addCustomPattern"
            >
              添加规则
            </AppButton>
          </div>
          <p class="mt-2 text-xs text-desk-muted">支持文件名、相对路径或通配符；上限 {{ MAX_FILE_EXCLUDE_PATTERNS }} 条含常见排除规则。</p>
          <p v-if="inputError !== null" class="mt-2 text-xs text-desk-danger" role="alert">{{ inputError }}</p>

          <div class="mt-3">
            <p class="text-xs font-medium text-desk-muted mb-2">已添加的自定义规则</p>
            <p v-if="customPatterns.length === 0" class="text-xs text-desk-muted py-2">
              暂无自定义排除规则。也可以在右侧文件树右键具体文件隐藏。
            </p>
            <ul v-else class="space-y-1.5 max-h-60 overflow-y-auto scroll-area">
              <li
                v-for="pattern in customPatterns"
                :key="pattern"
                class="flex items-center justify-between rounded px-2.5 py-1.5 text-xs bg-desk-surface border border-desk-border"
              >
                <span class="font-mono text-desk-ink truncate mr-2">{{ pattern }}</span>
                <AppButton
                  variant="unstyled"
                  class="text-desk-muted hover:text-desk-danger p-1"
                  :aria-label="`删除规则 ${pattern}`"
                  @click="removePattern(pattern)"
                >
                  <template #tooltip>删除规则 {{ pattern }}</template>
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                </AppButton>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
