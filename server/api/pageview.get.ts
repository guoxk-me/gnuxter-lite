import type { PageViewData } from '~~/shared/types/pageview'
import process from 'node:process'

// AI modified: this handler can load long after the process starts.
const startAt = Date.now() - Math.floor(process.uptime() * 1000)
let visits = 0

export default defineEventHandler((event): PageViewData => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return { pageview: ++visits, startAt }
})
