export const DEFAULT_COMMISSION_PERCENT = 24

export const round2 = (n: number) => Math.round(n * 100) / 100

export function toShopPrice(sellerPrice: number, commissionPercent = DEFAULT_COMMISSION_PERCENT): number {
  const rate = 1 - commissionPercent / 100
  if (rate <= 0) return 0
  return round2(sellerPrice / rate)
}

export function toSellerPrice(shopPrice: number, commissionPercent = DEFAULT_COMMISSION_PERCENT): number {
  return round2(shopPrice * (1 - commissionPercent / 100))
}

export function commissionOf(shopPrice: number, commissionPercent = DEFAULT_COMMISSION_PERCENT): number {
  return round2(shopPrice - toSellerPrice(shopPrice, commissionPercent))
}
