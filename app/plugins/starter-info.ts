export default defineNuxtPlugin(() => {
  // AI modified: provide a tiny app-wide value to demonstrate Nuxt plugins.
  return {
    provide: {
      starterInfo: {
        name: 'gnuxter-lite',
        directory: 'app/plugins',
      },
    },
  }
})
