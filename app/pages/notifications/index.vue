<script setup lang="ts">
import type { Notification } from '~/types/domain'

definePageMeta({ layout: 'account', middleware: 'role', roles: ['buyer', 'seller'] })

const notifications = useNotificationsStore()
const localePath = useLocalePath()

onMounted(() => notifications.load())

async function open(n: Notification) {
  await notifications.markRead(n.id)
  if (n.link) await navigateTo(localePath(n.link))
}

const ICON: Record<string, string> = {
  order: '📦', chat: '💬', review: '⭐', system: 'ℹ️', promo: '🎁',
}
</script>

<template>
  <div class="main">
    <div class="header"><h1 class="main-title">Центр уведомлений</h1></div>

    <div v-if="notifications.items.length" class="notif-list">
      <button
        v-for="n in notifications.items"
        :key="n.id"
        class="notif-item"
        :class="{ unread: !n.read }"
        @click="open(n)"
      >
        <span class="notif-icon">{{ ICON[n.type] ?? 'ℹ️' }}</span>
        <div class="notif-body">
          <div class="notif-title">{{ n.title }}</div>
          <div v-if="n.body" class="notif-text">{{ n.body }}</div>
          <div class="notif-date">{{ new Date(n.createdAt).toLocaleString('ru') }}</div>
        </div>
        <span v-if="!n.read" class="notif-dot" />
      </button>
    </div>

    <p v-else class="notif-empty">Уведомлений нет.</p>
  </div>
</template>

<style scoped>
.main-title { font-size: 32px; font-weight: 700; }
.notif-list { display: flex; flex-direction: column; gap: 12px; }
.notif-item {
  display: flex; align-items: flex-start; gap: 16px; text-align: left; cursor: pointer; width: 100%;
  background: var(--color-surface, #fff); border-radius: 20px; padding: 18px 22px;
}
.notif-item.unread { border-left: 4px solid #3abcff; }
.notif-icon { font-size: 22px; }
.notif-body { flex: 1; }
.notif-title { font-weight: 700; font-size: 16px; }
.notif-text { font-size: 14px; color: var(--color-muted, rgba(37,39,41,.6)); margin-top: 4px; }
.notif-date { font-size: 12px; color: var(--color-muted, rgba(37,39,41,.45)); margin-top: 6px; }
.notif-dot { width: 10px; height: 10px; border-radius: 50%; background: #3abcff; margin-top: 6px; }
.notif-empty { color: var(--color-muted, rgba(37,39,41,.5)); font-size: 18px; padding: 30px 0; }
</style>
