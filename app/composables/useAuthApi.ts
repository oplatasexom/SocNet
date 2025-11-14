import type {
  LoginRequest,
  LoginResult,
  RegisterRequest,
  Session,
  TwoFactorRequest,
  User,
} from '~/types/domain'

export function useAuthApi() {
  const api = useApi()

  return {
    login: (body: LoginRequest) =>
      api.post<LoginResult>('/auth/login', body).then((r) => r.data),

    verifyTwoFactor: (body: TwoFactorRequest) =>
      api.post<Session>('/auth/2fa/verify', body).then((r) => r.data),

    register: (body: RegisterRequest) =>
      api.post<Session>('/auth/register', body).then((r) => r.data),

    me: () => api.get<User>('/auth/me').then((r) => r.data),

    logout: () => api.post('/auth/logout').then(() => undefined),

    requestPasswordReset: (email: string) =>
      api.post('/auth/password/reset-request', { email }).then(() => undefined),

    confirmPasswordReset: (token: string, password: string) =>
      api.post('/auth/password/reset-confirm', { token, password }).then(() => undefined),
  }
}
