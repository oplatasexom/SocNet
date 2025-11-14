import type { Role } from '~/types/domain'

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  const localePath = useLocalePath()
  const roles = to.meta.roles as Role[] | undefined

  if (!auth.isAuthenticated) {
    return navigateTo({
      path: localePath('/auth/login'),
      query: { redirect: to.fullPath },
    })
  }

  if (roles && auth.role && !roles.includes(auth.role)) {
    return navigateTo(localePath(auth.homePath))
  }
})
