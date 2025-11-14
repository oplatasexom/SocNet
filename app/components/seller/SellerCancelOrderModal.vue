<script setup lang="ts">
import type { Order } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ changed: [] }>()

const reason = ref('')
const submitting = ref(false)
const error = ref('')

watch(open, (v) => {
  if (v) {
    reason.value = ''
    error.value = ''
  }
})

async function submit() {
  if (!reason.value.trim() || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    await useApi().post(`/seller/orders/${props.order.id}/cancel`, { reason: reason.value.trim() })
    emit('changed')
    open.value = false
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось отменить заказ')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" title="Отмена заказа" :width="440" :bordered="false">
    <input
      v-model="reason"
      class="co-input"
      type="text"
      placeholder="Введите причину отмены заказа"
      @keyup.enter="submit"
    >
    <p class="co-note">Покупатель увидит причину, а сумма заказа вернётся ему на баланс.</p>
    <p v-if="error" class="co-error">{{ error }}</p>

    <div class="co-actions">
      <button type="button" class="btn-ghost" @click="open = false">Отмена</button>
      <button type="button" class="btn-dark" :disabled="!reason.trim() || submitting" @click="submit">
        {{ submitting ? 'Отправляем…' : 'Отправить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.co-input {
  width: 100%;
  padding: 16px 22px;
  border: none;
  border-radius: 18px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font: inherit;
  font-size: 16px;
  font-weight: 500;
  color: var(--color-ink, #252729);
}
.co-input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.co-note {
  margin: 12px 0 0;
  font-size: 12px;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.co-error {
  margin: 10px 0 0;
  font-size: 13px;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.co-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 26px;
}
.btn-ghost,
.btn-dark {
  min-width: 104px;
  padding: 13px 24px;
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s ease, color 0.2s ease;
}
.btn-ghost {
  background: var(--color-surface-2, rgba(37, 39, 41, 0.08));
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
.btn-ghost:hover {
  color: var(--color-ink, #252729);
}
.btn-dark {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
.btn-dark:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
