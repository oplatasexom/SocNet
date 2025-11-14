export function useSmartBack(fallback = '/') {
  const router = useRouter()
  const localePath = useLocalePath()
  return () => {
    if (import.meta.client && window.history.state?.back) {
      router.back()
    } else {
      navigateTo(localePath(fallback))
    }
  }
}
