import { defineHandler, getQuery, getRequestURL, sendRedirect } from 'nuxt/server'

export default defineHandler(async (event) => {
  // AI modified: keep visitor text out of the SPA resolver's navigation path.
  const { name } = getQuery(event)
  const visitor = typeof name === 'string' && getVisitorName(name)
  if (!visitor)
    throw createError({ statusCode: 400, statusMessage: 'Invalid visitor name' })

  // AI modified: Nuxt's portable event also carries the H3 context required by vue-i18n.
  if (!isEvent(event))
    throw createError({ statusCode: 500, statusMessage: 'Missing translation context' })
  const t = await useTranslation(event)
  const site = getSiteConfig(event)
  const image = getOgImageUrl(event, '/hi', {
    component: 'SiteCard',
    props: {
      title: t('hi.greeting', { name: visitor }),
      description: t('hi.description'),
      eyebrow: site.name || 'gnuxter-lite',
      domain: new URL(site.url || '', getRequestURL(event)).host,
    },
  })
  return sendRedirect(event, image)
})
