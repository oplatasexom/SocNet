<script setup lang="ts">
import type { ProductListItem } from '~/types/domain'

const props = defineProps<{ product: ProductListItem }>()

const auth = useAuthStore()
const favorites = useFavoritesStore()
const cart = useCartStore()
const localePath = useLocalePath()

const isFav = computed(() => favorites.has(props.product.id))
function toggleFav() {
  favorites.toggle(props.product.id)
}

const isOwnProduct = computed(
  () => auth.role === 'seller' && !!props.product.sellerId && props.product.sellerId === auth.user?.id,
)

const promos = computed(() => props.product.promotions ?? [])
const highlighted = computed(() => promos.value.includes('highlight'))
const recommended = computed(() => promos.value.includes('badge'))

const FALLBACK = '/img/social/Facebook.svg'

const icon = ref(props.product.iconUrl || `/img/catigories/${props.product.category ?? 'facebook'}.svg`)

const detailOpen = ref(false)
function openDetail() {
  detailOpen.value = true
}

const buyOpen = ref(false)
function openBuy() {
  if (!auth.isAuthenticated) {
    navigateTo(localePath('/auth/login'))
    return
  }
  buyOpen.value = true
}

const added = ref(false)
const busy = ref(false)
async function addToCart() {
  if (busy.value) return
  busy.value = true
  try {
    // cart.add() redirects guests to /auth/login on its own
    await cart.add(props.product.id, 1)
    if (auth.isAuthenticated) {
      added.value = true
      setTimeout(() => (added.value = false), 1500)
    }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div
    class="market-item market-item--click"
    :class="{ 'is-highlighted': highlighted }"
    role="button"
    tabindex="0"
    @click="openDetail"
    @keydown.enter="openDetail"
  >
    <div class="market-item-name">
      <img class="market-item-img" :src="icon" alt="" @error="icon = FALLBACK">

      <button
        type="button"
        class="favorite favorite-show"
        :class="{ 'is-fav': isFav }"
        :aria-pressed="isFav"
        :title="isFav ? 'В избранном' : 'В избранное'"
        @click.stop="toggleFav"
      >
        <img class="favorite-star" src="/img/support/star.svg" alt="">
      </button>

      <div class="market-item-text">
        <h1 class="market-item-title">
          {{ product.title }}
          <img class="fast-seller show" src="/img/support/zeus.svg" alt="">
          <span v-if="recommended" class="promo-badge" title="Рекомендуемый продавцом товар">Рекомендуем</span>
        </h1>
        <h2 class="market-item-description">{{ product.description }}</h2>
      </div>
    </div>

    <div class="market-item-info">
      <div class="market-info-item">${{ product.price.amount }}</div>
      <div class="market-info-item">{{ product.stock ?? 0 }} шт.</div>
      <div class="market-info-item mr0">{{ product.soldCount ?? 0 }}</div>

      <div class="market-item-buy">
        <!-- Own listing: no cart / buy, just a hint. -->
        <span v-if="isOwnProduct" class="market-own-tag" title="Это ваш товар — купить его нельзя">Ваш товар</span>
        <template v-else>
          <button
            type="button"
            class="cart-add-btn"
            :class="{ 'is-added': added }"
            :disabled="busy"
            :title="added ? 'Добавлено в корзину' : 'В корзину'"
            aria-label="В корзину"
            @click.stop="addToCart"
          >
            <svg v-if="added" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </button>

          <a class="btn btn-black" href="#" @click.stop.prevent="openBuy">Купить</a>
        </template>
      </div>
    </div>

    <ProductModal v-model:open="detailOpen" :product="product" @buy="openBuy" />
    <BuyModal v-model:open="buyOpen" :product="product" />
  </div>
</template>

<style scoped>
.market-item--click {
  cursor: pointer;
}
.favorite {
  cursor: pointer;
  border: none;
  transition: background-color 0.2s ease;
}
.favorite.is-fav {
  background-color: #f5b301;
}
.favorite.is-fav .favorite-star {
  filter: brightness(0) invert(1);
}
.market-item-buy {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.cart-add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  padding: 0;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 16px;
  background: transparent;
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.cart-add-btn:hover {
  border-color: var(--color-ink, #252729);
}
.cart-add-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
.cart-add-btn.is-added {
  border-color: var(--color-success, #04bd6c);
  color: var(--color-success, #04bd6c);
}
.market-item.is-highlighted {
  background: color-mix(in srgb, var(--color-brand, #3abcff) 18%, var(--color-surface, #fff));
  box-shadow: inset 4px 0 0 var(--color-brand, #3abcff);
  transition: background-color 0.2s ease;
}
.market-item.is-highlighted:hover {
  background: color-mix(in srgb, var(--color-brand, #3abcff) 46%, var(--color-surface, #fff));
}
.market-item.is-highlighted:hover .market-item-title,
.market-item.is-highlighted:hover .market-item-description,
.market-item.is-highlighted:hover .market-info-item {
  color: #ffc700;
}
.market-item.is-highlighted:hover .market-info-item {
  border-color: #ffc700;
}
.market-own-tag {
  display: inline-flex;
  align-items: center;
  padding: 0 18px;
  height: 52px;
  border-radius: 16px;
  border: 2px dashed var(--color-line, rgba(37, 39, 41, 0.2));
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}
.promo-badge {
  display: inline-flex;
  align-items: center;
  margin-left: 8px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--color-brand, #3abcff);
  color: var(--color-brand-fg, #fff);
  font-size: 11px;
  font-weight: 700;
  vertical-align: middle;
  white-space: nowrap;
}
</style>
