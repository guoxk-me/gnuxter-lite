<script setup lang="ts">
const colorMode = useColorMode()
const { t } = useI18n()
const modes = computed(() => [
  {
    code: 'system',
    label: t('theme.system'),
    icon: 'lucide:monitor',
  },
  {
    code: 'light',
    label: t('theme.light'),
    icon: 'lucide:sun',
  },
  {
    code: 'dark',
    label: t('theme.dark'),
    icon: 'lucide:moon',
  },
])
const currentIcon = computed(() => modes.value.find(mode => mode.code === colorMode.preference)?.icon ?? 'lucide:monitor')
</script>

<template>
  <!-- Reserve the dock icon until the browser resolves the system theme. -->
  <ColorScheme>
    <PreferenceMenu
      :label="t('controls.theme')" :icon="currentIcon" :selected="colorMode.preference"
      :options="modes" @select="colorMode.preference = $event"
    />
    <template #placeholder>
      <span aria-hidden="true" class="inline-block size-9" />
    </template>
  </ColorScheme>
</template>
