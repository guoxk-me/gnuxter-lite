---
description: Rules for Nuxt 4 directory layering, SSR safety, runtimeConfig secrets, subpath deployment, and minimal dependencies in gnuxter-lite.
---

# Nuxt 架构、SSR 与轻量边界

## 目录分层职责

| 目录 | 职责 | 边界要求 |
| --- | --- | --- |
| `app/` | 前端页面、布局、组件、composables、Pinia store、插件与样式 | 浏览器专用逻辑放 `*.client.ts`/`*.client.vue` 或 `import.meta.client` 保护 |
| `server/` | Nitro API（`server/api/`）、服务端路由（`server/routes/_og/`）与服务端插件 | 负责入参校验、签名读取与接口响应，不导入 `app/` 视图 |
| `shared/` | 前后端共享纯类型（`shared/types/`）与纯工具（`shared/utils/`） | 保持环境无关，Node 与浏览器均可执行 |

## 必须遵守

- **原生数据层优先**：路由首屏与同源数据请求统一使用 Nuxt `useFetch` / `useAsyncData`（跨组件共享时显式指定 `key`），交互提交用 `$fetch` 并在成功后刷新对应 Nuxt data key。
- **SSR 水合安全**：避免在模块顶层或服务端渲染期访问 `window`/`document`/`localStorage`；不在服务端模块级变量存放跨用户可变业务状态。
- **配置与密钥隔离**：`NUXT_APP_SECRET` 等私密密钥仅存 `runtimeConfig` 顶层，绝不暴露至 `runtimeConfig.public` 或 `appConfig`。
- **子路径部署兼容（`NUXT_APP_BASE_URL`）**：路由、资源、sitemap、llms.txt 与 PWA 清单均须兼容非根路径部署（如 `/starter/`）。

## 验证方式

- 静态检查：`pnpm lint && pnpm typecheck`
- 子路径 SSR 验收：`NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run`
