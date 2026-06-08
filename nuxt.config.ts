import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  modules: [
    '@nuxt/a11y',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/eslint',
    '@nuxtjs/color-mode',
    '@vueuse/nuxt',
    '@nuxt/fonts',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/test-utils',
    '@nuxt/scripts',
    '@nuxt/hints'
  ],

  colorMode: {
    // AI modified: keep Nuxt color-mode classes aligned with Tailwind's `.dark` selector variant.
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
  },

  icon: {
    // AI modified: serve the requested Lucide icon set from the local Iconify JSON dependency.
    serverBundle: 'local',
  },

  i18n: {
    // AI modified: keep route behavior simple while loading messages from dedicated YAML files.
    strategy: 'no_prefix',
    defaultLocale: 'zh',
    langDir: 'locales',
    vueI18n: './i18n.config.ts',
    locales: [
      { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.yaml' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.yaml' },
    ],
    detectBrowserLanguage: false,
  },

  vite: {
    // AI modified: enable Tailwind CSS v4 through the official Vite plugin.
    plugins: [tailwindcss()]
  }
})
