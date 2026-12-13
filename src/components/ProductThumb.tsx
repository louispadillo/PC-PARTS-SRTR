/**
 * Square product picture that fills a positioned parent. Uses the product
 * photo when there is one, a line sketch for graphics cards and a hatched
 * brand tile for anything else.
 */

import type { Product } from '../types'
import styles from './ProductThumb.module.css'

type ThumbProduct = Pick<Product, 'brand' | 'category' | 'imageUrl'>

function CardSketch() {
  return (
    <svg className={styles.art} viewBox="0 0 220 120" fill="none" aria-hidden="true">
      <path d="M24 16v88" stroke="#c3c8ce" strokeWidth="6" strokeLinecap="round" />
      <rect
        x="34"
        y="20"
        width="172"
        height="80"
        rx="10"
        fill="#fbfbfc"
        stroke="#dfe2e6"
        strokeWidth="2"
      />

      {[80, 120, 160].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="60" r="21" stroke="#d3d7dc" strokeWidth="2" />
          <circle cx={cx} cy="60" r="14" stroke="#e3e6ea" strokeWidth="1.5" />
          <circle cx={cx} cy="60" r="3.5" fill="#c3c8ce" />
          <path
            d={`M${cx} 41v8M${cx} 71v8M${cx - 19} 60h8M${cx + 11} 60h8`}
            stroke="#d3d7dc"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}

      <path d="M60 104h56" stroke="#d9dde2" strokeWidth="5" strokeLinecap="round" />
      <circle cx="194" cy="32" r="2.5" fill="#00e17b" />
    </svg>
  )
}

export function ProductThumb({ product }: { product: ThumbProduct }) {
  const isGraphicsCard = /graphics/i.test(product.category)

  return (
    <div className={styles.root}>
      {product.imageUrl ? (
        <img src={product.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
      ) : isGraphicsCard ? (
        <CardSketch />
      ) : (
        <span className={styles.fallback} aria-hidden="true">
          {product.brand}
        </span>
      )}
    </div>
  )
}
