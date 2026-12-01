<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <SdkToastRegion
    v-slot="{ toast: notice }" side="bottom" align="end" :max-visible="3" :pending-announcement="t('toast.loading')"
    class="fixed inset-auto right-4 bottom-32 z-50 m-0 flex w-[calc(100vw-2rem)] max-w-xs flex-col gap-2 border-0 bg-transparent p-0 lg:right-6 lg:bottom-6"
  >
    <SdkToast class="popup-surface flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm">
      <Icon :name="notice.type === 'success' ? 'lucide:check' : notice.type === 'error' ? 'lucide:circle-alert' : 'lucide:info'" :class="notice.type === 'error' ? 'text-destructive' : 'text-primary'" class="mt-0.5 shrink-0" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        <SdkToastTitle class="font-medium" />
        <SdkToastDescription v-if="notice.description" class="mt-1 text-xs text-muted-foreground" />
      </div>
      <SdkToastAction v-if="notice.action" class="shrink-0 cursor-pointer rounded-lg border border-input bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted" />
      <SdkToastClose :aria-label="t('toast.close')" class="grid size-7 shrink-0 cursor-pointer place-items-center rounded hover:bg-muted">
        <Icon name="lucide:x" aria-hidden="true" />
      </SdkToastClose>
    </SdkToast>
  </SdkToastRegion>
</template>
