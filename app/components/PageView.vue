<script setup lang="ts">
const { t, locale } = useI18n()
const { data: visits, status } = await usePageView()
const started = useTimeAgoIntl(() => visits.value?.startAt ?? Date.now(), {
  get locale() { return locale.value },
})
</script>

<template>
  <p class="mt-6 flex flex-wrap items-center justify-center gap-x-1.5 text-xs text-muted-foreground tabular-nums">
    <template v-if="visits">
      <span>{{ t('pageview.summary', visits.pageview) }}</span>
      <!-- The live clock starts after hydration so SSR text stays stable. -->
      <ClientOnly>
        <span aria-hidden="true">·</span>
        <span>{{ t('pageview.started', { time: started }) }}</span>
      </ClientOnly>
    </template>
    <template v-else>
      {{ t(status === 'error' ? 'pageview.unavailable' : 'pageview.loading') }}
    </template>
  </p>
</template>
