# gnuxter-lite Vitesse 极简风格（方向 A）重构详细规划

> 本文档面向具体实施阶段编写，包含完整的视觉规范、CSS Token 数值、UI SDK 组件 API 约定、文件增删改清单、交互边界条件与自动化验收标准，可直接按步骤落地。

---

## 1. 目标与设计原则

将当前“设计系统说明书 / 组件测试台”式的页面彻底重构为 **Vitesse（`antfu/vitesse-nuxt`）风格的极简轻量 Nuxt 4 模板**：

1. **极简克制（Quiet & Spacious）**：单栏全屏居中舞台 + 底部极简图标 Dock，去掉厚重的顶部 Header、Tabs、3D 倾斜紫块、色板墙、按钮测试台和 14 个模块标签墙。
2. **用真实微交互替代功能展板（Show, don't tell）**：
   - 首页只保留 **品牌标识 + 标题与一句话定位 + 名字输入框（跳转 `/hi/[name]`）+ 一行轻量的服务端访问计数 + 底部图标 Dock**。
   - 通过这一条极轻的交互链路，自然跑通 **Nuxt 4 文件/动态路由、Pinia 状态管理、VueUse、i18n、Color Mode、UI SDK、Nitro API、`shared/` 共享层、Plugins 与 `error.vue`**。
3. **保留全部 14 个 Nuxt 模块**：不增删 [nuxt.config.ts](../../nuxt.config.ts) 中已注册的 14 个模块（含 `@ui-sdk/vue`，前缀为 `Sdk`），同时清理历史残留的 `// AI modified:` 临时注释与不再使用的演示文件。
4. **二次开发零负担**：业务启动时只需替换 `index.vue`、删掉 `pages/hi/` 与 `api/pageview.get.ts`，即可得到干净的生产骨架。

---

## 2. 视觉与样式系统规范（Design Spec）

### 2.1 色彩策略：高质感黑白灰基底 + 克制 Violet 点缀

彻底去除大面积紫色填充与高饱和色块。主体采用低色度（Low-Chroma）中性灰，**Violet 仅用于：聚焦环（Focus Ring）、图标/勾选高亮、主按钮、极细微的 hover 态**。

| Token | Light（明亮模式） | Dark（暗色模式） | 用途 |
| --- | --- | --- | --- |
| `--theme-background` | `oklch(99.2% 0.002 260)` | `oklch(14.2% 0.005 260)` | 全页画布（近纯白 / Vitesse 式深炭黑，不发蓝） |
| `--theme-foreground` | `oklch(20% 0.012 260)` | `oklch(93% 0.006 260)` | 主标题、正文、激活图标 |
| `--theme-muted` | `oklch(96% 0.004 260)` | `oklch(19.5% 0.007 260)` | 控件 hover 底色、轻表面 |
| `--theme-muted-foreground` | `oklch(50% 0.012 260)` | `oklch(62% 0.008 260)` | 副标题、占位符、图标默认色、元数据 |
| `--theme-popover` | `oklch(100% 0 0)` | `oklch(18.5% 0.007 260)` | 下拉菜单与 Tooltip 浮层表面 |
| `--theme-border` | `oklch(90.5% 0.005 260)` | `oklch(25.5% 0.008 260)` | `1px` 细边框、分割线 |
| `--theme-input` | `oklch(84% 0.008 260)` | `oklch(31% 0.01 260)` | 输入框默认边框 |
| `--theme-primary` | `oklch(54% 0.21 292)` | `oklch(74% 0.145 294)` | 聚焦环、主按钮、勾选指示器、微高亮 |
| `--theme-primary-foreground` | `oklch(99% 0.003 292)` | `oklch(18% 0.04 292)` | 主按钮文字 |
| `--theme-primary-strong` | `oklch(46% 0.20 292)` | `oklch(81% 0.125 294)` | 主按钮 hover、文字链接高亮 |
| `--theme-primary-soft` | `oklch(95.5% 0.022 294)` | `oklch(26% 0.045 292)` | 极轻选中态底色 |

> [!IMPORTANT]
> 移除 [main.css](../../app/assets/css/main.css) 中原有的 `.theme-canvas`、`.theme-plane*` 3D 装饰样式以及未使用的 `secondary-*` / `destructive-*` `color-mix` 冗余变量，保持 `main.css` 精炼在约 80 行以内。

### 2.2 字体与排版层级

- 沿用已通过 `@nuxt/fonts` 配置的 `Inter`（正文/标题）与 `JetBrains Mono`（数字/代码/品牌名），中文回退 `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif`。
- **克制字号**：
  - 品牌 / 主标题：`text-2xl sm:text-[1.75rem] font-medium tracking-tight`（避免夸张的 68px 营销大字）
  - 副标题 / 说明：`text-sm leading-relaxed text-muted-foreground`
  - 实时统计 / 底部微字：`text-xs text-muted-foreground/75`（数字使用 `tabular-nums` 防抖动）
  - 输入框 / 按钮：`text-sm`

### 2.3 空间、布局与动效约束

- **画布布局**：`min-h-dvh flex flex-col px-6 py-10`，主内容区 `<main class="flex flex-1 flex-col items-center justify-center">`，底部 Dock 居中固定于文档流底部（`mt-12`），在 320px 小屏与 1440px 桌面端均无横向溢出（`scrollWidth <= innerWidth`）。
- **视觉克制**：
  - 首页主体 **零外层卡片边框**（内容直接呼吸在画布上）。
  - 输入框与菜单使用 `rounded-lg`（8px），按钮使用 `rounded-lg`，圆角统一。
  - 所有过渡动效统一 `duration-150`；浮层沿用 `popup-surface` 的 `data-starting-style` / `data-ending-style` 缩放淡入。
  - 主题切换仅保留在底部 Dock 一处，彻底消除重复控件。

---

## 3. 页面与交互流程设计

```mermaid
flowchart LR
  Home["/ (首页)\nBrand + Tagline\nInputEntry + PageView"] -->|"输入名字 + Enter / 点击出发\n写入 Pinia userStore"| Hi["/hi/[name] (动态路由页)\n问候语 + 历史名字列表 + 返回"]
  Hi -->|"点击历史名字"| Hi
  Hi -->|"点击返回"| Home
  Home -.->|"SSR/CSR useFetch"| API["GET /api/pageview\nNitro 内存计数 + startAt"]
  Dock["底部极简图标 Dock (Default Layout)\nHome · Theme Menu(↑) · Language Menu(↑) · GitHub"] -.-> Home
  Unknown["/not-found 等无效路径"] --> Err["app/error.vue\n极简 404 兜底页"]
```

### 页面线框示意

#### 1. 首页（`/`）
```text
                        ┌──────────────────────┐
                        │        [图标]         │  size-10 极简无厚重底色图标/细框徽标
                        │     gnuxter-lite      │  text-2xl font-medium tracking-tight
                        │ 轻量、克制的 Nuxt 4 模板 │  text-sm text-muted-foreground
                        │                       │
                        │ ┌───────────────────┐ │  SdkInputGroup + SdkInput + SdkInputClear
                        │ │ 你的名字是？    × │ │  w-64, 居中对齐, 无多余阴影
                        │ └───────────────────┘ │
                        │        [ 出发 ]       │  UiButton (primary, sm, 输入为空时 disabled)
                        │                       │
                        │  · 12 次访问 · 2 分钟前 │  PageView (单行微弱呼吸感状态)
                        └──────────────────────┘

                          ⌂   ☀/☾   文A   GitHub     ← 底部极简图标 Dock（点击菜单向上弹出）
                               gnuxter-lite          ← 极淡 11px 标识
```

#### 2. 动态路由页（`/hi/[name]`）
```text
                        ┌──────────────────────┐
                        │         👋/✦         │  lucide:hand / lucide:sparkles (text-primary)
                        │      你好，antfu      │  text-2xl font-medium tracking-tight
                        │   动态路由与状态演示    │  text-sm text-muted-foreground
                        │                       │
                        │     曾用名 / 历史：    │  仅当 userStore.otherNames.length > 0 时显示
                        │     nuxt · vue        │  可点击跳转 /hi/[otherName]
                        │                       │
                        │       [ 返回 ]        │  UiButton (outline, sm)
                        └──────────────────────┘
```

#### 3. 错误兜底页（`app/error.vue`）
```text
                        ┌──────────────────────┐
                        │         404           │  font-mono text-5xl font-medium tracking-tight
                        │      页面未找到        │  text-sm text-muted-foreground
                        │                       │
                        │      [ 返回首页 ]      │  UiButton (primary, sm)
                        └──────────────────────┘
```

---

## 4. 关键技术细节与 UI SDK API 约定

> [!IMPORTANT]
> **已核对本地 `@ui-sdk/vue@0.1.0-beta.23` 类型定义，实施时请严格遵循以下真实 API（已配置 `uiSdk: { prefix: 'Sdk' }`）**：
> - **输入框组合**：`SdkInputGroup`（容器 `div`）、`SdkInput`（原生 `<input>`，支持 `v-model` / `modelValue`、`disabled`、`placeholder` 等标准属性透传）、`SdkInputClear`（有值时自动显示的清空按钮，点击自动清空并重新聚焦输入框）。
> - **按钮**：`SdkButton`（支持 `type="submit" | "button"`、`disabled`、`pendingAnnouncement`）。
> - **下拉菜单**：`SdkMenu`、`SdkMenuTrigger`、`SdkMenuContent`（支持 `side="top" | "bottom"`、`align="start" | "center" | "end"`、`:side-offset="8"`）、`SdkMenuRadioGroup`（`:value` + `@update:value`）、`SdkMenuRadioItem`（`:value`、`:label`、`close-on-select`）、`SdkMenuItemIndicator`。
> - **提示浮层**：`SdkTooltip`、`SdkTooltipTrigger`、`SdkTooltipContent`（`side="top"`）。
> - **分割线**：`SdkSeparator`（`decorative`、`orientation`）。

> [!WARNING]
> **SSR 水合安全（Hydration Safety）注意事项**：
> 1. `PageView.vue` 中使用 VueUse `useTimeAgo(startAt)` 计算相对时间时，**服务端渲染时刻与客户端水合时刻可能存在秒级差异**。必须将相对时间部分包裹在 `<ClientOnly>` 中（或给出稳定 fallback，如只在水合后渲染相对时间片段），杜绝任何 `Hydration text content mismatch` 警告。
> 2. 底部 Dock 的 `ColorModeSwitch` 继续包裹在 `<ColorScheme>` 中并保留 `size-9` 的 `#placeholder`，避免主题图标水合闪烁与布局抖动。
> 3. `PreferenceMenu` 在底部 Dock 中必须默认设置 **`side="top"`、`align="center"`**，确保菜单向上弹出且在 `320px` 窄屏下完全落在视口内不裁切。

---

## 5. 文件变更清单（Proposed Changes）

### 5.1 配置与共享层

#### [MODIFY] [nuxt.config.ts](../../nuxt.config.ts)
- 保留全部 14 个 Nuxt 模块不变。
- 将 `appConfig` 从 `{ starterModules }` 改为轻量模板元信息，例如：
  ```text
  appConfig: {
    repoUrl: 'https://github.com/nuxt/nuxt', // 可在二开时替换为实际仓库地址
  },
  ```
- 清理文件中残留的 `// AI modified:` 注释。

#### [NEW] [shared/types/pageview.ts](../../shared/types/pageview.ts)
- 定义服务端与客户端共享的访问统计类型：
  ```ts
  export interface PageViewData {
    pageview: number
    startAt: number
  }
  ```

#### [NEW] [shared/utils/normalize-name.ts](../../shared/utils/normalize-name.ts)
- 定义前后端/测试共享的纯函数 `normalizeVisitorName(raw: string): string`（去首尾空白、折叠连续空白、限制合理长度如 40 字符），用于统一输入框与路由参数规范化。

#### [DELETE] `shared/types/starter-demo.ts`
#### [DELETE] `shared/utils/starter-demo-message.ts`

---

### 5.2 服务端 API（Nitro）

#### [NEW] [server/api/pageview.get.ts](../../server/api/pageview.get.ts)
- 经典的 `vitesse-nuxt` 极简 Nitro API 路由，利用模块级计数器 + 启动时间戳演示 SSR/CSR 数据获取：
  ```ts
  import type { PageViewData } from '~~/shared/types/pageview'

  const startAt = Date.now()
  let count = 0

  export default defineEventHandler((): PageViewData => ({
    pageview: ++count,
    startAt,
  }))
  ```

#### [DELETE] `server/api/demo.get.ts`

---

### 5.3 状态管理、组合式函数与工具

#### [NEW] [app/stores/user.ts](../../app/stores/user.ts)
- 真正用起来已集成的 `@pinia/nuxt`（Setup Store 写法，支持 HMR）：
  - `savedName = ref('')`
  - `previousNames = ref<string[]>([])`
  - `otherNames = computed(() => previousNames.value.filter(name => name !== savedName.value))`
  - `setNewName(name: string)`：使用 `normalizeVisitorName` 规范化后更新 `savedName`，若之前存在非空 `savedName` 则去重存入 `previousNames`（最多保留最近 5 条，保持界面干净）。

#### [NEW] [app/composables/use-page-view.ts](../../app/composables/use-page-view.ts)
- 封装 `useFetch<PageViewData>('/api/pageview')`，返回 `{ data, status, refresh }`。

#### [DELETE] `app/composables/use-starter-demo.ts`
#### [DELETE] `app/utils/starter-demo-status.ts`
#### [MODIFY] [app/plugins/starter-info.ts](../../app/plugins/starter-info.ts)
- 保留轻量插件示例，提供 `$appMeta`（或保留 `$starterInfo`：`{ name: 'gnuxter-lite' }`），用于首页与底部展示品牌名称。

---

### 5.4 全局样式与轻量 UI 组件层

#### [MODIFY] [app/assets/css/main.css](../../app/assets/css/main.css)
- 按第 2.1 节更新 `:root` / `.dark` 的低色度高质感黑白灰 + 克制 Violet Token。
- 保留 `@theme inline` 映射、基础排版、`.icon-control`、`.popup-surface`。
- 删除 `.theme-canvas`、`.theme-plane*` 及未使用的 `secondary-*` / `destructive-*` `color-mix` 映射。
- 清理 `/* AI modified: ... */` 注释。

#### [MODIFY] [app/components/ui/UiButton.vue](../../app/components/ui/UiButton.vue)
- 保持基于 `SdkButton` 的极简封装，精简为 `variant?: 'primary' | 'outline' | 'ghost'` 与 `size?: 'sm' | 'md' | 'icon'`，确保与新的低色度主题完美契合。

#### [NEW] [app/components/ui/UiInput.vue](../../app/components/ui/UiInput.vue)
- 基于 `SdkInputGroup` + `SdkInput` + `SdkInputClear` 的统一输入控件封装：
  - 外层 `SdkInputGroup`：`relative flex w-full items-center rounded-lg border border-input bg-background transition-colors duration-150 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20`
  - 内层 `SdkInput`：`h-10 w-full bg-transparent px-3.5 text-center text-sm text-foreground outline-none placeholder:text-muted-foreground/70`（支持传入 `align?: 'left' | 'center'`，首页居中风格默认 `center`）
  - 内置 `SdkInputClear`（绝对定位右侧 `right-1.5`，`lucide:x`，仅输入非空时由 UI SDK 自动显示，点击清空并保持焦点，`aria-label` 支持本地化传入）。

#### [KEEP] [app/components/ui/UiSeparator.vue](../../app/components/ui/UiSeparator.vue)
#### [KEEP] [app/components/ui/UiTooltip.vue](../../app/components/ui/UiTooltip.vue)（更新为支持包裹图标链接或按钮，用于底部 Dock 图标提示，如“首页”、“GitHub”）

#### [DELETE] `app/components/ui/UiCard.vue`
#### [DELETE] `app/components/ui/UiBadge.vue`
#### [DELETE] `app/components/starter/StarterPalette.vue`
#### [DELETE] `app/components/starter/StarterComponents.vue`
#### [DELETE] `app/components/starter/StarterRuntime.vue`

---

### 5.5 偏好控件与布局

#### [MODIFY] [app/components/PreferenceMenu.vue](../../app/components/PreferenceMenu.vue)
- 新增可选 props：`side?: 'top' | 'bottom'`（默认 `'top'`）和 `align?: 'start' | 'center' | 'end'`（默认 `'center'`），传递给 `<SdkMenuContent :side="side" :align="align" :side-offset="8" />`。
- 菜单项样式收敛得更轻盈紧凑（`min-h-8 px-2.5 text-xs` 或 `text-sm`，`min-w-36`），匹配 Vitesse 轻盈感。
- 清理 `// AI modified:` 注释。

#### [MODIFY] [app/components/ColorModeSwitch.vue](../../app/components/ColorModeSwitch.vue)
- 移除不再需要的 `segmented` 分段控件模式与 `SdkSegmentedControl` 冗余代码，专注做好底部 Dock 的三态（跟随系统 / 明亮 / 暗色）`PreferenceMenu`（默认 `side="top"`）。
- 保留 `<ColorScheme>` 与 `size-9` `#placeholder`。

#### [MODIFY] [app/components/LanguageSwitch.vue](../../app/components/LanguageSwitch.vue)
- 保持调用 `PreferenceMenu`，使用默认 `side="top"` 向上弹出。

#### [MODIFY] [app/layouts/default.vue](../../app/layouts/default.vue)
- 保留 `useHead(() => ({ htmlAttrs: { lang: localeProperties.value.language } }))` 与 `<NuxtRouteAnnouncer />`。
- **移除顶部 Sticky Header**，改为全屏极简居中画布：
  - `<main class="flex flex-1 flex-col items-center justify-center">` 承载 `<slot />`
  - `<footer class="mt-12 flex flex-col items-center gap-3">` 渲染底部极简图标 Dock：
    - `<nav :aria-label="t('nav.label')" class="flex items-center gap-1">` 包含 4 个等尺寸（`size-9`）纯图标控件：
      1. 首页链接（`NuxtLink to="/"`，`lucide:home`，带 `:aria-label` 与 `title`）
      2. `<ColorModeSwitch />`（三态主题菜单，向上弹出）
      3. `<LanguageSwitch />`（中英语言菜单，向上弹出）
      4. GitHub 外链（`<a :href="appConfig.repoUrl" target="_blank" rel="noreferrer">`，`lucide:github`，带 `:aria-label` 与 `title`）
    - 图标行下方一行极淡品牌标识：`<p class="font-mono text-[11px] text-muted-foreground/60">{{ $starterInfo.name }}</p>`
- 清理 `// AI modified:` 注释。

---

### 5.6 核心页面与业务微组件

#### [NEW] [app/components/InputEntry.vue](../../app/components/InputEntry.vue)
- Vitesse 标志性微交互组件：
  - 使用 `useUserStore()` 初始化输入框默认值为 `userStore.savedName`（返回首页后可方便编辑或清空）。
  - `<form class="mt-7 flex w-full max-w-[260px] flex-col items-center gap-3" @submit.prevent="go">`
  - 内部使用 `<UiInput v-model="name" :placeholder="t('intro.whatsYourName')" :aria-label="t('intro.whatsYourName')" :clear-label="t('intro.clear')" autocomplete="off" />`
  - 下方按钮：`<UiButton type="submit" size="sm" :disabled="!normalizedName">{{ t('intro.go') }}</UiButton>`
  - `go()`：调用 `normalizeVisitorName(name.value)`，非空则 `navigateTo(\`/hi/${encodeURIComponent(normalized)}\`)`。

#### [NEW] [app/components/PageView.vue](../../app/components/PageView.vue)
- 轻量服务端数据状态行（位于 `InputEntry` 下方 `mt-6`）：
  - 调用 `usePageView()` 获取 `{ data, status }`。
  - 使用 VueUse `useTimeAgo(() => data.value?.startAt ?? Date.now())`（结合当前语言或简洁文案）。
  - 成功时展示单行克制信息（例如一个小圆点 + `t('pageview.count', { count: data.pageview })` + `<ClientOnly>` 包裹的相对时间），失败时静默降级或显示极简提示，无大块边框/JSON 框。

#### [MODIFY] [app/pages/index.vue](../../app/pages/index.vue)
- 极致干净的 Vitesse 风格首页：
  - `useSeoMeta` 保持标题与描述本地化。
  - 垂直居中容器 `flex w-full max-w-sm flex-col items-center text-center`：
    1. 极简品牌图标（`size-11` 细框圆角 `rounded-xl border bg-background` + `lucide:sparkles` 或 `lucide:layers-3`，`text-primary`）
    2. `<h1>` 显示 `$starterInfo.name`（`mt-4 text-2xl font-medium tracking-tight`）
    3. `<p>` 显示一句话简介（`mt-2 text-sm leading-relaxed text-muted-foreground`）
    4. `<InputEntry />`
    5. `<PageView />`

#### [NEW] [app/pages/hi/[name].vue](../../app/pages/hi/[name].vue)
- 动态路由 + Pinia 演示页：
  - `const route = useRoute()`、`const user = useUserStore()`
  - 从 `route.params.name` 提取并规范化名字，使用 `watch(() => route.params.name, ..., { immediate: true })` 同步 `user.setNewName(name)`。
  - `useSeoMeta` 动态标题 `t('hi.title', { name })`。
  - 居中展示：
    - 图标 `lucide:hand`（`size-8 text-primary`）
    - `<h1>`：`{{ t('hi.greeting', { name }) }}`
    - 副标题：`{{ t('hi.description') }}`
    - 若 `user.otherNames.length > 0`：展示轻量的历史访问列表（`t('hi.aka')` + `<NuxtLink :to="\`/hi/${encodeURIComponent(other)}\`">` 链接列表）
    - 返回按钮：`<UiButton variant="outline" size="sm" @click="navigateTo('/')">{{ t('hi.back') }}</UiButton>`

#### [NEW] [app/error.vue](../../app/error.vue)
- 极简统一风格的错误兜底页：
  - 接收 `defineProps<{ error: NuxtError }>()`
  - 居中展示 `error.statusCode`（`font-mono text-5xl font-medium tracking-tight`）、本地化提示文案与 `<UiButton size="sm" @click="clearError({ redirect: '/' })">` 返回首页按钮。

---

### 5.7 国际化、测试与文档同步

#### [MODIFY] [i18n/locales/zh.yaml](../../i18n/locales/zh.yaml) & [i18n/locales/en.yaml](../../i18n/locales/en.yaml)
- 精简为与新界面 100% 对应的极简文案集（不再有冗长的色板/组件说明键）：
  - `app`: `description`（zh: `轻量、克制的 Nuxt 4 起始模板` / en: `Opinionated, lightweight Nuxt 4 starter template`）
  - `nav`: `label`、`home`、`github`
  - `controls`: `theme`、`language`
  - `theme`: `system`、`light`、`dark`
  - `intro`: `whatsYourName`、`go`、`clear`
  - `pageview`: `summary`（如 `{count} 次访问` / `{count} page views`）、`since`（如 `始于` / `since`）、`loading`、`unavailable`
  - `hi`: `title`、`greeting`（`你好，{name}` / `Hi, {name}!`）、`description`、`aka`、`back`
  - `error`: `notFound`、`generic`、`backHome`

#### [MODIFY] [test/unit/i18n-config.test.ts](../../test/unit/i18n-config.test.ts)
- 同步更新断言，校验中英文 YAML 加载及新文案键存在。

#### [NEW] [test/unit/user-store.test.ts](../../test/unit/user-store.test.ts)
- 单测 `normalizeVisitorName` 与 `useUserStore`（去重、历史记录顺序、上限裁剪、`otherNames` 排除当前名字）。

#### [MODIFY] [test/nuxt/component.test.ts](../../test/nuxt/component.test.ts)
- 重写 Nuxt 运行时组件测试：
  1. `DefaultLayout`：渲染 `<main>` 插槽，底部 `<footer>` 包含首页链接、主题与语言两个 `aria-haspopup="menu"` 菜单按钮与 GitHub 链接。
  2. `InputEntry`：初始提交按钮禁用；输入文字后启用提交按钮，且 `SdkInputClear` 可清空输入。
  3. `hi/[name]` 或 `PageView`：校验动态路由问候语与历史名称渲染。

#### [MODIFY] [test/e2e/example.test.ts](../../test/e2e/example.test.ts)
- 校验：
  - `GET /` SSR 返回 `gnuxter-lite` 与输入框占位文案；
  - `GET /hi/nuxt` SSR 返回 `你好，nuxt`；
  - `GET /api/pageview` 返回 `{ pageview: expect.any(Number), startAt: expect.any(Number) }` 且连续请求计数递增。

#### [MODIFY] [README.md](../../README.md)
- 同步更新目录结构（新增 `app/stores/`、`app/pages/hi/[name].vue`、`app/error.vue`、`server/api/pageview.get.ts`，移除旧 `starter/` 演示说明），强调 Vitesse 极简风格定位。

---

## 6. 验证计划（Verification Plan）

### 自动化验证
实施完成后依次执行以下全部命令，均须 0 错误通过（Node 版本需满足 `package.json` 中的 `engines.node` 要求）：

```bash
pnpm lint
pnpm typecheck
pnpm test:unit --run
pnpm test:nuxt --run
pnpm test:e2e --run
pnpm build
```

### 浏览器端到端与视觉检查项
1. **桌面端（1440×900）与移动端（390×844、320×740）**：
   - 垂直居中自然、无横向溢出（`scrollWidth <= innerWidth`）、无控制台报错或 Vue Hydration 警告。
2. **完整交互闭环**：
   - 首页输入名字 → 点击 `SdkInputClear` 清空 → 重新输入并回车 → 跳转 `/hi/[name]` → 再通过首页输入第二个名字 → 在 `/hi/[name2]` 看到第一个名字的历史链接并可点击切换 → 点击返回回到首页。
3. **底部 Dock 偏好菜单**：
   - 点击或键盘操作主题菜单（系统 / 明亮 / 暗色）与语言菜单（中文 / English），确认菜单**向上弹出**且在 320px 宽度下完全位于视口内、按 `Escape` 焦点正确回归触发按钮。
4. **错误页**：
   - 访问 `/does-not-exist`，确认渲染极简 `404` 页面且点击“返回首页”正常跳转回 `/`。
