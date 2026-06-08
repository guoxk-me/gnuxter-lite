// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import antfu from '@antfu/eslint-config'

export default antfu(
  {
    prettier: true,
    formatters: true,
    pnpm: true,
    typescript: true,
  },
)
  .append(withNuxt())
