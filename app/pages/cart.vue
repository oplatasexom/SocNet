<script setup lang="ts">

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const cart = useCartStore()
const auth = useAuthStore()
const localePath = useLocalePath()

onMounted(() => cart.load())

const balance = computed(() => auth.user?.balance?.amount ?? 0)
const shortfall = computed(() => Math.max(0, cart.total - balance.value))
const canPay = computed(() => cart.items.length > 0 && shortfall.value === 0)

const promoCode = ref('')
const promoState = ref<'idle' | 'valid' | 'invalid'>('idle')
const promoMsg = ref('')

async function applyPromo() {
  if (!promoCode.value.trim()) return
  const p = await cart.applyPromo(promoCode.value.trim())
  promoState.value = p.valid ? 'valid' : 'invalid'
  promoMsg.value = p.message ?? ''
}

const placing = ref(false)
const payError = ref('')
async function pay() {
  if (!canPay.value || placing.value) return
  placing.value = true
  payError.value = ''
  try {
    const order = await cart.checkout(promoState.value === 'valid' ? promoCode.value.trim() : undefined)
    await auth.fetchMe()
    await navigateTo(localePath(`/orders/${order.id}`))
  } catch (e) {
    payError.value = errorMessage(e, 'Не удалось оформить заказ')
  } finally {
    placing.value = false
  }
}

async function clearAll() {
  for (const item of [...cart.items]) await cart.remove(item.id)
}

async function setQty(itemId: string, el: HTMLInputElement) {
  const item = cart.items.find((i) => i.id === itemId)
  if (!item) return
  const next = Math.max(1, Math.floor(Number(el.value) || 0))
  el.value = String(next)
  if (next === item.quantity) return
  await cart.updateQty(itemId, next)
}

function iconFor(product: { iconUrl?: string; category?: string }) {
  return product.iconUrl || `/img/catigories/${product.category ?? 'facebook'}.svg`
}
</script>

<template>
  <div class="main cart-main">
    <div class="header">
      <h1 class="main-title">Корзина</h1>
      <button v-if="cart.items.length" class="clear-cart" @click="clearAll">Очистить</button>
    </div>

    <div v-if="cart.items.length" class="cart-scroll">
      <div class="cart-items">
        <div v-for="item in cart.items" :key="item.id" class="cart-item">
          <img class="cart-item-icon" :src="iconFor(item.product)" alt="" @error="($event.target as HTMLImageElement).src = '/img/social/Facebook.svg'">

          <div class="cart-item-info">
            <div class="cart-item-title">{{ item.product.title }}</div>
            <div class="cart-item-seller">Продавец: {{ item.product.sellerName }}</div>
          </div>

          <div class="cart-qty">
            <button :disabled="item.quantity <= 1" @click="cart.updateQty(item.id, item.quantity - 1)">−</button>
            <input
              class="cart-qty-input"
              type="number"
              min="1"
              inputmode="numeric"
              :value="item.quantity"
              aria-label="Количество"
              @change="setQty(item.id, $event.target as HTMLInputElement)"
              @keydown.enter="($event.target as HTMLInputElement).blur()"
            >
            <button @click="cart.updateQty(item.id, item.quantity + 1)">+</button>
          </div>

          <div class="cart-item-price">${{ item.lineTotal.amount.toFixed(2) }}</div>

          <button class="cart-item-remove" aria-label="Удалить" @click="cart.remove(item.id)">✕</button>
        </div>
      </div>
    </div>

    <p v-else class="cart-empty">Корзина пуста. Добавьте товары из каталога.</p>

    <div v-if="cart.items.length" class="cart-checkout cart-checkout-pinned">
      <div class="buymenu-promo">
        <h1 class="buymenu-promo_title">Промокод <span class="optional">(Необязательно)</span></h1>
        <div class="promo-input-content">
          <input v-model="promoCode" type="text" class="buymenu-promo-input" placeholder="Введите промокод">
          <button class="btn btn-black promo-apply" @click="applyPromo">Применить</button>
        </div>
        <h2 v-if="promoState === 'invalid'" class="promo-invalid-text show">Промокод неверный *</h2>
        <h2 v-else-if="promoState === 'valid'" class="promo-valid-text show">{{ promoMsg || 'Промокод успешно применён' }} *</h2>
      </div>

      <div class="cart-totals">
        <div class="total-row"><span>Сумма</span><span>${{ cart.subtotal.toFixed(2) }}</span></div>
        <div v-if="cart.discount > 0" class="total-row discount">
          <span>Скидка</span><span>−${{ cart.discount.toFixed(2) }}</span>
        </div>
        <div class="total-row balance"><span>Баланс</span><span>${{ balance.toFixed(2) }}</span></div>
        <div class="total-paid">
          <div class="total-text">Итого к оплате</div>
          <div class="total-amount">${{ cart.total.toFixed(2) }}</div>
        </div>
      </div>

      <p v-if="shortfall > 0" class="cart-shortfall">
        Не хватает ${{ shortfall.toFixed(2) }} на балансе.
        <NuxtLinkLocale to="/settings/payment" class="cart-topup-link">Пополнить</NuxtLinkLocale>
      </p>
      <p v-if="payError" class="cart-shortfall">{{ payError }}</p>

      <button class="pay-btn" :disabled="!canPay || placing" @click="pay">
        {{ placing ? 'Оформляем…' : `Оплатить ($${cart.total.toFixed(2)})` }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }

.main.cart-main {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.cart-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin-right: -14px;
  padding-right: 14px;
}
.cart-checkout-pinned { flex-shrink: 0; }

.cart-items { display: flex; flex-direction: column; gap: 14px; }
.cart-item {
  width: auto;
  max-width: 100%;
  margin-bottom: 0;
  display: flex;
  align-items: center;
  gap: 18px;
  background: var(--color-surface, #fff);
  border-radius: 24px;
  padding: 18px 24px;
}
.cart-item-icon { width: 44px; height: 44px; flex-shrink: 0; }
.cart-item-info { flex: 1; }
.cart-item-title { font-size: 18px; font-weight: 600; }
.cart-item-seller { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.5)); margin-top: 4px; }
.cart-qty { display: inline-flex; align-items: center; gap: 8px; }
.cart-qty button {
  width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
  background: var(--color-surface-2, #eff2f7); font-size: 18px; line-height: 1;
}
.cart-qty button:disabled { opacity: .4; cursor: not-allowed; }
.cart-qty-input {
  width: 56px; height: 30px; text-align: center;
  border: 2px solid var(--color-line, rgba(37,39,41,.16)); border-radius: 8px;
  background: transparent; color: inherit; font-size: 15px; font-weight: 600;
  -moz-appearance: textfield;
}
.cart-qty-input::-webkit-outer-spin-button,
.cart-qty-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.cart-qty-input:focus { outline: none; border-color: var(--color-ink, #252729); }
.cart-item-price { min-width: 80px; text-align: right; font-weight: 700; font-size: 18px; }
.cart-item-remove { cursor: pointer; color: #ff3a3a; font-size: 16px; padding: 6px; background: none; }
.cart-empty { font-size: 18px; color: var(--color-muted, rgba(37,39,41,.5)); padding: 30px 0; }
.cart-checkout { margin-top: 18px; padding-top: 18px; max-width: 520px; border-top: 1px solid var(--color-line, rgba(37,39,41,.12)); }
.promo-input-content { display: flex; gap: 10px; margin: 10px 0; }
.buymenu-promo-input {
  flex: 1; height: 48px; border-radius: 16px; padding: 0 18px;
  border: 2px solid var(--color-line, rgba(37,39,41,.16)); background: transparent; color: inherit;
}
.promo-apply { padding: 0 24px; }
.promo-valid-text { color: #04bd6c; margin-top: 6px; font-size: 14px; }
.promo-invalid-text { color: #ff3a3a; margin-top: 6px; font-size: 14px; }
.buymenu-promo { margin-bottom: 0; }
.buymenu-promo_title { font-size: 16px; }
.optional { font-size: 16px; }
.cart-totals { margin: 12px 0; }
.total-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 16px; }
.total-row.discount { color: #04bd6c; }
.total-row.balance { color: var(--color-muted, rgba(37,39,41,.6)); }
.cart-shortfall { margin: 8px 0 0; font-size: 14px; color: #ff3a3a; }
.cart-topup-link { color: #3abcff; text-decoration: underline; }
.total-paid { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--color-line, rgba(37,39,41,.15)); }
.total-text { font-size: 20px; font-weight: 700; }
.total-amount { font-size: 26px; font-weight: 700; }
.pay-btn {
  width: 100%; height: 56px; margin-top: 12px; border-radius: 16px; cursor: pointer;
  background: #3abcff; color: #fff; font-size: 18px; font-weight: 700;
  margin-bottom: 0;
}
.pay-btn:disabled { opacity: .6; cursor: not-allowed; }
</style>
