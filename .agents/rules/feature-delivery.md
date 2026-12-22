---
description: Change-impact delivery checklist and confirmation gates for daily and full-feature work in gnuxter-lite.
---

# 关联交付与确认门

## 按改动类型自动检查（存在影响才同步，尊重用户限定范围）

| 当你修改了 | 必须同时检查 |
| --- | --- |
| 新增或调整页面路由 | `i18n/locales/zh.yaml` 与 `en.yaml`、页面 SEO 元信息（title/description/`noindex`）、`nuxt.config.ts` 中 `sitemap`、子路径 `NUXT_APP_BASE_URL` 兼容 |
| 新增或调整 `server/api/` 接口 | `shared/types/` 共享类型、入参校验、错误状态码、`nuxt.config.ts` 中 `robots.disallow`、`test/e2e/` SSR 测试 |
| 修改分享图或离线体验 | `app/components/OgImage/`、`server/routes/_og/`、`public/offline.htm` 与 PWA 缓存策略 |
| 修改公共 UI 组件或主题变量 | `app/assets/css/main.css` 明暗主题、`@nuxt/a11y` 可访问性与 `test/nuxt/` 组件测试 |
| 修改数据请求或 Pinia store | SSR 水合一致性（`useFetch`/`useAsyncData` key 显式化与 `$fetch` 写后刷新） |

## 确认门（默认执行 vs 必须先确认）

| 操作类型 | 行为 |
| --- | --- |
| 检索现有代码、复用 `app/components/ui/` 与 `shared/`、补齐双语/SEO/测试、运行 `pnpm lint && pnpm typecheck` 与单测 | **直接执行** |
| 需求存在关键交互或路由/多语言 URL 歧义 | **先确认**，不自行编造 |
| 新增直接第三方依赖（尤其可能破坏 Lite 轻量定位的依赖）或大范围重构 | **先确认** |

## 禁止默默省略

- 任何可见文案变更必须同步更新 `i18n/locales/zh.yaml` 与 `i18n/locales/en.yaml`。
- 交付汇报须如实区分已执行的测试项目（`unit` / `nuxt` / `e2e` / `build`）与未验证项。
