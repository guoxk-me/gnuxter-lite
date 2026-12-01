# gnuxter-lite 视觉质感与工程细节深度优化计划

> 本文档基于对当前仓库实际代码的逐行审查编写，针对上一轮实现中**“功能都通了，但视觉质感与工程细节还差点意思”**的具体痛点，逐项给出可直接执行的精确优化方案，方便交由 GPT 落地。

---

## 1. 现状诊断：为什么目前“感觉还差点意思”？

逐一审查当前页面、静态资源与配置后，问题集中在以下 **8 个具体细节**：

1. **品牌图标在暗色模式下“违和感极强”**：[public/icon.png](../../public/icon.png) 是纯白底 + 紫线框的粗糙图标，在暗色模式（`#0e0e11`）下呈现为一个突兀的亮白方块。
2. **首页视觉过于扁平生硬，缺乏工作室级的层次与节奏**：
   - 背景完全平涂，缺少极克制的空间氛围；
   - [InputEntry.vue](../../app/components/InputEntry.vue) 是“输入框 + 下方悬空一个小按钮”的传统表单排布，不够精炼；
   - [PageView.vue](../../app/components/PageView.vue) 是裸露的灰色纯文本；
   - 底部 4 个图标直接散落悬浮，缺少容器秩序感；
   - 路由跳转 `/` ↔ `/hi/[name]` 生硬闪切，没有微过渡。
3. **动态问候页缺少“个性化温度”**：[app/pages/hi/[name].vue](../../app/pages/hi/%5Bname%5D.vue) 顶部是泛用的挥手图标，历史记录只是普通下划线文字；且剪贴板复制绕过了 `@vueuse/nuxt` 的 `useClipboard({ legacy: true })`，直接裸调 `navigator.clipboard.writeText`（非 HTTPS 局域网预览会失败）。
4. **弹窗与提示样式未完全统一**：
   - [AgentConfirmation.client.vue](../../app/components/AgentConfirmation.client.vue) 用了原生无样式 `<button class="rounded border px-3 py-1">`，与 `UiButton` 高度、圆角和视觉体系割裂；
   - [UiToaster.vue](../../app/components/ui/UiToaster.vue) 的 `error` 状态图标仍然用了 `text-primary`（紫色）而不是错误语义色；
   - [public/offline.htm](../../public/offline.htm) 样式过于简陋，未对齐主站明暗色板。
5. **动态 OG 分享图偏简陋且文案重复**：[SiteCard.takumi.vue](../../app/components/OgImage/SiteCard.takumi.vue) 顶部和底部重复打印了两次 `gnuxter-lite`，缺少品牌徽标、微妙光晕与视觉层次。
6. **PWA 安装入口未露出 & 离线兜底范围过窄**：`nuxt.config.ts` 开启了 `pwa.client.installPrompt: true`，但界面没有在可安装时露出轻量入口；`generateSW.runtimeCaching` 仅对 `url.pathname === '/'` 生效，离线访问 `/hi/*` 不会回退到 `/offline.htm`。
7. **`robots.disallow` 写死了单个接口路径**：当前是 `['/api/health', '/api/pageview', '/hi/']`，以后新增任何 `/api/*` 接口都会漏配。
8. **仓库体积失控（6.1 MB 字体塞进了 Git）**：`public/fonts/NotoSansSC-Regular.woff2` 高达 **6.09 MB** 且标记为 `global: true`，严重违背 `gnuxter-lite` 的“轻量模板”定位。

---

## 2. 需要确认的优化重点

> [!IMPORTANT]
> **体积瘦身：移除 6.1 MB 本地字体文件**
> 删除 `public/fonts/NotoSansSC-Regular.woff2`（6.1 MB）与 `public/fonts/OFL.txt`，改由 `@nuxt/fonts` 从 Google Fonts 按需加载（自动分片、不进 Git 仓库）。同时保持 OG 卡片与页面中文渲染正常——实施后需通过 E2E 实测确认中文 OG PNG 正常出图且无方块字。

> [!TIP]
> **保持 Vitesse 极简基因，不增加任何“功能展板”**
> 本轮优化**不增加任何模块标签墙或说明页**，全部是在现有极简骨架上做减法与精修（图标质感、微光氛围、一体式命令输入条、悬浮毛玻璃胶囊 Dock、个性化首字母徽章、细腻微动效、OG 视觉升级）。

---

## 3. 详细优化清单（Proposed Changes）

### 阶段 1：仓库瘦身与深浅通吃的高质感品牌图标

#### [DELETE] `public/fonts/NotoSansSC-Regular.woff2` & `public/fonts/OFL.txt`
- 彻底移出 6.1 MB 静态字体，恢复轻量仓库体积。

#### [MODIFY] 品牌与 PWA 图标重制（`public/icon.png`、`public/pwa-192x192.png`、`public/pwa-512x512.png`、`public/pwa-maskable-512x512.png`）
使用 `sharp` 将一套精致矢量 SVG 渲染为 4 个图标，彻底消除暗色模式下的“刺眼白方块”：
- **视觉设计**：
  - 深炭靛渐变圆角底（`#141418` → `#1e1b2e`），边缘 `1px` 极细紫白高光描边（`rgba(167, 139, 250, 0.28)`）；
  - 居中极简几何折纸飞机 / 折翼图形（主翼纯白 `#f4f4f6`，折痕/副翼柔紫 `#a78bfa`）；
  - `icon.png`（`128×128`）、`pwa-192x192.png`、`pwa-512x512.png` 采用圆角透明外角，**在浅色与暗色画布上都像原生 App 图标一样高级贴合**；
  - `pwa-maskable-512x512.png` 采用满幅深炭实底 `#141418` + 图标居中缩放到 62%（满足 Android Maskable Safe Zone 规范）。

---

### 阶段 2：样式 Token、氛围质感与微动效升级

#### [MODIFY] [app/assets/css/main.css](../../app/assets/css/main.css)
1. **补充错误语义色 Token**（供 Toast 与表单错误使用）：
   - `@theme inline` 新增：`--color-card: var(--theme-card);`、`--color-destructive: var(--theme-destructive);`
   - Light `:root`：`--theme-card: oklch(100% 0 0);`、`--theme-destructive: oklch(55% 0.21 25);`
   - Dark `.dark`：`--theme-card: oklch(17.2% 0.006 260);`、`--theme-destructive: oklch(68% 0.17 24);`
2. **微调画布呼吸感与页面过渡动效**：
   - 新增 `.canvas-atmosphere` 工具类：顶部极微弱的径向柔紫光晕（Light 4.5% / Dark 8% 不透明度，顶部居中柔和消散）+ 极淡径向遮罩点阵背景（`radial-gradient` 1px 点阵 + `mask-image: radial-gradient(...)`，绝不抢戏，但立刻带来工作室级质感）。
   - 新增 Nuxt 路由过渡样式：
     ```css
     .page-enter-active,
     .page-leave-active {
       transition: opacity 150ms ease, transform 150ms ease;
     }

     .page-enter-from {
       opacity: 0;
       transform: translateY(4px);
     }

     .page-leave-to {
       opacity: 0;
       transform: translateY(-4px);
     }
     ```
   - 在 `@media (prefers-reduced-motion: reduce)` 中同步归零 `animation-duration` 与 `transform`。
3. **优化 `.icon-control`**：
   - 改为 `rounded-full`（与底部胶囊 Dock 嵌套圆角严格一致），保持 `size-8.5` 或 `size-9`，增加微妙的 `active:scale-95` 按压触感。

---

### 阶段 3：首页、输入条、实时胶囊与底部悬浮 Dock 精修

#### [MODIFY] [app/components/ui/UiInput.vue](../../app/components/ui/UiInput.vue)
升级为支持左右插槽的精致一体式命令输入框（基于 `SdkInputGroup` + `SdkInput` + `SdkInputClear`）：
- 支持 `#leading`（前置微图标）与 `#trailing`（内置提交按钮）插槽；
- 外层 `SdkInputGroup`：`relative flex h-11 w-full items-center gap-1 rounded-xl border border-input bg-card/90 px-1.5 shadow-xs transition-[border-color,box-shadow,background-color] duration-150 hover:border-foreground/25 focus-within:border-primary/70 focus-within:ring-3 focus-within:ring-ring/15`；
- 内层 `SdkInput`：`h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/70`（支持 `align?: 'left' | 'center'`，默认 `'left'`，现代感远胜居中悬空输入）；
- `SdkInputClear`：紧凑 `size-7 shrink-0 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground`（有内容时自动出现，清空并自动聚焦）。

#### [MODIFY] [app/components/InputEntry.vue](../../app/components/InputEntry.vue)
将原来“输入框 + 下方悬空按钮”合并为一条极具现代感的一体式交互条：
- 容器：`mt-8 w-full max-w-xs`；
- 使用 `<UiInput v-model="name" ...>`：
  - `#leading`：极淡前置图标 `<Icon name="lucide:sparkles" class="ml-1.5 size-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />`；
  - `#trailing`：紧贴右侧的内嵌提交按钮 `<UiButton type="submit" size="sm" class="h-8 shrink-0 rounded-lg px-3" :disabled="!visitorName"><span>{{ t('intro.go') }}</span><Icon name="lucide:corner-down-left" class="size-3.5 opacity-75" aria-hidden="true" /></UiButton>`。
- 效果：视觉重心高度凝聚，输入文字后按钮高亮点亮，回车或点击一气呵成。

#### [MODIFY] [app/components/PageView.vue](../../app/components/PageView.vue)
将裸文本升级为极克制的**实时运行态胶囊**：
- 容器：`mt-6 inline-flex min-h-7 items-center gap-2 rounded-full border border-border/75 bg-muted/45 px-3 py-1 text-xs text-muted-foreground tabular-nums`；
- 左侧状态微光点（仅加载成功时显示）：
  ```html
  <span class="relative flex size-1.5" aria-hidden="true">
    <span class="absolute inline-flex size-full animate-ping rounded-full bg-primary/50" />
    <span class="relative inline-flex size-1.5 rounded-full bg-primary" />
  </span>
  ```
- 保留 `<ClientOnly>` 包裹相对时间，保证零 SSR 水合告警。

#### [MODIFY] [app/pages/index.vue](../../app/pages/index.vue)
- 品牌徽标使用升级后的深浅通吃 `public/icon.png`：
  ```html
  <NuxtImg
    src="/icon.png"
    :alt="$starterInfo.name"
    width="48"
    height="48"
    format="webp"
    preload
    class="size-12 rounded-2xl shadow-sm ring-1 ring-border/70"
  />
  ```
- 标题与简介微调间距与对比度：`h1` `mt-5 font-mono text-2xl font-semibold tracking-tight sm:text-[1.75rem]`，`p` `mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground`。
- `defineOgImage('SiteCard', { title: $starterInfo.name, description: () => t('app.description'), eyebrow: 'Nuxt 4 Starter' })`（避免顶部与底部重复同名）。

#### [MODIFY] [app/layouts/default.vue](../../app/layouts/default.vue)
1. **背景氛围层**：在根容器中加入 `<div aria-hidden="true" class="canvas-atmosphere pointer-events-none fixed inset-0 -z-10" />`。
2. **精准同步 `theme-color`**：Light `#fcfcfd`、Dark `#0e0e11`（与 OKLCH 画布色严格对齐）。
3. **悬浮毛玻璃底部胶囊 Dock**：
   - 将 `<nav>` 样式升级为：`inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-popover/85 p-1 shadow-xs backdrop-blur-md`；
   - 首页链接在当前路由为 `/` 时给柔和激活态（`route.path === '/' ? 'bg-muted text-foreground' : ''`）；
   - 在首页链接与偏好控件之间加入极细分割线 `<UiSeparator orientation="vertical" class="mx-0.5 h-4" />`；
   - **真实 PWA 安装按钮（按需自动出现）**：当客户端 `$pwa?.showInstallPrompt` 为真时，在 Dock 中自然浮现一个带 Tooltip 的安装图标按钮（`lucide:download`，点击调用 `$pwa.install()`）；不支持或已安装时不渲染，零视觉负担！
   - 底部品牌微字：`font-mono text-[11px] tracking-wide text-muted-foreground/65`。

---

### 阶段 4：动态问候页、Toast、Agent 确认框、OG 卡片与离线页精修

#### [MODIFY] [app/pages/hi/[name].vue](../../app/pages/hi/%5Bname%5D.vue)
1. **个性化首字母徽章**：替换通用 `lucide:hand`，根据 `name` 提取首字符（`Array.from(name.value)[0]?.toUpperCase() ?? '?'`，安全处理中文与 Emoji），渲染为：`size-12 rounded-2xl border border-primary/20 bg-primary-soft/75 font-mono text-lg font-medium text-primary-strong shadow-xs grid place-items-center`。
2. **历史访问名字胶囊化**：`user.otherNames` 渲染为精致的细边胶囊链接（`inline-flex items-center rounded-full border border-border/80 bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors duration-150 hover:border-primary/40 hover:bg-primary-soft/40 hover:text-foreground`）。
3. **改用 VueUse `useClipboard({ legacy: true })`**：
   - 使用 `@vueuse/nuxt` 自动导入的 `const { copy, copied } = useClipboard({ legacy: true, copiedDuring: 1500 })`，移除手写的 `copied` ref 与 `useTimeoutFn`；
   - 复制成功后触发 `toast.success(t('hi.copiedToast'))`，捕获异常时触发 `toast.error(t('hi.copyFailed'))`。
4. **动作按钮精致化**：
   - 返回按钮带左箭头微图标：`<UiButton variant="outline" size="sm" @click="navigateTo('/')"><Icon name="lucide:arrow-left" class="size-3.5" aria-hidden="true" />{{ t('hi.back') }}</UiButton>`；
   - 复制链接按钮保留 `:data-agent-confirm="t('hi.copyLink')"` 用于演示 WebMCP 受控确认，图标切换 `lucide:link` / `lucide:check`。
5. **动态 OG 卡片**：`defineOgImage('SiteCard', { title: () => t('hi.greeting', { name: name.value }), description: () => t('hi.description'), eyebrow: $starterInfo.name })`。

#### [MODIFY] [app/components/ui/UiToaster.vue](../../app/components/ui/UiToaster.vue)
- 根据 `notice.type` 区分图标语义色：`error` 使用 `text-destructive`，`success` / `info` 使用 `text-primary`；
- 升级 `<SdkToastAction>` 样式与 `UiButton` 统一（`shrink-0 cursor-pointer rounded-lg border border-input bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted`）；
- 给 `<SdkToast>` 增加更舒适的圆角与阴影（`popup-surface rounded-xl flex items-start gap-2.5 px-3.5 py-3 text-sm`）。

#### [MODIFY] [app/components/AgentConfirmation.client.vue](../../app/components/AgentConfirmation.client.vue)
彻底摆脱原生粗陋按钮样式，融入统一设计语言：
- `<dialog>` 样式升级为：`popup-surface m-auto w-[calc(100vw-2rem)] max-w-xs rounded-2xl p-5 shadow-lg backdrop:bg-black/40 backdrop:backdrop-blur-xs`；
- 顶部加入极简图标标题行（`lucide:shield-check` + `t('agent.title')`），正文清晰展示 `t('agent.question', { action: question?.message })`；
- 底部两个按钮改为统一的 `<UiButton variant="outline" size="sm">` 与 `<UiButton variant="primary" size="sm">`，保留 `event.isTrusted` 防 Agent 自批准安全校验。

#### [MODIFY] [app/components/OgImage/SiteCard.takumi.vue](../../app/components/OgImage/SiteCard.takumi.vue)
重绘为 Vercel / Linear 级别的极简高质感 1200×630 分享卡片：
- 画布背景：深炭黑 `#0e0e11` + 右上角极柔和紫光渐变（`radial-gradient(circle at 88% 12%, rgba(167, 139, 250, 0.22), transparent 52%)`）；
- 顶部左侧：内联精致极简 SVG 折纸飞机小徽标（`36×36` 圆角深框）+ 顶部 `eyebrow`（不再与左下重复）；
- 中部主体：大号紧凑标题（`64px` / 超长自动 `48px`，`letter-spacing: -0.03em`）+ 柔和说明文字（`26px`，`#a1a1aa`）；
- 底部细分割线（`#27272a`）：左侧显示精炼站点域名（通过 `useSiteConfig()` 或 props `domain` 传入，如 `gnuxter-lite`），右侧显示 `Nuxt 4 · Tailwind v4 · UI SDK`。

#### [MODIFY] [public/offline.htm](../../public/offline.htm)
同步主站浅/暗色板（`#fcfcfd` / `#0e0e11`、文字 `#18181b` / `#ededf0`、次要字 `#71717a` / `#a1a1aa`、按钮 `rounded-lg` 边框交互与 Violet 焦点环），展示重制后的 `icon.png`，使离线状态也具备同等视觉品质。

---

### 阶段 5：配置细节收口（SEO / PWA / Fonts / 路由过渡）

#### [MODIFY] [nuxt.config.ts](../../nuxt.config.ts)
1. **启用微过渡**：
   ```text
   app: {
     pageTransition: { name: 'page', mode: 'out-in' },
   },
   ```
2. **收口 `robots.disallow`**：
   ```text
   robots: {
     disallow: ['/api/', '/hi/'],
   },
   ```
3. **扩大 PWA 离线回退覆盖面**：
   ```text
   runtimeCaching: [
     {
       urlPattern: ({ sameOrigin, url, request }) =>
         sameOrigin
         && request.mode === 'navigate'
         && !url.pathname.startsWith('/api/')
         && !url.pathname.startsWith('/_og/'),
       handler: 'NetworkOnly',
       options: {
         precacheFallback: { fallbackURL: '/offline.htm' },
       },
     },
   ],
   ```
   同时同步 `pwa.manifest.theme_color` 与 `background_color` 为 `#fcfcfd`。
4. **字体瘦身**：移除 `provider: 'local'` + `global: true` 的 6.1 MB 本地字体声明，改为按需 Google Fonts 配置（`Inter`、`JetBrains Mono`、`Noto Sans SC` 仅按需解析，不在仓库提交 6 MB 二进制；若实测 Takumi 渲染中文 OG 图依赖本地/字体源，优先使用 `@nuxt/fonts` `provider: 'google'` 或 `fontsource` 构建期拉取，**严禁**将 6 MB `.woff2` 提交进 `public/fonts/`）。

---

### 阶段 6：国际化文案与测试同步

#### [MODIFY] [i18n/locales/zh.yaml](../../i18n/locales/zh.yaml) & [i18n/locales/en.yaml](../../i18n/locales/en.yaml)
- 新增 `nav.install`: `安装应用` / `Install app`
- 新增 `agent.title`: `操作确认` / `Confirm action`

#### [MODIFY] [test/nuxt/component.test.ts](../../test/nuxt/component.test.ts) & [test/e2e/example.test.ts](../../test/e2e/example.test.ts)
- `component.test.ts`：
  - 验证新的内嵌式 `InputEntry` 输入启用、清空恢复焦点与禁用态；
  - 验证 `GreetingPage` 个性化首字母徽章渲染与 VueUse `useClipboard` 复制后弹出 Toast；
  - 验证 `UiToaster` 的 `error` 状态图标使用 `text-destructive`。
- `example.test.ts`：
  - 验证 `/robots.txt` 包含 `Disallow: /api/` 与 `Disallow: /hi/`；
  - 验证 `/` 与 `/hi/小林` 的动态 OG PNG 返回 `200 image/png` 且具备有效尺寸与非空白内容（顺带确认移除 6.1 MB 本地字体后中文 OG 渲染正常）。

---

## 4. 验收标准（Verification Plan）

### 自动化检查
```bash
pnpm lint
pnpm typecheck
pnpm test --run
pnpm build
```

### 视觉与体积验收（Playwright + 文件检查）
1. **仓库体积瘦身确认**：`public/` 目录总大小 `< 100 KB`（不再包含 6.1 MB 的 `.woff2`）。
2. **视觉截图核对**：在生产构建下截取并目视检查 **4 张截图**：
   - 桌面端（1440×900）浅色首页 & 暗色首页（重点核对重制图标在暗色模式无白块、微光背景克制自然、一体式输入条与悬浮胶囊 Dock 比例协调）
   - 桌面端 `/hi/小林` 暗色页（核对首字母徽章、历史名字胶囊、Toast 质感）
   - 服务端渲染出的 `/` 与 `/hi/小林` 两张真实 OG PNG 图片（核对中文清晰无方块、排版精致、无重复文字）
3. **移动端（390×844 / 320×740）**：零横向溢出、Dock 菜单向上展开完全位于视口内、Toast 不与 Dock 重叠、零控制台报错与 Hydration 警告。
