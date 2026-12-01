import type { PageViewData } from '~~/shared/types/pageview'

// Each Nitro process counts visits from its own start time.
const startAt = Date.now()
let visits = 0

export default defineEventHandler((event): PageViewData => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return { pageview: ++visits, startAt }
})
