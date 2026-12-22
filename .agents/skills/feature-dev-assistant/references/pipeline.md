# Gnuxter Lite 完整功能开发流程

仅在**完整开发模式**（新增完整页面、Nitro API 或端到端轻量功能）下按此流程推进，按任务裁剪不适用阶段。

```text
阶段 1 需求与轻量评估 ─► 阶段 2 shared 契约与 Nitro API ─► 阶段 3 页面/组件与双语
  ─► 阶段 4 SEO/OG 与子路径校验 ─► 阶段 5 三层 Vitest 测试 ─► 阶段 6 静态检查与构建
```

## 阶段 1：需求与轻量评估
- **必读**：`AGENTS.md`、[capabilities.md](capabilities.md)。
- 确认路由、是否需要 Nitro API、SEO 收录策略，确保不破坏 Lite 轻量定位。

## 阶段 2：`shared/` 契约与 Nitro API
- 在 `shared/types/` 与 `shared/utils/` 定义前后端共享类型与纯函数。
- 实现 `server/api/` 路由并用 `valibot` 校验输入，评估 `nuxt.config.ts` 中 `robots.disallow`。

## 阶段 3：页面、组件与双语
- 在 `app/pages/` 与 `app/components/` 复用 `app/components/ui/`、`cn()` 与 OKLCH 主题色。
- 使用 Nuxt `useFetch`/`useAsyncData` 读取数据，`$fetch` 提交后刷新对应 key；浏览器专用逻辑做好客户端隔离。
- 同步更新 `i18n/locales/zh.yaml` 与 `en.yaml`。

## 阶段 4：SEO、OG 与子路径兼容
- 配置页面 Head/SEO 元信息、`noindex`/`sitemap` 与所需 Takumi OG 模板，确保兼容 `NUXT_APP_BASE_URL`。

## 阶段 5：三层 Vitest 测试补齐
- 按影响范围补充 `test/unit/`、`test/nuxt/`、`test/e2e/`（Nitro SSR）。

## 阶段 6：静态检查与构建验收
- 运行：`pnpm lint && pnpm typecheck && pnpm test:unit --run && pnpm test:nuxt --run && pnpm test:e2e --run && pnpm build`（子路径变更时补跑 `NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run`）。
