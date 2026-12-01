<script setup lang="ts">
import type { ClassValue } from 'clsx'

const { orientation = 'horizontal', class: separatorClass } = defineProps<{
  orientation?: 'horizontal' | 'vertical'
  class?: ClassValue
}>()
</script>

<template>
  <SdkSeparator decorative :orientation="orientation" :class="cn('shrink-0 bg-border', orientation === 'horizontal' ? 'h-px w-full' : 'h-5 w-px', separatorClass)" />
</template>
