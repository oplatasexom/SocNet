<script setup lang="ts">
import type { ProductListItem } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const favorites = useFavoritesStore()

const { data: items, refresh } = await useAsyncData(
  'favorites-list',
  () => useApi().get<ProductListItem[]>('/favorites').then((r) => r.data),
  { server: false },
)

watch(() => favorites.ids.slice(), () => refresh())
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Избранное</h1></div>

    <div v-if="items && items.length" class="market">
      <div class="market-marking">
        <div class="marking-item">Цена</div>
        <div class="marking-item">Кол-во</div>
        <div class="marking-item">Продажи</div>
      </div>
      <div class="market-items">
        <ProductRow v-for="p in items" :key="p.id" :product="p" />
      </div>
    </div>

    <p v-else class="favorites-empty">В избранном пока пусто. Нажмите на звёздочку на карточке товара.</p>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; margin-bottom: 20px; }
.favorites-empty {
  font-size: 18px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  padding: 20px 0 80px;
}
</style>
