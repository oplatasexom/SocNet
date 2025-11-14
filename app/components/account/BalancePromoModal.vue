<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

const auth = useAuthStore()
const code = ref('')
const loading = ref(false)
const message = ref('')
const ok = ref(false)

watch(open, (v) => {
  if (v) {
    code.value = ''
    message.value = ''
    ok.value = false
  }
})

async function apply() {
  if (!code.value.trim()) {
    ok.value = false
    message.value = 'Введите промокод'
    return
  }
  loading.value = true
  message.value = ''
  try {
    const res = await useBalanceApi().redeemPromo(code.value.trim())
    ok.value = !!res.valid
    message.value = res.message ?? (res.valid ? 'Промокод активирован' : 'Промокод неверный')
    if (res.valid && res.balance && auth.user) auth.user = { ...auth.user, balance: res.balance }
    if (res.valid) code.value = ''
  } catch (e) {
    ok.value = false
    message.value = isNormalizedError(e) ? e.message : 'Не удалось активировать промокод'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" title="Активация промокода">
    <input
      v-model="code"
      class="promo-input"
      type="text"
      placeholder="Введите промокод"
      autocapitalize="characters"
      @keyup.enter="apply"
      @input="message = ''"
    >

    <p v-if="message" class="promo-msg" :class="ok ? 'is-ok' : 'is-err'">{{ message }}</p>

    <div class="promo-actions">
      <button type="button" class="promo-cancel" @click="open = false">Отмена</button>
      <button type="button" class="promo-apply" :disabled="loading" @click="apply">{{ loading ? '…' : 'Применить' }}</button>
    </div>
  </PopupModal>
</template>

<style scoped>
.promo-input {
  width: 100%;
  height: 66px;
  padding: 0 26px;
  border: none;
  border-radius: 20px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 20px;
  font-weight: 600;
  text-align: center;
  outline: none;
}
.promo-input::placeholder { color: var(--color-muted, rgba(37, 39, 41, 0.4)); }
.promo-msg { margin-top: 14px; text-align: center; font-size: 14px; font-weight: 600; }
.promo-msg.is-ok { color: #04bd6c; }
.promo-msg.is-err { color: #ff3a3a; }
.promo-actions { display: flex; gap: 16px; margin-top: 26px; }
.promo-cancel, .promo-apply {
  flex: 1;
  height: 62px;
  border: none;
  border-radius: 20px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}
.promo-cancel { background: var(--color-surface-2, #eff2f7); color: var(--color-muted, rgba(37, 39, 41, 0.5)); }
.promo-apply { background: var(--color-ink, #252729); color: var(--color-canvas, #f8faff); }
.promo-apply:disabled { opacity: 0.6; cursor: default; }
</style>
