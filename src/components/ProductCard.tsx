/**
 * Product card with image, name and price, a percentage-off badge and
 * the original price for sale items, and a button that adds the part to the cart.
 */

import { useState } from 'react'
import arrowRight from '../assets/icons/arrow-right-card.svg'
import { useCart } from '../cart/CartContext'
import { discount, formatPrice, toCartProduct, type Product } from '../data/catalog'
import styles from './ProductCard.module.css'

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const onSale = product.originalPrice !== undefined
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
        {onSale && <span className={styles.badge}>-{Math.round(discount(product) * 100)}% off</span>}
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
        <button
          type="button"
          className={styles.arrow}
          onClick={() => add(toCartProduct(product))}
          aria-label={`Add ${product.name} to cart`}
        >
          <img src={arrowRight} width={24} height={24} alt="" />
        </button>
      </div>
    </article>
  )
}
