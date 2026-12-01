<script setup lang="ts">
const { t } = useI18n()
const user = useUserStore()
const name = shallowRef(user.savedName)
const visitorName = computed(() => getVisitorName(name.value))

function greetVisitor() {
  if (visitorName.value)
    return navigateTo(`/hi/${encodeURIComponent(visitorName.value)}`)
}
</script>

<template>
  <form class="mt-8 w-full max-w-xs" @submit.prevent="greetVisitor">
    <UiInput v-model="name" :placeholder="t('intro.name')" :aria-label="t('intro.name')" :clear-label="t('intro.clear')" autocomplete="off">
      <template #leading>
        <Icon name="lucide:sparkles" class="ml-1.5 size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
      </template>
      <template #trailing>
        <UiButton type="submit" size="sm" class="shrink-0" :disabled="!visitorName">
          {{ t('intro.go') }}
          <Icon name="lucide:corner-down-left" class="size-3.5 opacity-75" aria-hidden="true" />
        </UiButton>
      </template>
    </UiInput>
  </form>
</template>
