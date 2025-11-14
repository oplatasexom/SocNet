<script setup lang="ts">
// Grid of messenger contact cards, used by contacts + buy-ads pages
defineProps<{ links: { label: string; icon: string; href?: string }[] }>()
</script>

<template>
  <div class="contact-links">
    <a
      v-for="l in links"
      :key="l.label"
      :href="l.href || '#'"
      class="contact-link"
      :target="l.href ? '_blank' : undefined"
      rel="noopener"
    >
      <img class="contact-icon" :src="l.icon" alt="">
      <span class="contact-label">{{ l.label }}</span>
    </a>
  </div>
</template>

<style scoped>
.contact-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  max-width: 720px;
}
.contact-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  border: 1px solid var(--color-line, rgba(37, 39, 41, 0.1));
  border-radius: 18px;
  background: var(--color-surface, #fff);
  color: var(--color-ink, #252729);
  font-size: 17px;
  font-weight: 600;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.contact-link:hover {
  border-color: var(--color-ink, #252729);
  transform: translateY(-2px);
}
.contact-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
}
</style>
