import { useEffect, useState } from 'react'
import { CategoryBar } from './components/CategoryBar'
import { Header } from './components/Header'
import { ProductGrid } from './components/ProductGrid'
import { loadCategories, type Category, type CategoryId } from './data/catalog'
import { useProducts } from './hooks/useProducts'
import styles from './App.module.css'

/** Two rows of five cards, as in the design. */
const PAGE_SIZE = 10

export default function App() {
  const [categories, setCategories] = useState<Category[]>([])
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    loadCategories()
      .then(setCategories)
      .catch((err: unknown) => console.error(err))
  }, [])

  const { status, products } = useProducts({ category, search })

  function applySearch(query: string) {
    setSearch(query)
    setVisibleCount(PAGE_SIZE)
  }

  function selectCategory(id: CategoryId | null) {
    setCategory(id)
    setVisibleCount(PAGE_SIZE)
  }

  function goHome() {
    applySearch('')
    selectCategory(null)
  }

  return (
    <>
      <Header query={search} onSearch={applySearch} onHome={goHome} />
      <main>
        <CategoryBar categories={categories} selected={category} onSelect={selectCategory} />
        {status === 'loading' && <p className={styles.status}>Loading products…</p>}
        {status === 'error' && (
          <p className={styles.status} role="alert">
            Products could not be loaded. Please refresh the page.
          </p>
        )}
        {status === 'ready' && products.length === 0 && (
          <p className={styles.status}>
            No results{search ? ` for “${search}”` : ''}.
          </p>
        )}
        <ProductGrid
          products={products}
          visibleCount={visibleCount}
          onShowMore={() => setVisibleCount((n) => n + PAGE_SIZE)}
        />
      </main>
    </>
  )
}
