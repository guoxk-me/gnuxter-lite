<script setup lang="ts">
import type { ClassValue } from 'clsx'

defineOptions({ inheritAttrs: false })
const { align = 'left', clearLabel, class: inputClass } = defineProps<{
  align?: 'left' | 'center'
  clearLabel: string
  class?: ClassValue
}>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <SdkInputGroup class="relative flex h-11 w-full items-center gap-1 rounded-xl border border-input bg-card/90 px-1.5 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-foreground/25 focus-within:border-primary/70 focus-within:ring-3 focus-within:ring-ring/15">
    <slot name="leading" />
    <SdkInput
      v-bind="$attrs" v-model="model"
      :class="cn(
        'h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground',
        align === 'center' ? 'text-center' : 'text-left', inputClass,
      )"
    />
    <SdkInputClear class="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" :aria-label="clearLabel">
      <Icon name="lucide:x" aria-hidden="true" />
    </SdkInputClear>
    <slot name="trailing" />
  </SdkInputGroup>
</template>
