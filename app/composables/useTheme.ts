export type ThemeName = 'light' | 'dark'

const THEME_COOKIE = 'socnet-theme'

export function useTheme() {
  const cookie = useCookie<ThemeName>(THEME_COOKIE, {
    default: () => 'light',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
  })

  const theme = useState<ThemeName>('ui:theme', () => cookie.value ?? 'light')

  useHead({
    htmlAttrs: {
      'data-theme': theme,
    },
  })

  function setTheme(next: ThemeName) {
    theme.value = next
    cookie.value = next
  }

  function toggle() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  const isDark = computed(() => theme.value === 'dark')

  return { theme, isDark, setTheme, toggle }
}
