<script setup lang="ts">

defineProps<{ title: string; count: number; active?: boolean }>()

const plural = (n: number) => `${n} ${useProductPlural(n)}`
</script>

<template>
  <button type="button" class="cat-card" :class="{ active }">
    <span class="cat-card-title">{{ title }}</span>
    <span class="cat-card-count">{{ plural(count) }}</span>
  </button>
</template>

<style scoped>
.cat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 150px;
  padding: 26px 34px;
  border: none;
  border-radius: 24px;
  background: var(--color-surface, #fff);
  box-shadow: 0 8px 24px rgba(37, 39, 41, 0.06);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}
.cat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(37, 39, 41, 0.12);
}
.cat-card.active {
  background: var(--color-surface-2, #eff2f7);
  box-shadow: none;
}
.cat-card-title {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--color-ink, #252729);
}
.cat-card-count {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-muted, rgba(37, 39, 41, 0.4));
}
</style>
