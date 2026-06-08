import type { StarterDemo } from '~~/shared/types/starter-demo'

export function useStarterDemo() {
  const fallbackStarterDemo: StarterDemo = {
    message: 'Loading starter demo',
    source: 'server',
    status: 'ready',
  }

  // AI modified: demonstrate app composables with typed data from a Nuxt server route.
  const starterDemoRequest = useFetch<StarterDemo>('/api/demo', {
    default: () => fallbackStarterDemo,
  })

  const starterDemo = computed<StarterDemo>(() => (
    starterDemoRequest.data.value ?? fallbackStarterDemo
  ))

  return {
    starterDemo,
    isStarterDemoLoading: starterDemoRequest.pending,
    starterDemoError: starterDemoRequest.error,
  }
}
