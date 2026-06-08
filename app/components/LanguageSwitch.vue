<script setup lang="ts">
const { locale, setLocale, t } = useI18n()

const languageToggleLabel = computed(() => (
  locale.value === 'zh'
    ? t('controls.useEnglish')
    : t('controls.useChinese')
))

async function toggleLocale() {
  // AI modified: keep language switching behavior inside its own control component.
  await setLocale(locale.value === 'zh' ? 'en' : 'zh')
}
</script>

<template>
  <button
    :aria-label="languageToggleLabel"
    class="preference-controls__button"
    :title="languageToggleLabel"
    type="button"
    @click="toggleLocale"
  >
    <Icon
      aria-hidden="true"
      class="preference-controls__icon"
      name="lucide:languages"
    />
  </button>
</template>

<style scoped>
.preference-controls__button {
  display: inline-flex;
  width: 2.75rem;
  height: 2.75rem;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--theme-muted-foreground);
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    transform 160ms ease;
}

.preference-controls__button:hover {
  background: var(--theme-primary-soft);
  color: var(--theme-foreground);
}

.preference-controls__button:active {
  transform: translateY(1px);
}

.preference-controls__button:focus-visible {
  outline: 2px solid var(--theme-ring);
  outline-offset: 3px;
}

.preference-controls__icon {
  width: 1.95rem;
  height: 1.95rem;
}
</style>
