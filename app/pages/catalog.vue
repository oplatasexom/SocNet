<script setup lang="ts">
import type { ProductListItem, ProductPage } from '~/types/domain'
import { emptyFilters, filtersToQuery as baseFiltersToQuery, type MarketFilterValues } from '~/utils/market-filters'

definePageMeta({ layout: 'buyer' })

const route = useRoute()
const router = useRouter()
const { isDark } = useTheme()
const lightVar = computed(() => (isDark.value ? '' : 'light'))

function filtersFromQuery(): MarketFilterValues {
  const q = route.query
  const f = emptyFilters()
  if (q.category) f.category = String(q.category)
  if (q.subcategory) f.subcategory = String(q.subcategory)
  if (q.minPrice) f.minPrice = Number(q.minPrice)
  if (q.maxPrice) f.maxPrice = Number(q.maxPrice)
  if (q.minQuantity) f.minQuantity = Number(q.minQuantity)
  if (q.seller) f.seller = String(q.seller)
  if (q.minRating) f.minRating = Number(q.minRating)
  if (q.maxDefectRate) f.maxDefectRate = Number(q.maxDefectRate)
  return f
}
const filters = ref<MarketFilterValues>(filtersFromQuery())
const sort = ref<string>((route.query.sort as string) || '')

function filtersToQuery(f: MarketFilterValues) {
  return {
    ...baseFiltersToQuery(f),
    ...(sort.value && { sort: sort.value }),
  }
}

const { data: page, refresh } = await useAsyncData<ProductPage>(
  'catalog-page',
  () =>
    useApi()
      .get<ProductPage>('/catalog', { params: { ...filtersToQuery(filters.value), pageSize: 50 } })
      .then((r) => r.data),
  { server: useStorefrontSsr() },
)

const filtersOpen = ref(false)
const sortOpen = ref(false)
const filtersRoot = ref<HTMLElement | null>(null)
const sortRoot = ref<HTMLElement | null>(null)
onClickOutside(filtersRoot, () => (filtersOpen.value = false))
onClickOutside(sortRoot, () => (sortOpen.value = false))

async function apply() {
  filtersOpen.value = false
  await router.replace({ query: filtersToQuery(filters.value) })
  await refresh()
}
async function resetFilters() {
  filters.value = emptyFilters()
  sort.value = ''
  await apply()
}

const sortLabels: Record<string, string> = {
  price_asc: 'возрастанию цены',
  price_desc: 'убыванию цены',
  rating: 'по убыванию покупок',
}
async function chooseSort(v: string) {
  sort.value = v
  sortOpen.value = false
  await apply()
}

const sections = computed(() => {
  const groups = new Map<string, ProductListItem[]>()
  for (const p of page.value?.items ?? []) {
    const key = p.category ?? 'other'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(p)
  }
  return [...groups.entries()].map(([cat, list]) => ({
    category: cat,
    title: `${cat.charAt(0).toUpperCase()}${cat.slice(1)} - Аккаунты`,
    products: list,
  }))
})

function goToCategory(category: string) {
  filters.value.category = category && category !== 'other' ? category : ''
  apply()
}
</script>

<template>
  <div class="catalog-page">
    <h1 class="catalog-title">Каталог товаров</h1>

    <div class="catalog-content">
      <div class="catalog-btns">
        <div ref="filtersRoot" class="dropdown">
          <button class="btn btn-black btn-dropdown filter" :class="{ active: filtersOpen }" @click="filtersOpen = !filtersOpen">
            <div class="catalog-button-text">Фильтры</div>
            <img class="arrowDown" src="/img/support/arrowDown.svg" alt="">
          </button>

          <div class="filters-panel" :class="[{ show: filtersOpen }, lightVar]">
            <MarketFilters v-model="filters" @apply="apply" @reset="resetFilters" />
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
            <li class="select-item sorting-item" @click="chooseSort('price_asc')">возрастанию цены</li>
            <li class="select-item sorting-item" @click="chooseSort('price_desc')">убыванию цены</li>
            <li class="select-item sorting-item" @click="chooseSort('rating')">по убыванию покупок</li>
          </ul>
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

    <p v-if="!sections.length" class="catalog-empty">Ничего не найдено. Измените фильтры.</p>
  </div>
</template>

<style scoped>
.catalog-title { margin: 10px 0 40px; }
.catalog-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
}
.catalog-btns { display: flex; height: fit-content; }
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
.filters-panel.show { display: block; }
.catalog-empty { text-align: center; color: var(--color-muted, rgba(37, 39, 41, 0.5)); padding: 40px 0; }
</style>
