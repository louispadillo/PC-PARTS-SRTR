import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import {
  loadAllProducts,
  loadCategories,
  searchProducts,
  type CategoryId,
  type Product,
} from '../data/catalog'

export interface Suggestion {
  product: Product
  categoryLabel: string
}

interface Catalog {
  products: Product[]
  labels: Map<CategoryId, string>
}

/** Live search-as-you-type matches from the whole catalog, loaded on first use. */
export function useSearchSuggestions(query: string, limit: number): Suggestion[] {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const wanted = query.trim() !== ''

  useEffect(() => {
    if (!wanted || catalog) return
    let cancelled = false
    Promise.all([loadAllProducts(), loadCategories()])
      .then(([products, categories]) => {
        if (!cancelled) setCatalog({ products, labels: new Map(categories.map((c) => [c.id, c.label])) })
      })
      .catch((err: unknown) => console.error(err))
    return () => {
      cancelled = true
    }
  }, [wanted, catalog])

  // Keep typing responsive while the (cheap but not free) scan catches up.
  const deferredQuery = useDeferredValue(query)

  return useMemo(() => {
    if (!catalog || deferredQuery.trim() === '') return []
    return searchProducts(catalog.products, deferredQuery)
      .slice(0, limit)
      .map((product) => ({ product, categoryLabel: catalog.labels.get(product.category) ?? '' }))
  }, [catalog, deferredQuery, limit])
}
