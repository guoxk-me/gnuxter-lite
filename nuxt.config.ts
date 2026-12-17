import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'

const siteName = process.env.NUXT_PUBLIC_SITE_NAME || 'gnuxter-lite'
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const description = '轻量、克制的 Nuxt 4 起始模板'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // AI modified: the unit and SSR suites run in Node and share its type-checking project.
  typescript: {
    nodeTsConfig: {
      include: ['../test/unit/**/*.ts', '../test/e2e/**/*.ts'],
    },
  },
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
    url: siteUrl,
    name: siteName,
    description,
    defaultLocale: 'zh-CN',
  },
  robots: {
    // AI modified: only the origin root can publish crawler rules.
    robotsTxt: baseURL === '/',
    disallow: ['/api/health', '/api/pageview'],
  },
  seo: {
    // AI modified: visitor names that differ in case identify different greetings.
    canonicalLowercase: false,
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
  hooks: {
    'ai-ready:llms-txt': function ({ sections }) {
      // AI modified: the default resources section assumes a local robots.txt.
      if (baseURL === '/')
        return
      const resources = sections?.find(section => section.title === 'LLM Resources')
      if (resources) {
        resources.title = 'Site resources'
        resources.links = [
          { title: 'sitemap.xml', href: new URL(`${baseURL.replace(/\/$/, '')}/sitemap.xml`, siteUrl).href },
        ]
      }
    },
  },
  skewProtection: { serviceWorker: false },
  pwa: {
    registerType: 'prompt',
    includeAssets: ['offline.htm'],
    manifest: {
      name: siteName,
      short_name: siteName,
      description,
      lang: 'zh-CN',
      // AI modified: resolve launch and icon URLs relative to the installed manifest.
      start_url: './',
      display: 'standalone',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      icons: [
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        {
          src: 'pwa-maskable-512x512.png',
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
            // AI modified: match routes relative to the deployed worker's directory.
            const scopePath = new URL('.', globalThis.location.href).pathname
            if (!url.pathname.startsWith(scopePath))
              return false
            const pagePath = url.pathname.slice(scopePath.length)
            if (pagePath.startsWith('hi/'))
              return true
            return !/^(?:api|_og|_nuxt|_ipx|_i18n|_fonts)(?:\/|$)/.test(pagePath)
              && !/\.(?:txt|xml|json|webmanifest|js|css|png|ico|woff2?)$/i.test(pagePath)
          },
          handler: 'NetworkOnly',
          options: {
            precacheFallback: { fallbackURL: 'offline.htm' },
          },
        },
      ],
    },
    client: { installPrompt: true },
    devOptions: { enabled: false },
  },
  routeRules: {
    // AI modified: preview crawlers need the HTML even when search indexing is disabled.
    '/hi/**': { robots: 'noindex, follow' },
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
        // AI modified: only the server-side share image uses this font.
        preload: false,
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
    // AI modified: Nitro renders share cards with the same locale as a direct visit.
    experimental: { localeDetector: './locale-detector.ts' },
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
