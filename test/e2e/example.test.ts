import type { HealthStatus } from '../../shared/types/health'
import type { PageViewData } from '../../shared/types/pageview'
import { randomBytes } from 'node:crypto'
import process from 'node:process'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

// AI modified: follow the signed URL just as a link preview service does.
async function expectShareImage(html: string) {
  const imageUrl = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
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
  return url.href
}

describe('starter SSR', async () => {
  // AI modified: the same suite can verify an actual subdirectory build.
  const base = (process.env.NUXT_APP_BASE_URL || '/').replace(/\/$/, '')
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
    const home = await $fetch<string>(`${base}/`)
    expect(home).toContain(`>${siteName}</h1>`)
    expect(home).toContain('placeholder="你的名字是？"')
    expect(home).toContain('次访问')
    expect(await $fetch<string>(`${base}/hi/nuxt`)).toContain('你好，nuxt')
  })

  // AI modified: copied paths must retain the input name when opened as a fresh SSR request.
  it.each([
    ['/hi/readme.md?ref=demo', 'readme.md'],
    ['/hi/%3F', '?'],
    ['/hi/Ada%3FLovelace?ref=demo', 'Ada?Lovelace'],
    ['/hi/25%25', '25%'],
    ['/hi/X%252FY', 'X%2FY'],
    ['/hi/A%2FB', 'A/B'],
    ['/hi/A%23B', 'A#B'],
    ['/hi/A%5CB', 'A\\B'],
    ['/hi/%E5%B0%8F%E6%9E%97', '小林'],
  ])('serves the greeting and preview on a direct visit to %s', async (path, name) => {
    const response = await fetch(base + path, {
      headers: { accept: 'text/html' },
    })
    expect(response.headers.get('content-type')).toContain('text/html')
    const page = await response.text()
    expect(page).toContain(`>你好，${name}</h1>`)
    expect(page).not.toContain('type="text/markdown"')
    const image = await expectShareImage(page)
    // AI modified: client navigation must resolve to the same signed card as direct SSR.
    const preview = await fetch(`${base}/_og/greeting.png?name=${encodeURIComponent(name)}`, { redirect: 'manual' })
    expect(preview.status).toBe(302)
    expect(preview.headers.get('location')).toBe(image)
  })

  it('rejects missing or ambiguous names before signing a preview', async () => {
    for (const query of ['', '?name=..', '?name=A&name=B'])
      expect((await fetch(`${base}/_og/greeting.png${query}`)).status).toBe(400)
  })

  it('serves discovery metadata, a manifest and signed PNG previews', async () => {
    const response = await fetch(`${base}/`)
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('SAMEORIGIN')
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin')
    const html = await response.text()
    for (const marker of ['application/ld+json', 'rel="manifest"', '<img'])
      expect(html).toContain(marker)

    await expectShareImage(html)
    expect((await fetch(`${base}/index.md`)).headers.get('content-type')).toContain('text/markdown')
    const sitemap = await $fetch<string>(`${base}/sitemap.xml`)
    expect(sitemap).toContain(`https://gnuxter.example.org${base}`)
    expect(sitemap).not.toContain('/hi/')
    const catalog = await $fetch<string>(`${base}/llms.txt`)
    expect(catalog).toContain(`${base}/sitemap.xml`)
    if (base) {
      expect(catalog).not.toContain(`${base}/robots.txt`)
      return
    }
    expect(catalog).toContain('/robots.txt')
    const robots = await $fetch<string>('/robots.txt')
    // AI modified: crawlers must be able to read the share card on a noindex greeting.
    const rules = robots.split(/\r?\n/)
    expect(rules).toEqual(expect.arrayContaining(['Disallow: /api/health', 'Disallow: /api/pageview']))
    expect(robots).not.toMatch(/^Disallow:\s*\/hi(?:\/|$)/m)
    expect(rules).not.toContain('Disallow: /api/')
  })

  it('preserves distinct share URLs and excludes greetings from search indexing', async () => {
    for (const name of ['Ada', 'ada']) {
      const response = await fetch(`${base}/hi/${name}`)
      expect(response.headers.get('x-robots-tag')).toContain('noindex')
      const html = await response.text()
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
      const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]
      expect(canonical).toBeTruthy()
      expect(new URL(canonical!).pathname).toBe(`${base}/hi/${name}`)
      expect(ogUrl).toBe(canonical)
    }
  })

  it('keeps install links within the directory that serves the manifest', async () => {
    const manifest = await $fetch<{ start_url: string, icons: { src: string }[] }>(`${base}/manifest.webmanifest`)
    // AI modified: resolve the emitted links as an installing browser would on a project site.
    const manifestUrl = new URL('https://example.org/starter/manifest.webmanifest')
    expect(new URL(manifest.start_url, manifestUrl).pathname).toBe('/starter/')
    expect(manifest.icons.length).toBeGreaterThan(0)
    for (const icon of manifest.icons)
      expect(new URL(icon.src, manifestUrl).pathname).toMatch(/^\/starter\/[^/]+\.png$/)
  })

  it('reports process health without caching', async () => {
    const health = await fetch(`${base}/api/health`)
    expect(health.headers.get('cache-control')).toContain('no-store')
    expect(await health.json()).toMatchObject({
      status: 'ok',
      uptime: expect.any(Number),
      timestamp: expect.any(String),
    })
  })

  it('counts successive visits within the same server process', async () => {
    const first = await $fetch<PageViewData>(`${base}/api/pageview`)
    const second = await $fetch<PageViewData>(`${base}/api/pageview`)
    // AI modified: health and pageview must report the same process lifetime.
    const health = await $fetch<HealthStatus>(`${base}/api/health`)
    const elapsed = Date.parse(health.timestamp) - first.startAt
    expect(Math.abs(elapsed - health.uptime * 1000)).toBeLessThanOrEqual(1000)
    expect(second.startAt).toBe(first.startAt)
    expect(second.pageview).toBe(first.pageview + 1)
  })
})
