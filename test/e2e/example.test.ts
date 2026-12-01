import type { PageViewData } from '../../shared/types/pageview'
import { randomBytes } from 'node:crypto'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('starter SSR', async () => {
  // AI modified: render a known test brand regardless of the developer's site settings.
  const siteName = 'SSR test site'
  await setup({
    env: { NUXT_PUBLIC_SITE_NAME: siteName },
    nuxtConfig: {
      site: { url: 'https://gnuxter.example.org', name: siteName },
      runtimeConfig: {
        appSecret: randomBytes(32).toString('hex'),
      },
    },
  })

  it('serves the homepage and dynamic greeting on a direct visit', async () => {
    const home = await $fetch<string>('/')
    expect(home).toContain(`>${siteName}</h1>`)
    expect(home).toContain('placeholder="你的名字是？"')
    expect(home).toContain('次访问')
    expect(await $fetch<string>('/hi/nuxt')).toContain('你好，nuxt')
  })

  // AI modified: copied paths must retain the input name when opened as a fresh SSR request.
  it.each([
    ['/hi/%3F', '?'],
    ['/hi/Ada%3FLovelace?ref=demo', 'Ada?Lovelace'],
    ['/hi/25%25', '25%'],
    ['/hi/X%252FY', 'X%2FY'],
    ['/hi/A%2FB', 'A/B'],
    ['/hi/%E5%B0%8F%E6%9E%97', '小林'],
  ])('restores the visitor name on a direct visit to %s', async (path, name) => {
    const page = await $fetch<string>(path)
    expect(page).toContain(`>你好，${name}</h1>`)
  })

  it('serves discovery metadata, a manifest and signed PNG previews', async () => {
    const response = await fetch('/')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('SAMEORIGIN')
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin')
    const html = await response.text()
    for (const marker of ['application/ld+json', 'rel="manifest"', '<img'])
      expect(html).toContain(marker)

    for (const page of [html, await $fetch<string>('/hi/小林')]) {
      const imageUrl = page.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
      expect(imageUrl).toBeTruthy()
      const url = new URL(imageUrl!.replaceAll('&amp;', '&'))
      const image = await fetch(url.pathname + url.search)
      expect(image.status).toBe(200)
      expect(image.headers.get('content-type')).toContain('image/png')
      const buffer = await image.arrayBuffer()
      const dimensions = new DataView(buffer)
      expect(dimensions.getUint32(16)).toBe(1200)
      expect(dimensions.getUint32(20)).toBe(630)
      expect(buffer.byteLength).toBeGreaterThan(5000)
      const bytes = new Uint8Array(buffer)
      expect(Array.from(bytes.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
    }
    const robots = await $fetch<string>('/robots.txt')
    // AI modified: crawlers must be able to read the share card on a noindex greeting.
    const rules = robots.split(/\r?\n/)
    expect(rules).toEqual(expect.arrayContaining(['Disallow: /api/health', 'Disallow: /api/pageview']))
    expect(robots).not.toMatch(/^Disallow:\s*\/hi(?:\/|$)/m)
    expect(rules).not.toContain('Disallow: /api/')
    const sitemap = await $fetch<string>('/sitemap.xml')
    expect(sitemap).toMatch(/<loc>https?:\/\/[^<]+\/<\/loc>/)
    expect(sitemap).not.toContain('/hi/')
    expect((await fetch('/llms.txt')).status).toBe(200)
  })

  it('preserves distinct share URLs and excludes greetings from search indexing', async () => {
    for (const name of ['Ada', 'ada']) {
      const response = await fetch(`/hi/${name}`)
      expect(response.headers.get('x-robots-tag')).toContain('noindex')
      const html = await response.text()
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
      const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]
      expect(canonical).toBeTruthy()
      expect(new URL(canonical!).pathname).toBe(`/hi/${name}`)
      expect(ogUrl).toBe(canonical)
    }
  })

  it('keeps install links within the directory that serves the manifest', async () => {
    const manifest = await $fetch<{ start_url: string, icons: { src: string }[] }>('/manifest.webmanifest')
    // AI modified: resolve the emitted links as an installing browser would on a project site.
    const manifestUrl = new URL('https://example.org/starter/manifest.webmanifest')
    expect(new URL(manifest.start_url, manifestUrl).pathname).toBe('/starter/')
    expect(manifest.icons.length).toBeGreaterThan(0)
    for (const icon of manifest.icons)
      expect(new URL(icon.src, manifestUrl).pathname).toMatch(/^\/starter\/[^/]+\.png$/)
  })

  it('reports process health without caching', async () => {
    const health = await fetch('/api/health')
    expect(health.headers.get('cache-control')).toContain('no-store')
    expect(await health.json()).toMatchObject({
      status: 'ok',
      uptime: expect.any(Number),
      timestamp: expect.any(String),
    })
  })

  it('counts successive visits within the same server process', async () => {
    const first = await $fetch<PageViewData>('/api/pageview')
    const second = await $fetch<PageViewData>('/api/pageview')
    expect(first.startAt).toBeGreaterThan(0)
    expect(second.startAt).toBe(first.startAt)
    expect(second.pageview).toBe(first.pageview + 1)
  })
})
