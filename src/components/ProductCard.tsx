import { useState } from 'react'
import arrowRight from '../assets/icons/arrow-right-card.svg'
import { formatPrice, type Product } from '../data/catalog'
import styles from './ProductCard.module.css'

/** Figma "Product Card": Variant3 (regular price) and Variant4 ("Low Price" sale). */
export function ProductCard({ product }: { product: Product }) {
  const onSale = product.originalPrice !== undefined
  // Images are hotlinked; if one is gone, leave the area blank as in the design.
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {!imageFailed && (
          <img
            className={styles.image}
            src={product.image}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        )}
        {onSale && <span className={styles.badge}>Low Price</span>}
      </div>
      <div className={styles.footer}>
        <div className={styles.info}>
          <h3 className={styles.name} title={product.name}>
            {product.name}
          </h3>
          {onSale ? (
            <div className={styles.prices}>
              <p className={`${styles.price} ${styles.salePrice}`}>
                <span className="visually-hidden">Sale price </span>
                {formatPrice(product.price)}
              </p>
              <p className={styles.originalPrice}>
                <span className="visually-hidden">Was </span>
                <s>{formatPrice(product.originalPrice!)}</s>
              </p>
            </div>
          ) : (
            <p className={styles.price}>{formatPrice(product.price)}</p>
          )}
        </div>
        {/* Arrow is decorative until the product page is designed. */}
        <span className={styles.arrow} aria-hidden="true">
          <img src={arrowRight} width={24} height={24} alt="" />
        </span>
      </div>
    </article>
  )
}
