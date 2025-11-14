<script setup lang="ts">
import type { ActivePromotion, ProductListItem, ProductPage, PromotionKind, PromotionOffer } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const seller = useSellerStore()

const { data: offers } = await useAsyncData(
  'promotion-offers',
  () => useApi().get<PromotionOffer[]>('/seller/promotions/offers').then((r) => r.data),
  { server: false, default: () => [] as PromotionOffer[] },
)

const { data: products } = await useAsyncData(
  'seller-products-for-promos',
  () => useApi().get<ProductPage>('/seller/products', { params: { pageSize: 200 } }).then((r) => r.data.items),
  { server: false, default: () => [] as ProductListItem[] },
)

onMounted(() => seller.loadPromotions(true))

const buying = ref<PromotionOffer | null>(null)
const promotions = computed<ActivePromotion[]>(() => seller.promotions)

async function onPurchased() {
  buying.value = null
  await seller.loadPromotions(true)
}

const activeKindsFor = (productId: string): PromotionKind[] =>
  promotions.value.filter((p) => p.productId === productId).map((p) => p.kind)

const cheapest = (o: PromotionOffer) => Math.min(...o.prices.map((p) => p.price.amount))
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Платные возможности</h1></div>

    <nav class="pr-tabs">
      <NuxtLinkLocale to="/sell/promotions" class="pr-tab on">Магазин услуг</NuxtLinkLocale>
      <NuxtLinkLocale v-if="promotions.length" to="/sell/promotions/active" class="pr-tab">
        Активные
        <span class="pr-count">{{ promotions.length }}</span>
      </NuxtLinkLocale>
    </nav>

    <p class="pr-lead">
      Услуги применяются к конкретному товару и работают на витрине покупателя.
      Оплата списывается с вашего баланса.
    </p>

    <div class="pr-grid">
      <article v-for="o in offers" :key="o.kind" class="pr-card">
        <PromotionIcon :kind="o.kind" class="pr-icon" />
        <h2 class="pr-card-title">{{ o.title }}</h2>
        <p class="pr-card-desc">{{ o.description }}</p>

        <div class="pr-prices">
          <span v-for="p in o.prices" :key="p.days" class="pr-price">
            {{ p.days }} дн. — <b>${{ p.price.amount }}</b>
          </span>
        </div>

        <button type="button" class="pr-buy" @click="buying = o">
          Подключить от ${{ cheapest(o) }}
        </button>
      </article>
    </div>

    <SellerPromotionBuyModal
      v-if="buying"
      :offer="buying"
      :products="products"
      :active-kinds-for="activeKindsFor"
      @close="buying = null"
      @purchased="onPurchased"
    />
  </div>
</template>

<style scoped>
.main-title {
  margin-bottom: 18px;
}
.pr-tabs {
  display: flex;
  gap: 26px;
  margin-bottom: 20px;
}
.pr-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.35));
  text-decoration: none;
  transition: color 0.2s ease;
}
.pr-tab:hover,
.pr-tab.on {
  color: var(--color-ink, #252729);
}
.pr-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 11px;
  font-weight: 700;
}
.pr-lead {
  max-width: 620px;
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}

.pr-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 22px;
  max-width: 1100px;
}
.pr-card {
  display: flex;
  flex-direction: column;
  padding: 26px 26px 22px;
  border-radius: 24px;
  background: var(--color-surface, #fff);
}
.pr-icon {
  width: 34px;
  height: 34px;
  margin-bottom: 14px;
  color: var(--color-ink, #252729);
}
.pr-card-title {
  margin: 0 0 8px;
  font-size: 19px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.pr-card-desc {
  flex: 1;
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.pr-prices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}
.pr-price {
  padding: 6px 11px;
  border-radius: 10px;
  background: var(--color-surface-2, rgba(37, 39, 41, 0.05));
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.pr-price b {
  color: var(--color-ink, #252729);
}
.pr-buy {
  padding: 14px 20px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.pr-buy:hover {
  opacity: 0.88;
}
</style>
