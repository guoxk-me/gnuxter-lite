# 全特性有机落地详细实施计划（Vitesse 极简美学 × 生产级 AI-Ready & PWA Nuxt 4 模板）

> 本文档面向实施阶段编写，所有 API、组件名、Prop 签名和包版本均已对照当前仓库的 `node_modules` 与 npm 源核实。目标是**保持当前 Vitesse 极简视觉纯净度**，同时让全部模块（现有 14 个 + 新增 PWA 共 15 个）在网站的真实功能、`<head>` 元信息、分享链路、AI Agent 接口与生产安全配置中**全部真正生效**，不写任何“功能说明书 / About 展示页”。

---

## 1. 总体架构与能力映射

```mermaid
flowchart TB
  subgraph UI["极简视觉层（保持当前 Vitesse 纯净度）"]
    Home["/ 首页\nNuxtImg 品牌徽标 · InputEntry · PageView"]
    Hi["/hi/[name] 问候页\nPinia 历史 · 复制分享链接(useClipboard + SdkToast)"]
    Err["error.vue · 极简 404/错误页"]
    Dock["default.vue · Skip Link + 底部四图标 Dock"]
    Toaster["app.vue · VitePwaManifest + UiToaster(SdkToastRegion) + PwaPrompt"]
  end

  subgraph Native["无 UI 污染的真实平台能力层"]
    SEO["@nuxtjs/seo + @takumi-rs/core\nsite · titleTemplate · og:locale · theme-color\nSchema.org JSON-LD · robots · sitemap · llms.txt\n动态 OG 卡片 SiteCard.takumi.vue"]
    WebMCP["WebMCP · @ui-sdk/vue/agent\napp/plugins/webmcp.client.ts\ndocument.modelContext (snapshot/query/act)"]
    PWA["PWA (P1) · @vite-pwa/nuxt\nmanifest · Service Worker (prompt) · 更新 Toast"]
    Scripts["@nuxt/scripts\napp/plugins/analytics.client.ts\n按环境变量按需空闲加载 Umami"]
    Prod["Nitro 生产配置\nrouteRules 安全头 · /api/health · /api/pageview"]
  end

  Home --> SEO
  Hi --> SEO
  Hi --> Toaster
  PWA --> Toaster
  Dock --> WebMCP
  Home --> WebMCP
  Prod --> Home
```

### 需要确认的关键依赖与约定

> [!IMPORTANT]
> **仅新增 2 个必要依赖**（其余全部复用项目已有模块）：
> 1. **`@vite-pwa/nuxt`（`^2.0.5`）**：提供 P1 完整 PWA（Manifest + Service Worker），原生兼容 Nuxt 4 与 Vite 8 / Rolldown。
> 2. **`@takumi-rs/core`（`^2.22.1`）**：`nuxt-og-image@7.3.0` 官方推荐的原生 Rust 图片渲染器，无需无头浏览器，单个依赖即可高性能渲染 `.takumi.vue` 动态 OG 分享图。
> - **WebMCP 零新增依赖**：复用已安装的 `@ui-sdk/vue/agent`（`createAgent` + `registerTools`）。
> - **Toast 零新增依赖**：复用已安装的 `@ui-sdk/vue/toast`（`SdkToastRegion` / `SdkToast*` / `toast`）。

> [!WARNING]
> **生产运行时必须注意的 3 个关键约束**：
> 1. **PWA + Nitro SSR 路由安全**：`@vite-pwa/nuxt` 的 `workbox.navigateFallback` **必须显式设为 `null`**（切勿设为 `'/'`），否则 Service Worker 会拦截 `/hi/[name]`、`/api/*`、`/sitemap.xml`、`/robots.txt`、`/_og/*` 等服务端路由。
> 2. **OG 图片 URL 签名密钥**：`nuxt-og-image@7` 在生产环境启用 URL 签名，依赖 `NUXT_APP_SECRET`（至少 32 字符）。需在 `.env.example` 与 `README.md` 明确记录，并在生产/E2E 验证时注入 `NUXT_APP_SECRET` 测试 `/_og/...` 返回 `200 image/png`。
> 3. **禁止在源码中添加 `// AI modified:` 临时注释**；所有新增文件必须符合 `@antfu/eslint-config` 与 `nuxt typecheck` 规范。

---

## 2. 变更清单（按实施顺序排列）

### 阶段 1：依赖安装与品牌/PWA 图标资产

#### [MODIFY] [package.json](../../package.json)
- 安装依赖：
  ```bash
  pnpm add @vite-pwa/nuxt @takumi-rs/core
  ```
- 保持原有脚本与 `devDependencies` 不变；运行后确认 `pnpm-lock.yaml` 同步更新且 `--strict-peer-dependencies` 无报错。

#### [NEW] 品牌图标与 PWA 图标资产（`public/`）
利用 `node_modules` 中 `@nuxt/image` 已附带的 `sharp`（或纯 SVG 源图 + `sharp` 一次性生成脚本，生成后不留临时脚本），基于统一极简几何风格（极简纸飞机/折翼菱形，浅色干净圆角底 + 克制 Violet 主色 `#6d28d9` 线条，确保暗/亮背景下均清晰锐利）生成以下 4 个静态资源：
- [NEW] `public/icon.png`（`128×128` 透明或极简圆角徽标，供首页 `<NuxtImg>` 与 `apple-touch-icon` 使用）
- [NEW] `public/pwa-192x192.png`（`192×192`）
- [NEW] `public/pwa-512x512.png`（`512×512`）
- [NEW] `public/pwa-maskable-512x512.png`（`512×512`，带安全内边距 safe-zone padding >= 20%，浅色实底 `#fdfdfe` 供 Android 自适应图标裁切）

---

### 阶段 2：Nuxt 配置、环境变量与 Nitro 安全/健康检查

#### [MODIFY] [nuxt.config.ts](../../nuxt.config.ts)
在保留全部 14 个现有模块的基础上，注册 `@vite-pwa/nuxt` 并补齐生产级站点、SEO、PWA、Scripts 与安全头配置：

```ts
import tailwindcss from '@tailwindcss/vite'

const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const siteName = process.env.NUXT_PUBLIC_SITE_NAME || 'gnuxter-lite'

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
    '@nuxt/hints',
    '@ui-sdk/vue',
    '@vite-pwa/nuxt',
  ],

  appConfig: {
    repoUrl: 'https://github.com/guoxk-hb/gnuxter-lite',
  },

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
    description: '轻量、克制的 Nuxt 4 起始模板',
    defaultLocale: 'zh-CN',
  },

  robots: {
    disallow: ['/api', '/hi'],
  },

  sitemap: {
    zeroRuntime: true,
    exclude: ['/hi/**'],
  },

  ogImage: {
    defaults: {
      component: 'SiteCard',
      width: 1200,
      height: 630,
    },
  },

  pwa: {
    registerType: 'prompt',
    manifest: {
      name: siteName,
      short_name: siteName,
      description: '轻量、克制的 Nuxt 4 起始模板',
      lang: 'zh-CN',
      start_url: '/',
      display: 'standalone',
      theme_color: '#fdfdfe',
      background_color: '#fdfdfe',
      icons: [
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,png,svg,ico,woff2}'],
      navigateFallback: null,
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
    },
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
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  },

  uiSdk: { prefix: 'Sdk' },

  fonts: {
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
        file: 'zh.yaml'
      },
      {
        code: 'en',
        language: 'en-US',
        name: 'English',
        file: 'en.yaml'
      },
    ],
    detectBrowserLanguage: false,
  },

  vite: {
    plugins: [
      tailwindcss()
    ],
  },
})
```

> [!NOTE]
> 请同时检查 [public/_robots.txt](../../public/_robots.txt)：`@nuxtjs/robots` 会读取 `nuxt.config.ts` 的 `robots.disallow` 生成 `/robots.txt`；若 `public/_robots.txt` 与 `nuxt.config.ts` 规则重复或冲突，应移除 `public/_robots.txt`，统一由 `nuxt.config.ts` 的 `robots` 配置单一管理。

#### [MODIFY] [.env.example](../../.env.example)
补充完整且带注释的环境变量模板：
```dotenv
# Site & SEO (@nuxtjs/seo / nuxt-site-config / nuxt-ai-ready)
NUXT_PUBLIC_SITE_URL=http://localhost:3000
NUXT_PUBLIC_SITE_NAME=gnuxter-lite

# OG Image URL signing secret (32+ chars, required in production; generate via `npx nuxt-og-image generate-secret`)
# NUXT_APP_SECRET=

# Optional privacy-friendly analytics (@nuxt/scripts - Umami; stays completely dormant when unset)
# NUXT_PUBLIC_UMAMI_WEBSITE_ID=
# NUXT_PUBLIC_UMAMI_HOST_URL=
# NUXT_PUBLIC_UMAMI_SCRIPT_URL=
```

#### [NEW] [shared/types/health.ts](../../shared/types/health.ts)
```ts
export interface HealthStatus {
  status: 'ok'
  uptime: number
  timestamp: string
}
```

#### [NEW] [server/api/health.get.ts](../../server/api/health.get.ts)
```ts
import type { HealthStatus } from '~~/shared/types/health'

export default defineEventHandler((): HealthStatus => ({
  status: 'ok',
  uptime: Math.round(process.uptime()),
  timestamp: new Date().toISOString(),
}))
```

---

### 阶段 3：客户端插件层（WebMCP + 按需 Analytics）

#### [NEW] [app/plugins/webmcp.client.ts](../../app/plugins/webmcp.client.ts)
利用已安装的 `@ui-sdk/vue/agent` 在客户端渲染前初始化页面 Agent 并桥接到浏览器 WebMCP（`document.modelContext.registerTool`）：
- **已核对 API**：`createAgent`、`registerTools` 来自 `@ui-sdk/vue/agent`（`registerTools` 会安全检查 `globalThis.document?.modelContext`，在不支持 WebMCP 的浏览器中静默 no-op）。
- **安全授权策略（`allow`）**：普通无副作用操作（如填表、切主题、切语言）默认放行；标记了 `data-agent-confirm` 的敏感操作交由用户显式确认（`window.confirm(step.confirm)`）。
- 同时暴露 `$webmcp`（包含 `agent` 与 `unregister`），方便测试与调试，并在 `window` `pagehide` / 热更新销毁时安全反注册。

```ts
import { createAgent, registerTools } from '@ui-sdk/vue/agent'

export default defineNuxtPlugin(() => {
  const agent = createAgent()
  const unregister = registerTools(agent, {
    allow: (step) => {
      if (!step.confirm)
        return true
      return typeof window !== 'undefined'
        ? window.confirm(step.confirm)
        : false
    },
  })

  if (import.meta.hot)
    import.meta.hot.dispose(unregister)

  return {
    provide: {
      webmcp: {
        agent,
        unregister,
      },
    },
  }
})
```

#### [NEW] [app/plugins/analytics.client.ts](../../app/plugins/analytics.client.ts)
使用 `@nuxt/scripts` 内置的 `useScriptUmamiAnalytics`，按环境变量惰性加载：
- 未设置 `NUXT_PUBLIC_UMAMI_WEBSITE_ID` 时**直接 return**，不插入任何 `<script>`、不发起任何网络请求。
- 配置后使用 `scriptOptions: { trigger: 'onNuxtReady' }` 延迟到水合完成后加载，零阻塞首屏。

```ts
export default defineNuxtPlugin(() => {
  const { umamiWebsiteId, umamiHostUrl, umamiScriptUrl } = useRuntimeConfig().public
  if (!umamiWebsiteId)
    return

  useScriptUmamiAnalytics({
    websiteId: umamiWebsiteId,
    ...(umamiHostUrl
      ? { hostUrl: umamiHostUrl }
      : {}),
    ...(umamiScriptUrl
      ? {
          scriptInput: { src: umamiScriptUrl }
        }
      : {}),
    scriptOptions: {
      trigger: 'onNuxtReady',
    },
  })
})
```

---

### 阶段 4：动态 OG 图片模板 + 全局 Toast + PWA 更新提示

#### [NEW] [app/components/OgImage/SiteCard.takumi.vue](../../app/components/OgImage/SiteCard.takumi.vue)
采用与站点完全一致的 **Vitesse 极简黑白灰 + 克制 Violet 点缀**（1200×630），基于 `nuxt-og-image@7` Takumi 渲染器编写：
- **Props**：
  - `title: string`（主标题，如 `gnuxter-lite` 或 `你好，小林`）
  - `description?: string`（副标题）
  - `eyebrow?: string`（顶部小标识，默认 `gnuxter-lite`）
- **视觉规范**：
  - 深炭黑底色 `#121215` + 极细外框内嵌区（`padding: 64px`）
  - 顶部左侧一个极简 Violet 小圆点（`#a78bfa`）+ 等宽 `eyebrow`
  - 中部超大紧凑排版标题（`64px`，`font-weight: 600`，`#f4f4f6`，`line-height: 1.15`）+ 柔和灰副标题（`28px`，`#9ca3af`，最多 2 行截断）
  - 底部一条极细分割线（`#27272a`）+ 左侧站点名 + 右侧 `Nuxt 4 · Tailwind v4 · UI SDK` 极简署名

> [!TIP]
> Takumi 模板中避免使用依赖运行态 CSS 变量的类名（如 `bg-background`、`text-primary`），直接使用明确 Hex 色值（与 `main.css` 暗色模式视觉一致）和标准布局属性（Flexbox / 固定字号），以确保服务端 PNG 渲染稳定且零回退差异。

#### [NEW] [app/components/ui/UiToaster.vue](../../app/components/ui/UiToaster.vue)
基于已核对的 `@ui-sdk/vue/toast`（`SdkToastRegion`、`SdkToast`、`SdkToastTitle`、`SdkToastDescription`、`SdkToastAction`、`SdkToastClose`）封装全局极简 Toast 容器：
- 定位：`fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-xs flex-col gap-2 sm:right-6 sm:bottom-6`（移动端不溢出，桌面端克制停靠右下角，且与居中的底部 Dock 互不遮挡）。
- Props：`<SdkToastRegion side="bottom" align="end" :max-visible="3" :pending-announcement="t('toast.loading')" class="...">`。
- 每条 Toast（`<SdkToast>`）：
  - 样式：`popup-surface flex items-start gap-3 px-3.5 py-3 text-sm`（复用 `main.css` 的 `bg-popover`、`border`、`shadow-sm`、`data-starting-style` / `data-ending-style` 过渡规范）。
  - 内部结构：
    - 左侧状态图标（`item.type === 'success'` 用 `lucide:check` + `text-primary`；`info` 用 `lucide:info`；`error` 用 `lucide:alert-circle`）。
    - 中部 `<SdkToastTitle class="font-medium text-foreground" />` + `<SdkToastDescription class="mt-0.5 text-xs text-muted-foreground" />`。
    - 操作按钮 `<SdkToastAction v-if="item.action" class="ml-auto shrink-0 cursor-pointer rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted" />`。
    - 关闭按钮 `<SdkToastClose :aria-label="t('toast.close')" class="ml-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Icon name="lucide:x" class="size-3.5" aria-hidden="true" /></SdkToastClose>`。

#### [NEW] [app/components/PwaPrompt.vue](../../app/components/PwaPrompt.vue)
零侵入、无固定占位的 PWA 生命周期桥接组件（仅渲染逻辑，不占任何页面视觉空间）：
- 客户端读取 `const { $pwa } = useNuxtApp()`。
- `watch(() => $pwa?.needRefresh, (needRefresh) => { ... })`：
  - 当 `needRefresh` 变为 `true` 时，调用 `@ui-sdk/vue/toast` 的 `toast.info(...)`：
    ```ts
    toast.info({
      id: 'pwa-update',
      title: t('pwa.updateTitle'),
      description: t('pwa.updateDescription'),
      duration: Number.POSITIVE_INFINITY,
      action: {
        label: t('pwa.reload'),
        onAction: () => $pwa?.updateServiceWorker(true),
      },
    })
    ```
  - 当 `offlineReady` 变为 `true` 时，可弹出一条短提示 `toast.success(t('pwa.offlineReady'))`（`duration: 3000`）。

#### [MODIFY] [app/app.vue](../../app/app.vue)
挂载 `<VitePwaManifest />`、`<UiToaster />` 与 `<PwaPrompt />`：
```vue
<template>
  <VitePwaManifest />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <UiToaster />
  <PwaPrompt />
</template>
```

---

### 阶段 5：布局、页面与 SEO / `<NuxtImg>` / 分享闭环升级

#### [MODIFY] [app/layouts/default.vue](../../app/layouts/default.vue)
在保持当前极简居中布局与 4 图标底部 Dock 完全不变的前提下，补齐全站真实元信息与无障碍细节：
1. **动态 `<head>` 与 `theme-color`**：
   - `htmlAttrs: { lang: localeProperties.value.language }`
   - `titleTemplate: title => title && title !== $starterInfo.name ? \`${title} · ${$starterInfo.name}\` : $starterInfo.name`
   - 动态 `<meta name="theme-color">`：暗色 `#121215`、浅色 `#fdfdfe`（与 `main.css` 画布一致），加上 `apple-touch-icon`（`/icon.png`）。
2. **全站 SEO Meta & Schema.org**：
   - `useSeoMeta({ ogSiteName: $starterInfo.name, ogLocale: () => localeProperties.value.language.replace('-', '_'), twitterCard: 'summary_large_image' })`
   - `useSchemaOrg([defineWebSite({ name: $starterInfo.name, description: () => t('app.description') }), defineWebPage()])`
3. **无障碍 Skip Link（键盘 Tab 可见，平时完全隐形）**：
   - 在 `<div class="flex min-h-dvh flex-col px-6 py-10">` 顶部加入：
     ```html
     <a
       href="#main-content"
       class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:border focus:bg-popover focus:px-3 focus:py-2 focus:text-sm focus:text-foreground focus:shadow-sm"
     >
       {{ t('nav.skipToContent') }}
     </a>
     ```
   - 给 `<main>` 添加 `id="main-content"` 与 `tabindex="-1"`（配合 `focus:outline-none`）。

#### [MODIFY] [app/pages/index.vue](../../app/pages/index.vue)
1. **接入 `<NuxtImg>`**：将原 `<span ...><Icon name="lucide:send" /></span>` 替换为基于 `public/icon.png` 的 `<NuxtImg>` 品牌徽标（保持 `size-11 rounded-xl border` 的极简比例，显式 `width="44" height="44" format="webp" preload` 防 CLS）：
   ```html
   <NuxtImg
     src="/icon.png"
     :alt="$starterInfo.name"
     width="44"
     height="44"
     format="webp"
     preload
     class="size-11 rounded-xl border object-cover"
   />
   ```
2. **接入动态 OG 分享图**：
   ```ts
   defineOgImage('SiteCard', {
     title: $starterInfo.name,
     description: () => t('app.description'),
     eyebrow: 'Nuxt 4 Starter',
   })
   ```

#### [MODIFY] [app/pages/hi/[name].vue](../../app/pages/hi/%5Bname%5D.vue)
1. **接入个性化动态 OG 分享图 + `useSeoMeta` 描述**：
   ```ts
   useSeoMeta({
     title: () => t('hi.greeting', { name: name.value }),
     description: () => t('hi.description'),
   })
   defineOgImage('SiteCard', {
     title: () => t('hi.greeting', { name: name.value }),
     description: () => t('hi.description'),
     eyebrow: 'gnuxter-lite',
   })
   ```
2. **接入「复制分享链接」闭环（VueUse `useClipboard` + `@ui-sdk/vue/toast` `toast`）**：
   - 将底部操作区改为两个克制并排小按钮（`mt-6 flex items-center gap-2`）：
     - 原 `<UiButton variant="outline" size="sm" @click="navigateTo('/')">{{ t('hi.back') }}</UiButton>`
     - 新增 `<UiButton variant="ghost" size="sm" @click="shareLink">`：带 `lucide:check`（复制成功后短时切换）或 `lucide:link` 图标 + `{{ copied ? t('hi.copied') : t('hi.copyLink') }}`。
   - `shareLink()` 实现：
     - 从 `window.location.href` 获取当前完整 URL，通过 `useClipboard({ legacy: true })` 调用 `copy(url)`；
     - 成功后触发 `toast.success(t('hi.copiedToast'))`；失败时触发 `toast.error(t('hi.copyFailed'))`。

---

### 阶段 6：国际化、测试与文档同步

#### [MODIFY] [i18n/locales/zh.yaml](../../i18n/locales/zh.yaml) & [i18n/locales/en.yaml](../../i18n/locales/en.yaml)
补充以下新增文案键（保持现有全部键名不变）：
- `nav.skipToContent`: `跳至正文` / `Skip to content`
- `hi.copyLink`: `复制链接` / `Copy link`
- `hi.copied`: `已复制` / `Copied`
- `hi.copiedToast`: `分享链接已复制` / `Share link copied`
- `hi.copyFailed`: `复制失败，请手动复制地址栏链接` / `Copy failed. Please copy the URL from the address bar.`
- `toast.close`: `关闭提示` / `Close notification`
- `toast.loading`: `处理中` / `Loading`
- `pwa.updateTitle`: `发现新版本` / `Update available`
- `pwa.updateDescription`: `刷新页面即可应用最新更新` / `Reload to apply the latest version.`
- `pwa.reload`: `刷新` / `Reload`
- `pwa.offlineReady`: `已就绪，支持离线访问` / `Ready to work offline`

#### [MODIFY] [test/unit/i18n-config.test.ts](../../test/unit/i18n-config.test.ts)
- 保持原有 YAML 校验，新增校验 `skipToContent`、`copyLink`、`pwa` 等关键新键在中英文文件中均存在。

#### [NEW] [test/unit/webmcp.test.ts](../../test/unit/webmcp.test.ts)
- 模拟 `document.modelContext.registerTool`（`vi.fn()`），验证 `createAgent` + `registerTools` 会正确注册 `snapshot`、`query`、`act` 三个工具，且卸载函数能正常调用而不抛错；同时验证无 `document.modelContext` 时静默无异常。

#### [MODIFY] [test/nuxt/component.test.ts](../../test/nuxt/component.test.ts)
- 补充测试：
  1. `DefaultLayout` 包含 `a[href="#main-content"]` Skip Link 及 `<main id="main-content">`；
  2. `GreetingPage`（`/hi/Nuxt`）渲染「复制链接」按钮并支持点击触发；
  3. `UiToaster` 能响应 `toast.success(...)` 渲染对应提示并支持关闭。

#### [MODIFY] [test/e2e/example.test.ts](../../test/e2e/example.test.ts)
- 在保留原有 `/`、`/hi/nuxt`、`/api/pageview` 断言基础上，补充验证：
  1. `GET /api/health` 返回 `{ status: 'ok', uptime: expect.any(Number), timestamp: expect.any(String) }` 且响应头含 `cache-control: no-store`；
  2. `GET /` 响应头包含安全头 `x-content-type-options: nosniff`、`referrer-policy`、`x-frame-options`，HTML 包含 JSON-LD（`application/ld+json`）、`<meta property="og:image"`、`<link rel="manifest"` 与 `<img`（来自 `<NuxtImg>`）；
  3. `GET /robots.txt` 包含 `Disallow: /api` 与 `Disallow: /hi`；
  4. `GET /sitemap.xml` 返回 `200` 且包含首页地址、不含 `/hi/`。

#### [MODIFY] [README.md](../../README.md)
- 同步更新技术栈（新增 `@vite-pwa/nuxt`、`@takumi-rs/core`、WebMCP `@ui-sdk/vue/agent`）、环境变量说明（`NUXT_APP_SECRET`、`NUXT_PUBLIC_UMAMI_*`）与目录结构（`app/components/OgImage/`、`app/plugins/webmcp.client.ts`、`app/plugins/analytics.client.ts`、`server/api/health.get.ts`）。

---

## 3. 验证计划（Verification Plan）

### 自动化验证（Node 版本需满足 `engines.node`，如 `24.15.0`）
```bash
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm lint
pnpm typecheck
pnpm test --run
pnpm build
```
确认 `pnpm build` 输出中：
- 无 `[nuxt-ai-ready] WARN Set site.url...` 告警；
- 无 `[@nuxtjs/sitemap] No dynamic sources detected...` 提示；
- 生成 `.output/public/manifest.webmanifest` 与 `.output/public/sw.js`。

### 生产服务 + 浏览器端到端检查（Playwright）
以 `NUXT_APP_SECRET`（32+ 随机字符）启动 `node .output/server/index.mjs`，验证：
1. **桌面端（1440×900）与移动端（390×844、320×740）**：零横向溢出、零控制台报错、零 Hydration 警告。
2. **`<NuxtImg>`**：首页品牌徽标图片 `naturalWidth > 0` 且加载成功。
3. **动态 OG 分享图**：从 `/` 和 `/hi/Nuxt` 的 `<meta property="og:image">` 提取 URL 并直接请求，确认返回 `200` 且 `content-type` 为 `image/png`。
4. **SEO & AI-Ready 端点**：`/robots.txt`、`/sitemap.xml`、`/llms.txt`、`/api/health`、`/manifest.webmanifest` 均返回 `200`。
5. **分享闭环 + Toast**：在 `/hi/Nuxt` 点击「复制链接」，确认右下角弹出 Toast 提示并可关闭。
6. **无障碍 Skip Link**：进入 `/` 后首次按 `Tab`，确认焦点落在「跳至正文」链接且视觉可见。
7. **WebMCP**：在页面注入 mock `document.modelContext.registerTool`（via `page.addInitScript`）后加载首页，确认自动注册了 `snapshot`、`query`、`act` 3 个工具，且调用 `snapshot` 能返回页面上的 UI SDK 组件列表。
8. **Analytics 静默性**：未设置 `NUXT_PUBLIC_UMAMI_WEBSITE_ID` 时，页面无任何外部 Umami 网络请求。
