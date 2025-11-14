<script setup lang="ts">

defineProps<{ title: string }>()
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">{{ title }}</h1></div>
    <div class="ap-card">
      <div class="ap-icon" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
      </div>
      <h2 class="ap-title">Раздел в разработке</h2>
      <p class="ap-text">Этот раздел админ-панели скоро появится.</p>
    </div>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; margin-bottom: 20px; }
.ap-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding: 64px 32px;
  border-radius: 22px;
  background: var(--color-surface, #fff);
}
.ap-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 78px;
  height: 78px;
  border-radius: 50%;
  margin-bottom: 8px;
  background: var(--color-surface-2, #eff2f7);
  color: var(--color-muted, rgba(37, 39, 41, 0.55));
}
.ap-title { font-size: 22px; font-weight: 700; }
.ap-text { color: var(--color-muted, rgba(37, 39, 41, 0.55)); font-size: 15px; }
</style>
