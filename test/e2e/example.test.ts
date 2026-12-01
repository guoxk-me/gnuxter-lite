import type { PageViewData } from '../../shared/types/pageview'
import { randomBytes } from 'node:crypto'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('starter SSR', async () => {
  await setup({
    nuxtConfig: {
      site: { url: 'https://gnuxter.example.org' },
      runtimeConfig: {
        appSecret: randomBytes(32).toString('hex'),
      },
    },
  })

  it('serves the homepage and dynamic greeting on a direct visit', async () => {
    const home = await $fetch<string>('/')
    expect(home).toContain('gnuxter-lite')
    expect(home).toContain('placeholder="你的名字是？"')
    expect(home).toContain('次访问')
    expect(await $fetch<string>('/hi/nuxt')).toContain('你好，nuxt')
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
    // AI modified: verify the business routes are excluded and Nuxt assets stay crawlable.
    const rules = robots.split(/\r?\n/)
    expect(rules).toEqual(expect.arrayContaining(['Disallow: /api/health', 'Disallow: /api/pageview', 'Disallow: /hi/']))
    expect(rules).not.toContain('Disallow: /api/')
    const sitemap = await $fetch<string>('/sitemap.xml')
    expect(sitemap).toMatch(/<loc>https?:\/\/[^<]+\/<\/loc>/)
    expect(sitemap).not.toContain('/hi/')
    expect((await fetch('/llms.txt')).status).toBe(200)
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
