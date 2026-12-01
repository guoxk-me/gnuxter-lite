<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const { t, localeProperties } = useI18n()
const message = computed(() => t(error.statusCode === 404
  ? 'error.notFound'
  : 'error.generic'))
useHead(() => ({
  title: message.value,
  htmlAttrs: { lang: localeProperties.value.language },
}))
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center px-6 py-10 text-center">
    <h1 class="font-mono text-5xl font-medium tracking-tight">
      {{ error.statusCode }}
    </h1>
    <p class="mt-3 text-sm text-muted-foreground">
      {{ message }}
    </p>
    <UiButton class="mt-6" size="sm" @click="clearError({ redirect: '/' })">
      {{ t('error.backHome') }}
    </UiButton>
  </main>
</template>
