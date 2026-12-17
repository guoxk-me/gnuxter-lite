# gnuxter-lite

Vitesse 风格的轻量级 Nuxt 4 模板。输入名字即可进入专属问候页，底部图标可切换主题和语言。模板集成 Tailwind CSS v4、主题切换、中英国际化、SEO、图标/字体/图片优化、状态管理、代码规范与多层测试配置。

可在 GitHub 上[使用此模板创建仓库](https://github.com/guoxk-me/gnuxter-lite/generate)，也可以直接在本地创建项目：

```bash
npx giget@latest gh:guoxk-me/gnuxter-lite#master my-app
cd my-app
git init
```

![gnuxter-lite 中文首页，包含名字输入框、访问次数和底部偏好菜单](.github/assets/homepage.png)

## 技术栈与内置模块

- **核心框架**：Nuxt 4 + Vue 3.5 + TypeScript
- **样式与主题**：Tailwind CSS v4、OKLCH 语义色和 `@nuxtjs/color-mode`（跟随系统、明亮、暗色）
- **交互组件**：UI SDK（`@ui-sdk/vue` 与 `@ui-sdk/core`），为输入框、按钮、偏好菜单与提示框提供键盘操作和焦点管理
- **国际化**：`@nuxtjs/i18n`（YAML 语言包，默认中文 `zh` / 英文 `en`）
- **状态与工具**：Pinia（`@pinia/nuxt`）+ VueUse（`@vueuse/nuxt`）
- **资源与 SEO**：`@nuxt/icon`（本地 Lucide 图标集）、`@nuxt/image`、`@nuxt/fonts`、`@nuxt/scripts`、`@nuxtjs/seo`
- **开发体验与质量**：`@nuxt/eslint` + `@antfu/eslint-config`、`@nuxt/a11y`、`@nuxt/hints`、`simple-git-hooks` + `lint-staged`
- **测试体系**：Vitest + `@nuxt/test-utils`（`unit` / `nuxt` / `e2e` 三套测试项目）
- **安装与离线**：`@vite-pwa/nuxt` 生成可安装的 PWA。页面断网时提供原地址重连入口，新版本等待用户点击更新。
- **分享**：问候页可以复制当前地址。支持链接预览的客户端可读取页面专属的 1200 × 630 PNG，由 Takumi 在服务端渲染。中文分享图使用 Noto Sans SC，构建时解析字体，首次构建需要网络。字体使用 [SIL Open Font License](public/noto-license.txt)。
- **页面工具**：在支持 `document.modelContext` 的浏览器中，WebMCP 提供 `snapshot`、`query`、`act`。带 `data-agent-confirm` 的操作需要确认。

## 环境要求

- 推荐 Node.js 24.15 或更高的 24.x 版本。使用 nvm 时可按根目录的 `.nvmrc` 选择 Node 24。其他受支持版本见 `package.json` 的 `engines.node`。
- pnpm 10.24.0，由 `package.json` 的 `packageManager` 指定，CI 使用相同版本。

## 快速开始

```bash
# 1. 安装依赖（自动执行 nuxt prepare 与 simple-git-hooks）
pnpm install

# 2. 复制环境变量示例文件
cp .env.example .env

# 3. 启动开发服务器 (http://localhost:3000)
pnpm dev
```

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务 |
| `pnpm build` | 构建生产产物 |
| `pnpm preview` | 本地预览生产构建结果 |
| `pnpm generate` | 静态站点预渲染 |
| `pnpm lint` | 运行 ESLint 检查 |
| `pnpm lint:fix` | 运行 ESLint 并自动修复 |
| `pnpm typecheck` | 运行 `nuxt typecheck` 类型检查 |
| `pnpm test` | 运行 Vitest（默认监听模式） |
| `pnpm test:unit --run` | 单次运行单元测试 |
| `pnpm test:nuxt --run` | 单次运行 Nuxt 运行时组件测试 |
| `pnpm test:e2e --run` | 单次运行端到端测试 |
| `NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run` | 在子目录下验证问候页、分享图和站点发现文件 |
| `pnpm test:coverage` | 单次运行全部测试并生成覆盖率报告，日常测试默认关闭覆盖率 |

## 目录结构

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI（lint / typecheck / test / build）
├── app/
│   ├── assets/css/main.css    # Tailwind CSS v4 与语义化主题变量
│   ├── components/            # 名字输入、访问计数与偏好菜单
│   │   ├── OgImage/           # 服务端分享图模板
│   │   └── ui/                # 按钮、输入框、提示框与分隔线
│   ├── composables/           # usePageView 请求首页访问计数
│   ├── layouts/               # 居中布局与底部导航
│   ├── pages/hi/[name].vue    # 动态问候页
│   ├── pages/index.vue        # 首页
│   ├── plugins/               # 品牌信息、webmcp.client.ts 与 analytics.client.ts
│   ├── stores/user.ts         # 当前名字与最近五个曾用名
│   ├── utils/cn.ts            # 合并 Tailwind 类名并处理样式覆写
│   ├── error.vue              # 404 与其他错误页面
│   └── app.vue                # 应用根组件
├── i18n/
│   ├── i18n.config.ts         # vue-i18n 配置
│   ├── locale-detector.ts     # 分享图使用站点默认语言
│   └── locales/               # zh.yaml / en.yaml 语言文件
├── public/                    # 静态资源
│   └── offline.htm            # PWA 离线重连页
├── server/
│   ├── api/health.get.ts      # 状态、进程运行时长与时间戳
│   ├── api/pageview.get.ts    # Nitro 进程内访问计数
│   ├── plugins/visitor-route.ts # 保留访客名中的 .md 后缀
│   └── routes/_og/greeting.png.get.ts # 站内换名后解析签名分享图
├── shared/                    # 前后端共享类型与工具函数
├── test/
│   ├── unit/                  # 纯 Node 单元测试
│   ├── nuxt/                  # Nuxt 运行时组件测试
│   └── e2e/                   # 端到端测试
├── .editorconfig              # 编辑器基础格式规范
├── .env.example               # 环境变量模板
├── eslint.config.mjs          # ESLint Flat Config
├── nuxt.config.ts             # Nuxt 配置
└── vitest.config.ts           # Vitest 多项目配置
```

## 环境变量

参考 [.env.example](./.env.example)：

- `NUXT_PUBLIC_SITE_URL`：站点完整 URL（供 `@nuxtjs/seo` 生成 sitemap、canonical、OG 等信息）
- `NUXT_PUBLIC_SITE_NAME`：站点名称
- `NUXT_APP_SECRET`：生产环境使用稳定、保密的签名密钥（至少 32 字符），可通过 `npx nuxt-og-image generate-secret` 生成。
- `NUXT_PUBLIC_UMAMI_WEBSITE_ID`：配置后，客户端在 Nuxt 就绪时加载 Umami。自托管时用 `NUXT_PUBLIC_UMAMI_SCRIPT_URL` 指向脚本，按需用 `NUXT_PUBLIC_UMAMI_HOST_URL` 指向统计服务。默认不加载统计脚本。

部署前在构建和运行环境中设置相同的站点公网地址，供静态 sitemap、AI 目录和链接预览使用。可通过 `/robots.txt`、`/sitemap.xml`、`/llms.txt` 和 `/api/health` 检查部署。问候页允许读取分享卡片，通过 `noindex` 排除搜索收录。抓取规则排除了 `/api/health` 和 `/api/pageview`。新增业务 API 时可在 `nuxt.config.ts` 的 `robots.disallow` 中补充规则。动态分享图需要 Nitro 服务端和对应平台的 Takumi 原生绑定。

PWA 通过 HTTPS 或 localhost 上的**生产构建**验证。首次在线打开后，浏览器缓存前端静态资源，离线打开首页或问候页会显示重连页，恢复网络后可返回原地址。支持安装的浏览器会在底部导航显示安装按钮。访问统计与 OG 图片需要网络。

部署在子目录时，在构建和运行环境中设置相同的 `NUXT_APP_BASE_URL`，例如 `/starter/`。生成的 PWA 从该目录启动，并使用该目录内的离线页。

子目录部署由宿主站点维护根目录的 `/robots.txt`。应用只发布本目录的 `sitemap.xml` 和 `llms.txt`，请在宿主站点的抓取规则中排除 `/starter/api/health` 和 `/starter/api/pageview`，并将站点地图指向 `https://你的域名/starter/sitemap.xml`。

## 模板自定义建议

首页从 `/api/pageview` 获取当前 Nitro 进程的访问次数和启动时间。进程重启后计数归零，多实例部署时分别计数。静态生成时首页展示预渲染快照。

问候页支持直接访问。曾用名仅在当前页面会话内保存，刷新后从当前问候页的名字重新开始。按钮和输入框可复用 `UiButton`、`UiInput`；交互组件使用 `Sdk` 前缀。

`UiButton`、`UiInput` 和 `UiSeparator` 使用 `cn()` 合并 Tailwind 类名。例如，为小按钮传入 `class="px-2.5 text-xs"` 即可覆盖默认内边距与字号。`UiInput` 的调用方样式应用于内部输入元素。

前后端可复用 `shared/utils/visitor-name.ts` 中的 Valibot `visitorNameSchema` 校验访客名。表单与路由使用 `getVisitorName()` 取得校验后的名字，输入无效时返回空字符串。

- **替换模板标识**：按需修改 `package.json` 中的 `name`、`app/plugins/starter-info.ts`、`nuxt.config.ts` 的 `appConfig.repoUrl`、`.env.example` 中的站点名称以及 `public/favicon.ico`。
- **调整主题色**：在 `app/assets/css/main.css` 中修改 `--theme-*` 变量即可同步更新明暗主题。
- **扩展多语言**：在 `i18n/locales/` 新增 YAML 文件，并在 `nuxt.config.ts` 的 `i18n.locales` 中注册。
- **替换首页示例**：从 `app/pages/index.vue` 开始。移除名字和计数示例时，可一并清理问候页、名字 store、`InputEntry`、`PageView`、计数 composable、API 及其共享类型与工具。

模板的设计取舍和各阶段验收标准见[实施计划归档](docs/plans/README.md)。

## 许可证

模板代码使用 [MIT License](LICENSE)。Noto 字体使用 [SIL Open Font License 1.1](public/noto-license.txt)。
