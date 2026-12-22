# Contributing / 参与贡献

使用 Node.js `^22.22.3 || ^24.15.0 || >=26.0.0`（推荐 `.nvmrc` 指定的 Node 24）和 pnpm `10.24.0`（与 `package.json` `packageManager` 一致）。

## Local Development / 本地开发

```sh
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

## Quality Gates / 提交前检查

```sh
pnpm lint && pnpm typecheck
pnpm test:unit --run
pnpm test:nuxt --run
pnpm test:e2e --run
pnpm build
```

子路径部署验证：`NUXT_APP_BASE_URL=/starter/ pnpm test:e2e --run`。

## Conventions / 开发与提交规范

- 遵循 [AGENTS.md](AGENTS.md) 与 `.agents/` 下的领域规则及 Skills；模板自身维护见 [docs/template-maintenance.md](docs/template-maintenance.md)。
- 代码规范与格式由 `@nuxt/eslint` + `@antfu/eslint-config` 托管，提交前由 `simple-git-hooks` + `lint-staged` 校验。
- 新增或修改可见文案须同步更新 `i18n/locales/zh.yaml` 与 `en.yaml`，并保持 Lite 轻量定位，避免引入非必要重型依赖。
- 提交信息使用 Conventional Commits（首行 ≤ 100 字符），如 `fix(pwa): preserve baseURL on offline reconnect`。支持类型：`feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`build`、`ci`、`chore`、`revert`。
