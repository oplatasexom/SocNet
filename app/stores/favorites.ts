import type { FavoriteIds } from '~/types/domain'

export const useFavoritesStore = defineStore('favorites', () => {
  const auth = useAuthStore()
  const localePath = useLocalePath()

  const ids = ref<string[]>([])
  const count = computed(() => ids.value.length)

  function has(id: string) {
    return ids.value.includes(id)
  }

  async function load() {
    if (!auth.isAuthenticated) {
      ids.value = []
      return
    }
    try {
      const res = await useApi().get<FavoriteIds>('/favorites/ids')
      ids.value = res.data.ids
    } catch {
      ids.value = []
    }
  }

  function reset() {
    ids.value = []
  }

  async function toggle(id: string) {
    if (!auth.isAuthenticated) {
      await navigateTo(localePath('/auth/login'))
      return
    }
    const api = useApi()
    const wasFav = has(id)
    ids.value = wasFav ? ids.value.filter((x) => x !== id) : [...ids.value, id]
    try {
      const res = wasFav
        ? await api.delete<FavoriteIds>(`/favorites/${id}`)
        : await api.post<FavoriteIds>('/favorites', { productId: id })
      ids.value = res.data.ids
    } catch {
      // revert on failure
      ids.value = wasFav ? [...ids.value, id] : ids.value.filter((x) => x !== id)
    }
  }

  return { ids, count, has, load, reset, toggle }
})
