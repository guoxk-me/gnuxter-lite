<script setup lang="ts">
defineProps<{ title: string, description?: string, eyebrow: string, domain: string }>()
</script>

<template>
  <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Noto Sans SC', sans-serif; width: 1200px; height: 630px; padding: 64px; border-top: 4px solid #8e51ff; background-color: #09090b; color: #f4f4f6;">
    <div style="display: flex; align-items: center; gap: 14px; font-size: 24px;">
      <!-- AI modified: keep share cards in sync with the app icon. -->
      <img src="/icon.png" width="42" height="42" alt="">
      {{ eyebrow }}
    </div>
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <div :style="{ fontSize: title.length > 30 ? '48px' : '64px', letterSpacing: '-0.03em', fontWeight: 600, lineHeight: 1.15, overflowWrap: 'anywhere' }">
        {{ title }}
      </div>
      <div style="font-size: 26px; line-height: 1.4; color: #a1a1aa;">
        {{ description }}
      </div>
    </div>
    <div style="display: flex; justify-content: space-between; padding-top: 24px; border-top: 1px solid #27272a; font-size: 20px; color: #aaaab6;">
      <span style="flex-grow: 1;">{{ domain }}</span><span>Nuxt 4 · Tailwind v4 · UI SDK</span>
    </div>
  </div>
</template>
