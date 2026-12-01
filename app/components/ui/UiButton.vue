<script setup lang="ts">
import type { ClassValue } from 'clsx'

const { variant = 'primary', size = 'md', class: buttonClass } = defineProps<{
  class?: ClassValue
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'icon'
}>()

const variants = {
  primary: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-strong',
  outline: 'border-input bg-background text-foreground hover:bg-muted',
  ghost: 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
}
const sizes = { sm: 'h-8 px-3', md: 'h-9 px-4', icon: 'size-9' }
</script>

<template>
  <SdkButton
    :class="cn(
      'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors duration-150 disabled:cursor-default disabled:opacity-50 data-pending:cursor-progress',
      variants[variant], sizes[size], buttonClass,
    )"
  >
    <slot />
  </SdkButton>
</template>
