# gnuxter-lite

> Vitesse 风格的轻量级 Nuxt 4 + Vue 3.5 + TypeScript + Tailwind CSS v4 + UI SDK + Pinia + i18n + SEO/Takumi OG + PWA 应用模板。
> 本文件与 `.agents/` 面向**业务项目开发**；模板自身维护规范见 [docs/template-maintenance.md](docs/template-maintenance.md)。

## 不可违背红线

1. **守住 Lite 轻量定位**：本模板保持精简克制，默认使用 Nuxt 4 原生 `useFetch` / `useAsyncData` / `$fetch`；**不擅自引入**重型客户端状态库、表单框架、安全中间件或额外 E2E 框架。
2. **Nuxt 4 目录与 SSR 安全**：前后端共享类型与纯工具放 `shared/`，服务端接口放 `server/`，前端代码放 `app/`；浏览器专用逻辑必须放在 `*.client.ts` / `*.client.vue` 或受 `import.meta.client` / `onMounted` 保护。
3. **密钥与子路径兼容**：私密密钥（如 `NUXT_APP_SECRET`）仅存服务端 `runtimeConfig`，绝不暴露至 `runtimeConfig.public` 或 `appConfig`；路由、资源、sitemap 与 PWA 需兼容子路径部署 `NUXT_APP_BASE_URL`。
4. **双语、SEO 与 UI SDK**：所有可见文案同步维护 `i18n/locales/zh.yaml` 与 `en.yaml`；新增非公开 API 评估 `robots.disallow`；交互基础控件优先复用 `app/components/ui/` 与 `@ui-sdk/vue`。
5. **统一 Lint 与类型检查**：由 `@nuxt/eslint` + `@antfu/eslint-config` 托管规范与格式，改动后必过 `pnpm lint && pnpm typecheck`。

## 先读后写（任务路由）

修改代码前，按任务类型先读取对应 `.agents/rules/` 文件（不依赖工具自动加载）：

| 当前任务 | 必须先阅读 |
| --- | --- |
| 任何代码新增、修改或重构 | [.agents/rules/coding-standards.md](.agents/rules/coding-standards.md)、[.agents/rules/feature-delivery.md](.agents/rules/feature-delivery.md) |
| 调整页面、Nitro 服务端接口、插件、配置或子路径 | [.agents/rules/nuxt-architecture.md](.agents/rules/nuxt-architecture.md) |
| 开发 UI 组件、主题、双语、SEO、OG 分享图或 PWA | [.agents/rules/ui-i18n-and-seo.md](.agents/rules/ui-i18n-and-seo.md) |
| 编写单测、Nuxt 组件测、SSR 端到端测试或准备提交 | [.agents/rules/testing.md](.agents/rules/testing.md) |

## Skills（`.agents/skills/`）

| Skill | 触发场景 |
| --- | --- |
| [feature-dev-assistant](.agents/skills/feature-dev-assistant/SKILL.md) | 统筹分析/日常增量/完整轻量 Nuxt 功能开发、查询已有能力与收尾 DoD 反查 |
| [add-nuxt-feature](.agents/skills/add-nuxt-feature/SKILL.md) | 新增轻量页面、Nitro API、双语、SEO/OG 与三层 Vitest 测试流程 |

## 核心验证命令

- 静态检查（ESLint + Nuxt Typecheck）：`pnpm lint && pnpm typecheck`
- 三层测试（单测 / 组件 / SSR E2E）：`pnpm test:unit --run` · `pnpm test:nuxt --run` · `pnpm test:e2e --run`
- 子路径与生产构建：`NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run` · `pnpm build`

## 延伸阅读

- 项目说明：[README.md](README.md) · 贡献与提交规范：[CONTRIBUTING.md](CONTRIBUTING.md) · 模板维护：[docs/template-maintenance.md](docs/template-maintenance.md)
