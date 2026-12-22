---
description: Core coding standards for readable, minimal, maintainable Nuxt 4, Vue 3, and TypeScript code in gnuxter-lite.
---

# 编码规范（可读易改、轻量克制）

## 核心原则

- **可读易改、拒绝过度工程**：`gnuxter-lite` 追求克制与清晰。单次使用的简单逻辑就地编写，不为简单字段映射或假设的未来需求制造抽象层或引入重型依赖。
- **高内聚、低耦合**：
  - 组件专注 UI 与交互编排；数据请求与浏览器副作用（监听器、定时器、WebMCP/PWA）收口到 composable 或 `*.client.ts` 插件。
  - `app/components/ui/` 保持业务无关，通过 props/slots 复用。
- **收敛修改范围**：只改当前任务所需代码，不顺手重构无关文件。

## 命名与 TypeScript 约束

- 组件使用 `PascalCase.vue`（`app/pages/` 按 Nuxt 文件路由命名）；工具、composable 与 Nitro API 文件使用 `kebab-case`（如 `use-page-view.ts`、`health.get.ts`）。
- 布尔状态用 `is`/`has`/`can`/`should` 前缀；数组用复数名；类型/接口用 `PascalCase`（不加 `I` 前缀）。
- 禁止显式 `any`；使用 `valibot` 或显式类型守卫校验外部不可信输入，避免 `as` 强转掩盖错误。
- 生产代码禁止残留 `console.log`；注释只解释**为什么（SSR 限制、子路径兼容、业务约束）**；删除功能时同步清理废弃代码、孤立 `zh.yaml`/`en.yaml` 文案与失效测试。
- 遵循 `@nuxt/eslint` + `@antfu/eslint-config` 风格，不随意关闭规则绕过 Lint。
