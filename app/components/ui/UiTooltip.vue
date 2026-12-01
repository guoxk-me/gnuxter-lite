<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <SdkTooltip type="label" :delay="220">
    <SdkTooltipTrigger>
      <template #render="{ props }">
        <slot :trigger-props="props" />
      </template>
    </SdkTooltipTrigger>
    <SdkTooltipContent side="top" align="center" :side-offset="6" class="popup-surface px-2.5 py-1.5 text-xs">
      {{ label }}
    </SdkTooltipContent>
  </SdkTooltip>
</template>
