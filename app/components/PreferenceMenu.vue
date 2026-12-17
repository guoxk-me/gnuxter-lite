<script setup lang="ts" generic="Choice extends string">
const props = withDefaults(defineProps<{
  side?: 'top' | 'bottom'
  align?: 'center' | 'start' | 'end'
  label: string
  icon: string
  selected: string
  options: readonly { code: Choice, label: string, icon?: string }[]
}>(), { side: 'top', align: 'center' })
const emit = defineEmits<{ select: [choice: Choice] }>()

// AI modified: hide the hint while the menu occupies the same space.
const isOpen = shallowRef(false)

// Only configured options can change the current preference.
function choosePreference(code: string | null) {
  const choice = props.options.find(option => option.code === code)
  if (choice)
    emit('select', choice.code)
}
</script>

<template>
  <SdkMenu v-model:open="isOpen">
    <UiTooltip v-slot="{ triggerProps }" :label="label" :disabled="isOpen">
      <SdkMenuTrigger v-bind="triggerProps" class="icon-control" :aria-label="label">
        <Icon :name="icon" class="size-4" aria-hidden="true" />
      </SdkMenuTrigger>
    </UiTooltip>
    <SdkMenuContent :side="props.side" :align="props.align" :side-offset="8" class="popup-surface min-w-36 p-1">
      <SdkMenuRadioGroup :value="selected" :aria-label="label" @update:value="choosePreference">
        <SdkMenuRadioItem
          v-for="option in options" :key="option.code" :value="option.code" :label="option.label" close-on-select
          class="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm transition-colors duration-100 data-highlighted:bg-muted data-highlighted:text-foreground"
        >
          <Icon v-if="option.icon" :name="option.icon" aria-hidden="true" />
          {{ option.label }}
          <SdkMenuItemIndicator class="ml-auto inline-flex text-primary">
            <Icon name="lucide:check" aria-hidden="true" />
          </SdkMenuItemIndicator>
        </SdkMenuRadioItem>
      </SdkMenuRadioGroup>
    </SdkMenuContent>
  </SdkMenu>
</template>
