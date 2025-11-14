<script setup lang="ts">
import type { ProductPage, Review, SellerProfile } from '~/types/domain'

definePageMeta({ layout: 'buyer' })

const route = useRoute()
const localePath = useLocalePath()
const id = computed(() => route.params.id as string)
const goBack = useSmartBack('/')

const { data: seller } = await useAsyncData(`seller-${id.value}`, () =>
  useApi().get<SellerProfile>(`/sellers/${id.value}`).then((r) => r.data),
)
const { data: reviews, refresh: refreshReviews } = await useAsyncData(`seller-reviews-${id.value}`, () =>
  useApi().get<{ items: Review[] }>(`/sellers/${id.value}/reviews`).then((r) => r.data.items),
)
const { data: productPage } = await useAsyncData(`seller-products-${id.value}`, () =>
  useApi().get<ProductPage>(`/sellers/${id.value}/products`).then((r) => r.data),
)

const auth = useAuthStore()
const myRating = ref(0)
const myReview = ref('')
const submitting = ref(false)
const showReviewForm = ref(false)

async function submitReview() {
  if (!auth.isAuthenticated) {
    await navigateTo(localePath('/auth/login'))
    return
  }
  if (!myRating.value || !myReview.value.trim() || submitting.value) return
  submitting.value = true
  try {
    await useApi().post(`/sellers/${id.value}/reviews`, {
      rating: myRating.value,
      text: myReview.value.trim(),
    })
    myRating.value = 0
    myReview.value = ''
    showReviewForm.value = false
    await refreshReviews()
  } finally {
    submitting.value = false
  }
}

const tab = ref<'reviews' | 'catalog'>('reviews')
const productQuery = ref('')
const reviewLimit = ref(6)
const visibleReviews = computed(() => (reviews.value ?? []).slice(0, reviewLimit.value))
const hasMoreReviews = computed(() => (reviews.value?.length ?? 0) > reviewLimit.value)

const filteredProducts = computed(() => {
  const term = productQuery.value.trim().toLowerCase()
  const items = productPage.value?.items ?? []
  return term ? items.filter((p) => p.title.toLowerCase().includes(term)) : items
})

const sections = computed(() => {
  const groups = new Map<string, typeof filteredProducts.value>()
  for (const p of filteredProducts.value) {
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

function goToCategory(category: string) {
  navigateTo({ path: localePath('/catalog'), query: category && category !== 'other' ? { category } : {} })
}
</script>

<template>
  <div class="seller-page">
    <button type="button" class="seller-back" @click="goBack">‹ Назад</button>

    <div v-if="seller" class="seller-head">
      <img
        class="seller-head-avatar"
        :src="seller.avatarUrl || '/img/avatars/default.svg'"
        alt=""
        @error="($event.target as HTMLImageElement).src = '/img/avatars/default.svg'"
      >
      <div class="seller-head-name">
        {{ seller.nickname }}
        <span class="seller-online" :class="{ on: seller.online }" />
      </div>
      <div class="seller-head-rating">
        <img v-for="n in 5" :key="n" class="reviews-star" :class="{ active: n <= Math.round(seller.rating) }" src="/img/reviews/star.svg" alt="">
        <span class="seller-rating-num">{{ seller.rating.toFixed(2) }}</span>
      </div>
      <div class="seller-head-meta">
        <span>Среднее время выдачи заказов в ручном режиме:</span> <b>{{ seller.avgDeliveryTime }}</b>
      </div>
      <div class="seller-head-meta">
        <span>Рабочее время:</span> <b>{{ seller.workingHours }}</b>
      </div>
    </div>

    <div class="seller-tabs">
      <button class="seller-tab" :class="{ active: tab === 'reviews' }" @click="tab = 'reviews'">
        Отзывы пользователя
      </button>
      <button class="seller-tab" :class="{ active: tab === 'catalog' }" @click="tab = 'catalog'">
        Каталог товаров
      </button>
    </div>

    <!-- Reviews -->
    <div v-if="tab === 'reviews'" class="seller-reviews-tab">
      <div class="seller-section-head">
        <h2 class="seller-section-title">Отзывы пользователя</h2>
        <button class="seller-leave-review" @click="showReviewForm = !showReviewForm">
          {{ showReviewForm ? 'Отменить' : 'Оставить отзыв' }}
        </button>
      </div>

      <div v-if="showReviewForm" class="seller-review-form">
        <StarRating v-model="myRating" :size="26" />
        <textarea v-model="myReview" class="seller-review-input" placeholder="Ваш отзыв о продавце…" />
        <button class="btn btn-black" :disabled="submitting || !myRating || !myReview.trim()" @click="submitReview">
          {{ submitting ? 'Отправка…' : 'Отправить отзыв' }}
        </button>
      </div>

      <div v-if="visibleReviews.length" class="seller-reviews-grid">
        <SellerReviewCard v-for="r in visibleReviews" :key="r.id" :review="r" />
      </div>
      <p v-else class="seller-empty">Отзывов пока нет.</p>

      <div v-if="hasMoreReviews" class="seller-more">
        <button class="btn btn-light" @click="reviewLimit += 6">Показать ещё</button>
      </div>
    </div>

    <!-- Catalog -->
    <div v-else class="seller-catalog-tab">
      <h2 class="seller-section-title">Каталог товаров пользователя</h2>

      <div class="seller-search">
        <img src="/img/nav/search.svg" alt="">
        <input v-model="productQuery" type="search" placeholder="Поиск товаров">
      </div>

      <div class="market">
        <MarketSection
          v-for="s in sections"
          :key="s.title"
          :title="s.title"
          :products="s.products"
          @show-more="goToCategory(s.category)"
        >
          <template #header-action>
            <button class="seller-sales-btn">Продажи</button>
          </template>
        </MarketSection>
      </div>
      <p v-if="!sections.length" class="seller-empty">Товары не найдены.</p>
    </div>
  </div>
</template>

<style scoped>
.seller-back {
  display: inline-block; font-size: 18px; margin-bottom: 20px;
  color: inherit; background: none; border: none; padding: 0; cursor: pointer;
  font-family: inherit; font-weight: 500;
}
.seller-back:hover { color: var(--color-brand, #3abcff); }

.seller-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  margin-bottom: 28px;
}
.seller-head-avatar { width: 84px; height: 84px; border-radius: 50%; object-fit: cover; margin-bottom: 6px; }
.seller-head-name { display: flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 700; }
.seller-online { width: 10px; height: 10px; border-radius: 50%; background: #c4c9d2; }
.seller-online.on { background: #04bd6c; }
.seller-head-rating { display: flex; align-items: center; gap: 4px; margin: 4px 0 8px; font-weight: 700; }
.seller-head-rating .reviews-star { width: 18px; height: 18px; opacity: .25; }
.seller-head-rating .reviews-star.active { opacity: 1; }
.seller-rating-num { margin-left: 6px; }
.seller-head-meta { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.55)); }
.seller-head-meta b { color: inherit; }

.seller-tabs {
  display: flex;
  justify-content: center;
  gap: 10px;
  width: fit-content;
  background: var(--color-surface-2, #eff2f7);
  padding: 6px;
  border-radius: 999px;
  margin: 0 auto 28px;
}
.seller-tab { padding: 10px 22px; border-radius: 999px; cursor: pointer; font-weight: 600; background: transparent; color: inherit; }
.seller-tab.active { background: var(--color-ink, #252729); color: var(--color-canvas, #fff); }

.seller-section-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 24px;
}
.seller-section-title { text-align: center; font-size: 24px; font-weight: 700; }
.seller-leave-review {
  padding: 8px 18px;
  border: 2px solid var(--color-line, rgba(37,39,41,.16));
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: border-color .2s ease;
}
.seller-leave-review:hover { border-color: var(--color-ink, #252729); }

.seller-reviews-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-bottom: 50px;
  gap: 22px;
}
.seller-more { display: flex; justify-content: center; margin: 30px 0; }

.seller-search {
  display: flex; align-items: center; gap: 12px; max-width: 620px; margin: 0 auto 28px;
  background: var(--color-surface-2, #eff2f7); border-radius: 999px; padding: 0 22px; height: 52px;
}
.seller-search input { flex: 1; background: transparent; border: none; outline: none; color: inherit; font-size: 16px; }
.seller-empty { text-align: center; color: var(--color-muted, rgba(37,39,41,.5)); padding: 30px 0; }

.seller-review-form {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  max-width: 620px; margin: 0 auto 30px;
  background: var(--color-surface, #fff); border-radius: 24px; padding: 26px;
}
.seller-review-input {
  width: 100%; min-height: 90px; resize: vertical; border-radius: 16px; padding: 14px 16px;
  background: var(--color-surface-2, #eff2f7); border: none; outline: none; color: inherit; font-size: 15px;
}
.seller-sales-btn {
  padding: 10px 22px;
  border: none;
  border-radius: 16px;
  background: var(--color-ink, #252729);
  color: var(--color-canvas, #f8faff);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

@media (max-width: 1100px) {
  .seller-reviews-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 720px) {
  .seller-reviews-grid { grid-template-columns: 1fr; }
}
</style>
