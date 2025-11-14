export interface MarketFilterValues {
  category: string
  subcategory: string
  minPrice: number
  maxPrice: number
  minQuantity: number
  seller: string
  minRating: number
  maxDefectRate: number
}

export const PRICE_MAX = 1000
export const QTY_MAX = 1000
export const RATING_MAX = 5
export const DEFECT_MAX = 100

export function emptyFilters(): MarketFilterValues {
  return {
    category: '', subcategory: '', minPrice: 0, maxPrice: PRICE_MAX,
    minQuantity: 0, seller: '', minRating: 0, maxDefectRate: DEFECT_MAX,
  }
}

export function filtersToQuery(f: MarketFilterValues): Record<string, string> {
  return {
    ...(f.category && { category: f.category }),
    ...(f.subcategory && { subcategory: f.subcategory }),
    ...(f.minPrice > 0 && { minPrice: String(f.minPrice) }),
    ...(f.maxPrice < PRICE_MAX && { maxPrice: String(f.maxPrice) }),
    ...(f.minQuantity > 0 && { minQuantity: String(f.minQuantity) }),
    ...(f.seller && { seller: f.seller }),
    ...(f.minRating > 0 && { minRating: String(f.minRating) }),
    ...(f.maxDefectRate < DEFECT_MAX && { maxDefectRate: String(f.maxDefectRate) }),
  }
}
