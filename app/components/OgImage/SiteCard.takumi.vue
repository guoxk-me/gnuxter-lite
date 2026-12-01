<script setup lang="ts">
defineProps<{ title: string, description?: string, eyebrow: string, domain: string }>()
</script>

<template>
  <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Noto Sans SC', sans-serif; width: 1200px; height: 630px; padding: 64px; background-color: #0e0e11; background-image: radial-gradient(ellipse at 88% 12%, rgba(167, 139, 250, 0.22), transparent 52%); color: #f4f4f6;">
    <div style="display: flex; align-items: center; gap: 14px; font-size: 24px;">
      <svg width="42" height="42" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="62" height="62" rx="16" fill="#201d30" stroke="#51465f" />
        <path d="M12 29 51 14 39 49 29 38 23 44 22 34Z" fill="#f4f4f6" />
        <path d="m22 34 23-16-16 20-6 6Z" fill="#a78bfa" />
      </svg>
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
