export default defineNuxtPlugin(() => {
  const { umamiWebsiteId, umamiHostUrl, umamiScriptUrl } = useRuntimeConfig().public
  if (!umamiWebsiteId)
    return

  useScriptUmamiAnalytics({
    websiteId: umamiWebsiteId,
    hostUrl: umamiHostUrl || undefined,
    scriptInput: umamiScriptUrl
      ? { src: umamiScriptUrl }
      : undefined,
    scriptOptions: { trigger: 'onNuxtReady', bundle: false },
  })
})
