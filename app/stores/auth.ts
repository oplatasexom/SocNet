import type {
  LoginRequest,
  RegisterRequest,
  Role,
  Session,
  TwoFactorRequest,
  User,
} from '~/types/domain'

export type LoginOutcome =
  | { twoFactor: true; challengeId: string }
  | { twoFactor: false }

export const ROLE_HOME: Record<Role, string> = {
  buyer: '/',
  seller: '/sell/products',
  admin: '/admin',
}

export const useAuthStore = defineStore('auth', () => {
  const { access, set: setTokens } = useAuthTokens()
  const useMocks = useRuntimeConfig().public.useMocks
  const user = useState<User | null>('auth:user', () => null)

  const isAuthenticated = computed(() => !!user.value)
  const role = computed<Role | null>(() => user.value?.role ?? null)
  const homePath = computed(() => (role.value ? ROLE_HOME[role.value] : '/'))

  function applySession(session: Session) {
    setTokens(session.tokens)
    user.value = session.user
  }

  async function login(body: LoginRequest): Promise<LoginOutcome> {
    const result = await useAuthApi().login(body)
    if ('twoFactorRequired' in result) {
      return { twoFactor: true, challengeId: result.challengeId }
    }
    applySession(result)
    return { twoFactor: false }
  }

  async function verifyTwoFactor(body: TwoFactorRequest) {
    applySession(await useAuthApi().verifyTwoFactor(body))
  }

  async function register(body: RegisterRequest) {
    applySession(await useAuthApi().register(body))
  }

  async function fetchMe(): Promise<User | null> {
    if (!access.value) {
      user.value = null
      return null
    }
    try {
      user.value = await useAuthApi().me()
      return user.value
    } catch {
      user.value = null
      if (import.meta.client || !useMocks) setTokens(null)
      return null
    }
  }

  async function logout() {
    try {
      await useAuthApi().logout()
    } catch {
      // best-effort, clear locally regardless
    }
    user.value = null
    setTokens(null)
  }

  return {
    user,
    isAuthenticated,
    role,
    homePath,
    applySession,
    login,
    verifyTwoFactor,
    register,
    fetchMe,
    logout,
  }
})
