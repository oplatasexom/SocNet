<script setup lang="ts">

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    placeholder: string
    submitLabel?: string
  }>(),
  { submitLabel: 'Отправить' },
)
const emit = defineEmits<{ confirm: [reason: string]; close: [] }>()

const shown = computed({
  get: () => props.open,
  set: (v: boolean) => {
    if (!v) emit('close')
  },
})

const reason = ref('')
const error = ref('')

watch(
  () => props.open,
  (v) => {
    if (v) {
      reason.value = ''
      error.value = ''
    }
  },
)

function submit() {
  if (!reason.value.trim()) {
    error.value = 'Заполните поле'
    return
  }
  emit('confirm', reason.value.trim())
}
</script>

<template>
  <PopupModal v-model:open="shown" :width="440" :bordered="false" :title="title">
    <div class="rm">
      <textarea
        v-model="reason"
        class="rm-input"
        :placeholder="placeholder"
        rows="3"
        @keydown.enter.exact.prevent="submit"
      />
      <p v-if="error" class="rm-error">{{ error }}</p>
      <div class="rm-actions">
        <button type="button" class="rm-cancel" @click="shown = false">Отмена</button>
        <button type="button" class="rm-submit" @click="submit">{{ submitLabel }}</button>
      </div>
    </div>
  </PopupModal>
</template>

<style scoped>
.rm { display: flex; flex-direction: column; gap: 16px; }
.rm-input {
  width: 100%;
  padding: 14px 16px;
  border-radius: 16px;
  border: none;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font: inherit;
  font-size: 15px;
  resize: vertical;
  outline: none;
}
.rm-input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.45)); }
.rm-error { font-size: 12px; font-weight: 500; color: #ff3a3a; }
.rm-actions { display: flex; justify-content: center; gap: 14px; }
.rm-cancel,
.rm-submit {
  padding: 12px 26px;
  border: none;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.rm-cancel {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.rm-cancel:hover { color: var(--color-ink, #252729); }
.rm-submit {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
</style>
