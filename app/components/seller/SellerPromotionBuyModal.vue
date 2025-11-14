<script setup lang="ts">
import type { ProductListItem, PromotionKind, PromotionOffer } from '~/types/domain'

const props = defineProps<{
  offer: PromotionOffer
  products: ProductListItem[]
  activeKindsFor: (productId: string) => PromotionKind[]
}>()
const emit = defineEmits<{ close: []; purchased: [] }>()

const open = ref(true)
watch(open, (v) => !v && emit('close'))

const auth = useAuthStore()
const { openTopUp } = useBalanceModals()

const productId = ref('')
const days = ref<number>(props.offer.prices[0]?.days ?? 7)
const submitting = ref(false)
const error = ref('')

const price = computed(() => props.offer.prices.find((p) => p.days === days.value)?.price.amount ?? 0)
const balance = computed(() => auth.user?.balance?.amount ?? 0)
const enough = computed(() => balance.value >= price.value)
const alreadyActive = (id: string) => props.activeKindsFor(id).includes(props.offer.kind)

const options = computed(() =>
  props.products.map((p) => ({ ...p, disabled: alreadyActive(p.id) })),
)

async function submit() {
  if (!productId.value || submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    await useApi().post('/seller/promotions', { productId: productId.value, kind: props.offer.kind, days: days.value })
    await auth.fetchMe()
    emit('purchased')
  } catch (e) {
    error.value = errorMessage(e, 'Не удалось подключить услугу')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <PopupModal v-model:open="open" :width="470" :bordered="false">
    <h2 class="bp-title">{{ offer.title }}</h2>
    <p class="bp-desc">{{ offer.description }}</p>

    <label class="bp-label" for="bp-product">Товар</label>
    <select id="bp-product" v-model="productId" class="bp-select" :class="{ empty: !productId }">
      <option value="" disabled>Выберите товар</option>
      <option v-for="p in options" :key="p.id" :value="p.id" :disabled="p.disabled">
        {{ p.title }}{{ p.disabled ? ' — уже подключено' : '' }}
      </option>
    </select>

    <span class="bp-label">Срок</span>
    <div class="bp-terms">
      <button
        v-for="p in offer.prices"
        :key="p.days"
        type="button"
        class="bp-term"
        :class="{ on: days === p.days }"
        @click="days = p.days"
      >
        <span class="bp-term-days">{{ p.days }} дней</span>
        <span class="bp-term-price">${{ p.price.amount }}</span>
      </button>
    </div>

    <div class="bp-total">
      <span>К списанию</span>
      <b>${{ price.toFixed(2) }}</b>
    </div>
    <p class="bp-balance" :class="{ low: !enough }">
      Баланс: ${{ balance.toFixed(2) }}
      <button v-if="!enough" type="button" class="bp-topup" @click="openTopUp">Пополнить</button>
    </p>

    <p v-if="error" class="bp-error">{{ error }}</p>

    <div class="bp-actions">
      <button type="button" class="btn-ghost" @click="open = false">Отменить</button>
      <button type="button" class="btn-dark" :disabled="!productId || !enough || submitting" @click="submit">
        {{ submitting ? 'Подключаем…' : 'Подключить' }}
      </button>
    </div>
  </PopupModal>
</template>

<style scoped>
.bp-title {
  margin: 0 0 8px;
  padding-right: 34px;
  font-size: 20px;
  font-weight: 700;
}
.bp-desc {
  margin: 0 0 22px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.bp-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.bp-select {
  width: 100%;
  margin-bottom: 20px;
  padding: 14px 18px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  color: var(--color-ink, #252729);
  cursor: pointer;
}
.bp-select.empty {
  color: var(--color-muted, rgba(37, 39, 41, 0.35));
}

.bp-terms {
  display: flex;
  gap: 10px;
  margin-bottom: 22px;
}
.bp-term {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  flex: 1;
  padding: 12px 8px;
  border: 1.5px solid var(--color-line, rgba(37, 39, 41, 0.12));
  border-radius: 14px;
  background: none;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.bp-term.on {
  border-color: var(--color-ink, #252729);
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}
.bp-term-days {
  font-size: 13px;
  font-weight: 600;
}
.bp-term-price {
  font-size: 15px;
  font-weight: 700;
}

.bp-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-top: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
  font-size: 15px;
  font-weight: 600;
}
.bp-total b {
  font-size: 20px;
}
.bp-balance {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 18px;
  font-size: 13px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.bp-balance.low {
  color: var(--color-danger-alt, #ff3a3a);
}
.bp-topup {
  border: none;
  background: none;
  padding: 0;
  font: inherit;
  font-weight: 700;
  color: var(--color-ink, #252729);
  text-decoration: underline;
  cursor: pointer;
}
.bp-error {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--color-danger-alt, #ff3a3a);
}

.bp-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.btn-ghost,
.btn-dark {
  min-width: 120px;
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
