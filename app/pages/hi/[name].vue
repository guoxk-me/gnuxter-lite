<script setup lang="ts">
import { toast } from '@ui-sdk/vue/toast'

definePageMeta({
  validate: route => typeof route.params.name === 'string' && Boolean(getVisitorName(route.params.name)),
})

const route = useRoute()
const { t } = useI18n()
const { $starterInfo } = useNuxtApp()
const copied = shallowRef(false)
const manualShareUrl = shallowRef('')
const shareField = useTemplateRef<HTMLInputElement>('shareField')
const { start: resetCopied } = useTimeoutFn(() => {
  copied.value = false
}, 1500, { immediate: false })
const user = useUserStore()
const name = computed(() => getVisitorName(String(route.params.name)))
const nextName = shallowRef('')
const nextVisitorName = computed(() => getVisitorName(nextName.value))
const canSwitch = computed(() => Boolean(nextVisitorName.value && nextVisitorName.value !== name.value))

// AI modified: copy feedback belongs to the current greeting only.
watch(() => route.fullPath, () => {
  copied.value = false
  manualShareUrl.value = ''
})

watch(name, (current) => {
  user.setNewName(current)
  nextName.value = ''
}, { immediate: true })

useSeoMeta({
  description: () => t('hi.description'),
  title: () => t('hi.greeting', { name: name.value }),
})

// AI modified: keep reserved URL characters in the card text, outside the signed render path.
const card = {
  title: t('hi.greeting', { name: name.value }),
  description: t('hi.description'),
  eyebrow: $starterInfo.name,
  domain: $starterInfo.domain,
}
defineOgImage('SiteCard', card, {
  url: import.meta.server
    ? getOgImagePath('/hi', { component: 'SiteCard', props: card }).path
    : `/_og/greeting.png?name=${encodeURIComponent(name.value)}`,
})

function switchVisitor() {
  if (canSwitch.value)
    return navigateTo(getGreetingRoute(nextVisitorName.value))
}

async function shareGreeting() {
  // AI modified: capture the encoded address, including the deployment base, query and fragment.
  const shareUrl = window.location.href
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl)
    }
    else {
      const previousFocus = document.activeElement
      const field = document.createElement('textarea')
      field.value = shareUrl
      field.readOnly = true
      field.className = 'sr-only'
      document.body.append(field)
      try {
        field.select()
        if (!document.execCommand('copy'))
          throw new Error('Clipboard unavailable')
      }
      finally {
        field.remove()
        if (previousFocus instanceof HTMLElement)
          previousFocus.focus({ preventScroll: true })
      }
    }
    // AI modified: a clipboard permission prompt can outlast the current greeting.
    if (window.location.href !== shareUrl)
      return
    manualShareUrl.value = ''
    copied.value = true
    resetCopied()
    toast.success(t('hi.copiedToast'))
  }
  catch {
    if (window.location.href !== shareUrl)
      return
    copied.value = false
    manualShareUrl.value = shareUrl
    // AI modified: select the rendered address so keyboard users can copy it immediately.
    await nextTick()
    shareField.value?.focus()
    shareField.value?.select()
    toast.error(t('hi.copyFailed'))
  }
}
</script>

<template>
  <section class="w-full max-w-[408px] text-left">
    <!-- AI modified: keep secondary actions together so only the name field needs a full row. -->
    <header class="flex items-center justify-between gap-3 border-b pb-2.5">
      <UiButton variant="ghost" size="sm" class="-ml-3 h-8.5 text-[13px] font-normal hover:text-primary-strong" @click="navigateTo('/')">
        <Icon name="lucide:arrow-left" class="size-4" aria-hidden="true" />
        {{ t('hi.back') }}
      </UiButton>
      <UiButton
        variant="ghost" size="sm" class="-mr-3 h-8.5 text-[13px] font-normal hover:text-primary-strong"
        :data-agent-confirm="t('hi.copyLink')" @click="shareGreeting"
      >
        <Icon :name="copied ? 'lucide:check' : 'lucide:link'" class="size-4" :class="{ 'text-success': copied }" aria-hidden="true" />
        {{ t(copied ? 'hi.copied' : 'hi.copyLink') }}
      </UiButton>
    </header>

    <h1 class="mt-11 text-3xl font-semibold tracking-tight text-balance wrap-anywhere">
      {{ t('hi.greeting', { name }) }}
    </h1>
    <p class="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
      {{ t('hi.description') }}
    </p>

    <form class="mt-7 flex items-center gap-2.25" @submit.prevent="switchVisitor">
      <UiInput
        v-model="nextName" group-class="h-9.5 min-w-0 flex-1" :placeholder="t('hi.switchPlaceholder')"
        :aria-label="t('hi.switchPlaceholder')" :clear-label="t('intro.clear')" autocomplete="off"
      />
      <UiButton type="submit" class="h-9.5 shrink-0 px-4.5" :disabled="!canSwitch">
        {{ t('hi.switchAction') }}
      </UiButton>
    </form>

    <nav v-if="user.otherNames.length" :aria-label="t('hi.history')" class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <NuxtLink
        v-for="previous in user.otherNames" :key="previous" :to="getGreetingRoute(previous)"
        class="max-w-29 truncate rounded-sm leading-6 transition-colors hover:text-primary-strong"
      >
        {{ previous }}
      </NuxtLink>
      <button type="button" class="cursor-pointer rounded-sm leading-6 transition-colors hover:text-primary-strong" @click="user.clearOtherNames()">
        {{ t('hi.clearHistory') }}
      </button>
    </nav>

    <input
      v-if="manualShareUrl" ref="shareField" :value="manualShareUrl" readonly :aria-label="t('hi.shareLabel')"
      class="mt-3.5 h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-xs text-muted-foreground"
    >
  </section>
</template>
