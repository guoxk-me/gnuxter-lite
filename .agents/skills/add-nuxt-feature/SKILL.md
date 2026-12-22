---
name: add-nuxt-feature
description: >-
  Guides adding a new page, Nitro API endpoint, shared types, YAML i18n keys,
  SEO/OG setup, and Vitest unit/nuxt/e2e tests in gnuxter-lite while preserving
  Lite minimalism. Use when adding a new route or Nitro-backed feature in
  gnuxter-lite.
---

# 新增轻量 Nuxt 功能（Gnuxter Lite）

## Prerequisites

- 明确页面路径、是否需要 `server/api/` 接口与 SEO 收录策略（`index` vs `noindex`）。
- 坚持 Lite 轻量原则：数据获取使用 Nuxt 原生 `useFetch` / `useAsyncData` / `$fetch`，入参校验使用内置 `valibot`。

## Steps

1. **定义共享类型与工具（`shared/`）**：在 `shared/types/` 定义请求/响应类型，在 `shared/utils/` 放置环境无关纯工具。
2. **实现 Nitro API（按需，`server/api/`）**：按 HTTP 方法命名（如 `server/api/items.get.ts`），用 `valibot` 校验输入，不暴露私密 `runtimeConfig`；非公开 API 同步评估 [nuxt.config.ts](../../../nuxt.config.ts) 的 `robots.disallow`。
3. **实现页面与组件（`app/`）**：
   - 复用 `app/components/ui/`（`@ui-sdk/vue`）与 [cn.ts](../../../app/utils/cn.ts)；跨组件共享异步数据时显式传 `key`。
   - 浏览器专用逻辑放在 `*.client.vue` / `*.client.ts` 或 `import.meta.client` 保护内；写副作用元素加 `data-agent-confirm`。
4. **同步双语与 SEO/OG**：
   - 同步更新 [i18n/locales/zh.yaml](../../../i18n/locales/zh.yaml) 与 [i18n/locales/en.yaml](../../../i18n/locales/en.yaml)。
   - 配置页面标题/描述、`noindex`/`sitemap` 与所需 Takumi OG 模板，兼顾 `NUXT_APP_BASE_URL` 子路径部署。
5. **补齐三层 Vitest 测试**：纯工具 → `test/unit/`；组件/页面 → `test/nuxt/`；Nitro 接口与 SSR → `test/e2e/`。

## Verification Gate

1. `pnpm lint && pnpm typecheck` 通过（无 `pnpm check` 快捷脚本）。
2. `pnpm test:unit --run && pnpm test:nuxt --run && pnpm test:e2e --run` 通过（必要时跑 `NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run`）。
3. `pnpm build` 通过。

## Common Pitfalls

- 误运行不存在的 `pnpm check` 脚本或引入完整版才有的重型依赖。
- 只更新 `zh.yaml` 遗漏 `en.yaml`。
- 在 SSR 执行路径直接读写 `window` / `localStorage`。
