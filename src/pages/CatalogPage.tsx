import { ProductCard } from '../components/ProductCard'
import { products } from '../data/products'
import styles from './CatalogPage.module.css'

export function CatalogPage() {
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <p className="eyebrow">Graphics cards</p>
          <h1 className={styles.title}>Graphics cards</h1>
          <p className={styles.lead}>
            Pick a card to start the build. Everything ships from our own shelf.
          </p>
        </div>
        <p className={styles.count}>
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </p>
      </header>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No products yet</p>
          <p className={styles.emptyText}>
            Add rows to <code>src/data/products.ts</code> and they show up here. The cart,
            checkout and order pages are already wired to the same shape.
          </p>
        </div>
      ) : (
        <section aria-labelledby="catalog-products">
          <h2 className="sr-only" id="catalog-products">
            Products
          </h2>
          <div className={styles.grid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
