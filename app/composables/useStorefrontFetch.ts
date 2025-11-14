export function useStorefrontSsr(): boolean {
  return !useRuntimeConfig().public.useMocks
}
