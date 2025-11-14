<script setup lang="ts">
import type { Order } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ changed: [] }>()

const total = computed(() => props.order.total.amount)
const amount = ref<number | null>(null)
const submitting = ref(false)
const error = ref('')

watch(open, (v) => {
  if (v) {
    amount.value = total.value
    error.value = ''
  }
})

const isFull = computed(() => amount.value != null && amount.value >= total.value)
const valid = computed(() => amount.value != null && amount.value > 0 && amount.value <= total.value)

async function submit() {
  if (!valid.value || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    await useApi().post(`/seller/orders/${props.order.id}/refund`, { amount: amount.value, full: isFull.value })
    emit('changed')
    open.value = false
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось оформить возврат')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" :width="400" :bordered="false">
    <h2 class="rf-title">Возврат средств покупателю</h2>

    <div class="rf-row">
      <span class="rf-label">Укажите сумму возврата:</span>
      <span class="rf-money">
        <span class="rf-cur">$</span>
        <input v-model.number="amount" class="rf-input" type="number" min="0" :max="total" step="0.01">
      </span>
    </div>
    <p class="rf-max">Сумма заказа: ${{ total.toFixed(2) }}</p>

    <button type="button" class="rf-full" :disabled="isFull" @click="amount = total">
      Полный возврат средств
    </button>

    <p v-if="error" class="rf-error">{{ error }}</p>

    <div class="rf-actions">
      <button type="button" class="btn-ghost" @click="open = false">Отменить</button>
      <button type="button" class="btn-dark" :disabled="!valid || submitting" @click="submit">
        {{ submitting ? 'Возвращаем…' : 'Подтвердить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.rf-title {
  margin: 0 0 22px;
  padding-right: 30px;
  font-size: 18px;
  font-weight: 700;
}
.rf-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.rf-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.rf-money {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.rf-cur {
  font-size: 16px;
  font-weight: 700;
}
.rf-input {
  width: 84px;
  padding: 4px 6px;
  border: none;
  border-bottom: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.3));
  background: none;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-ink, #252729);
  text-align: center;
}
.rf-input:focus {
  outline: none;
  border-bottom-color: var(--color-ink, #252729);
}
.rf-input::-webkit-outer-spin-button,
.rf-input::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}
.rf-input {
  appearance: textfield;
  -moz-appearance: textfield;
}
.rf-max {
  margin: 8px 0 18px;
  font-size: 12px;
  text-align: center;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}

.rf-full {
  display: block;
  width: 100%;
  padding: 13px 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.06));
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.rf-full:hover:not(:disabled) {
  background: var(--color-line, rgba(37, 39, 41, 0.12));
}
/* Already at the full amount — nothing left to do. */
.rf-full:disabled {
  color: var(--color-muted, rgba(37, 39, 41, 0.3));
  cursor: default;
}

.rf-error {
  margin: 12px 0 0;
  font-size: 13px;
  text-align: center;
  color: var(--color-danger-alt, #ff3a3a);
}
.rf-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 22px;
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
