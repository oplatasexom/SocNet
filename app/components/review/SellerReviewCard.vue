<script setup lang="ts">
import type { Review } from '~/types/domain'

defineProps<{ review: Review }>()

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('ru')
}
</script>

<template>
  <div class="seller-review">
    <div class="seller-review-head">
      <img class="seller-review-avatar" :src="review.author.avatarUrl || '/img/reviews/avatar.svg'" alt="">
      <div class="seller-review-name">{{ review.author.nickname }}</div>
    </div>

    <div v-if="review.productTitle" class="seller-review-bought">
      Купил: <a href="#" @click.prevent>{{ review.productTitle }}</a>
    </div>
    <div class="seller-review-date">{{ fmtDate(review.createdAt) }}</div>

    <div class="seller-review-stars">
      <img
        v-for="n in 5"
        :key="n"
        class="reviews-star"
        :class="{ active: n <= review.rating }"
        src="/img/reviews/star.svg"
        alt=""
      >
    </div>

    <p class="seller-review-text">{{ review.text }}</p>
  </div>
</template>

<style scoped>
.seller-review {
  background: var(--color-surface, #fff);
  border-radius: 24px;
  padding: 22px 24px;
}
.seller-review-head { display: flex; align-items: center; gap: 12px; }
.seller-review-avatar { width: 40px; height: 40px; border-radius: 50%; }
.seller-review-name { font-weight: 700; font-size: 16px; }
.seller-review-bought { margin-top: 14px; font-size: 14px; color: var(--color-muted, rgba(37,39,41,.55)); }
.seller-review-bought a { color: #3abcff; text-decoration: underline; }
.seller-review-date { font-size: 13px; color: #3abcff; margin-top: 4px; }
.seller-review-stars { display: flex; gap: 3px; margin: 12px 0; }
.seller-review-stars .reviews-star { width: 18px; height: 18px; opacity: .25; }
.seller-review-stars .reviews-star.active { opacity: 1; }
.seller-review-text { font-size: 14px; line-height: 1.5; color: var(--color-muted, rgba(37,39,41,.7)); }
</style>
