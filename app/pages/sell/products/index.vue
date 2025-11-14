<script setup lang="ts">
import type { Category, ProductPage } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const route = useRoute()
const router = useRouter()
const seller = useSellerStore()

const categorySlug = computed(() => (route.query.category as string) || '')
const subcategorySlug = computed(() => (route.query.subcategory as string) || '')

const { data: tree, refresh: refreshTree } = await useAsyncData(
  'seller-categories',
  () => useApi().get<Category[]>('/seller/categories').then((r) => r.data),
  { server: false, default: () => [] as Category[] },
)

const category = computed(() => tree.value?.find((c) => c.slug === categorySlug.value))
const subcategories = computed(() => category.value?.children ?? [])

const { data: page, refresh: refreshProducts } = await useAsyncData(
  'seller-products',
  () => {
    if (!subcategorySlug.value) return Promise.resolve(null)
    return useApi()
      .get<ProductPage>('/seller/products', {
        params: { category: categorySlug.value, subcategory: subcategorySlug.value, pageSize: 100 },
      })
      .then((r) => r.data)
  },
  { server: false, watch: [categorySlug, subcategorySlug] },
)

function selectCategory(slug: string) {
  const next = slug === categorySlug.value ? {} : { category: slug }
  router.replace({ query: next })
}

function selectSubcategory(slug: string) {
  const next = slug === subcategorySlug.value
    ? { category: categorySlug.value }
    : { category: categorySlug.value, subcategory: slug }
  router.replace({ query: next })
}

async function refreshAll() {
  await Promise.all([refreshTree(), refreshProducts(), seller.loadCategories()])
}

const empty = computed(() => !tree.value?.length)
</script>

<template>
  <div class="main">
    <div class="header">
      <h1 class="main-title">Управление товаром</h1>
      <NuxtLinkLocale to="/sell/products/new" class="add-product">
        Добавить новый товар
        <span class="add-product-plus">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
        </span>
      </NuxtLinkLocale>
    </div>

    <p v-if="empty" class="sell-empty">
      У вас пока нет товаров.
      <NuxtLinkLocale to="/sell/products/new" class="sell-empty-link">Добавьте первый товар</NuxtLinkLocale>.
    </p>

    <template v-else>
      <h2 class="sell-subtitle">Ваши товарные позиции</h2>
      <div class="cat-grid">
        <SellerCategoryCard
          v-for="c in tree"
          :key="c.id"
          :title="c.title"
          :count="c.productCount ?? 0"
          :active="c.slug === categorySlug"
          @click="selectCategory(c.slug)"
        />
      </div>

      <template v-if="category && subcategories.length">
        <h2 class="sell-subtitle">Подкатегории {{ category.title }}</h2>
        <div class="cat-grid">
          <SellerCategoryCard
            v-for="s in subcategories"
            :key="s.id"
            :title="s.title"
            :count="s.productCount ?? 0"
            :active="s.slug === subcategorySlug"
            @click="selectSubcategory(s.slug)"
          />
        </div>
      </template>

      <SellerProductTable
        v-if="subcategorySlug"
        :products="page?.items ?? []"
        class="sell-table"
        @changed="refreshAll"
      />
    </template>
  </div>
</template>

<style scoped>
.header {
  align-items: center;
}
.main-title {
  margin-bottom: 0;
}
.add-product {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 19px;
  font-weight: 600;
  color: var(--color-ink, #252729);
  text-decoration: none;
}
.add-product-plus {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: var(--color-surface, #fff);
  box-shadow: 0 6px 16px rgba(37, 39, 41, 0.08);
  transition: background 0.2s ease, color 0.2s ease;
}
.add-product-plus svg {
  width: 18px;
  height: 18px;
}
.add-product:hover .add-product-plus {
  background: var(--color-ink, #252729);
  color: var(--color-surface, #fff);
}

.sell-subtitle {
  margin: 0 0 18px;
  font-size: 19px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.cat-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-bottom: 34px;
}
.sell-table {
  margin-top: 8px;
}
.sell-empty {
  font-size: 18px;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
}
.sell-empty-link {
  color: var(--color-ink, #252729);
  text-decoration: underline;
}
</style>
