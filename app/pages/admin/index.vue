<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'role', roles: ['admin'] })
const localePath = useLocalePath()
await navigateTo(localePath('/admin/chats'), { replace: true })
</script>

<template>
  <div />
</template>
