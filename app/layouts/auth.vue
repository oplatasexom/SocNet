<script setup lang="ts">

const { toggle, isDark } = useTheme()
const { locale, setLocale } = useI18n()

function switchLang() {
  setLocale(locale.value === 'ru' ? 'en' : 'ru')
}
</script>

<template>
  <div class="page auth-page">
    <div class="auth-topbar">
      <NuxtLinkLocale to="/">
        <img class="nav-logo-img" src="/img/nav/logo.png" alt="logo">
      </NuxtLinkLocale>

      <div class="auth-topbar-actions">
        <button
          class="lang-toggle"
          :aria-label="`Сменить язык (${locale === 'en' ? 'RU' : 'EN'})`"
          @click="switchLang"
        >
          <img class="lang-toggle-flag" :src="locale === 'en' ? '/img/support/eng.svg' : '/img/support/RU.png'" alt="">
          <span class="lang-toggle-code">{{ (locale === 'en' ? 'en' : 'ru').toUpperCase() }}</span>
        </button>
        <button class="theme-toggle" :aria-label="isDark ? 'Светлая тема' : 'Тёмная тема'" @click="toggle">
          <IconTheme :dark="isDark" />
        </button>
      </div>
    </div>

    <div class="auth-center">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.auth-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 60px;
  max-width: 1750px;
  margin: 0 auto;
  width: 100%;
}
.auth-topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.lang-toggle,
.theme-toggle {
  height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-line, rgba(37, 39, 41, 0.14));
  border-radius: 18px;
  background: var(--color-surface, #fff);
  color: var(--color-ink, #252729);
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.lang-toggle {
  gap: 10px;
  padding: 0 18px;
}
.theme-toggle {
  width: 52px;
}
.lang-toggle:hover,
.theme-toggle:hover {
  border-color: var(--color-ink, #252729);
}
.lang-toggle-flag {
  width: 26px;
  height: 18px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}
.lang-toggle-code {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.auth-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px 80px;
}
</style>
