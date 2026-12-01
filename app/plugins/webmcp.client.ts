async function connectPageAgent() {
  // Keep the agent adapter out of the startup path on browsers without WebMCP.
  if (!('modelContext' in document) || !document.modelContext)
    return

  const { createAgent, registerTools } = await import('@ui-sdk/vue/agent')
  const agent = createAgent()
  const confirmation = shallowRef<{ message: string, answer: (approved: boolean) => void }>()

  function register() {
    return registerTools(agent, {
      allow(step, { signal }) {
        if (!step.confirm)
          return true
        if (signal.aborted || confirmation.value)
          return false

        const message = step.confirm
        return new Promise<boolean>((resolve) => {
          function answer(approved: boolean) {
            signal.removeEventListener('abort', cancel)
            confirmation.value = undefined
            resolve(approved)
          }
          function cancel() {
            answer(false)
          }
          signal.addEventListener('abort', cancel, { once: true })
          confirmation.value = { message, answer }
        })
      },
    })
  }

  let unregister = register()
  // A document restored from the back/forward cache reuses this plugin instance.
  function restore(event: PageTransitionEvent) {
    if (event.persisted)
      unregister = register()
  }
  function release() {
    confirmation.value?.answer(false)
    unregister()
  }
  window.addEventListener('pagehide', release)
  window.addEventListener('pageshow', restore)
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener('pagehide', release)
      window.removeEventListener('pageshow', restore)
      release()
    })
  }

  return { agent, confirmation, unregister: release }
}

export default defineNuxtPlugin(async () => ({
  provide: { webmcp: await connectPageAgent() },
}))
