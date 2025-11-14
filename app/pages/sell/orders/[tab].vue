<script setup lang="ts">
import type { Order } from '~/types/domain'
import { ORDER_STATUS } from '~/utils/status'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const route = useRoute()
const router = useRouter()

const TABS = {
  active: { scope: 'active', title: 'Активные заказы', empty: 'Активных заказов нет.' },
  completed: { scope: 'completed', title: 'Завершенные заказы', empty: 'Завершённых заказов пока нет.' },
} as const
type TabKey = keyof typeof TABS

const tab = computed<TabKey>(() => {
  const t = String(route.params.tab)
  return (t in TABS ? t : 'active') as TabKey
})
const meta = computed(() => TABS[tab.value])

const { data: orders, refresh } = await useAsyncData(
  () => `seller-orders-${tab.value}`,
  () => useApi().get<Order[]>('/seller/orders', { params: { scope: meta.value.scope } }).then((r) => r.data),
  { server: false, watch: [tab], default: () => [] as Order[] },
)

const openId = ref<string | null>((route.query.order as string) || null)
const openOrder = computed(() => orders.value.find((o) => o.id === openId.value) ?? null)

watch(openId, (id) => {
  router.replace({ query: id ? { order: id } : {} })
})
watch(() => route.query.order, (id) => (openId.value = (id as string) || null))

async function onChanged() {
  await refresh()
  if (!orders.value.some((o) => o.id === openId.value)) openId.value = null
}

const dateOf = (o: Order) => new Date(o.createdAt).toLocaleString('ru')
const qtyOf = (o: Order) => o.items.reduce((s, i) => s + i.quantity, 0)
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">{{ meta.title }}</h1></div>

    <nav class="so-tabs">
      <NuxtLinkLocale to="/sell/orders/active" class="so-tab" :class="{ on: tab === 'active' }">Активные</NuxtLinkLocale>
      <NuxtLinkLocale to="/sell/orders/completed" class="so-tab" :class="{ on: tab === 'completed' }">Завершенные</NuxtLinkLocale>
    </nav>

    <div v-if="orders.length" class="so-list">
      <button v-for="o in orders" :key="o.id" type="button" class="so-row" @click="openId = o.id">
        <img class="so-icon" :src="o.items[0]?.iconUrl || '/img/logos/vk.svg'" alt="">

        <span class="so-main">
          <span class="so-title">{{ o.items[0]?.title }}</span>
          <span class="so-sub">{{ o.orderNo }} · {{ dateOf(o) }}</span>
        </span>

        <span class="so-buyer">
          <img class="so-buyer-avatar" :src="o.buyer?.avatarUrl || '/img/avatars/default.svg'" alt="">
          {{ o.buyer?.nickname }}
        </span>

        <span class="so-qty">{{ qtyOf(o) }} шт.</span>
        <StatusBadge :meta="ORDER_STATUS[o.status]" size="sm" />
        <span class="so-total">${{ o.total.amount.toFixed(2).replace(/\.00$/, '') }}</span>
      </button>
    </div>

    <p v-else class="so-empty">{{ meta.empty }}</p>

    <SellerOrderCard v-if="openOrder" :order="openOrder" @close="openId = null" @changed="onChanged" />
  </div>
</template>

<style scoped>
.main-title {
  margin-bottom: 18px;
}
.so-tabs {
  display: flex;
  gap: 26px;
  margin-bottom: 26px;
}
.so-tab {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.35));
  text-decoration: none;
  transition: color 0.2s ease;
}
.so-tab:hover {
  color: var(--color-ink, #252729);
}
.so-tab.on {
  color: var(--color-ink, #252729);
}

.so-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 1100px;
}
.so-row {
  display: flex;
  align-items: center;
  gap: 18px;
  width: 100%;
  padding: 16px 24px;
  border: none;
  border-radius: 20px;
  background: var(--color-surface, #fff);
  text-align: left;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.so-row:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 26px rgba(37, 39, 41, 0.08);
}
.so-icon {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  object-fit: contain;
}
.so-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-width: 0;
}
.so-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.so-sub {
  font-size: 12px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.45));
}
.so-buyer {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 130px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.so-buyer-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
}
.so-qty {
  min-width: 74px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
.so-total {
  min-width: 74px;
  text-align: right;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-ink, #252729);
}
.so-empty {
  font-size: 17px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}

@media (max-width: 1100px) {
  .so-buyer,
  .so-qty {
    display: none;
  }
}
</style>
