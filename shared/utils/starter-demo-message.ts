// AI modified: expose one shared utility that works in both app and server contexts.
export function starterDemoMessage(source: string): string {
  return `Nuxt starter demo from ${source}`
}
