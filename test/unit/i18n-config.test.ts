import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const projectRoot = fileURLToPath(new URL('../..', import.meta.url))

describe('i18n configuration', () => {
  it('loads locale messages from yaml files instead of inline messages', async () => {
    const [nuxtConfig, i18nConfig, zhMessages, enMessages] = await Promise.all([
      readFile(new URL('nuxt.config.ts', `file://${projectRoot}/`), 'utf8'),
      readFile(new URL('i18n/i18n.config.ts', `file://${projectRoot}/`), 'utf8'),
      readFile(new URL('i18n/locales/zh.yaml', `file://${projectRoot}/`), 'utf8'),
      readFile(new URL('i18n/locales/en.yaml', `file://${projectRoot}/`), 'utf8'),
    ])

    expect(nuxtConfig).toContain("langDir: 'locales'")
    expect(nuxtConfig).toContain("file: 'zh.yaml'")
    expect(nuxtConfig).toContain("file: 'en.yaml'")
    expect(i18nConfig).not.toContain('messages:')
    expect(zhMessages).toContain('title: 语言与主题')
    expect(enMessages).toContain('title: Language and Theme')
  })
})
