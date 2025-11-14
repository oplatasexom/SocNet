<script setup lang="ts">

definePageMeta({ layout: 'admin', middleware: 'role', roles: ['admin'] })

const route = useRoute()

const TITLES: Record<string, string> = {
  'sellers/disputes': 'Споры',
  'sellers/payouts': 'Заявки на вывод средств',
  buyers: 'Работа с покупателями',
  suspicious: 'Подозрительные сообщения',
  moderators: 'Работа с модераторами',
  'shop-settings': 'Настройки магазина',
  security: 'Безопасность',
  notifications: 'Центр уведомлений',
  settings: 'Настройки профиля',
}

const key = computed(() => {
  const path = route.params.path
  return Array.isArray(path) ? path.join('/') : String(path ?? '')
})
const title = computed(() => TITLES[key.value] ?? 'Админ-панель')
</script>

<template>
  <AdminPlaceholder :title="title" />
</template>
