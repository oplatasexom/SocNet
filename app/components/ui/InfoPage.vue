<script setup lang="ts">

defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <section class="info-page">
    <NuxtLinkLocale to="/" class="info-back">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
      На главную
    </NuxtLinkLocale>

    <h1 class="info-title">{{ title }}</h1>
    <p v-if="subtitle" class="info-subtitle">{{ subtitle }}</p>

    <slot />
  </section>
</template>

<style scoped>
.info-page {
  padding: 8px 0 100px;
}
.info-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 30px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
  transition: color 0.2s ease;
}
.info-back:hover {
  color: var(--color-ink, #252729);
}
.info-title {
  font-size: 40px;
  font-weight: 800;
  color: var(--color-ink, #252729);
  margin-bottom: 14px;
}
.info-subtitle {
  max-width: 820px;
  margin-bottom: 36px;
  font-size: 16px;
  line-height: 1.65;
  color: var(--color-muted, rgba(37, 39, 41, 0.65));
}
</style>
