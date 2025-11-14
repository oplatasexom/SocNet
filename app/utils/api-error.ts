import { isAxiosError } from 'axios'
import type { ApiError } from '~/types/domain'

export interface NormalizedError extends ApiError {
  status: number
}

export function normalizeError(err: unknown): NormalizedError {
  if (isAxiosError(err)) {
    const status = err.response?.status ?? 0
    const data = err.response?.data as Partial<ApiError> | undefined
    return {
      status,
      message: data?.message ?? err.message ?? 'Request failed',
      code: data?.code,
      fields: data?.fields,
    }
  }
  if (isNormalizedError(err)) return err
  if (err instanceof Error) return { status: 0, message: err.message }
  return { status: 0, message: 'Unknown error' }
}

export function errorMessage(err: unknown, fallback = 'Что-то пошло не так'): string {
  return normalizeError(err).message || fallback
}

export function errorFields(err: unknown): Record<string, string> {
  return normalizeError(err).fields ?? {}
}

export function isNormalizedError(err: unknown): err is NormalizedError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    'message' in err
  )
}
