import type { StarterDemo } from '~~/shared/types/starter-demo'
import { starterDemoMessage } from '~~/shared/utils/starter-demo-message'

export default defineEventHandler((): StarterDemo => {
  // AI modified: keep a minimal API route in the starter server directory.
  return {
    message: starterDemoMessage('server/api'),
    source: 'server',
    status: 'ready',
  }
})
