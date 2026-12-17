<!-- 插件清单的图标：按插件标识渲染一段内联 Lucide 路径，供列表行与详情身份头共用。
     只读装饰，描边与尺寸沿用 SettingsNavIcon 的画法；未知标识落到通用插头图标，
     避免清单里出现新插件时整行没有图标。 -->
<script setup lang="ts">
defineProps<{ readonly id: string }>()
</script>

<template>
  <svg
    viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
  >
    <template v-if="id === 'files'">
      <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4" />
      <path d="M14 2v6h6" />
      <path d="m9 18-3-3 3-3" />
      <path d="m15 12 3 3-3 3" />
    </template>

    <template v-else-if="id === 'quick-commands'">
      <path d="m13 2-9 12h7l-1 8 9-12h-7z" />
    </template>

    <template v-else-if="id === 'terminal'">
      <path d="m4 17 6-6-6-6" />
      <path d="M12 19h8" />
    </template>

    <template v-else-if="id === 'git'">
      <path d="M6 3v12" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </template>

    <template v-else-if="id === 'lan-remote'">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
    </template>

    <template v-else-if="id === 'memory'">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
    </template>

    <template v-else-if="id === 'usage'">
      <path d="M3 3v18h18" />
      <path d="M18 17V9M13 17V5M8 17v-3" />
    </template>

    <template v-else-if="id === 'quick-send'">
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
      <path d="M19 17v4M17 19h4" />
    </template>

    <template v-else-if="id === 'acp'">
      <circle cx="12" cy="12" r="2.5" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(45 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-45 12 12)" />
    </template>

    <template v-else>
      <path d="M9 2v6M15 2v6" />
      <path d="M12 22v-4" />
      <path d="M8 8h8v4a4 4 0 0 1-4 4h0a4 4 0 0 1-4-4z" />
    </template>
  </svg>
</template>
