import { registerTools } from '@ui-sdk/vue/agent'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import webmcpPlugin from '../../app/plugins/webmcp.client'

// AI modified: observe the plugin's real permission callback while the SDK registers its tools.
vi.mock('@ui-sdk/vue/agent', { spy: true })

it('skips WebMCP setup without a browser tool registry', async () => {
  const plugin = await webmcpPlugin(useNuxtApp())
  expect(plugin?.provide?.webmcp).toBeUndefined()
})

describe('webMCP bridge', () => {
  const registerTool = vi.fn(async (_tool: { name: string }, _options: { signal: AbortSignal }) => {})
  const step = {
    ref: 'copy',
    component: 'button',
    action: 'press',
    args: [],
    confirm: '复制链接',
  }
  let bridge: NonNullable<ReturnType<typeof useNuxtApp>['$webmcp']>
  let allow: Parameters<typeof registerTools>[1]['allow']

  beforeEach(async () => {
    const app = useNuxtApp()
    // AI modified: isolate each page's lifecycle listeners, including pageshow after pagehide.
    vi.stubGlobal('window', new EventTarget())
    registerTool.mockClear()
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: { registerTool },
    })
    const plugin = await webmcpPlugin(app)
    if (!plugin?.provide?.webmcp)
      throw new Error('WebMCP did not connect')
    bridge = plugin.provide.webmcp
    allow = vi.mocked(registerTools).mock.lastCall![1].allow
  })

  afterEach(() => {
    bridge?.unregister()
    Reflect.deleteProperty(document, 'modelContext')
    vi.unstubAllGlobals()
  })

  it('registers all three tools and allows steps without a confirmation', () => {
    expect(registerTool.mock.calls.map(([tool]) => tool.name).sort()).toEqual(['act', 'query', 'snapshot'])
    expect(allow({ ...step, confirm: undefined }, new AbortController())).toBe(true)
    expect(bridge.confirmation.value).toBeUndefined()
  })

  it.each([true, false])('waits for the user decision (%s) and refuses a competing request', async (approved) => {
    const pending = allow(step, new AbortController())
    const question = bridge.confirmation.value
    expect(question?.message).toBe(step.confirm)
    expect(await allow(step, new AbortController())).toBe(false)
    expect(bridge.confirmation.value).toBe(question)
    question!.answer(approved)
    expect(await pending).toBe(approved)
    expect(bridge.confirmation.value).toBeUndefined()
  })

  it('rejects cancelled steps both before and during confirmation', async () => {
    const request = new AbortController()
    const pending = allow(step, request)
    expect(bridge.confirmation.value).toBeDefined()
    request.abort()
    expect(await pending).toBe(false)
    expect(await allow(step, request)).toBe(false)
    expect(bridge.confirmation.value).toBeUndefined()
  })

  it('rejects pending work on pagehide and re-registers on a cached restore', async () => {
    const pending = allow(step, new AbortController())
    window.dispatchEvent(new Event('pagehide'))
    expect(await pending).toBe(false)
    expect(bridge.confirmation.value).toBeUndefined()
    expect(registerTool).toHaveBeenCalledTimes(3)
    expect(registerTool.mock.calls.every(([, options]) => options.signal.aborted)).toBe(true)
    registerTool.mockClear()
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }))
    expect(registerTool).toHaveBeenCalledTimes(3)
    expect(registerTool.mock.calls.every(([, options]) => !options.signal.aborted)).toBe(true)
  })
})
