<!--
  会话阅读控制条：对话区顶部的一行窄带，只保留「展开 / 折叠之前的对话」一个开关，
  早期轮次的整体展开与收起由它控制。

  文件、技能、MCP、插件的计数胶囊与明细浮层已移除，产物信息改由画布右侧的本轮产物块
  （SessionArtifactsRail）按回答归组展示：同一份信息只在一处展示。
  窄带本身不画底色，底线只画在消息列宽内，与下方消息卡片左右同边。
-->
<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRuntimeStore } from '../stores/runtime'
import { useSessionViewStore } from '../stores/session-view'
import AppButton from '../../ui/AppButton.vue'

const runtimeStore = useRuntimeStore()
const sessionViewStore = useSessionViewStore()
const { displayMessages: messages } = storeToRefs(runtimeStore)

/**
 * 是否存在可折叠的历史轮：轮以用户消息为界，会话开头没有用户输入的 AI 消息也算一轮前置轮。
 * 当前轮与上一轮默认就展开，所以少于三轮时没有可收起的内容，开关整块不渲染。
 */
const hasHistoryTurn = computed(() => {
  const userCount = messages.value.filter(message => message.role === 'user').length
  const leadTurn = messages.value.length > 0 && messages.value[0]?.role !== 'user'
  return userCount + (leadTurn ? 1 : 0) > 2
})

/** 全局默认展开当前轮与上一轮；更早轮次的默认开合由它控制，单轮的手动开合按会话保存在 session-view。 */
const historyExpanded = computed(() => sessionViewStore.historyExpanded)

/** 早期对话的整体折叠：只改阅读状态，不触碰消息内容与滚动位置。 */
function onToggleHistory(): void {
  sessionViewStore.toggleHistoryExpanded()
}
</script>

<template>
  <section v-if="hasHistoryTurn" class="session-activity" aria-label="对话阅读控制">
    <div class="session-activity-row chat-column mx-auto">
      <AppButton
        variant="unstyled"
        class="session-activity-process"
        :aria-expanded="historyExpanded"
        :title="historyExpanded ? '收起当前轮与上一轮之外的对话，只留用户输入与一行 AI 摘要' : '展开已加载轮次；缺失详情在进入视口时读取'"
        @click="onToggleHistory"
      >
        <span>{{ historyExpanded ? '折叠之前的对话' : '展开已加载对话' }}</span>
        <span aria-hidden="true">{{ historyExpanded ? '⌃' : '⌄' }}</span>
      </AppButton>
    </div>
  </section>
</template>
