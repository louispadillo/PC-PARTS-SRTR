/**
 * Progress bar showing how far the order is from free shipping.
 */

import { useCart } from '../cart/CartContext'
import { formatMoney } from '../lib/format'
import { FREE_SHIPPING_MIN_CENTS } from '../lib/pricing'
import styles from './ShippingProgress.module.css'
import { CheckIcon } from './icons'

export function ShippingProgress() {
  const { totals } = useCart()

  if (totals.subtotalCents === 0) return null

  const unlocked = totals.freeShippingGapCents === 0
  const percent = unlocked
    ? 100
    : Math.min(
        100,
        Math.max(
          4,
          Math.round(((totals.subtotalCents - totals.discountCents) / FREE_SHIPPING_MIN_CENTS) * 100),
        ),
      )

  return (
    <div className={styles.wrap} data-unlocked={unlocked}>
      <p className={styles.text}>
        {unlocked ? (
          <>
            <CheckIcon size={13} />
            Free shipping unlocked
          </>
        ) : (
          <span>
            Add <strong>{formatMoney(totals.freeShippingGapCents)}</strong> for free shipping
          </span>
        )}
      </p>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="Progress to free shipping"
      >
        <span className={styles.bar} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
