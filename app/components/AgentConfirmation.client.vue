<script setup lang="ts">
const { $webmcp } = useNuxtApp()
const { t } = useI18n()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const question = computed(() => $webmcp?.confirmation.value)

watchEffect(() => {
  if (question.value)
    dialog.value?.showModal()
  else
    dialog.value?.close()
}, { flush: 'post' })

function answer(event: MouseEvent, approved: boolean) {
  // The page agent cannot approve its own consequential action.
  if (event.isTrusted)
    question.value?.answer(approved)
}
</script>

<template>
  <dialog ref="dialog" class="popup-surface m-auto w-[calc(100vw-2rem)] max-w-xs rounded-2xl p-5 shadow-lg backdrop:bg-black/40 backdrop:backdrop-blur-xs" aria-labelledby="agent-title" aria-describedby="agent-question" @cancel="question?.answer(false)">
    <h2 id="agent-title" class="mb-2 flex items-center gap-2 font-medium">
      <Icon name="lucide:shield-check" aria-hidden="true" class="text-primary" />
      {{ t('agent.title') }}
    </h2>
    <p id="agent-question" class="mb-5 text-sm text-muted-foreground">
      {{ t('agent.question', { action: question?.message }) }}
    </p>
    <div class="flex justify-end gap-3">
      <UiButton autofocus variant="outline" size="sm" @click="answer($event, false)">
        {{ t('agent.cancel') }}
      </UiButton>
      <UiButton size="sm" @click="answer($event, true)">
        {{ t('agent.allow') }}
      </UiButton>
    </div>
  </dialog>
</template>
