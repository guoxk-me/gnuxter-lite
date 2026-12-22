# 模板自身维护指南（Maintainers Only）

> 本文件仅面向维护 `gnuxter-lite` 模板仓库本身的作者。使用本模板开发业务项目的开发者请阅读 [AGENTS.md](../AGENTS.md) 与 [README.md](../README.md)。

## 1. Lite 定位与双仓同步守卫

- `gnuxter-lite` 与 `gnuxter` 独立演进、共享 Nuxt 4 基础底座：
  - 修复共同能力（主题、UI SDK、i18n、SEO/Takumi OG、PWA、WebMCP、子路径兼容）时，先核实 `gnuxter` 是否同存问题；
  - **守住 Lite 轻量边界**：不把完整版的重型远端状态、表单、安全中间件或额外浏览器 E2E 工具引入本仓。

## 2. `g-cli` 与依赖对齐

- `g-cli` 通过 `gh:guoxk-me/gnuxter-lite#dev` 拉取本模板（默认来源分支为 `dev`）。若未来变更来源分支或增加初始化脚本，同步更新 `g-cli/src/templates.ts` 与 `g-cli/README.md`。
- CI 与本地统一使用 `package.json` 声明的 `pnpm@10.24.0`。

## 3. 规范防漂移同步清单

| 模板变更类型 | 必须同步检查 |
| --- | --- |
| 增删 Nuxt 模块、SEO/PWA 配置或目录结构 | [AGENTS.md](../AGENTS.md) · [.agents/rules/nuxt-architecture.md](../.agents/rules/nuxt-architecture.md) · [.agents/rules/ui-i18n-and-seo.md](../.agents/rules/ui-i18n-and-seo.md) |
| 增删共享组件、插件或工具 | [.agents/skills/feature-dev-assistant/references/capabilities.md](../.agents/skills/feature-dev-assistant/references/capabilities.md) |
| 变更 `package.json` 脚本或 Node/pnpm 版本 | [AGENTS.md](../AGENTS.md) · [CONTRIBUTING.md](../CONTRIBUTING.md) · [.agents/rules/testing.md](../.agents/rules/testing.md) |
