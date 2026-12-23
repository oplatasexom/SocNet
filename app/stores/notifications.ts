import type { Notification } from '~/types/domain'

export const useNotificationsStore = defineStore('notifications', () => {
  const auth = useAuthStore()

  const items = ref<Notification[]>([])
  const unreadCount = computed(() => items.value.filter((n) => !n.read).length)

  async function load() {
    if (!auth.isAuthenticated) {
      items.value = []
      return
    }
    try {
      items.value = await useApi().get<Notification[]>('/notifications').then((r) => r.data)
    } catch {
      items.value = []
    }
  }

  function reset() {
    items.value = []
  }

  async function markRead(id: string) {
    const n = items.value.find((x) => x.id === id)
    if (!n || n.read) return
    n.read = true
    try {
      await useApi().post(`/notifications/${id}/read`)
    } catch {
      // Keep the optimistic read state if the request fails.
    }
  }

  return { items, unreadCount, load, reset, markRead }
})
