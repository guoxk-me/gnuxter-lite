<script setup lang="ts">
const { $starterInfo } = useNuxtApp()
const { t } = useI18n()
useSeoMeta({
  title: $starterInfo.name,
  description: () => t('app.description'),
})
defineOgImage('SiteCard', {
  title: $starterInfo.name,
  description: () => t('app.description'),
  eyebrow: 'Nuxt 4 Starter',
  domain: $starterInfo.domain,
})
</script>

<template>
  <section class="flex w-full max-w-sm flex-col items-center text-center">
    <NuxtImg src="/icon.png" alt="" width="48" height="48" format="webp" preload class="size-12 rounded-2xl shadow-sm ring-1 ring-border/70" />
    <h1 class="mt-5 font-mono text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
      {{ $starterInfo.name }}
    </h1>
    <p class="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
      {{ t('app.description') }}
    </p>
    <InputEntry />
    <PageView />
  </section>
</template>
