---
description: Rules for ESLint, typecheck, Vitest unit/nuxt/e2e test projects, and Conventional Commits in gnuxter-lite.
---

# 测试、检查与提交规范

## 静态检查与三层测试

| 检查项 | 命令 | 职责 |
| --- | --- | --- |
| ESLint 检查 | `pnpm lint`（修复用 `pnpm lint:fix`） | `@nuxt/eslint` + `@antfu/eslint-config` |
| 类型检查 | `pnpm typecheck` | `nuxt typecheck`（含 `test/unit` 与 `test/e2e` Node 项目） |
| 单元测试 | `pnpm test:unit --run` | `test/unit/` 纯 Node 工具与逻辑 |
| Nuxt 组件测试 | `pnpm test:nuxt --run` | `test/nuxt/` `@nuxt/test-utils` 组件与页面 |
| SSR 端到端测试 | `pnpm test:e2e --run` | `test/e2e/` Nitro 路由、分享图与站点发现文件（子路径验证加 `NUXT_APP_BASE_URL=/starter/`） |
| 生产构建 | `pnpm build` | 验证 Nitro 与前端完整产物 |

- 仓库未定义 `pnpm check` 快捷脚本，静态检查请显式运行 `pnpm lint && pnpm typecheck`。
- `simple-git-hooks` + `lint-staged` 在提交前自动校验暂存文件；提交信息遵循 Conventional Commits（首行 ≤ 100 字符，`<type>(<scope>): <subject>`）。
