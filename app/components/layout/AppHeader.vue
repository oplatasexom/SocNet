<script setup lang="ts">

const auth = useAuthStore()
const cart = useCartStore()
const notifications = useNotificationsStore()

onMounted(() => {
  if (auth.isAuthenticated && !notifications.items.length) notifications.load()
})
</script>

<template>
  <nav class="nav">
    <div class="nav-logo">
      <NuxtLinkLocale to="/">
        <img class="nav-logo-img" src="/img/nav/logo.png" alt="SocNet" width="56" height="56">
      </NuxtLinkLocale>
    </div>

    <div class="nav-search">
      <SearchSuggest />
    </div>

    <div v-if="auth.isAuthenticated" class="auth-btns">
      <NuxtLinkLocale to="/cart" class="activity-btn hasBadge" aria-label="Корзина">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <span v-if="cart.count" class="activity-badge">{{ cart.count }}</span>
      </NuxtLinkLocale>

      <NuxtLinkLocale to="/notifications" class="activity-btn hasBadge" aria-label="Уведомления">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span v-if="notifications.unreadCount" class="activity-badge activity-badge--danger">{{ notifications.unreadCount }}</span>
      </NuxtLinkLocale>

      <AccountMenu />
    </div>

    <!-- Guest -->
    <NuxtLinkLocale v-else class="btn nav-btn" to="/auth/login">Войти</NuxtLinkLocale>
  </nav>
</template>

<style scoped>

.nav {
  display: flex;
  align-items: center;
  gap: 28px;
  margin: 40px 0;
}
.nav-logo {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
}
.nav-logo-img {
  width: 56px;
  height: 56px;
  display: block;
}
.nav-search {
  flex: 1;
  min-width: 0;
}
.search {
  width: 100%;
  padding: 16px 24px;
  border-radius: 20px;
  background: var(--color-surface-2, #eff2f7);
}
.search-input {
  color: var(--color-ink, #252729);
}
.search-input::placeholder {
  color: var(--color-muted, rgba(37, 39, 41, 0.32));
}

.auth-btns {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}
.activity-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 20px;
  color: var(--color-ink, #252729);
  transition: border-color 0.25s ease, color 0.25s ease;
}
.activity-btn:hover {
  border-color: var(--color-ink, #252729);
}
.hasBadge {
  position: relative;
}
.activity-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: var(--color-brand, #3abcff);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.activity-badge--danger {
  background: #ff3a3a;
}
</style>
