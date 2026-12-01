import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'

const siteName = process.env.NUXT_PUBLIC_SITE_NAME || 'gnuxter-lite'
const description = '轻量、克制的 Nuxt 4 起始模板'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
  },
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
    '@nuxt/hints',
    '@ui-sdk/vue',
    '@vite-pwa/nuxt',
  ],
  appConfig: { repoUrl: 'https://github.com/guoxk-me/gnuxter-lite' },
  runtimeConfig: {
    public: {
      umamiWebsiteId: '',
      umamiHostUrl: '',
      umamiScriptUrl: '',
    },
  },
  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    name: siteName,
    description,
    defaultLocale: 'zh-CN',
  },
  robots: {
    // AI modified: exclude the demo endpoints while keeping Nuxt module assets crawlable.
    disallow: ['/api/health', '/api/pageview', '/hi/'],
  },
  sitemap: {
    zeroRuntime: true,
    urls: ['/'],
    exclude: ['/hi/**'],
  },
  ogImage: {
    defaults: { width: 1200, height: 630 },
  },
  // This SSR template publishes its live catalog without a prerendered full-text export.
  aiReady: { llmsFullTxt: false },
  skewProtection: { serviceWorker: false },
  pwa: {
    registerType: 'prompt',
    includeAssets: ['offline.htm'],
    manifest: {
      name: siteName,
      short_name: siteName,
      description,
      lang: 'zh-CN',
      start_url: '/',
      display: 'standalone',
      theme_color: '#fcfcfd',
      background_color: '#fcfcfd',
      icons: [
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    generateSW: {
      // Keep live SSR responses and use the offline document only when navigation fails.
      navigateFallback: null,
      // The offline document uses system fonts; keep the server's OG font out of its cache.
      globPatterns: ['_nuxt/**/*.{js,css}', '*.png', '*.ico'],
      runtimeCaching: [
        {
          urlPattern: ({ sameOrigin, url, request }) => {
            if (!sameOrigin || request.mode !== 'navigate')
              return false
            if (url.pathname.startsWith('/hi/'))
              return true
            return !/^\/(?:api|_og|_nuxt|_ipx|_i18n|_fonts)(?:\/|$)/.test(url.pathname)
              && !/\.(?:txt|xml|json|webmanifest|js|css|png|ico|woff2?)$/i.test(url.pathname)
          },
          handler: 'NetworkOnly',
          options: {
            precacheFallback: { fallbackURL: '/offline.htm' },
          },
        },
      ],
    },
    client: { installPrompt: true },
    devOptions: { enabled: false },
  },
  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Frame-Options': 'SAMEORIGIN',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      },
    },
    '/api/**': {
      headers: { 'Cache-Control': 'no-store' },
    },
  },
  uiSdk: { prefix: 'Sdk' },
  fonts: {
    // OG rendering also runs on servers without installed Chinese fonts.
    families: [
      {
        name: 'Noto Sans SC',
        src: 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.2.5/files/noto-sans-sc-chinese-simplified-400-normal.woff2',
        global: true,
        weights: [400],
        styles: ['normal'],
      },
    ],
    defaults: {
      styles: ['normal'],
      subsets: ['latin'],
    },
  },

  eslint: {
    config: {
      standalone: false,
    },
  },

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
  },

  icon: {
    serverBundle: 'local',
  },

  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'zh',
    langDir: 'locales',
    vueI18n: './i18n.config.ts',
    locales: [
      {
        code: 'zh',
        language: 'zh-CN',
        name: '中文',
        file: 'zh.yaml',
      },
      {
        code: 'en',
        language: 'en-US',
        name: 'English',
        file: 'en.yaml',
      },
    ],
    detectBrowserLanguage: false,
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
})
