# gnuxter-lite 依赖全面审计与优化计划

> 本文档对当前 [package.json](../../package.json) 全部 **37 个直接依赖**（24 个 `dependencies` + 13 个 `devDependencies`）进行了源码引用、peer 依赖链与安全审计核查，给出 **可删除的多余依赖、需重新分层的依赖、值得补充的高性价比依赖**，以及明确不建议引入的边界清单。

---

## 1. 全量依赖体检结论

### 1.1 可移除的多余依赖

| 包名 | 当前位置 | 审计事实 | 建议 |
| --- | --- | --- | --- |
| **`@unhead/vue`** | `dependencies` | `nuxt@4.7.1` 已内置直接依赖；全项目源码 **0 处直接 import**；`pnpm-lock.yaml` 中 **0 个包**需要它作为顶层 peer | **直接移除**（零风险） |
| **`playwright-core`** | `devDependencies` | 全项目 `test/` 中 **0 处导入**（当前 `test/e2e/example.test.ts` 仅使用 `$fetch`/`fetch` 做 HTTP SSR 校验）；`@nuxt/test-utils` 与 `nuxt-og-image` 均标为 optional peer | **建议移除**（除非计划后续在 `test/e2e/` 中编写 Chromium 浏览器交互测试） |

> [!NOTE]
> **经核实不可误删的依赖**：
> - **`unstorage`**：`ipx@4.1.0`（`@nuxt/image`）与 `nuxt-og-image@7.3.0` 均将其声明为 peer dependency，在 `--strict-peer-dependencies` 模式下必须保留。
> - **`vue` / `vue-router` / `pinia`**：pnpm 严格隔离下直接导入（如 `app/stores/user.ts`）或作为 `@pinia/nuxt`、`@ui-sdk/vue`、`@nuxt/test-utils` 的必需 peer，必须保留。

---

### 1.2 依赖分层归位（`dependencies` → `devDependencies`）

以下 6 个包目前放在 `dependencies`，但本质上**只参与开发期审计或 Vite/Nitro 构建期打包**，不作为运行时依赖存在：

| 包名 | 实际作用阶段 | 归位收益 |
| --- | --- | --- |
| **`@nuxt/a11y`** | 仅开发期无障碍审计 | 语义归位，净化生产依赖树 |
| **`@nuxt/hints`** | 仅开发期性能/水合提示 | **直接消除 `pnpm audit --prod` 仅剩的 1 条 `minimatch` 中危告警**（`@nuxt/hints > nitropack > archiver > minimatch`），实现 **生产审计 0 漏洞** |
| **`@tailwindcss/vite`** | 构建期 CSS 插件 | 归位 `devDependencies` |
| **`tailwindcss`** | 构建期原子样式引擎 | 归位 `devDependencies` |
| **`@iconify-json/lucide`** | 构建期本地图标集 | 归位 `devDependencies` |
| **`@vite-pwa/nuxt`** | 构建期生成 `sw.js` 与 `manifest` | 归位 `devDependencies` |

归位后，`dependencies` 将从 **24 个精简至 17 个**（纯核心框架 + 运行时 Nuxt 模块），`pnpm audit --prod` 达到 **0 vulnerabilities**。

---

### 1.3 值得为 `gnuxter-lite` 补充的轻量依赖（共 3 项，几乎零额外体积）

| 建议补充 | 目标分组 | 版本 | 为什么要补（结合当前仓库真实痛点） |
| --- | --- | --- | --- |
| **`clsx` + `tailwind-merge`** | `dependencies` | `^2.1.1` / `^3.7.2` | 项目采用 **UI SDK（Headless）+ Tailwind v4**，自建了 `app/components/ui/*`。目前如 [app/pages/hi/[name].vue](../../app/pages/hi/%5Bname%5D.vue) 在 `<UiButton size="sm" class="h-8 px-2.5 text-xs">` 上直接覆写 `UiButton.vue` 内部的 `px-3 text-sm`，**缺少 `tailwind-merge` 会导致覆写结果依赖 CSS 生成顺序（典型隐患）**。补充 `app/utils/cn.ts`（4 行自动导入 `cn()`）后，整套 `ui/` 组件层立刻具备工业级安全的 `class` 覆写能力 |
| **`valibot`** | `dependencies` | `^1.5.0` | **`pnpm-lock.yaml` 中已内置 `valibot@1.5.0`（`@nuxtjs/seo`、`@nuxtjs/robots`、`@nuxtjs/sitemap`、`nuxt-og-image`、`nuxt-schema-org`、`@nuxt/scripts` 6 个模块共用 peer），引入它新增 0 字节 `node_modules` 体积！** 真实业务项目第一天就需要 API 入参/路由/表单校验（配合 Nitro `getValidatedQuery` / `readValidatedBody`），且体积远小于 `zod` |
| **`@types/node`** | `devDependencies` | `^24.0.0`（或匹配 lockfile） | [nuxt.config.ts](../../nuxt.config.ts)、[vitest.config.ts](../../vitest.config.ts)、[server/api/health.get.ts](../../server/api/health.get.ts)、[test/e2e/example.test.ts](../../test/e2e/example.test.ts) 均直接使用 `node:process` / `node:url` / `node:crypto` / `process.uptime()`，目前依赖幽灵依赖（Phantom Dependency）透传，显式声明更稳健 |

---

### 1.4 明确不建议补充的依赖（守住 `lite` 定位）

- ❌ **`zod`**：整个 `@nuxtjs/seo` + `@nuxt/scripts` 生态已统一使用 `valibot`，避免两套 schema 库并存。
- ❌ **`lucide-vue-next`**：已有 `@nuxt/icon` + `@iconify-json/lucide` 本地服务端/客户端图标集。
- ❌ **`prettier`**：已有 `@antfu/eslint-config` 统一格式化与 Lint，混装 Prettier 容易规则冲突。
- ❌ **`axios` / `dayjs` / `lodash-es`**：Nuxt 内置 `$fetch`（`ofetch`）、原生 `Intl` 与 `@vueuse/nuxt` 已完全覆盖。
- ❌ **`@pinia/plugin-persistedstate`**：轻量模板直接按需用 `useCookie` / `useLocalStorage` 更直观，不增加 SSR 水合心智负担。

---

## 2. 需要用户确认的决策项

> [!IMPORTANT]
> 实施前请你确认以下两点：
> 1. **`playwright-core` 去留**：当前 `test/` 未调用它，如果暂不打算在仓库里维护浏览器级 Playwright E2E 测试，建议直接移除以保持轻量；如果你想保留供本地/后续浏览器 E2E 使用则继续保留。
> 2. **三项建议补充（`clsx` + `tailwind-merge`、`valibot`、`@types/node`）**：是否全部采纳，还是只选其中一部分？

---

## 3. 拟执行变更清单（Proposed Changes）

### 3.1 依赖整理与分层

#### [MODIFY] [package.json](../../package.json)
- **移除**：`@unhead/vue`（以及如你确认移除：`playwright-core`）。
- **移至 `devDependencies`**：`@nuxt/a11y`、`@nuxt/hints`、`@tailwindcss/vite`、`tailwindcss`、`@iconify-json/lucide`、`@vite-pwa/nuxt`。
- **新增**：
  - `dependencies`: `clsx`, `tailwind-merge`, `valibot`
  - `devDependencies`: `@types/node`
- 运行 `pnpm install --strict-peer-dependencies` 刷新 [pnpm-lock.yaml](../../pnpm-lock.yaml)。

---

### 3.2 `cn()` 工具与 UI 组件安全类名合并

#### [NEW] [app/utils/cn.ts](../../app/utils/cn.ts)
```ts
import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

#### [MODIFY] `app/components/ui/UiButton.vue`、`UiInput.vue`、`UiSeparator.vue`
- 通过 `defineProps<{ class?: HTMLAttributes['class'], ... }>()`（或 `useAttrs().class`）配合 `cn(...)` 合并默认变体样式与外部透传的 `class`，彻底消除如 `px-3` 与 `px-2.5`、`text-sm` 与 `text-xs` 冲突隐患。

---

### 3.3 `valibot` 共享校验落地（无 UI 污染）

#### [MODIFY] [shared/utils/visitor-name.ts](../../shared/utils/visitor-name.ts)
- 用 `valibot` 定义 `visitorNameSchema`（`v.pipe(v.string(), v.trim(), ...)`）统一规范化与校验访客名字，对外继续导出 `getVisitorName` 与 `visitorNameSchema`，既保持现有行为与测试 100% 兼容，又为新项目提供现成的前后端共享 `valibot` 校验范式。

---

### 3.4 CI 配置同步加固

#### [MODIFY] [.github/workflows/ci.yml](../../.github/workflows/ci.yml)
- 将 `node-version` 升级为 `24`（与 `engines.node` 及本地实测版本一致）；
- 依赖安装加上 `--strict-peer-dependencies`；
- 将测试步骤升级为完整跑通 `unit` / `nuxt` / `e2e`（配置 `NUXT_PUBLIC_SITE_URL: https://gnuxter.example.org`）；
- 构建步骤注入公网示例 `NUXT_PUBLIC_SITE_URL` 避免无意义的 localhost 告警。

#### [MODIFY] [README.md](../../README.md)
- 简要同步 `cn()` 工具与 `valibot` 校验说明。

---

## 4. 验证计划（Verification Plan）

### 自动化验证
```bash
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm audit --prod
pnpm lint
pnpm typecheck
pnpm test --run
pnpm build
```

### 验收标准
1. `pnpm install --frozen-lockfile --strict-peer-dependencies` 0 报错、无缺失 peer 告警。
2. `pnpm audit --prod` 报告 **0 vulnerabilities**（原 1 条 `minimatch` 中危归位后彻底消除）。
3. `UiButton` 等组件在外部覆写 `px-*` / `text-*` 类名时由 `tailwind-merge` 准确去重，单测覆盖 `cn()` 与 `visitorNameSchema`。
4. 全量 `lint`、`typecheck`、unit/nuxt/e2e 测试与 `build` 全部通过，页面视觉与交互零回归。
