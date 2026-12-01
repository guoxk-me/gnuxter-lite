<script setup lang="ts">
const { locale, locales, setLocale, t } = useI18n()
const languages = computed(() => locales.value.map(language => ({
  code: language.code,
  label: language.name ?? language.code,
})))
</script>

<template>
  <PreferenceMenu :label="t('controls.language')" icon="lucide:languages" :selected="locale" :options="languages" @select="setLocale" />
</template>
