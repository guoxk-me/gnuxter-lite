<script setup lang="ts">
import { toast } from '@ui-sdk/vue/toast'

const { $pwa } = useNuxtApp()
const { t } = useI18n()

watch(() => $pwa?.needRefresh, (waiting) => {
  if (waiting) {
    toast.info(t('pwa.updateTitle'), {
      id: 'pwa-update',
      description: t('pwa.updateDescription'),
      duration: Number.POSITIVE_INFINITY,
      action: {
        label: t('pwa.reload'),
        onAction: () => $pwa?.updateServiceWorker(true),
      },
    })
  }
}, { immediate: true })

watch(() => $pwa?.offlineReady, (ready) => {
  if (ready)
    toast.success(t('pwa.offlineReady'), { duration: 3000 })
}, { immediate: true })
</script>

<template>
  <span hidden aria-hidden="true" />
</template>
