<script setup lang="ts">
definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })
const localePath = useLocalePath()
await navigateTo(localePath('/chats-history/sellers'), { replace: true })
</script>

<template>
  <div />
</template>
