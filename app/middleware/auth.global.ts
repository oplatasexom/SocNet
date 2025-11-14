export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthStore()
  const { access } = useAuthTokens()

  if (access.value && !auth.user) {
    await auth.fetchMe()
  }
})
