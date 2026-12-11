import { useCart } from '../cart/CartContext'
import { formatMoney } from '../lib/format'
import type { Product } from '../types'
import styles from './ProductCard.module.css'
import { ProductThumb } from './ProductThumb'
import { ArrowRightIcon } from './icons'

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const soldOut = product.stock < 1

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <ProductThumb product={product} />
        {product.badge && !soldOut && <span className={styles.badge}>{product.badge}</span>}
        {soldOut && <span className={styles.soldOut}>Sold out</span>}
      </div>

      <p className={styles.brand}>{product.brand}</p>
      <h3 className={styles.name}>{product.name}</h3>

      <div className={styles.foot}>
        <p className={styles.price}>
          {formatMoney(product.priceCents)}
          {product.compareAtCents ? (
            <span className={styles.compare}>{formatMoney(product.compareAtCents)}</span>
          ) : null}
        </p>

        <button
          type="button"
          className={styles.add}
          onClick={() => add(product)}
          disabled={soldOut}
          data-sold-out={soldOut || undefined}
          aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
        >
          <ArrowRightIcon size={17} />
          <span className={styles.addLabel}>{soldOut ? 'Sold out' : 'Add to cart'}</span>
        </button>
      </div>
    </article>
  )
}
