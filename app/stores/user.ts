import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getVisitorName } from '../../shared/utils/visitor-name'

export const useUserStore = defineStore('user', () => {
  // Keeping the current name first also makes revisits move to the top.
  const recentNames = ref<string[]>([])
  const savedName = computed(() => recentNames.value[0] ?? '')
  const otherNames = computed(() => recentNames.value.slice(1))

  function setNewName(input: string) {
    const name = getVisitorName(input)
    if (name && name !== savedName.value) {
      recentNames.value = [
        name,
        ...recentNames.value.filter(previous => previous !== name),
      ].slice(0, 6)
    }
  }

  function clearOtherNames() {
    if (savedName.value)
      recentNames.value = [savedName.value]
  }

  return {
    recentNames,
    savedName,
    otherNames,
    setNewName,
    clearOtherNames,
  }
})
