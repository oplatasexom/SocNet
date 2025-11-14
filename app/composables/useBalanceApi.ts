import type { BalancePromoResult, Transaction, User } from '~/types/domain'

export function useBalanceApi() {
  const api = useApi()

  return {
    transactions: () => api.get<Transaction[]>('/me/transactions').then((r) => r.data),

    topUp: (amount: number) =>
      api.post<User>('/me/balance/topup', { amount }).then((r) => r.data),

    redeemPromo: (code: string) =>
      api.post<BalancePromoResult>('/me/balance/promo', { code }).then((r) => r.data),
  }
}
