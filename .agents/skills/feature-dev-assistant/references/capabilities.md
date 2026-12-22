# Gnuxter Lite 公共能力速查表

开发新功能前先对照下表复用现有基础设施，守住 Lite 精简边界。

| 场景 | 已有能力与源码路径 | 使用边界 |
| --- | --- | --- |
| 基础交互组件（UI SDK） | `app/components/ui/`（`UiButton`、`UiInput`、`UiSeparator`、`UiToaster`、`UiTooltip`） | 基于 `@ui-sdk/vue`，自带键盘导航与焦点管理 |
| 样式合并与主题令牌 | [app/utils/cn.ts](../../../../app/utils/cn.ts) · [app/assets/css/main.css](../../../../app/assets/css/main.css) | Tailwind CSS v4 OKLCH 语义变量 + `@nuxtjs/color-mode` |
| 主题与语言切换 | [ColorModeSwitch.vue](../../../../app/components/ColorModeSwitch.vue) · [LanguageSwitch.vue](../../../../app/components/LanguageSwitch.vue) · [PreferenceMenu.vue](../../../../app/components/PreferenceMenu.vue) | 复用现有偏好菜单与无障碍交互 |
| 状态管理与数据请求 | [app/stores/user.ts](../../../../app/stores/user.ts) · [app/composables/use-page-view.ts](../../../../app/composables/use-page-view.ts) | Pinia 状态 + Nuxt 原生 `useFetch` / `$fetch` 范例 |
| 服务端 Nitro API 样例 | [server/api/health.get.ts](../../../../server/api/health.get.ts) · [server/api/pageview.get.ts](../../../../server/api/pageview.get.ts) | 搭配 `shared/types/` 与 `valibot` 入参校验 |
| 服务端分享图（OG Image） | [SiteCard.takumi.vue](../../../../app/components/OgImage/SiteCard.takumi.vue) · [server/routes/_og/greeting.png.get.ts](../../../../server/routes/_og/greeting.png.get.ts) | 1200×630 PNG，服务端 Takumi 渲染 |
| PWA 提示与离线页 | [PwaPrompt.client.vue](../../../../app/components/PwaPrompt.client.vue) · [public/offline.htm](../../../../public/offline.htm) | 提示更新与断网原地址重连 |
| WebMCP 页面工具 | [app/plugins/webmcp.client.ts](../../../../app/plugins/webmcp.client.ts) · [AgentConfirmation.client.vue](../../../../app/components/AgentConfirmation.client.vue) | 写副作用操作元素标注 `data-agent-confirm` |
