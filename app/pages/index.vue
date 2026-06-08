<script setup lang="ts">
const colorMode = useColorMode()
const { t } = useI18n()
const { $starterInfo } = useNuxtApp()
const { starterDemo } = useStarterDemo()

const activeThemeLabel = computed(() => (
  colorMode.value === 'dark' ? t('theme.dark') : t('theme.light')
))

const starterDemoStatusLabel = computed(() => starterDemoStatus(starterDemo.value.status))
</script>

<template>
  <!-- AI modified: move starter homepage content under Nuxt's file-based pages directory. -->
  <div class="grid flex-1 gap-6 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
    <section class="space-y-6">
      <div class="rounded-lg border border-app-border bg-app-surface p-6 shadow-sm sm:p-8">
        <p class="text-sm font-medium text-app-primary">
          {{ t('app.currentTheme') }}
        </p>
        <h2 class="mt-3 text-4xl font-semibold tracking-normal text-app-text sm:text-5xl">
          {{ activeThemeLabel }}
        </h2>
        <p class="mt-4 max-w-2xl text-base leading-7 text-app-muted">
          {{ t('app.description') }}
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div class="rounded-lg border border-app-border bg-app-primary-soft p-5">
          <p class="text-sm font-medium text-app-muted">
            {{ t('swatches.soft') }}
          </p>
          <p class="mt-3 text-2xl font-semibold text-app-primary-strong">
            Violet
          </p>
        </div>
        <div class="rounded-lg border border-app-primary bg-app-primary p-5 text-white dark:text-app-bg">
          <p class="text-sm font-medium opacity-80">
            {{ t('swatches.primary') }}
          </p>
          <p class="mt-3 text-2xl font-semibold">
            Action
          </p>
        </div>
        <div class="rounded-lg border border-app-border bg-app-surface-muted p-5">
          <p class="text-sm font-medium text-app-muted">
            {{ t('swatches.surface') }}
          </p>
          <p class="mt-3 text-2xl font-semibold text-app-text">
            Layer
          </p>
        </div>
      </div>
    </section>

    <aside class="rounded-lg border border-app-border bg-app-surface p-6 shadow-sm">
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-4 border-b border-app-border pb-4">
          <span class="text-sm font-medium text-app-muted">{{ t('tokens.background') }}</span>
          <span class="h-7 w-16 rounded-md border border-app-border bg-app-bg" />
        </div>
        <div class="flex items-center justify-between gap-4 border-b border-app-border pb-4">
          <span class="text-sm font-medium text-app-muted">{{ t('tokens.card') }}</span>
          <span class="h-7 w-16 rounded-md border border-app-border bg-app-surface" />
        </div>
        <div class="flex items-center justify-between gap-4 border-b border-app-border pb-4">
          <span class="text-sm font-medium text-app-muted">{{ t('tokens.primary') }}</span>
          <span class="h-7 w-16 rounded-md border border-app-primary bg-app-primary" />
        </div>
        <div class="flex items-center justify-between gap-4">
          <span class="text-sm font-medium text-app-muted">{{ t('tokens.text') }}</span>
          <span class="h-7 w-16 rounded-md border border-app-border bg-app-text" />
        </div>
      </div>

      <!-- AI modified: show each Nuxt starter directory demo through the homepage. -->
      <div class="mt-6 border-t border-app-border pt-6">
        <p class="text-sm font-medium text-app-primary">
          Nuxt structure demo
        </p>
        <dl class="mt-4 grid gap-3 text-sm">
          <div class="flex items-center justify-between gap-4">
            <dt class="text-app-muted">
              API
            </dt>
            <dd class="font-medium text-app-text">
              {{ starterDemo.message }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-app-muted">
              Status
            </dt>
            <dd class="font-medium text-app-text">
              {{ starterDemoStatusLabel }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-app-muted">
              Plugin
            </dt>
            <dd class="font-medium text-app-text">
              {{ $starterInfo.name }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-app-muted">
              Shared
            </dt>
            <dd class="font-medium text-app-text">
              {{ starterDemo.source }}
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  </div>
</template>
