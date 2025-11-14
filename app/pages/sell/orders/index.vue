<script setup lang="ts">
definePageMeta({ layout: 'account', middleware: 'role', roles: ['seller'] })

const localePath = useLocalePath()
await navigateTo(localePath('/sell/orders/active'), { replace: true })
</script>

<template>
  <div class="main" />
</template>
