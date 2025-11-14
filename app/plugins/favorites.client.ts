export default defineNuxtPlugin({
  name: 'user-data',
  dependsOn: ['msw'],
  setup() {
    const auth = useAuthStore()
    const { access } = useAuthTokens()
    const favorites = useFavoritesStore()
    const cart = useCartStore()
    const notifications = useNotificationsStore()
    const mocksOn = useRuntimeConfig().public.useMocks

    const sync = async () => {
      if (mocksOn && access.value) await auth.fetchMe()

      if (auth.isAuthenticated) {
        favorites.load()
        cart.load()
        notifications.load()
      } else {
        favorites.reset()
        cart.reset()
        notifications.reset()
      }
    }

    sync()
    watch(() => auth.isAuthenticated, sync)
  },
})
