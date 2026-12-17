<script setup lang="ts">
import type { ClassValue } from 'clsx'

const { variant = 'primary', size = 'md', class: buttonClass } = defineProps<{
  class?: ClassValue
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'icon'
}>()

// AI modified: reserve violet for available actions.
const variants = {
  primary: 'border-transparent bg-primary text-primary-foreground enabled:hover:bg-primary-strong disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100',
  outline: 'border-input bg-background text-foreground hover:bg-muted',
  ghost: 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
}
const sizes = { sm: 'h-8 px-3', md: 'h-9 px-4', icon: 'size-9' }
</script>

<template>
  <SdkButton
    :class="cn(
      'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-medium transition-[color,background-color,border-color,scale] duration-150 ease-out enabled:active:scale-[0.98] disabled:cursor-default disabled:opacity-50 data-pending:cursor-progress',
      variants[variant], sizes[size], buttonClass,
    )"
  >
    <slot />
  </SdkButton>
</template>
