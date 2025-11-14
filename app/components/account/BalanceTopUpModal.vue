<script setup lang="ts">

const open = defineModel<boolean>('open', { default: false })

const auth = useAuthStore()
const amount = ref<number | null>(null)
const loading = ref(false)
const error = ref('')
const done = ref(false)

const quick = [5, 10, 25, 50, 100]

watch(open, (v) => {
  if (v) {
    amount.value = null
    error.value = ''
    done.value = false
  }
})

async function submit() {
  const amt = Number(amount.value)
  if (!amt || amt <= 0) {
    error.value = 'Введите корректную сумму'
    return
  }
  loading.value = true
  error.value = ''
  try {
    auth.user = await useBalanceApi().topUp(amt)
    done.value = true
  } catch (e) {
    error.value = isNormalizedError(e) ? e.message : 'Не удалось пополнить баланс'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" title="Пополнение баланса">
    <template v-if="!done">
      <div class="tu-quick">
        <button v-for="v in quick" :key="v" type="button" class="tu-chip" :class="{ active: amount === v }" @click="amount = v">
          ${{ v }}
        </button>
      </div>

      <input v-model.number="amount" class="tu-input" type="number" min="1" step="1" placeholder="Сумма пополнения" @input="error = ''">

      <p v-if="error" class="tu-error">{{ error }}</p>

      <div class="tu-actions">
        <button type="button" class="tu-cancel" @click="open = false">Отмена</button>
        <button type="button" class="tu-apply" :disabled="loading" @click="submit">{{ loading ? '…' : 'Пополнить' }}</button>
      </div>
    </template>

    <div v-else class="tu-done">
      <div class="tu-done-badge">✓</div>
      <p class="tu-done-text">Баланс пополнен. Текущий баланс: <b>${{ (auth.user?.balance?.amount ?? 0).toFixed(2) }}</b></p>
      <button type="button" class="tu-apply" @click="open = false">Готово</button>
    </div>
  </PopupModal>
</template>

<style scoped>
.tu-quick { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
.tu-chip {
  padding: 10px 16px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.16));
  border-radius: 12px;
  background: transparent;
  color: var(--color-ink, #252729);
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.tu-chip:hover { border-color: var(--color-ink, #252729); }
.tu-chip.active { background: var(--color-ink, #252729); color: var(--color-canvas, #fff); border-color: var(--color-ink, #252729); }
.tu-input {
  width: 100%;
  height: 58px;
  padding: 0 22px;
  border: none;
  border-radius: 18px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 18px;
  font-weight: 600;
  outline: none;
}
.tu-input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.4)); }
.tu-error { margin-top: 12px; color: #ff3a3a; font-size: 14px; }
.tu-actions { display: flex; gap: 14px; margin-top: 26px; }
.tu-cancel, .tu-apply {
  flex: 1;
  height: 56px;
  width: 70px;
  border: none;
  border-radius: 18px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.tu-cancel { background: var(--color-surface-2, #eff2f7); color: var(--color-muted, rgba(37, 39, 41, 0.55)); }
.tu-apply { background: var(--color-ink, #252729); color: var(--color-canvas, #f8faff); }
.tu-apply:disabled { opacity: 0.6; cursor: default; }
.tu-done { display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
.tu-done-badge {
  width: 56px; height: 56px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  background: #04bd6c; color: #fff; font-size: 26px; font-weight: 800;
}
.tu-done-text { font-size: 16px; color: var(--color-ink, #252729); }
</style>
