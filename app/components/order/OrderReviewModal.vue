<script setup lang="ts">

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ sellerId?: string; orderId?: string; productId?: string }>()
const emit = defineEmits<{ submitted: [] }>()

const text = ref('')
const rating = ref(0)
const submitting = ref(false)
const error = ref('')

watch(open, (isOpen) => {
  if (isOpen) {
    text.value = ''
    rating.value = 0
    error.value = ''
  }
})

const canSubmit = computed(() => rating.value > 0 && text.value.trim().length > 0)

async function submit() {
  if (!canSubmit.value || submitting.value || !props.sellerId) return
  submitting.value = true
  error.value = ''
  try {
    await useApi().post(`/sellers/${props.sellerId}/reviews`, {
      rating: rating.value,
      text: text.value.trim(),
      orderId: props.orderId,
      productId: props.productId,
    })
    open.value = false
    emit('submitted')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось отправить отзыв')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" title="Оставить отзыв по заказу" :width="520">
    <textarea
      v-model="text"
      class="orv-text"
      rows="6"
      placeholder="Напишите отзыв"
    />

    <div class="orv-stars">
      <StarRating v-model="rating" :size="34" />
    </div>

    <p v-if="error" class="orv-error">{{ error }}</p>

    <div class="orv-submit-row">
      <button type="button" class="orv-submit" :disabled="!canSubmit || submitting" @click="submit">
        {{ submitting ? 'Отправляем…' : 'Отправить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.orv-text {
  width: 100%;
  padding: 20px 22px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.16));
  border-radius: 22px;
  background: transparent;
  color: var(--color-ink, #252729);
  font: inherit;
  font-size: 17px;
  resize: vertical;
  outline: none;
}
.orv-text::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.4)); }
.orv-text:focus { border-color: var(--color-ink, #252729); }
.orv-stars {
  display: flex;
  justify-content: center;
  margin: 28px 0 24px;
  color: #ffc700;
}
.orv-error { text-align: center; margin: 0 0 16px; color: #ff3a3a; font-size: 14px; }
.orv-submit-row { display: flex; justify-content: center; }
.orv-submit {
  min-width: 200px;
  height: 60px;
  border: none;
  border-radius: 20px;
  background: var(--color-inverse, #252729);
  color: var(--color-inverse-fg, #f8faff);
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.orv-submit:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
