<script setup lang="ts">

defineProps<{ items: { q: string; a: string }[] }>()

const open = ref<number | null>(0)
function toggle(i: number) {
  open.value = open.value === i ? null : i
}
</script>

<template>
  <div class="acc">
    <div v-for="(it, i) in items" :key="i" class="acc-item" :class="{ 'is-open': open === i }">
      <button type="button" class="acc-head" :aria-expanded="open === i" @click="toggle(i)">
        <span class="acc-q">{{ it.q }}</span>
        <span class="acc-chev" :class="{ 'is-open': open === i }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </button>
      <div v-if="open === i" class="acc-body">{{ it.a }}</div>
    </div>
  </div>
</template>

<style scoped>
.acc {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 920px;
}
.acc-item {
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
  border-radius: 20px;
  background: var(--color-surface, #fff);
  overflow: hidden;
  transition: border-color 0.2s ease;
}
.acc-item.is-open {
  border-color: var(--color-ink, #252729);
}
.acc-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 22px 26px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--color-ink, #252729);
}
.acc-q {
  font-size: 18px;
  font-weight: 600;
}
.acc-chev {
  display: inline-flex;
  flex-shrink: 0;
  color: var(--color-muted, rgba(37, 39, 41, 0.5));
  transition: transform 0.25s ease;
}
.acc-chev.is-open {
  transform: rotate(180deg);
  color: var(--color-ink, #252729);
}
.acc-body {
  padding: 0 26px 24px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--color-muted, rgba(37, 39, 41, 0.7));
}
</style>
