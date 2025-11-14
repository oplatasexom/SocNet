<script setup lang="ts">
import type { Transaction } from '~/types/domain'

const open = defineModel<boolean>('open', { default: false })

const items = ref<Transaction[]>([])
const loading = ref(false)

const LABEL: Record<string, string> = {
  topup: 'Пополнение', purchase: 'Покупка', promo: 'Промокод', refund: 'Возврат',
}

watch(open, async (v) => {
  if (!v) return
  loading.value = true
  try {
    items.value = await useBalanceApi().transactions()
  } catch {
    items.value = []
  } finally {
    loading.value = false
  }
})

function money(t: Transaction) {
  const positive = t.amount.amount >= 0
  return `${positive ? '+' : '−'}$${Math.abs(t.amount.amount).toFixed(2)}`
}
</script>

<template>
  <PopupModal v-model:open="open" title="История транзакций">
    <p v-if="loading" class="tx-empty">Загрузка…</p>

    <ul v-else-if="items.length" class="tx-list">
      <li v-for="t in items" :key="t.id" class="tx-row">
        <div class="tx-main">
          <span class="tx-desc">{{ t.description || LABEL[t.type] }}</span>
          <span class="tx-date">{{ new Date(t.createdAt).toLocaleDateString('ru') }}</span>
        </div>
        <span class="tx-amount" :class="t.amount.amount >= 0 ? 'pos' : 'neg'">{{ money(t) }}</span>
      </li>
    </ul>

    <p v-else class="tx-empty">Транзакций пока нет.</p>
  </PopupModal>
</template>

<style scoped>
.tx-list { display: flex; flex-direction: column; }
.tx-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 4px;
  border-bottom: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
}
.tx-row:last-child { border-bottom: none; }
.tx-main { display: flex; flex-direction: column; gap: 4px; }
.tx-desc { font-size: 15px; font-weight: 600; color: var(--color-ink, #252729); }
.tx-date { font-size: 13px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }
.tx-amount { font-size: 16px; font-weight: 800; white-space: nowrap; }
.tx-amount.pos { color: #04bd6c; }
.tx-amount.neg { color: #ff3a3a; }
.tx-empty { text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); padding: 24px 0; }
</style>
