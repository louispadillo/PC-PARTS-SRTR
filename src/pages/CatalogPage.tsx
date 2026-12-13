/**
 * Home page: category bar plus the product grid, two rows of five cards at a
 * time. The search and category live in the URL.
 */

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CategoryBar } from '../components/CategoryBar'
import { ProductGrid } from '../components/ProductGrid'
import {
  CATEGORY_LABELS,
  loadCategories,
  parseSort,
  type Category,
  type CategoryId,
  type SortOrder,
} from '../data/catalog'
import { useProducts } from '../hooks/useProducts'
import styles from './CatalogPage.module.css'

const PAGE_SIZE = 10

function parseCategory(value: string | null): CategoryId | null {
  return value && value in CATEGORY_LABELS ? (value as CategoryId) : null
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const category = parseCategory(params.get('category'))
  const sort = parseSort(params.get('sort'))
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    loadCategories()
      .then(setCategories)
      .catch((err: unknown) => console.error(err))
  }, [])

  function selectCategory(id: CategoryId | null) {
    const next = new URLSearchParams(params)
    if (id) next.set('category', id)
    else next.delete('category')
    setParams(next)
  }

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">SRTR PC parts</h1>
      <CategoryBar categories={categories} selected={category} onSelect={selectCategory} />
      <Results
        key={`${category ?? ''}|${search}|${sort}`}
        category={category}
        search={search}
        sort={sort}
      />
    </div>
  )
}

interface ResultsProps {
  category: CategoryId | null
  search: string
  sort: SortOrder
}

function Results({ category, search, sort }: ResultsProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const { status, products } = useProducts({ category, search, sort })

  return (
    <>
      {status === 'loading' && <p className={styles.status}>Loading products…</p>}
      {status === 'error' && (
        <p className={styles.status} role="alert">
          Products could not be loaded. Please refresh the page.
        </p>
      )}
      {status === 'ready' && products.length === 0 && (
        <p className={styles.status}>No results{search ? ` for “${search}”` : ''}.</p>
      )}
      <ProductGrid
        products={products}
        visibleCount={visibleCount}
        onShowMore={() => setVisibleCount((n) => n + PAGE_SIZE)}
      />
    </>
  )
}
