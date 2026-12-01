<script setup lang="ts">
const { t, locale } = useI18n()
const { data: visits, status } = await usePageView()
const started = useTimeAgoIntl(() => visits.value?.startAt ?? Date.now(), {
  get locale() { return locale.value },
})
</script>

<template>
  <p class="mt-6 inline-flex min-h-7 flex-wrap items-center justify-center gap-x-1.5 rounded-full border border-border/75 bg-muted/45 px-3 py-1 text-xs text-muted-foreground tabular-nums">
    <template v-if="visits">
      <span class="relative flex size-1.5" aria-hidden="true">
        <span class="absolute size-full rounded-full bg-primary/50 motion-safe:animate-ping" />
        <span class="relative size-full rounded-full bg-primary" />
      </span>
      {{ t('pageview.summary', visits.pageview) }}
      <!-- The live clock starts after hydration so SSR text stays stable. -->
      <ClientOnly><span> · {{ t('pageview.started', { time: started }) }}</span></ClientOnly>
    </template>
    <template v-else>
      {{ t(status === 'error' ? 'pageview.unavailable' : 'pageview.loading') }}
    </template>
  </p>
</template>
