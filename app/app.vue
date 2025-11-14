<script setup lang="ts">
// Apply the persisted theme to <html data-theme> globally (SSR-safe, no flash).
useTheme()

// i18n SEO: sets <html lang/dir>, hreflang alternates and canonical for each locale.
const localeHead = useLocaleHead()
useHead(localeHead)
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <!-- Mounted once so every balance trigger drives the same dialogs. -->
  <BalanceModals />
  <!-- Mounted once so every chat photo opens the same fullscreen viewer. -->
  <ImageLightbox />
</template>
