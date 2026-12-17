export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('request', (event) => {
    const base = useRuntimeConfig(event).app.baseURL.replace(/\/$/, '')
    if (!getRequestURL(event).pathname.startsWith(`${base}/hi/`))
      return

    // AI modified: .md belongs to the name. Skip nuxt-ai-ready's early negotiation and alternate link.
    event.node.req.headers['x-ai-ready-internal'] = '1'
    event.context.aiReadyMarkdownAvailable = false
  })
})
