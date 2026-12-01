import * as v from 'valibot'

export const visitorNameSchema = v.pipe(
  v.string(),
  v.trim(),
  // Count Unicode code points so the route never ends in half an emoji.
  v.transform(name => Array.from(name.replace(/\s+/gu, ' ')).slice(0, 40).join('').trimEnd()),
  v.nonEmpty(),
  v.check(name => name !== '.' && name !== '..', 'Expected a visitor name usable as a route segment.'),
)

export function getVisitorName(input: string): string {
  const visitor = v.safeParse(visitorNameSchema, input)
  return visitor.success ? visitor.output : ''
}

export function getGreetingRoute(name: string) {
  // AI modified: give Nuxt a route object so a literal "%2F" stays distinct from a slash.
  return { path: `/hi/${encodeURIComponent(name)}` }
}
