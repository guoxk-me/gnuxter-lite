<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const { t, localeProperties } = useI18n()
// AI modified: errors render outside the default layout and need their own theme metadata.
const colorMode = useColorMode()
const { $starterInfo } = useNuxtApp()
const message = computed(() => t(error.statusCode === 404
  ? 'error.notFound'
  : 'error.generic'))
useHead(() => ({
  title: message.value,
  meta: [
    {
      name: 'theme-color',
      content: colorMode.value === 'dark'
        ? '#09090b'
        : '#ffffff',
    },
  ],
  htmlAttrs: { lang: localeProperties.value.language },
}))
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center px-6 py-10 text-center">
    <section class="flex flex-1 flex-col items-center justify-center">
      <h1 class="font-mono text-5xl font-medium tracking-tight tabular-nums">
        {{ error.statusCode }}
      </h1>
      <UiSeparator class="my-4 w-8" />
      <p class="text-sm text-muted-foreground">
        {{ message }}
      </p>
      <UiButton class="mt-6" size="sm" @click="clearError({ redirect: '/' })">
        <Icon name="lucide:arrow-left" aria-hidden="true" />
        {{ t('error.backHome') }}
      </UiButton>
    </section>
    <p class="mt-6 font-mono text-[11px] tracking-wide text-muted-foreground">
      {{ $starterInfo?.name }}
    </p>
  </main>
</template>
