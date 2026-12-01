<script setup lang="ts">
import { toast } from '@ui-sdk/vue/toast'

definePageMeta({
  validate: route => typeof route.params.name === 'string' && Boolean(getVisitorName(route.params.name)),
})

const route = useRoute()
const { t } = useI18n()
const { $starterInfo } = useNuxtApp()
const copied = shallowRef(false)
const { start: resetCopied } = useTimeoutFn(() => {
  copied.value = false
}, 1500, { immediate: false })
const user = useUserStore()
const name = computed(() => getVisitorName(String(route.params.name)))
const nextName = shallowRef('')
const nextVisitorName = computed(() => getVisitorName(nextName.value))
const canSwitch = computed(() => Boolean(nextVisitorName.value && nextVisitorName.value !== name.value))

function getInitial(value: string) {
  return new Intl.Segmenter().segment(value).containing(0)?.segment.toLocaleUpperCase() ?? '?'
}

const initial = computed(() => getInitial(name.value))
const badgeIndex = computed(() => String(Math.max(1, user.recentNames.length)).padStart(2, '0'))
// AI modified: show and copy the same encoded URL, including the deployment base and browser fragment.
const requestUrl = useRequestURL()
const shareUrl = shallowRef(requestUrl.pathname + requestUrl.search)
onMounted(() => {
  watch(() => route.fullPath, () => {
    shareUrl.value = window.location.href
  }, { immediate: true })
})

watch(name, (current) => {
  user.setNewName(current)
  nextName.value = ''
}, { immediate: true })

useSeoMeta({
  description: () => t('hi.description'),
  title: () => t('hi.greeting', { name: name.value }),
})

defineOgImage('SiteCard', {
  title: () => t('hi.greeting', { name: name.value }),
  description: () => t('hi.description'),
  eyebrow: $starterInfo.name,
  domain: $starterInfo.domain,
})

function switchVisitor() {
  if (canSwitch.value)
    return navigateTo(getGreetingRoute(nextVisitorName.value))
}

async function shareGreeting() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl.value)
    }
    else {
      const previousFocus = document.activeElement
      const field = document.createElement('textarea')
      field.value = shareUrl.value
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
    copied.value = true
    resetCopied()
    toast.success(t('hi.copiedToast'))
  }
  catch {
    copied.value = false
    toast.error(t('hi.copyFailed'))
  }
}
</script>

<template>
  <section class="w-full max-w-md">
    <div class="mb-3 flex items-center justify-between gap-3">
      <UiButton variant="ghost" size="sm" class="-ml-2.5 text-muted-foreground hover:text-foreground" @click="navigateTo('/')">
        <Icon name="lucide:arrow-left" class="size-3.5" aria-hidden="true" />
        {{ t('hi.back') }}
      </UiButton>
      <span class="inline-flex max-w-[55%] items-center gap-1.5 rounded-full border border-border/75 bg-muted/45 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
        <span class="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
        <span class="truncate">/hi/{{ name }}</span>
      </span>
    </div>

    <article class="relative w-full overflow-hidden rounded-2xl border border-border/80 bg-card/85 text-left shadow-sm backdrop-blur-md">
      <div aria-hidden="true" class="pointer-events-none absolute -top-16 -right-16 size-52 rounded-full bg-primary/10 blur-3xl" />
      <div class="relative px-5 pt-5 pb-5 sm:px-6 sm:pt-6">
        <div class="flex items-start gap-4">
          <span aria-hidden="true" class="grid size-12 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary-soft/80 font-mono text-lg font-semibold text-primary-strong shadow-xs ring-1 ring-primary/10 sm:size-13 sm:text-xl">
            {{ initial }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="font-mono text-[11px] font-medium tracking-wider text-primary-strong/85">
              {{ t('hi.badge', { index: badgeIndex }) }}
            </p>
            <h1 class="mt-1 text-2xl font-semibold tracking-tight text-foreground wrap-anywhere sm:text-[1.65rem]">
              {{ t('hi.greeting', { name }) }}
            </h1>
            <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
              {{ t('hi.description') }}
            </p>
          </div>
        </div>
      </div>

      <div class="px-5 pb-5 sm:px-6">
        <p class="mb-2 text-xs font-medium text-muted-foreground">
          {{ t('hi.shareLabel') }}
        </p>
        <div class="flex items-center gap-2 rounded-xl border border-border/80 bg-muted/45 p-1.5 pl-3">
          <Icon name="lucide:globe" class="size-3.5 shrink-0 text-muted-foreground/75" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
            {{ shareUrl }}
          </span>
          <UiButton variant="outline" size="sm" class="h-8 shrink-0 rounded-lg px-2.5 text-xs" :data-agent-confirm="t('hi.copyLink')" @click="shareGreeting">
            <Icon :name="copied ? 'lucide:check' : 'lucide:link'" class="size-3.5" aria-hidden="true" />
            {{ t(copied ? 'hi.copied' : 'hi.copyLink') }}
          </UiButton>
        </div>
      </div>

      <div class="space-y-4 border-t border-border/70 bg-muted/25 px-5 py-4 sm:px-6">
        <div v-if="user.otherNames.length">
          <div class="mb-2 flex items-center justify-between gap-2">
            <p class="text-xs font-medium text-muted-foreground">
              {{ t('hi.history') }}
            </p>
            <button type="button" class="cursor-pointer rounded text-xs text-muted-foreground/75 transition-colors hover:text-foreground" @click="user.clearOtherNames()">
              {{ t('hi.clearHistory') }}
            </button>
          </div>
          <nav :aria-label="t('hi.history')">
            <ul class="flex flex-wrap gap-1.5">
              <li v-for="previous in user.otherNames" :key="previous" class="min-w-0">
                <NuxtLink :to="getGreetingRoute(previous)" class="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/80 bg-card/85 py-1 pr-2.5 pl-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/35 hover:text-foreground">
                  <span aria-hidden="true" class="grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft/75 font-mono text-[10px] font-medium text-primary-strong">
                    {{ getInitial(previous) }}
                  </span>
                  <span class="truncate">{{ previous }}</span>
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>

        <form @submit.prevent="switchVisitor">
          <UiInput v-model="nextName" :placeholder="t('hi.switchPlaceholder')" :aria-label="t('hi.switchPlaceholder')" :clear-label="t('intro.clear')" autocomplete="off">
            <template #leading>
              <Icon name="lucide:user-round" class="ml-1.5 size-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            </template>
            <template #trailing>
              <UiButton type="submit" size="sm" class="h-8 shrink-0 rounded-lg px-3" :disabled="!canSwitch">
                <span>{{ t('hi.switchAction') }}</span>
                <Icon name="lucide:arrow-right" class="size-3.5 opacity-80" aria-hidden="true" />
              </UiButton>
            </template>
          </UiInput>
        </form>
      </div>
    </article>
  </section>
</template>
