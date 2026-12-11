import caretDown from '../assets/icons/caret-down.svg'
import type { Product } from '../data/catalog'
import { ProductCard } from './ProductCard'
import styles from './ProductGrid.module.css'

interface ProductGridProps {
  products: Product[]
  visibleCount: number
  onShowMore: () => void
}

/** Figma "Product Cards" grid plus the "Show more results" button. */
export function ProductGrid({ products, visibleCount, onShowMore }: ProductGridProps) {
  const visible = products.slice(0, visibleCount)

  return (
    <section className={styles.section} aria-label="Products">
      <ul className={styles.grid}>
        {visible.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      {products.length > visibleCount && (
        <button type="button" className={styles.showMore} onClick={onShowMore}>
          Show more results
          <img src={caretDown} width={24} height={24} alt="" />
        </button>
      )}
    </section>
  )
}
