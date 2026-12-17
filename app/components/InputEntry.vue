<script setup lang="ts">
const { t } = useI18n()
const user = useUserStore()
const name = shallowRef(user.savedName)
const visitorName = computed(() => getVisitorName(name.value))

function greetVisitor() {
  if (visitorName.value)
    return navigateTo(getGreetingRoute(visitorName.value))
}
</script>

<template>
  <!-- AI modified: let the input shrink while keeping the submit action outside its focus ring. -->
  <form class="mt-7 flex w-full max-w-xs items-center gap-2" @submit.prevent="greetVisitor">
    <UiInput
      v-model="name" group-class="min-w-0 flex-1" :placeholder="t('intro.name')"
      :aria-label="t('intro.name')" :clear-label="t('intro.clear')" autocomplete="off"
    />
    <UiButton type="submit" class="shrink-0" :disabled="!visitorName">
      {{ t('intro.go') }}
    </UiButton>
  </form>
</template>
