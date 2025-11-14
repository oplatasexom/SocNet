import type { Category } from '~/types/domain'

export function useCategoryTitles() {
  const tree = useState<Category[]>('categories:tree', () => [])
  const loading = useState('categories:loading', () => false)

  async function ensureLoaded() {
    if (tree.value.length || loading.value) return
    loading.value = true
    try {
      tree.value = await useCatalogApi().categories()
    } catch {
      tree.value = []
    } finally {
      loading.value = false
    }
  }

  function titleOf(slug?: string): string {
    if (!slug) return ''
    for (const c of tree.value) {
      if (c.slug === slug) return c.title
      const child = c.children?.find((x) => x.slug === slug)
      if (child) return child.title
    }
    return slug
  }

  function pathOf(category?: string, subcategory?: string): string {
    return [titleOf(category), titleOf(subcategory)].filter(Boolean).join(' — ')
  }

  return { tree, ensureLoaded, titleOf, pathOf }
}
