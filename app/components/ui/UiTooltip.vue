<script setup lang="ts">
const props = defineProps<{ label: string, disabled?: boolean }>()
const isOpen = shallowRef(false)

// AI modified: opening a menu by keyboard can leave an existing hover hint visible.
watch(() => props.disabled, (disabled) => {
  if (disabled)
    isOpen.value = false
})
</script>

<template>
  <SdkTooltip v-model:open="isOpen" :disabled="disabled" type="label" :delay="220">
    <SdkTooltipTrigger>
      <template #render="{ props: triggerProps }">
        <slot :trigger-props="triggerProps" />
      </template>
    </SdkTooltipTrigger>
    <SdkTooltipContent side="top" align="center" :side-offset="6" class="popup-surface rounded-md px-2 py-1 text-xs">
      {{ label }}
    </SdkTooltipContent>
  </SdkTooltip>
</template>
