<script setup lang="ts">
withDefaults(defineProps<{ promo?: boolean }>(), { promo: true })
</script>

<template>
  <div class="page">
    <div class="container">
      <AppHeader />
      <AppSubNav :promo="promo" />
      <slot />
    </div>
    <AppFooter />
    <SupportChat />
  </div>
</template>
