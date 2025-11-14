<script setup lang="ts">
withDefaults(defineProps<{ promo?: boolean }>(), { promo: false })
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
