# 样式体系与 UI 架构重构实施计划（UI SDK + Tailwind CSS v4）

## 目标说明

将 `gnuxter-lite` 的样式层与交互组件体系重构为**统一、克制、可扩展的轻量级设计系统**：

- 引入 **UI SDK**（`@ui-sdk/vue` + `@ui-sdk/core`）作为无样式（Headless）无障碍交互原语层，接管弹窗定位、键盘导航、焦点管理与状态属性（`data-*`）。
- **保留 Tailwind CSS v4** 作为原子样式与设计 Token 承载层，彻底清理组件内重复的 `<style scoped>` 样式代码，统一所有圆角、间距、边框、阴影、焦点环（Focus Ring）、过渡动效与明暗对比规范。
- 延续 **极简现代（Violet 主色 + Slate 中性色）** 视觉基调，并利用项目已集成的 `@nuxt/fonts` 补齐清晰的现代字体排版体系。
- 将当前起始页升级为结构统一、可直接作为业务起点的**精简模板起始页**（Sticky Header + 精炼 Hero + 主题 Token/组件预览 & Nuxt 目录运行态演示区 + Footer）。

---

## 需要用户确认的关键决策

> [!IMPORTANT]
> **为什么保留 Tailwind CSS v4？**
> `@ui-sdk/vue`（Vercel Labs UI SDK）是纯 **Headless / Unstyled（无内置视觉样式）** 的行为原语库，官方定位就是提供 ARIA 无障碍属性、键盘交互、浮层定位与 `data-open` / `data-selected` / `data-highlighted` 等状态钩子，而视觉呈现完全交由外部样式方案实现。因此保留现有的 **Tailwind CSS v4** 与 OKLCH 语义变量是体积最轻、风格最统一、最贴合 UI SDK 设计理念的组合。

> [!NOTE]
> **关于 `@ui-sdk/vue` 版本说明**
> `@ui-sdk/vue` 与 `@ui-sdk/core` 目前最新 npm 版本为 `0.1.0-beta.23`，原生声明支持 `nuxt: ^4.0.0` 与 `vue: >=3.5`，并提供 `@ui-sdk/vue/nuxt` 模块实现自动导入。实施阶段安装后我会第一时间检查其实际导出与类型定义，确保所有组件 API 与类型检查 100% 匹配。

> [!TIP]
> **设计 Token 统一策略**
> 当前 [main.css](../../app/assets/css/main.css) 同时维护了 `--color-background / --color-card / ...` 和 `--color-app-bg / --color-app-surface / ...` 两套重复别名。重构后将**统一收敛为单一语义 Token 体系**（`background`、`foreground`、`card`、`popover`、`muted`、`border`、`ring`、`primary`、`secondary`、`accent`、`destructive`），移除冗余的 `app-*` 重复映射，避免后续开发出现两套写法混用。

---

## 整体架构设计

```mermaid
flowchart TD
  Tokens["Design Tokens (app/assets/css/main.css)\nOKLCH Violet + Slate · Light/Dark · Fonts · Radius"]
  TW["Tailwind CSS v4 (@theme inline)\n原子工具类 + data-* 状态变体"]
  SDK["UI SDK (@ui-sdk/vue + @ui-sdk/core)\nHeadless 无障碍行为原语（Menu / Tabs / SegmentedControl / Tooltip / Separator / Button）"]
  UI["统一基础组件层 (app/components/ui/)\nUiButton / UiCard / UiBadge / UiSeparator / UiTooltip"]
  Controls["全局偏好控件 (app/components/)\nColorModeSwitch (Menu) / LanguageSwitch (Menu)"]
  Pages["布局与起始页\nlayouts/default.vue + pages/index.vue"]

  Tokens --> TW
  TW --> UI
  SDK --> UI
  SDK --> Controls
  UI --> Controls
  UI --> Pages
  Controls --> Pages
```

### 视觉规范（Unified Design Language）

| 维度 | 规范细节 |
| --- | --- |
| **色彩体系** | **主色**：Violet（Light `#7c3aed` 阶 / Dark 高亮度柔紫提升可读性）；**中性色**：偏冷 Slate 阶梯，Light 模式干净通透（微冷白底 + 纯白卡片 + 细浅边框），Dark 模式深石板灰分层（底面 / 卡片 / 浮层三级明度区分，避免刺眼纯黑） |
| **字体排版** | 通过 `@nuxt/fonts` 加载 `Inter`（正文/标题）与 `JetBrains Mono`（代码/Token/API 值），搭配中文系统字体回退（`PingFang SC` / `Microsoft YaHei`），标题采用紧凑字距（`tracking-tight`） |
| **圆角规范** | 容器卡片 `rounded-xl`（12px）、交互按钮/控件/浮层菜单 `rounded-lg`（8px）、标签徽章 `rounded-full` 或 `rounded-md`（6px） |
| **边框与层次** | 以 `1px solid border-border` 作为主层级分隔，配合极克制的 `shadow-xs` / 浮层 `shadow-lg`，避免厚重渐变或过多发光特效 |
| **交互与无障碍** | 统一 `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`，微交互时长统一 `150ms` |

---

## 变更清单

### 1. 依赖与 Nuxt 模块接入

#### [MODIFY] [package.json](../../package.json)
- 安装 `@ui-sdk/vue` 与 `@ui-sdk/core` 到 `dependencies`。
- 保留 `tailwindcss` 与 `@tailwindcss/vite`。

#### [MODIFY] [nuxt.config.ts](../../nuxt.config.ts)
- 在 `modules` 中注册 `'@ui-sdk/vue'`（由 `@ui-sdk/vue/nuxt` 提供组件与工具自动导入）。
- 保持原有 13 个模块全部保留不变。
- 为 `@nuxt/fonts` 保持零额外繁琐配置（`@nuxt/fonts` 会自动识别 CSS 中的 `Inter` 与 `JetBrains Mono` 字体声明并按需加载）。

---

### 2. 设计 Token 与全局样式重构

#### [MODIFY] [main.css](../../app/assets/css/main.css)
- 保留 `@import "tailwindcss";` 与 `@custom-variant dark (&:where(.dark, .dark *));`。
- 在 `@theme inline` 中：
  - 配置 `--font-sans`（`Inter` + 中文无衬线回退）与 `--font-mono`（`JetBrains Mono` + 等宽回退）。
  - 统一导出语义色彩 Token（`background`、`foreground`、`card`、`popover`、`border`、`input`、`ring`、`primary`、`secondary`、`muted`、`accent`、`destructive` 及对应 `-foreground` / `-soft` / `-border` / `-strong`）。
  - **移除**冗余的 `--color-app-*` 别名。
- 精简 `:root` 与 `.dark` 变量表，优化 Light / Dark 模式的表面层次与文字对比度，补充基础排版抗锯齿、选中态（`::selection`）和默认边框颜色规则。

---

### 3. 轻量级统一 UI 基础组件层

新增 `app/components/ui/` 目录（由 Nuxt 自动导入为 `<UiButton>`、`<UiCard>` 等，前缀清晰、零额外学习成本），所有样式通过统一的 Tailwind Token 变体管理：

#### [NEW] [UiButton.vue](../../app/components/ui/UiButton.vue)
- 基于 `@ui-sdk/vue/button`（或原生语义 button + UI SDK 属性透传，安装后以实际 `@ui-sdk/vue/button` 导出为准）。
- 支持 `variant`: `'primary' | 'secondary' | 'outline' | 'ghost'` 与 `size`: `'sm' | 'md' | 'icon'`。
- 统一高度（`h-8` / `h-9` / `size-9`）、圆角、hover/active 反馈与 Focus Ring。

#### [NEW] [UiCard.vue](../../app/components/ui/UiCard.vue)
- 统一卡片容器组件，支持 `padding`: `'none' | 'sm' | 'md' | 'lg'` 与 `muted` 浅背景变体。
- 统一 `rounded-xl border border-border bg-card text-card-foreground shadow-xs`。

#### [NEW] [UiBadge.vue](../../app/components/ui/UiBadge.vue)
- 统一状态徽章/标签，支持 `variant`: `'primary' | 'neutral' | 'outline'`。

#### [NEW] [UiSeparator.vue](../../app/components/ui/UiSeparator.vue)
- 封装 `@ui-sdk/vue/separator`，提供统一水平/垂直分割线样式（`bg-border`）。

#### [NEW] [UiTooltip.vue](../../app/components/ui/UiTooltip.vue)
- 封装 `@ui-sdk/vue/tooltip`，提供统一的悬停/聚焦提示浮层样式与 `data-starting-style` / `data-ending-style` 过渡动画。

---

### 4. 全局偏好控件重构（接入 UI SDK 交互原语）

彻底移除 `ColorModeSwitch.vue` 和 `LanguageSwitch.vue` 中重复的 `<style scoped>` CSS，改用 `@ui-sdk/vue/menu` + Tailwind 统一浮层风格：

#### [MODIFY] [ColorModeSwitch.vue](../../app/components/ColorModeSwitch.vue)
- 改用 `@ui-sdk/vue/menu`（`Menu` / `MenuTrigger` / `MenuContent` / `MenuItem`），将原先仅能切换亮/暗的按钮升级为完整的 **跟随系统 / 明亮 / 暗色** 三态下拉菜单。
- 触发器使用统一图标按钮样式，菜单项带图标（`lucide:monitor` / `lucide:sun` / `lucide:moon`）及当前选中勾选态（`lucide:check`），完整支持键盘上下选择与 `Esc` 关闭。
- 保留 `<ColorScheme>` 防止 SSR 水合闪烁，保留组件名 `ColorModeSwitch`。

#### [MODIFY] [LanguageSwitch.vue](../../app/components/LanguageSwitch.vue)
- 改用 `@ui-sdk/vue/menu`，点击打开语言选择菜单（`中文` / `English`），展示当前选中状态并支持键盘导航。
- 保持与 `ColorModeSwitch` 完全一致的触发按钮尺寸、浮层边框、阴影与项高，彻底消除重复 `<style scoped>`。

---

### 5. 布局与精简升级起始页

#### [MODIFY] [default.vue](../../app/layouts/default.vue)
- 移除组件内 `<style scoped>`，全部采用统一 Tailwind 语义类。
- **Sticky Header**：`sticky top-0 z-30 border-b border-border/80 bg-background/80 backdrop-blur-md`，左侧为品牌标识（Violet 徽标图标 + `gnuxter-lite` + 版本/标签），右侧为 `ColorModeSwitch` + `LanguageSwitch`。
- **Main Container**：居中容器 `mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 sm:py-10`。
- **Minimal Footer**：使用 `<UiSeparator />` 分隔，左侧展示模板名称与核心栈摘要，右侧展示当前激活主题与语言状态。

#### [MODIFY] [index.vue](../../app/pages/index.vue)
升级为结构清晰的精简起始页，包含三大区块：
1. **精炼 Hero 区块**：
   - 顶部状态徽章（`<UiBadge variant="primary">`：`Nuxt 4 · Tailwind v4 · UI SDK`）。
   - 清晰主标题与一句话简介，配合克制的 Violet 顶部微光背景点缀。
   - 右侧或底部提供基于 `@ui-sdk/vue/segmented-control` 的**实时主题分段切换器**（跟随系统 / 明亮 / 暗色），直观演示 UI SDK 滑动指示器与明暗主题联动效果。
2. **核心交互演示区（基于 `@ui-sdk/vue/tabs` 切换或平衡双栏 Bento 布局）**：
   - **Tab 1 / 左侧 — 设计系统与主题色板**：
     - 展示统一语义 Token 色卡（`background`、`card`、`muted`、`border`、`primary`、`foreground`、`destructive`），明暗切换时实时反映对比度。
     - 展示基础 UI 组件规范预览（`<UiButton>` 四种变体 + `<UiBadge>` 三种变体 + `<UiTooltip>` 提示演示），方便二次开发直接对照复用。
   - **Tab 2 / 右侧 — Nuxt 目录结构与运行态演示**：
     - 保留并美化现有 `useStarterDemo()`（`/api/demo`）、`$starterInfo`（`app/plugins`）、`starterDemoStatus()`（`app/utils`）与 `shared/` 演示数据，采用等宽字体与结构化列表展示，支持点击按钮重新拉取 `/api/demo` 验证响应。
     - 补充紧凑的**内置模块清单卡片**（展示 14 个核心模块状态标签：Nuxt UI SDK、i18n、Color Mode、Pinia、VueUse、SEO、Icon、Fonts、Image 等）。

---

### 6. 国际化文案、测试与文档同步

#### [MODIFY] [zh.yaml](../../i18n/locales/zh.yaml) & [en.yaml](../../i18n/locales/en.yaml)
- 补全升级后起始页所需的全部中英文文案（Header、Hero、主题三态名称、Tabs/区块标题、组件预览标签、Footer 文案、API 刷新按钮等），确保中英文切换 100% 无硬编码残留（同时解决原页面 `Nuxt structure demo` / `Violet` / `Action` / `Layer` 硬编码英文的问题）。

#### [MODIFY] [i18n-config.test.ts](../../test/unit/i18n-config.test.ts) & [component.test.ts](../../test/nuxt/component.test.ts)
- 同步更新单元测试中的文案断言与组件测试，补充对 `UiButton` / `ColorModeSwitch` / `LanguageSwitch` 渲染的 Nuxt 运行时测试。

#### [MODIFY] [README.md](../../README.md)
- 同步更新技术栈与目录结构说明，补充 `@ui-sdk/vue` + Tailwind CSS v4 协同方案及 `app/components/ui/` 组件层说明。

---

## 验证计划

### 自动化验证
实施完成后将依次运行以下命令，确保全部零错误通过：
```bash
pnpm lint
pnpm typecheck
pnpm test:unit --run
pnpm test:nuxt --run
pnpm build
```

### 人工检查项
1. 启动 `pnpm dev` 访问 `http://localhost:3000`，检查桌面端与移动端响应式布局对齐与留白。
2. 测试顶部与 Hero 处的三态主题切换（跟随系统 / 明亮 / 暗色），确认过渡自然、无 SSR 闪烁、明暗对比度清晰。
3. 测试中英文切换菜单，确认页面所有文案完整切换且无残留硬编码。
4. 使用键盘 `Tab` / 方向键 / `Enter` / `Esc` 操作菜单、分段控制器、Tabs 与按钮，验证 UI SDK 的无障碍与焦点环样式统一。
