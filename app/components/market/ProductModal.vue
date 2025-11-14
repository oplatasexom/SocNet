<script setup lang="ts">
import type { ProductListItem, ProductDetail } from '~/types/domain'

const props = defineProps<{ product: ProductListItem }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ buy: [] }>()

const cart = useCartStore()
const auth = useAuthStore()
const localePath = useLocalePath()
const isOwnProduct = computed(
  () => auth.role === 'seller' && !!props.product.sellerId && props.product.sellerId === auth.user?.id,
)

const FALLBACK_ICON = '/img/social/Facebook.svg'
const icon = ref('')
watchEffect(() => {
  icon.value = props.product.iconUrl || `/img/catigories/${props.product.category ?? 'facebook'}.svg`
})

const detail = ref<ProductDetail | null>(null)
const loading = ref(false)

const sellerName = computed(() => detail.value?.seller?.nickname || props.product.sellerName || '—')
const sellerId = computed(() => detail.value?.seller?.id || props.product.sellerId || '')

function openSeller() {
  if (!sellerId.value) return
  open.value = false
  navigateTo(localePath(`/seller/${sellerId.value}`))
}
const heading = computed(() => {
  const c = props.product.category ?? ''
  return `${c.charAt(0).toUpperCase()}${c.slice(1)} - Аккаунты`
})

// Quantity popup
const qtyOpen = ref(false)
const quantity = ref(1)
const minOrder = computed(() => Math.max(1, detail.value?.minOrder ?? 1))
const maxQty = computed(() => Math.max(minOrder.value, detail.value?.stock ?? 1000))
const qtyFill = computed(() => {
  const span = maxQty.value - minOrder.value || 1
  return `${Math.min(100, Math.max(0, ((quantity.value - minOrder.value) / span) * 100))}%`
})

watch(open, async (v) => {
  if (!v) return
  qtyOpen.value = false
  if (detail.value?.id !== props.product.id) {
    detail.value = null
    loading.value = true
    try {
      detail.value = await useCatalogApi().product(props.product.id)
    } catch {
      detail.value = null
    } finally {
      loading.value = false
    }
  }
  quantity.value = minOrder.value
})

function openQty() {
  quantity.value = minOrder.value
  qtyOpen.value = true
}

const adding = ref(false)
async function confirmQty() {
  if (adding.value) return
  adding.value = true
  try {
    await cart.add(props.product.id, Math.max(minOrder.value, Number(quantity.value) || minOrder.value))
    qtyOpen.value = false
    open.value = false
  } finally {
    adding.value = false
  }
}

function buySeparately() {
  open.value = false
  emit('buy')
}

onKeyStroke('Escape', () => {
  if (!open.value) return
  if (qtyOpen.value) qtyOpen.value = false
  else open.value = false
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="pm-overlay pm-anim" @click.self="open = false">
        <div class="pm-card" role="dialog" aria-modal="true">
          <div class="pm-head">
            <h2 class="pm-heading">{{ heading }}</h2>
            <button class="pm-close" aria-label="Закрыть" @click="open = false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="pm-identity">
            <img class="pm-icon" :src="icon" alt="" @error="icon = FALLBACK_ICON">
            <div>
              <div class="pm-name">{{ product.title }}</div>
              <div class="pm-seller">
                Продавец:
                <button v-if="sellerId" type="button" class="pm-seller-link" @click="openSeller">{{ sellerName }}</button>
                <template v-else>{{ sellerName }}</template>
              </div>
            </div>
          </div>

          <div class="pm-desc-label">Описание товара:</div>
          <p class="pm-desc">{{ detail?.description || product.description || 'Описание недоступно.' }}</p>

          <dl class="pm-info">
            <div class="pm-info-row"><dt>Минимальный заказ:</dt><dd>{{ detail?.minOrder ?? '—' }} шт.</dd></div>
            <div class="pm-info-row"><dt>Количество товара:</dt><dd>{{ (detail?.stock ?? product.stock ?? 0).toLocaleString('ru-RU') }} шт.</dd></div>
            <div class="pm-info-row"><dt>Брак товара:</dt><dd>{{ detail?.defectRate ?? 0 }}%</dd></div>
            <div class="pm-info-row"><dt>Способ выдачи:</dt><dd>{{ detail?.deliveryMethod ?? '—' }}</dd></div>
            <div class="pm-info-row"><dt>Гарантия после покупки:</dt><dd>{{ detail?.warranty ?? '—' }}</dd></div>
            <div class="pm-info-row"><dt>Число продаж:</dt><dd>{{ (detail?.soldCount ?? product.soldCount ?? 0).toLocaleString('ru-RU') }} шт.</dd></div>
            <div class="pm-info-row"><dt>Цена:</dt><dd class="pm-price">${{ (detail?.price.amount ?? product.price.amount).toFixed(2) }}</dd></div>
            <div class="pm-info-row"><dt>Время доставки:</dt><dd>{{ detail?.deliveryTime ?? '—' }}</dd></div>
          </dl>

          <div v-if="isOwnProduct" class="pm-own">Это ваш товар — купить его нельзя.</div>
          <div v-else class="pm-actions">
            <button class="pm-cart" aria-label="Добавить в корзину" @click="openQty">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </button>
            <button class="pm-buy" @click="buySeparately">Купить отдельно</button>
          </div>

          <!-- Quantity picker -->
          <div v-if="qtyOpen" class="pm-qty-overlay pm-anim" @click.self="qtyOpen = false">
              <div class="pm-qty">
                <div class="pm-qty-title">Укажите количество товара<br>для добавления в корзину</div>
                <div class="pm-qty-slider">
                  <div class="pm-range">
                    <div class="pm-range-track" />
                    <div class="pm-range-fill" :style="{ width: qtyFill }" />
                    <input v-model.number="quantity" class="pm-range-input" type="range" :min="minOrder" :max="maxQty">
                  </div>
                  <span class="pm-qty-value">{{ quantity }}</span>
                </div>
                <div class="pm-qty-scale"><span>{{ minOrder }}</span><span>{{ maxQty.toLocaleString('ru-RU') }}</span></div>
                <div class="pm-qty-actions">
                  <button class="pm-qty-cancel" @click="qtyOpen = false">Отменить</button>
                  <button class="pm-qty-confirm" :disabled="adding" @click="confirmQty">Подтвердить</button>
                </div>
              </div>
            </div>
        </div>
      </div>
  </Teleport>
</template>

<style scoped>
.pm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.55);
}
.pm-anim { animation: pm-in 0.15s ease; }
@keyframes pm-in { from { opacity: 0; } to { opacity: 1; } }
.pm-card {
  position: relative;
  width: 100%;
  max-width: 620px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 40px;
  border-radius: 32px;
  background: var(--color-surface, #f8faff);
  color: var(--color-ink, #252729);
}
.pm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.pm-heading { font-size: 28px; font-weight: 700; }
.pm-close {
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
.pm-identity { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.pm-icon { width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0; }
.pm-name { font-size: 22px; font-weight: 700; }
.pm-seller { margin-top: 4px; font-size: 15px; font-weight: 500; color: var(--color-muted, rgba(37, 39, 41, 0.55)); }
.pm-seller-link {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-weight: 700;
  color: var(--color-brand, #3abcff);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.pm-seller-link:hover { opacity: 0.85; }
.pm-desc-label { font-size: 16px; font-weight: 600; color: var(--color-muted, rgba(37, 39, 41, 0.45)); margin-bottom: 10px; }
.pm-desc { font-size: 15px; line-height: 1.5; margin-bottom: 24px; }
.pm-info { display: flex; flex-direction: column; gap: 14px; margin-bottom: 30px; }
.pm-info-row { display: flex; align-items: baseline; gap: 12px; }
.pm-info-row dt { font-size: 16px; font-weight: 600; color: var(--color-muted, rgba(37, 39, 41, 0.45)); }
.pm-info-row dd { font-size: 16px; font-weight: 600; }
.pm-price { color: var(--color-ink, #252729); }
.pm-own {
  padding: 16px 20px;
  border-radius: 16px;
  border: 2px dashed var(--color-line, rgba(37, 39, 41, 0.2));
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}
.pm-actions { display: flex; align-items: center; gap: 16px; }
.pm-cart {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 18px;
  background: var(--color-ink, #252729);
  color: var(--color-canvas, #f8faff);
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.pm-cart:hover { opacity: 0.88; }
.pm-buy {
  height: 56px;
  padding: 0 32px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.18));
  border-radius: 18px;
  background: transparent;
  color: var(--color-ink, #252729);
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.pm-buy:hover { border-color: var(--color-ink, #252729); }

/* Quantity picker */
.pm-qty-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  border-radius: 32px;
  background: rgba(0, 0, 0, 0.35);
}
.pm-qty {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border-radius: 28px;
  background: var(--color-surface, #f8faff);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
}
.pm-qty-title { text-align: center; font-size: 20px; font-weight: 600; line-height: 1.35; margin-bottom: 26px; }
.pm-qty-slider { display: flex; align-items: center; gap: 16px; }
.pm-qty-value {
  min-width: 56px;
  padding: 8px 10px;
  border-radius: 12px;
  text-align: center;
  background: var(--color-surface-2, #eff2f7);
  font-weight: 600;
}
.pm-qty-scale { display: flex; justify-content: space-between; margin-top: 10px; font-size: 14px; color: var(--color-muted, rgba(37, 39, 41, 0.5)); }
.pm-qty-actions { display: flex; gap: 14px; margin-top: 26px; }
.pm-qty-cancel {
  flex: 1;
  height: 52px;
  border: none;
  border-radius: 16px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.pm-qty-confirm {
  flex: 1;
  height: 52px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-canvas, #f8faff);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.pm-qty-confirm:disabled { opacity: 0.6; cursor: default; }

.pm-range { position: relative; flex: 1; height: 20px; }
.pm-range-track { position: absolute; top: 50%; left: 0; right: 0; height: 8px; transform: translateY(-50%); border-radius: 12px; background: var(--color-line, rgba(37, 39, 41, 0.14)); }
.pm-range-fill { position: absolute; top: 50%; left: 0; height: 8px; transform: translateY(-50%); border-radius: 12px; background: var(--color-ink, #252729); }
.pm-range-input { position: absolute; top: 0; left: 0; width: 100%; height: 20px; margin: 0; background: transparent; -webkit-appearance: none; appearance: none; }
.pm-range-input::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 20px; height: 20px; border-radius: 50%; background: var(--color-ink, #252729); border: 2px solid var(--color-surface, #fff); cursor: pointer; }
.pm-range-input::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: var(--color-ink, #252729); border: 2px solid var(--color-surface, #fff); cursor: pointer; }

@media (max-width: 560px) {
  .pm-card { padding: 28px 22px; }
}
</style>
