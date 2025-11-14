<script setup lang="ts">
import type { ProductListItem } from '~/types/domain'

defineProps<{ title: string; products: ProductListItem[] }>()
const emit = defineEmits<{ showMore: [] }>()
</script>

<template>
  <div class="market-section">
    <div class="market-title-row">
      <div class="market-title">{{ title }}</div>
      <slot name="header-action" />
    </div>

    <div class="market-items">
      <ProductRow v-for="p in products" :key="p.id" :product="p" />
    </div>

    <div class="show-more-block">
      <button class="btn btn-light show-more" @click="emit('showMore')">Показать ещё</button>
    </div>
  </div>
</template>

<style scoped>
.market-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.market-title-row .market-title {
  margin-bottom: 0;
}
.market-title-row {
  margin-bottom: 40px;
}
.show-more-block {
  display: flex;
  justify-content: center;
  margin: 10px 0 40px;
}
</style>
