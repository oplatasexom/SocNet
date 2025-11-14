import type { ActivePromotion, Category } from '~/types/domain'

export const useSellerStore = defineStore('seller', () => {
  const auth = useAuthStore()

  const promotions = ref<ActivePromotion[]>([])
  const categories = ref<Category[]>([])
  const promotionsLoaded = ref(false)

  const hasPromotions = computed(() => promotions.value.length > 0)
  const expiringSoon = computed(() => promotions.value.filter((p) => p.status === 'expiring_soon'))

  async function loadPromotions(force = false) {
    if (auth.role !== 'seller') {
      promotions.value = []
      return
    }
    if (promotionsLoaded.value && !force) return
    try {
      promotions.value = await useApi().get<ActivePromotion[]>('/seller/promotions').then((r) => r.data)
      promotionsLoaded.value = true
    } catch {
      promotions.value = []
    }
  }

  async function loadCategories() {
    if (auth.role !== 'seller') {
      categories.value = []
      return
    }
    try {
      categories.value = await useApi().get<Category[]>('/seller/categories').then((r) => r.data)
    } catch {
      categories.value = []
    }
  }

  function reset() {
    promotions.value = []
    categories.value = []
    promotionsLoaded.value = false
  }

  return { promotions, categories, hasPromotions, expiringSoon, loadPromotions, loadCategories, reset }
})
