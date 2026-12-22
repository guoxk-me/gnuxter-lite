---
name: feature-dev-assistant
description: >-
  Orchestrates lightweight Nuxt 4 feature development, daily incremental edits,
  and read-only reviews in gnuxter-lite. Selects the right working mode, checks
  existing app/server/shared capabilities first, protects Lite minimalism,
  routes to add-nuxt-feature, and runs a final DoD check. Use for any
  non-trivial page, Nitro API, SEO/OG change, bug fix, or review in
  gnuxter-lite.
---

# Gnuxter Lite 开发小助手

## 1. 先选模式

| 模式 | 触发示例 | 行为 |
| --- | --- | --- |
| **分析/审查模式** | `/plan`、review、先分析、评估方案 | 只读核查代码、SSR 与轻量边界，**不修改文件** |
| **日常增量模式** | 改样式、补文案、修接口或单测 Bug | 定位目标文件 → 按 [feature-delivery.md](../../rules/feature-delivery.md) 查联动影响（双语/SEO/robots/单测）→ 实施验证；**不贴完整阶段清单** |
| **完整开发模式** | 新增完整页面 + Nitro API + SEO/OG + 三层测试 | 按 [references/pipeline.md](references/pipeline.md) 分阶段推进，按需裁剪不适用阶段 |

## 2. 先读后写（防重复造轮子与依赖膨胀）

1. 先查阅 [references/capabilities.md](references/capabilities.md)，优先复用 `app/components/ui/`、`cn()`、Nuxt 原生 `useFetch`/`$fetch`、`valibot`、`@nuxtjs/seo` 与 Takumi OG。
2. 守住 Lite 轻量定位：不擅自引入重型远端状态、表单、安全中间件或额外浏览器 E2E 工具。
3. 新增页面或接口时，遵循 [add-nuxt-feature](../add-nuxt-feature/SKILL.md)。

## 3. 确认门边界

- **直接执行**：检索代码、复用现有组件与工具、同步 `zh.yaml`/`en.yaml`、补齐三层 Vitest 测试、运行 `pnpm lint && pnpm typecheck` 与单测。
- **先确认再写入**：业务规则或路由/多语言结构存在歧义、新增直接第三方依赖或大范围重构。

## 4. 结束前反向自查（DoD）

收尾前对照改动反查（如实标出“已完成 / 不适用 / 未验证”）：

- [ ] **轻量与分层**：未引入非必要重依赖；`shared/` 环境无关；浏览器逻辑做客户端隔离；无密钥进入 `public`
- [ ] **双语与 SEO**：`zh.yaml` 与 `en.yaml` 同步更新；新增 API 已评估 `robots.disallow`；动态页 SEO/OG 正确
- [ ] **子路径与 PWA**：兼容 `NUXT_APP_BASE_URL`；离线重连页与缓存策略未破坏
- [ ] **门禁验收**：通过 `pnpm lint && pnpm typecheck` 与受影响的 `test:unit` / `test:nuxt` / `test:e2e` / `build`
