<script setup lang="ts">
const colorMode = useColorMode()
const { t } = useI18n()

const isDarkMode = computed(() => (
  // AI modified: prefer explicit color-mode preference so the icon updates immediately after toggles.
  colorMode.preference === 'dark' || (colorMode.preference === 'system' && colorMode.value === 'dark')
))

const activeThemeIcon = computed(() => {
  // AI modified: show a system icon while color mode follows the OS preference.
  if (colorMode.preference === 'system')
    return 'lucide:monitor'

  return isDarkMode.value ? 'lucide:moon' : 'lucide:sun'
})

const themeToggleLabel = computed(() => (
  isDarkMode.value
    ? t('controls.useLightTheme')
    : t('controls.useDarkTheme')
))

function toggleTheme() {
  // AI modified: centralize theme changes in this icon control.
  colorMode.preference = isDarkMode.value ? 'light' : 'dark'
}
</script>

<template>
  <ColorScheme tag="span" class="contents">
    <button
      :aria-label="themeToggleLabel"
      class="preference-controls__button"
      :title="themeToggleLabel"
      type="button"
      @click="toggleTheme"
    >
      <Icon
        :key="activeThemeIcon"
        aria-hidden="true"
        class="preference-controls__icon"
        :name="activeThemeIcon"
      />
    </button>

    <template #placeholder>
      <span
        aria-hidden="true"
        class="preference-controls__button"
      />
    </template>
  </ColorScheme>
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
