import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CategoryBar } from '../components/CategoryBar'
import { ProductGrid } from '../components/ProductGrid'
import { CATEGORY_LABELS, loadCategories, type Category, type CategoryId } from '../data/catalog'
import { useProducts } from '../hooks/useProducts'
import styles from './CatalogPage.module.css'

/** Two rows of five cards, as in the design. */
const PAGE_SIZE = 10

function parseCategory(value: string | null): CategoryId | null {
  return value && value in CATEGORY_LABELS ? (value as CategoryId) : null
}

/** Home page: category bar plus the product grid. Search and category live in the URL. */
export function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const category = parseCategory(params.get('category'))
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
      {/* Keyed so "show more" starts over whenever the query changes. */}
      <Results key={`${category ?? ''}|${search}`} category={category} search={search} />
    </div>
  )
}

function Results({ category, search }: { category: CategoryId | null; search: string }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const { status, products } = useProducts({ category, search })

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
