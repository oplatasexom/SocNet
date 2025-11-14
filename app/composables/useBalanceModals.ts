export function useBalanceModals() {
  const topUpOpen = useState('balance:topup', () => false)
  const promoOpen = useState('balance:promo', () => false)
  const txOpen = useState('balance:tx', () => false)

  return {
    topUpOpen,
    promoOpen,
    txOpen,
    openTopUp: () => (topUpOpen.value = true),
    openPromo: () => (promoOpen.value = true),
    openTransactions: () => (txOpen.value = true),
  }
}
