import type { PageViewData } from '~~/shared/types/pageview'

export function usePageView() {
  return useFetch<PageViewData>('/api/pageview')
}
