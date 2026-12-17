<script setup lang="ts">
import type { ClassValue } from 'clsx'

defineOptions({ inheritAttrs: false })
const { align = 'left', clearLabel, groupClass, class: inputClass } = defineProps<{
  align?: 'left' | 'center'
  clearLabel: string
  // AI modified: allow separate overrides for the frame and text field.
  groupClass?: ClassValue
  class?: ClassValue
}>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <SdkInputGroup :class="cn('relative flex h-9 w-full items-center gap-1 rounded-md border border-input bg-background px-1 transition-[border-color,box-shadow] duration-150 hover:not-focus-within:border-foreground/30 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20', groupClass)">
    <slot name="leading" />
    <SdkInput
      v-bind="$attrs" v-model="model"
      :class="cn(
        'h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground',
        align === 'center' ? 'text-center' : 'text-left', inputClass,
      )"
    />
    <SdkInputClear class="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-[color,background-color,scale] hover:bg-muted hover:text-foreground active:scale-90" :aria-label="clearLabel">
      <Icon name="lucide:x" aria-hidden="true" />
    </SdkInputClear>
    <slot name="trailing" />
  </SdkInputGroup>
</template>
