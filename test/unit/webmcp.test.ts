import { createAgent, registerTools } from '@ui-sdk/vue/agent'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('webMCP bridge', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('registers page tools together and releases them on cleanup', () => {
    const registerTool = vi.fn(async (_tool: { name: string }, _options: { signal: AbortSignal }) => {})
    vi.stubGlobal('document', {
      modelContext: { registerTool },
    })
    const release = registerTools(createAgent(), {
      allow: () => true,
    })
    expect(registerTool.mock.calls.map(([tool]) => tool.name).sort()).toEqual(['act', 'query', 'snapshot'])
    release()
    expect(registerTool.mock.calls.every(([, options]) => options.signal.aborted)).toBe(true)
  })

  it('also runs without a browser tool registry', () => {
    vi.stubGlobal('document', {})
    const release = registerTools(createAgent(), {
      allow: () => false,
    })
    expect(release).not.toThrow()
  })
})
