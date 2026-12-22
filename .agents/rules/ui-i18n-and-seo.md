---
description: Rules for UI SDK components, Tailwind CSS v4 OKLCH tokens, color mode, YAML i18n, SEO/Takumi OG images, PWA, and WebMCP in gnuxter-lite.
---

# UI、国际化、SEO 与 PWA 规范

## UI 与样式

- 交互基础控件优先复用 `app/components/ui/`（`UiButton`、`UiInput`、`UiSeparator`、`UiToaster`、`UiTooltip`）与 `@ui-sdk/vue`，保留键盘操作与焦点管理。
- 样式合并统一使用 [app/utils/cn.ts](../../app/utils/cn.ts)；主题令牌遵循 [app/assets/css/main.css](../../app/assets/css/main.css) 的 OKLCH 语义色与 `@nuxtjs/color-mode`（跟随系统 / 明亮 / 暗色）。
- 图标使用 `@nuxt/icon`（本地 Lucide），图片使用 `@nuxt/image`，字体使用 `@nuxt/fonts`。

## 国际化（`@nuxtjs/i18n`）

- 默认中文 `zh`，英文 `en`。所有用户可见文本**必须同步维护 [i18n/locales/zh.yaml](../../i18n/locales/zh.yaml) 与 [i18n/locales/en.yaml](../../i18n/locales/en.yaml)**，禁止硬编码业务文案。

## SEO、分享图、PWA 与 WebMCP

- 新增业务 API 时评估 [nuxt.config.ts](../../nuxt.config.ts) 的 `robots.disallow`；不希望被搜索收录的页面标记 `noindex` 并配置 `sitemap.exclude`。
- 服务端分享图（`1200 x 630` PNG）通过 Takumi 渲染，模板维护在 `app/components/OgImage/`。
- PWA 保持 `registerType: 'prompt'` 与离线重连页 [public/offline.htm](../../public/offline.htm)（使用系统字体，不把服务端 OG 字体打入离线缓存）。
- 在 [app/plugins/webmcp.client.ts](../../app/plugins/webmcp.client.ts) 暴露页面操作时，带写副作用或敏感操作的元素必须标注 `data-agent-confirm`。
