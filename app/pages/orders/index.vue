<script setup lang="ts">
import type { Order } from '~/types/domain'
import { ORDER_STATUS } from '~/utils/status'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const { data: orders } = await useAsyncData(
  'orders-list',
  () => useApi().get<Order[]>('/orders').then((r) => r.data),
  { server: false },
)
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">История заказов</h1></div>

    <div v-if="orders && orders.length" class="orders-list">
      <NuxtLinkLocale
        v-for="o in orders"
        :key="o.id"
        :to="`/orders/${o.id}`"
        class="order-row"
      >
        <div>
          <div class="order-row-id">Заказ {{ o.orderNo || `#${o.id.slice(-6)}` }}</div>
          <div class="order-row-date">{{ new Date(o.createdAt).toLocaleString('ru') }}</div>
        </div>
        <StatusBadge :meta="ORDER_STATUS[o.status]" />
        <div class="order-row-total">${{ o.total.amount.toFixed(2) }}</div>
      </NuxtLinkLocale>
    </div>

    <p v-else class="cart-empty">Заказов пока нет.</p>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.orders-list { display: flex; flex-direction: column; gap: 12px; }
.order-row {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  background: var(--color-surface, #fff); border-radius: 20px; padding: 18px 24px; color: inherit;
}
.order-row-id { font-weight: 600; font-size: 17px; }
.order-row-date { font-size: 13px; color: var(--color-muted, rgba(37,39,41,.5)); margin-top: 4px; }
.order-row-total { font-weight: 700; font-size: 18px; min-width: 80px; text-align: right; }
.cart-empty { font-size: 18px; color: var(--color-muted, rgba(37,39,41,.5)); }
</style>
