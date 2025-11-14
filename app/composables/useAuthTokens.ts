import type { AuthTokens } from '~/types/domain'

const ACCESS_COOKIE = 'socnet-access-token'
const REFRESH_COOKIE = 'socnet-refresh-token'
const MAX_AGE = 60 * 60 * 24 * 30

export function useAuthTokens() {
  const access = useState<string | null>(
    'auth:accessToken',
    () => useCookie<string | null>(ACCESS_COOKIE).value ?? null,
  )
  const refresh = useState<string | null>(
    'auth:refreshToken',
    () => useCookie<string | null>(REFRESH_COOKIE).value ?? null,
  )

  if (import.meta.client) {
    const cookieAccess = readClientCookie(ACCESS_COOKIE)
    if (cookieAccess && access.value !== cookieAccess) {
      access.value = cookieAccess
      refresh.value = readClientCookie(REFRESH_COOKIE)
    }
  }

  function set(tokens: AuthTokens | null) {
    access.value = tokens?.accessToken ?? null
    refresh.value = tokens?.refreshToken ?? null
    writeTokenCookie(ACCESS_COOKIE, access.value)
    writeTokenCookie(REFRESH_COOKIE, refresh.value)
  }

  return { access, refresh, set }
}

function readClientCookie(name: string): string | null {
  if (!import.meta.client) return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function writeTokenCookie(name: string, value: string | null) {
  if (!import.meta.client) return
  document.cookie = value === null
    ? `${name}=; path=/; samesite=lax; max-age=0`
    : `${name}=${encodeURIComponent(value)}; path=/; samesite=lax; max-age=${MAX_AGE}`
}
