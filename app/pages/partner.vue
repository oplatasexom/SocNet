<script setup lang="ts">

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer'] })
useHead({ title: 'SocNet | Партнёрская программа' })
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Партнёрская программа</h1></div>

    <div class="partner-soon">
      <div class="partner-soon-badge">🚀</div>
      <h2 class="partner-soon-title">Скоро</h2>
      <p class="partner-soon-text">
        Партнёрская программа в разработке. Приглашайте друзей по реферальной ссылке
        и получайте бонусы на баланс — запуск совсем скоро.
      </p>
    </div>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.partner-soon {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 70px 30px;
  background: var(--color-surface, #fff);
  border-radius: 24px;
}
.partner-soon-badge { font-size: 46px; }
.partner-soon-title { font-size: 26px; font-weight: 800; color: var(--color-ink, #252729); }
.partner-soon-text {
  max-width: 460px;
  font-size: 16px;
  line-height: 1.6;
  color: var(--color-muted, rgba(37, 39, 41, 0.6));
}
</style>
