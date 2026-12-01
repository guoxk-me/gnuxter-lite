<script setup lang="ts">
const { localeProperties, t } = useI18n()
const route = useRoute()
const { $starterInfo, $pwa } = useNuxtApp()
const appConfig = useAppConfig()
// AI modified: use the mounted app's icon on every route, including nested greetings.
const iconPath = `${useRuntimeConfig().app.baseURL.replace(/\/$/, '')}/icon.png`
const colorMode = useColorMode()
useSeoMeta({
  ogSiteName: $starterInfo.name,
  ogLocale: () => localeProperties.value.language?.replace('-', '_'),
  twitterCard: 'summary_large_image',
})
useSchemaOrg([
  defineWebSite({
    name: $starterInfo.name,
    description: () => t('app.description'),
  }),
  defineWebPage(),
])
useHead(() => ({
  titleTemplate: title => title && title !== $starterInfo.name
    ? `${title} · ${$starterInfo.name}`
    : $starterInfo.name,
  link: [
    { rel: 'icon', type: 'image/png', href: iconPath },
    { rel: 'apple-touch-icon', href: iconPath },
  ],
  meta: [
    {
      name: 'theme-color',
      content: colorMode.value === 'dark'
        ? '#0e0e11'
        : '#fcfcfd',
    },
  ],
  htmlAttrs: { lang: localeProperties.value.language },
}))
</script>

<template>
  <div class="relative isolate flex min-h-dvh flex-col px-6 py-10">
    <div aria-hidden="true" class="canvas-atmosphere pointer-events-none fixed inset-0 -z-10" />
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:bg-popover focus:px-3 focus:py-2 focus:text-sm">
      {{ t('nav.skipToContent') }}
    </a>
    <NuxtRouteAnnouncer />
    <main id="main-content" tabindex="-1" class="flex flex-1 flex-col items-center justify-center">
      <slot />
    </main>
    <footer class="mt-12 flex flex-col items-center gap-3">
      <nav :aria-label="t('nav.label')" class="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-popover/85 p-1 shadow-xs backdrop-blur-md">
        <UiTooltip v-slot="{ triggerProps }" :label="t('nav.home')">
          <NuxtLink v-bind="triggerProps" to="/" class="icon-control" :class="{ 'bg-muted text-foreground': route.path === '/' }" :aria-label="t('nav.home')">
            <Icon name="lucide:house" aria-hidden="true" />
          </NuxtLink>
        </UiTooltip>
        <UiSeparator orientation="vertical" class="mx-0.5 h-4" />
        <ColorModeSwitch />
        <LanguageSwitch />
        <UiTooltip v-slot="{ triggerProps }" label="GitHub">
          <a v-bind="triggerProps" :href="appConfig.repoUrl" target="_blank" rel="noreferrer" class="icon-control" aria-label="GitHub">
            <Icon name="lucide:github" aria-hidden="true" />
          </a>
        </UiTooltip>
        <ClientOnly>
          <UiTooltip v-if="$pwa?.showInstallPrompt" v-slot="{ triggerProps }" :label="t('nav.install')">
            <button v-bind="triggerProps" class="icon-control" :aria-label="t('nav.install')" @click="$pwa.install()">
              <Icon name="lucide:download" aria-hidden="true" />
            </button>
          </UiTooltip>
        </ClientOnly>
      </nav>
      <p class="font-mono text-[11px] tracking-wide text-muted-foreground">
        {{ $starterInfo.name }}
      </p>
    </footer>
  </div>
</template>
