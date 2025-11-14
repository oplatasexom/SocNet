import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type { AuthTokens } from '~/types/domain'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  const baseURL = import.meta.server
    ? new URL(apiBase, useRequestURL().origin).toString()
    : apiBase

  const { access, refresh, set } = useAuthTokens()

  const api: AxiosInstance = axios.create({
    baseURL,
    headers: { Accept: 'application/json' },
  })
  
  const bare: AxiosInstance = axios.create({ baseURL, headers: { Accept: 'application/json' } })

  api.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
    if (access.value) cfg.headers.set('Authorization', `Bearer ${access.value}`)
    return cfg
  })

  let refreshing: Promise<string | null> | null = null

  async function refreshTokens(): Promise<string | null> {
    if (!refresh.value) return null
    try {
      const { data } = await bare.post<AuthTokens>('/auth/refresh', {
        refreshToken: refresh.value,
      })
      set(data)
      return data.accessToken
    } catch {
      set(null)
      return null
    }
  }

  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as
        | (InternalAxiosRequestConfig & { _retry?: boolean })
        | undefined

      if (error.response?.status === 401 && original && !original._retry && refresh.value) {
        original._retry = true
        refreshing ??= refreshTokens()
        const token = await refreshing
        refreshing = null
        if (token) {
          original.headers.set('Authorization', `Bearer ${token}`)
          return api.request(original)
        }
      }

      return Promise.reject(normalizeError(error))
    },
  )

  return { provide: { api } }
})
