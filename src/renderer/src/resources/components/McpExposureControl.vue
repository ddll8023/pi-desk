<!-- 工具使用方式直出切换：四档分段控件，选中即写入，不弹确认、不打开抽屉。
     控件受控于展示模型里的 exposure：写入失败时行数据不变，选中态自然回弹，错误由右栏的错误条承接。
     项目级只读、被项目覆盖、认证无法安全回写时禁用，并把原因写在控件下方——禁用必须给理由。
     配置里未写 exposure 时显示为「默认」：Pi 的默认值由 Pi 决定，这里只把控件落到当前默认档，不主动写文件。 -->
<script setup lang="ts">
import { computed } from 'vue'
import AppSegmented from '../../ui/AppSegmented.vue'
import { DEFAULT_EXPOSURE, exposureDescriptions, exposureOptions } from '../services/mcp-server-form'
import type { ServerDisplay } from '../services/mcp-server-display'

const props = defineProps<{
  item: ServerDisplay
  /** 写入进行中或结果未知时禁用。 */
  blocked: boolean
}>()
const emit = defineEmits<{ change: [exposure: string] }>()

const value = computed(() => props.item.exposure ?? DEFAULT_EXPOSURE)
const description = computed(() => exposureDescriptions[value.value] ?? '')
const disabledReason = computed(() => {
  if (props.item.canEditExposure) return ''
  if (props.item.scope === '项目 · 只读') return '项目级配置为只读，请在项目的 .pi/mcp.json 中修改。'
  if (props.item.scope === '项目覆盖') return '工具使用方式由项目的 .pi/mcp.json 覆盖。'
  return '此认证方式无法在表单中安全编辑，请修改原配置文件。'
})
const isDefault = computed(() => props.item.exposure === null)
</script>

<template>
  <div class="mcp-section">
    <div class="mcp-section-head">
      <span class="mcp-section-title">工具使用方式</span>
      <span v-if="isDefault" class="text-2xs text-desk-muted">未写入配置，当前按 Pi 默认</span>
    </div>
    <p class="hint-text mt-1">{{ description }}</p>
    <AppSegmented
      class="mt-3"
      id="mcp-exposure"
      :model-value="value"
      label="工具使用方式"
      :options="exposureOptions"
      :disabled="blocked || !item.canEditExposure"
      @update:model-value="emit('change', $event)"
    />
    <p v-if="disabledReason" class="hint-text mt-2">{{ disabledReason }}</p>
  </div>
</template>
