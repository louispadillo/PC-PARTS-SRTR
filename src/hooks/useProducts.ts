import { useEffect, useMemo, useState } from 'react'
import {
  filterProducts,
  loadAllProducts,
  loadCategory,
  loadFeatured,
  searchProducts,
  sortProducts,
  type CategoryId,
  type Product,
  type ProductFilters,
  type SortOrder,
} from '../data/catalog'

export interface ProductQuery {
  category: CategoryId | null
  search: string
  sort?: SortOrder
  filters?: ProductFilters
}

type Result =
  | { key: string; status: 'ready'; products: Product[] }
  | { key: string; status: 'error'; error: string }

function loadSource(category: CategoryId | null, search: string): Promise<Product[]> {
  if (category) return loadCategory(category)
  // Search covers the whole catalog; the plain home page shows the featured mix.
  return search ? loadAllProducts() : loadFeatured()
}

/** Products for the current category + search, with optional sort and filters. */
export function useProducts({ category, search, sort = 'relevance', filters }: ProductQuery) {
  const sourceKey = `${category ?? ''}|${search ? 'all' : 'featured'}`
  const [source, setSource] = useState<Result | null>(null)

  useEffect(() => {
    let cancelled = false
    loadSource(category, search)
      .then((products) => {
        if (!cancelled) setSource({ key: sourceKey, status: 'ready', products })
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setSource({ key: sourceKey, status: 'error', error: err instanceof Error ? err.message : String(err) })
      })
    return () => {
      cancelled = true
    }
  }, [category, search, sourceKey])

  const current = source?.key === sourceKey ? source : null
  const products = useMemo(() => {
    if (current?.status !== 'ready') return []
    let list = searchProducts(current.products, search)
    if (filters) list = filterProducts(list, filters)
    return sortProducts(list, sort)
  }, [current, search, filters, sort])

  if (!current) return { status: 'loading' as const, products }
  if (current.status === 'error') return { status: 'error' as const, products, error: current.error }
  return { status: 'ready' as const, products }
}
