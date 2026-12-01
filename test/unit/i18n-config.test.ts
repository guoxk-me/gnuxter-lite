import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

const projectRoot = new URL('../../', import.meta.url)

describe('i18n configuration', () => {
  it('loads both greeting translations from locale files', async () => {
    const [nuxtConfig, i18nConfig, zhMessages, enMessages] = await Promise.all([
      readFile(new URL('nuxt.config.ts', projectRoot), 'utf8'),
      readFile(new URL('i18n/i18n.config.ts', projectRoot), 'utf8'),
      readFile(new URL('i18n/locales/zh.yaml', projectRoot), 'utf8'),
      readFile(new URL('i18n/locales/en.yaml', projectRoot), 'utf8'),
    ])

    expect(nuxtConfig).toContain('langDir: \'locales\'')
    expect(nuxtConfig).toContain('file: \'zh.yaml\'')
    expect(nuxtConfig).toContain('file: \'en.yaml\'')
    for (const key of [
      'skipToContent',
      'copyLink',
      'updateTitle',
      'offlineReady',
    ]) {
      expect(zhMessages).toContain(`${key}: `)
      expect(enMessages).toContain(`${key}: `)
    }
    expect(i18nConfig).not.toContain('messages:')
    expect(zhMessages).toContain('greeting: \'你好，{name}\'')
    expect(enMessages).toContain('greeting: \'Hi, {name}!\'')
  })
})
