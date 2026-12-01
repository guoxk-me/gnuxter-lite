export default defineNuxtPlugin(() => {
  const site = useSiteConfig()
  const address = useRequestURL()
  return {
    provide: {
      starterInfo: {
        name: site.name || 'gnuxter-lite',
        domain: new URL(site.url || '', address).host,
      },
    },
  }
})
