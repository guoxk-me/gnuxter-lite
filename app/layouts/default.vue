<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <main class="min-h-dvh bg-app-bg text-app-text transition-colors duration-300">
    <NuxtRouteAnnouncer />

    <section class="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 py-6 sm:px-8 sm:py-8">
      <header class="flex flex-col gap-5 border-b border-app-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0">
          <p class="text-sm font-medium text-app-primary">
            {{ t('app.eyebrow') }}
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-normal text-app-text sm:text-4xl">
            {{ t('app.title') }}
          </h1>
        </div>

        <!-- AI modified: remove the preference wrapper component while preserving independent controls. -->
        <div
          class="preference-controls"
          :aria-label="t('controls.label')"
          role="group"
        >
          <ColorModeSwitch />
          <LanguageSwitch />
        </div>
      </header>

      <slot />
    </section>
  </main>
</template>

<style scoped>
.preference-controls {
  display: inline-flex;
  align-items: center;
  gap: 1rem;
}
</style>
