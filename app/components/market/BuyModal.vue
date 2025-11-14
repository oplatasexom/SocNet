<script setup lang="ts">
import type { ProductListItem, ProductDetail, PromoValidation } from '~/types/domain'

const props = defineProps<{ product: ProductListItem }>()
const open = defineModel<boolean>('open', { default: false })

const cart = useCartStore()
const auth = useAuthStore()
const localePath = useLocalePath()

const FALLBACK_ICON = '/img/social/Facebook.svg'
const FALLBACK_AVATAR = '/img/profile/avatar.svg'

const icon = ref('')
watchEffect(() => {
  icon.value = props.product.iconUrl || `/img/catigories/${props.product.category ?? 'facebook'}.svg`
})

interface PaymentMethod {
  id: string
  label: string
  icon: string
  fee: number
  backend: 'balance' | 'card' | 'crypto'
  warn?: boolean
}
const paymentMethods: PaymentMethod[] = [
  { id: 'paypal', label: 'PayPal', icon: '/img/buyMenu/icons/paypal.svg', fee: 4, backend: 'card' },
  { id: 'cryptomus', label: 'Cryptomus', icon: '/img/buyMenu/icons/cryptomus.svg', fee: 4, backend: 'crypto' },
  { id: 'binance', label: 'Binance Pay', icon: '/img/buyMenu/icons/binance.svg', fee: 4, backend: 'crypto', warn: true },
  { id: 'cards_ru', label: 'Банковские карты РФ, криптовалюта', icon: '/img/buyMenu/icons/bank%20card.svg', fee: 4, backend: 'card' },
  { id: 'crypto', label: 'Криптовалюта', icon: '/img/buyMenu/icons/crypto.svg', fee: 4, backend: 'crypto' },
  { id: 'sbp', label: 'СБП', icon: '/img/buyMenu/icons/SBP.svg', fee: 4, backend: 'card' },
  { id: 'pm', label: 'Perfect Money USD', icon: '/img/buyMenu/icons/PM.svg', fee: 4, backend: 'card' },
  { id: 'payeer', label: 'Payeer', icon: '/img/buyMenu/icons/payeer.svg', fee: 4, backend: 'card' },
  { id: 'cards', label: 'Банковские карты, криптовалюта', icon: '/img/buyMenu/icons/bank%20card.svg', fee: 4, backend: 'card' },
  { id: 'ymoney', label: 'ЮMoney', icon: '/img/buyMenu/icons/Ymoney.svg', fee: 4, backend: 'card' },
  { id: 'balance', label: 'Баланс покупателя', icon: '', fee: 0, backend: 'balance' },
]

const detail = ref<ProductDetail | null>(null)
const descOpen = ref(false)
const quantity = ref(1)

const promoCode = ref('')
const promoState = ref<'idle' | 'valid' | 'invalid'>('idle')
const promoMsg = ref('')
const appliedPromo = ref<PromoValidation | null>(null)

const methodOpen = ref(false)
const methodRoot = ref<HTMLElement | null>(null)
const selected = ref<PaymentMethod | null>(null)
onClickOutside(methodRoot, () => (methodOpen.value = false))

const placing = ref(false)

const seller = computed(() => detail.value?.seller ?? null)
const unitPrice = computed(() => detail.value?.price.amount ?? props.product.price.amount)
const qty = computed(() => Math.max(1, Number(quantity.value) || 1))
const subtotal = computed(() => unitPrice.value * qty.value)
const discount = computed(() => {
  const p = appliedPromo.value
  if (!p?.valid) return 0
  const raw = p.discountType === 'percent'
    ? subtotal.value * ((p.discountValue ?? 0) / 100)
    : (p.discountValue ?? 0)
  return Math.min(raw, subtotal.value)
})
const total = computed(() => Math.max(0, subtotal.value - discount.value))
const paysFromBalance = computed(() => selected.value?.backend === 'balance')
const balance = computed(() => auth.user?.balance?.amount ?? 0)
const shortfall = computed(() =>
  paysFromBalance.value ? Math.max(0, total.value - balance.value) : 0,
)
const payError = ref('')

function resetState() {
  descOpen.value = false
  quantity.value = 1
  promoCode.value = ''
  promoState.value = 'idle'
  promoMsg.value = ''
  appliedPromo.value = null
  selected.value = null
  methodOpen.value = false
  payError.value = ''
}

watch(open, async (v) => {
  if (!v) return
  resetState()
  if (detail.value?.id !== props.product.id) {
    detail.value = null
    try {
      detail.value = await useCatalogApi().product(props.product.id)
    } catch {
      detail.value = null
    }
  }
})

function selectMethod(m: PaymentMethod) {
  selected.value = m
  methodOpen.value = false
}

async function applyPromo() {
  const code = promoCode.value.trim()
  if (!code) return
  try {
    const p = await useApi().post<PromoValidation>('/promo/validate', { code }).then((r) => r.data)
    if (p.valid) {
      appliedPromo.value = p
      promoState.value = 'valid'
      promoMsg.value = p.message ?? 'Промокод успешно применён'
    } else {
      appliedPromo.value = null
      promoState.value = 'invalid'
      promoMsg.value = p.message ?? 'Промокод неверный'
    }
  } catch {
    appliedPromo.value = null
    promoState.value = 'invalid'
    promoMsg.value = 'Промокод неверный'
  }
}

const canPay = computed(() => !!selected.value && shortfall.value === 0 && !placing.value)

async function pay() {
  if (!canPay.value || !selected.value) return
  placing.value = true
  payError.value = ''
  try {
    const order = await cart.buyNow({
      productId: props.product.id,
      quantity: qty.value,
      promoCode: promoState.value === 'valid' ? promoCode.value.trim() : undefined,
      paymentMethod: selected.value.backend,
    })
    if (paysFromBalance.value) await auth.fetchMe()
    await navigateTo(localePath(`/orders/${order.id}`))
  } catch (e) {
    payError.value = errorMessage(e, 'Не удалось оформить заказ')
  } finally {
    placing.value = false
  }
}

onKeyStroke('Escape', () => open.value && (open.value = false))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="bm-overlay bm-anim" @click.self="open = false">
      <div class="bm-card" role="dialog" aria-modal="true">
          <button class="bm-close" aria-label="Закрыть" @click="open = false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          <h2 class="bm-title">Оформление заказа</h2>

          <div class="bm-product">
            <img class="bm-product-icon" :src="icon" alt="" @error="icon = FALLBACK_ICON">
            <span class="bm-product-name">{{ product.title }}</span>
          </div>

          <button class="bm-desc-toggle" :class="{ open: descOpen }" @click="descOpen = !descOpen">
            {{ descOpen ? 'Скрыть описание' : 'Показать описание' }}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div v-if="descOpen" class="bm-desc">{{ detail?.description || 'Описание недоступно.' }}</div>

          <div class="bm-seller-label">Информация о продавце:</div>
          <div class="bm-seller">
            <img class="bm-seller-avatar" :src="seller?.avatarUrl || FALLBACK_AVATAR" alt="" @error="($event.target as HTMLImageElement).src = FALLBACK_AVATAR">
            <div>
              <div class="bm-seller-name">{{ seller?.nickname || product.sellerName || '—' }}</div>
              <div class="bm-seller-rating">
                <img
                  v-for="n in 5"
                  :key="n"
                  class="bm-star"
                  :class="{ active: n <= Math.round(seller?.rating ?? 5) }"
                  src="/img/reviews/star.svg"
                  alt=""
                >
                <span class="bm-rating-num">{{ (seller?.rating ?? 5).toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <div class="bm-grid">
            <div class="bm-field">
              <label class="bm-label">Способ оплаты</label>
              <div ref="methodRoot" class="bm-select">
                <button type="button" class="bm-select-btn" :class="{ open: methodOpen }" @click="methodOpen = !methodOpen">
                  <span v-if="selected" class="bm-method">
                    <img v-if="selected.icon" class="bm-method-icon" :src="selected.icon" alt="">
                    {{ selected.label }}
                  </span>
                  <span v-else class="bm-placeholder">Выберите способ оплаты</span>
                  <svg class="bm-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                <ul v-if="methodOpen" class="bm-select-list">
                  <li v-for="m in paymentMethods" :key="m.id" class="bm-select-item" @click="selectMethod(m)">
                    <img v-if="m.icon" class="bm-method-icon" :src="m.icon" alt="">
                    <span v-else class="bm-method-icon bm-method-icon_placeholder" />
                    <span class="bm-method-label">{{ m.label }}</span>
                    <span v-if="m.fee" class="bm-fee">+{{ m.fee }}%</span>
                    <svg v-if="m.warn" class="bm-warn" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                  </li>
                </ul>
              </div>
            </div>

            <div class="bm-field">
              <label class="bm-label">Количество</label>
              <input v-model.number="quantity" class="bm-input" type="number" min="1" placeholder="Введите количество товара">
            </div>
          </div>

          <div class="bm-field">
            <label class="bm-label">Промокод <span class="bm-optional">(Необязательно)</span></label>
            <div class="bm-promo">
              <input
                v-model="promoCode"
                class="bm-input bm-promo-input"
                :class="promoState"
                type="text"
                placeholder="Введите промокод"
                @keydown.enter.prevent="applyPromo"
              >
              <button type="button" class="btn btn-black bm-apply" @click="applyPromo">Применить</button>
            </div>
            <div v-if="promoState === 'valid'" class="bm-promo-msg valid">{{ promoMsg }} *</div>
            <div v-else-if="promoState === 'invalid'" class="bm-promo-msg invalid">{{ promoMsg }} *</div>
          </div>

          <div class="bm-total">
            <span class="bm-total-label">Итого к оплате</span>
            <span class="bm-total-line" />
            <span class="bm-total-amount">${{ total.toFixed(2) }}</span>
          </div>

          <p v-if="shortfall > 0" class="bm-notice">
            Не хватает ${{ shortfall.toFixed(2) }} на балансе (доступно ${{ balance.toFixed(2) }}).
            Пополните баланс или выберите другой способ оплаты.
          </p>
          <p v-else-if="payError" class="bm-notice">{{ payError }}</p>

          <div class="bm-actions">
            <button type="button" class="bm-cancel" @click="open = false">Отменить</button>
            <button type="button" class="btn btn-black bm-pay" :disabled="!canPay" @click="pay">
              {{ placing ? 'Оформляем…' : 'Перейти к оплате' }}
            </button>
          </div>
        </div>
    </div>
  </Teleport>
</template>

<style scoped>
.bm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.5);
}
.bm-anim { animation: bm-in 0.15s ease; }
@keyframes bm-in { from { opacity: 0; } to { opacity: 1; } }
.bm-card {
  position: relative;
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--color-surface, #f8faff);
  border-radius: 32px;
  padding: 40px;
  color: var(--color-ink, #252729);
}
.bm-close {
  position: absolute;
  top: 22px;
  right: 22px;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  cursor: pointer;
}
.bm-title {
  font-size: 30px;
  font-weight: 700;
  margin-bottom: 22px;
}
.bm-product {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}
.bm-product-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
}
.bm-product-name {
  font-size: 22px;
  font-weight: 600;
}
.bm-desc-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}
.bm-desc-toggle svg {
  transition: transform 0.2s ease;
}
.bm-desc-toggle.open svg {
  transform: rotate(180deg);
}
.bm-desc {
  margin-top: 14px;
  padding: 16px 20px;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  font-size: 15px;
  line-height: 1.5;
  white-space: pre-line;
}
.bm-seller-label {
  margin: 24px 0 14px;
  font-size: 18px;
  font-weight: 600;
}
.bm-seller {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}
.bm-seller-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}
.bm-seller-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}
.bm-seller-rating {
  display: flex;
  align-items: center;
  gap: 3px;
}
.bm-star {
  width: 15px;
  height: 15px;
  opacity: 0.3;
}
.bm-star.active {
  opacity: 1;
}
.bm-rating-num {
  margin-left: 8px;
  font-size: 14px;
  font-weight: 600;
}
.bm-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}
.bm-field {
  display: flex;
  flex-direction: column;
  margin-bottom: 4px;
}
.bm-label {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}
.bm-optional {
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
  font-weight: 600;
}
.bm-input {
  width: 100%;
  height: 54px;
  padding: 0 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 16px;
  font-weight: 500;
}
.bm-input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
/* Payment select */
.bm-select {
  position: relative;
}
.bm-select-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  height: 54px;
  padding: 0 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-ink, #252729);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
}
.bm-placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}
.bm-method {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bm-chev {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}
.bm-select-btn.open .bm-chev {
  transform: rotate(180deg);
}
.bm-select-list {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 20;
  max-height: 280px;
  overflow-y: auto;
  margin: 0;
  padding: 8px;
  list-style: none;
  border-radius: 16px;
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.18);
}
.bm-select-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  transition: background 0.15s ease;
}
.bm-select-item:hover {
  background: var(--color-surface-2, #eff2f7);
}
.bm-method-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  object-fit: contain;
}
.bm-method-icon_placeholder {
  display: inline-block;
  border-radius: 50%;
  background: var(--color-line, rgba(37, 39, 41, 0.12));
}
.bm-method-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bm-fee {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.bm-warn {
  flex-shrink: 0;
  color: var(--color-danger, #e72734);
}
/* Promo */
.bm-promo {
  display: flex;
  gap: 12px;
}
.bm-promo-input {
  flex: 1;
}
.bm-promo-input.valid {
  outline: 2px solid var(--color-success, #04bd6c);
  color: var(--color-success, #04bd6c);
}
.bm-promo-input.invalid {
  outline: 2px solid var(--color-danger, #e72734);
  color: var(--color-danger, #e72734);
}
.bm-apply {
  flex-shrink: 0;
  margin: 0;
  height: 54px;
  padding: 0 26px;
}
.bm-promo-msg {
  margin-top: 8px;
  font-size: 14px;
  font-weight: 500;
}
.bm-promo-msg.valid {
  color: var(--color-success, #04bd6c);
}
.bm-promo-msg.invalid {
  color: var(--color-danger, #e72734);
}
/* Total */
.bm-total {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 26px 0;
}
.bm-notice {
  margin: -8px 0 18px;
  padding: 12px 16px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--color-danger-alt, #ff3a3a) 12%, transparent);
  color: var(--color-danger-alt, #ff3a3a);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}
.bm-total-label {
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}
.bm-total-line {
  flex: 1;
  height: 1px;
  background: var(--color-line, rgba(37, 39, 41, 0.15));
}
.bm-total-amount {
  font-size: 26px;
  font-weight: 700;
  white-space: nowrap;
}
/* Actions */
.bm-actions {
  display: flex;
  gap: 16px;
}
.bm-cancel {
  flex: 1;
  height: 56px;
  border: none;
  border-radius: 18px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease;
}
.bm-cancel:hover {
  color: var(--color-ink, #252729);
}
.bm-pay {
  flex: 1;
  margin: 0;
  height: 56px;
  border-radius: 18px;
}
.bm-pay:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 520px) {
  .bm-card {
    padding: 28px 22px;
  }
  .bm-grid {
    grid-template-columns: 1fr;
  }
}
</style>
