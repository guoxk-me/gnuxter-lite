import type { StarterDemo } from '~~/shared/types/starter-demo'

// AI modified: keep display-only starter demo copy in app utils.
export function starterDemoStatus(status: StarterDemo['status']): string {
  return status === 'ready' ? 'Ready' : 'Unknown'
}
