import { useCart } from '../cart/CartContext'
import { formatMoney } from '../lib/format'
import type { CartLineWithProduct } from '../types'
import styles from './CartLineItem.module.css'
import { QuantityStepper } from './QuantityStepper'
import { ProductThumb } from './ProductThumb'
import { CloseIcon } from './icons'

interface CartLineItemProps {
  line: CartLineWithProduct
  dense?: boolean
}

export function CartLineItem({ line, dense = false }: CartLineItemProps) {
  const { setQuantity, remove } = useCart()
  const { product, quantity } = line

  return (
    <article className={styles.line} data-dense={dense || undefined}>
      <div className={styles.thumb}>
        <ProductThumb product={product} />
      </div>

      <div className={styles.body}>
        <div className={styles.top}>
          <h3 className={styles.name}>{product.name}</h3>
          <button
            type="button"
            className={styles.remove}
            onClick={() => remove(product.id)}
            aria-label={`Remove ${product.name} from cart`}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <p className={styles.meta}>
          {product.brand} · {formatMoney(product.priceCents)} each
        </p>

        <div className={styles.controls}>
          <QuantityStepper
            value={quantity}
            max={product.stock}
            label={product.name}
            onChange={(next) => setQuantity(product.id, next)}
          />
          <span className={styles.total}>{formatMoney(product.priceCents * quantity)}</span>
        </div>
      </div>
    </article>
  )
}
