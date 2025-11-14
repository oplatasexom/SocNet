<script setup lang="ts">
import type { ProductListItem } from '~/types/domain'
import { emptyFilters, filtersToQuery, type MarketFilterValues } from '~/utils/market-filters'

const localePath = useLocalePath()
const { data: productPage } = await useAsyncData(
  'home-products',
  () => useCatalogApi().products({ pageSize: 50 }),
  { server: useStorefrontSsr() },
)

const filtersOpen = ref(false)
const sortOpen = ref(false)
const filtersRoot = ref<HTMLElement | null>(null)
const sortRoot = ref<HTMLElement | null>(null)
onClickOutside(filtersRoot, () => (filtersOpen.value = false))
onClickOutside(sortRoot, () => (sortOpen.value = false))

const { isDark } = useTheme()
const lightVar = computed(() => (isDark.value ? '' : 'light'))

const filters = ref<MarketFilterValues>(emptyFilters())
function applyFilters() {
  filtersOpen.value = false
  navigateTo({ path: localePath('/catalog'), query: filtersToQuery(filters.value) })
}

const sort = ref<string>('')
const sortLabels: Record<string, string> = {
  priceUp: 'возрастанию цены',
  priceDown: 'убыванию цены',
  buyDown: 'по убыванию покупок',
  travel: 'названию (A-Z)',
}

const sorted = computed<ProductListItem[]>(() => {
  const items = [...(productPage.value?.items ?? [])]
  switch (sort.value) {
    case 'priceUp': return items.sort((a, b) => a.price.amount - b.price.amount)
    case 'priceDown': return items.sort((a, b) => b.price.amount - a.price.amount)
    case 'buyDown': return items.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0))
    case 'travel': return items.sort((a, b) => a.title.localeCompare(b.title))
    default: return items
  }
})

const sections = computed(() => {
  const groups = new Map<string, ProductListItem[]>()
  for (const p of sorted.value) {
    const key = p.category ?? 'other'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(p)
  }
  return [...groups.entries()].map(([cat, products]) => ({
    category: cat,
    title: `${cat.charAt(0).toUpperCase()}${cat.slice(1)} - Аккаунты`,
    products,
  }))
})

function chooseSort(v: string) {
  sort.value = v
  sortOpen.value = false
}

function goToCategory(category: string) {
  navigateTo({ path: localePath('/catalog'), query: category && category !== 'other' ? { category } : {} })
}
</script>

<template>
  <div>
    <div class="catalog">
      <h1 class="catalog-title">Каталог товаров</h1>

      <div class="catalog-content">
        <div class="catalog-btns">
          <div ref="filtersRoot" class="dropdown">
            <button class="btn btn-black btn-dropdown filter" :class="{ active: filtersOpen }" @click="filtersOpen = !filtersOpen">
              <div class="catalog-button-text">Фильтры</div>
              <img class="arrowDown" src="/img/support/arrowDown.svg" alt="">
            </button>

            <div class="filters-panel" :class="[{ show: filtersOpen }, lightVar]">
              <MarketFilters v-model="filters" @apply="applyFilters" @reset="() => {}" />
            </div>
          </div>
        </div>

        <div class="catalog-sorting">
          <h1 class="sorting-title">Сортировка по</h1>

          <div ref="sortRoot" class="dropdown">
            <button class="select-button btn-dropdown" :class="{ active: sortOpen }" @click="sortOpen = !sortOpen">
              <div class="setect-button-content">
                <div class="select-button-text">{{ sort ? sortLabels[sort] : 'Выбрать сортировку' }}</div>
                <div class="select-button-arrow">
                  <img class="arrowDown r10" src="/img/support/arrowDownBlack.svg" alt="">
                </div>
              </div>
            </button>

            <ul class="select-list catalog-list sorting-list" :class="[{ show: sortOpen }, lightVar]">
              <li class="select-item sorting-item" @click="chooseSort('priceUp')">возрастанию цены</li>
              <li class="select-item sorting-item" @click="chooseSort('priceDown')">убыванию цены</li>
              <li class="select-item sorting-item" @click="chooseSort('buyDown')">по убыванию покупок</li>
              <li class="select-item sorting-item" @click="chooseSort('travel')">названию товара (A-Z)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="market">
      <div class="market-marking">
        <div class="marking-item">Цена</div>
        <div class="marking-item">Кол-во</div>
        <div class="marking-item">Продажи</div>
      </div>

      <MarketSection
        v-for="s in sections"
        :key="s.title"
        :title="s.title"
        :products="s.products"
        @show-more="goToCategory(s.category)"
      />
    </div>

    <CategoriesGrid />

    <ServiceReviews />
  </div>
</template>

<style scoped>
.filters-panel {
  position: absolute;
  left: 0;
  top: calc(100% + 14px);
  z-index: 1000;
  display: none;
  width: min(1040px, 88vw);
  padding: 40px;
  border-radius: 32px;
  background: var(--color-surface, #f8faff);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.08));
}
.filters-panel.show {
  display: block;
}
</style>
