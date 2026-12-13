/**
 * Loads the products for the current category and search, with optional
 * sorting and filters. Search and sorting cover the whole catalog, so "Lowest
 * Price" really is the lowest; the plain home page shows the featured mix.
 */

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

function loadSource(
  category: CategoryId | null,
  wholeCatalog: boolean,
): Promise<Product[]> {
  if (category) return loadCategory(category)
  return wholeCatalog ? loadAllProducts() : loadFeatured()
}

export function useProducts({ category, search, sort = 'relevance', filters }: ProductQuery) {
  const wholeCatalog = search !== '' || sort !== 'relevance'
  const sourceKey = `${category ?? ''}|${wholeCatalog ? 'all' : 'featured'}`
  const [source, setSource] = useState<Result | null>(null)

  useEffect(() => {
    let cancelled = false
    loadSource(category, wholeCatalog)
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
  }, [category, wholeCatalog, sourceKey])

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
