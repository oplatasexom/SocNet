import type {
  Category,
  ProductDetail,
  ProductPage,
  SearchResults,
} from '~/types/domain'

export function useCatalogApi() {
  const api = useApi()

  return {
    categories: () => api.get<Category[]>('/categories').then((r) => r.data),

    products: (params?: Record<string, unknown>) =>
      api.get<ProductPage>('/catalog', { params }).then((r) => r.data),

    search: (params: Record<string, unknown>) =>
      api.get<SearchResults>('/search', { params }).then((r) => r.data),

    product: (id: string) =>
      api.get<ProductDetail>(`/products/${id}`).then((r) => r.data),
  }
}
