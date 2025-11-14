import type { Cart, Order, PromoValidation } from '~/types/domain'

export const useCartStore = defineStore('cart', () => {
  const auth = useAuthStore()
  const localePath = useLocalePath()

  const cart = ref<Cart | null>(null)

  const items = computed(() => cart.value?.items ?? [])
  const count = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))
  const total = computed(() => cart.value?.total.amount ?? 0)
  const subtotal = computed(() => cart.value?.subtotal.amount ?? 0)
  const discount = computed(() => cart.value?.discount?.amount ?? 0)

  async function load() {
    if (!auth.isAuthenticated) {
      cart.value = null
      return
    }
    try {
      cart.value = await useApi().get<Cart>('/cart').then((r) => r.data)
    } catch {
      cart.value = null
    }
  }

  function reset() {
    cart.value = null
  }

  async function add(productId: string, quantity = 1) {
    if (!auth.isAuthenticated) {
      await navigateTo(localePath('/auth/login'))
      return
    }
    cart.value = await useApi().post<Cart>('/cart/items', { productId, quantity }).then((r) => r.data)
  }

  async function updateQty(itemId: string, quantity: number) {
    cart.value = await useApi()
      .patch<Cart>(`/cart/items/${itemId}`, { quantity })
      .then((r) => r.data)
  }

  async function remove(itemId: string) {
    cart.value = await useApi().delete<Cart>(`/cart/items/${itemId}`).then((r) => r.data)
  }

  async function applyPromo(code: string): Promise<PromoValidation> {
    const promo = await useApi().post<PromoValidation>('/promo/validate', { code }).then((r) => r.data)
    await load()
    return promo
  }

  async function checkout(promoCode?: string): Promise<Order> {
    const order = await useApi().post<Order>('/orders', { promoCode }).then((r) => r.data)
    await load()
    return order
  }

  async function buyNow(input: {
    productId: string
    quantity: number
    promoCode?: string
    paymentMethod?: 'balance' | 'card' | 'crypto'
  }): Promise<Order> {
    return useApi().post<Order>('/orders', input).then((r) => r.data)
  }

  return {
    cart, items, count, total, subtotal, discount,
    load, reset, add, updateQty, remove, applyPromo, checkout, buyNow,
  }
})
