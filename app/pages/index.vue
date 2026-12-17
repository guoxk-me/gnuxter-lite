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
    <NuxtImg src="/icon.png" alt="" width="40" height="40" format="webp" preload class="size-10 rounded-lg border border-border/80" />
    <h1 class="mt-5 font-mono text-xl font-medium tracking-tight text-balance sm:text-2xl">
      {{ $starterInfo.name }}
    </h1>
    <p class="mt-2 max-w-xs text-sm leading-relaxed text-pretty text-muted-foreground">
      {{ t('app.description') }}
    </p>
    <InputEntry />
    <PageView />
  </section>
</template>
