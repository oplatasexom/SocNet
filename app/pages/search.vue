<script setup lang="ts">
import type { SearchResults } from '~/types/domain'

definePageMeta({ layout: 'buyer' })

const route = useRoute()
const q = computed(() => (route.query.q as string) || '')

const { data: results } = await useAsyncData<SearchResults>(
  'search',
  () => useApi().get<SearchResults>('/search', { params: { q: q.value } }).then((r) => r.data),
  { watch: [q] },
)
</script>

<template>
  <div class="search-page">
    <h1 class="catalog-title">Результаты по запросу «{{ q }}»</h1>

    <!-- Sellers -->
    <template v-if="results?.sellers?.length">
      <h2 class="search-group-title">Продавцы</h2>
      <div class="search-sellers">
        <NuxtLinkLocale
          v-for="s in results.sellers"
          :key="s.id"
          :to="`/seller/${s.id}`"
          class="search-seller"
        >
          <img :src="s.avatarUrl || '/img/profile/avatar.svg'" alt="">
          <div>
            <div class="search-seller-name">
              {{ s.nickname }}
              <span class="seller-online" :class="{ on: s.online }" />
            </div>
            <div class="search-seller-meta">★ {{ s.rating.toFixed(2) }} · продаж: {{ s.salesCount ?? 0 }}</div>
          </div>
        </NuxtLinkLocale>
      </div>
    </template>

    <!-- Products -->
    <template v-if="results?.products?.length">
      <h2 class="search-group-title">Товары</h2>
      <div class="market">
        <div class="market-items">
          <ProductRow v-for="p in results.products" :key="p.id" :product="p" />
        </div>
      </div>
    </template>

    <p v-if="!results?.products?.length && !results?.sellers?.length" class="search-empty">
      По запросу «{{ q }}» ничего не найдено.
    </p>
  </div>
</template>

<style scoped>
.search-group-title { font-size: 22px; font-weight: 700; margin: 26px 0 16px; }
.search-sellers { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; margin-bottom: 20px; }
.search-seller {
  display: flex; align-items: center; gap: 14px; color: inherit;
  background: var(--color-surface, #fff); border-radius: 20px; padding: 16px 20px;
}
.search-seller img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
.search-seller-name { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 17px; }
.seller-online { width: 9px; height: 9px; border-radius: 50%; background: #c4c9d2; }
.seller-online.on { background: #04bd6c; }
.search-seller-meta { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.55)); margin-top: 4px; }
.search-empty { text-align: center; color: var(--color-muted, rgba(37,39,41,.5)); padding: 40px 0; }
</style>
