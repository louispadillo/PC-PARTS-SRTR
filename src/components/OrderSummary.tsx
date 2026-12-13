/**
 * Checkout order summary: promo code, free shipping progress, subtotal,
 * discount, shipping and total.
 */

import type { ReactNode } from 'react'
import { formatMoney } from '../lib/format'
import type { Totals } from '../types'
import styles from './OrderSummary.module.css'
import { PromoForm } from './PromoForm'
import { ShippingProgress } from './ShippingProgress'

interface OrderSummaryProps {
  totals: Totals
  title?: string
  showPromo?: boolean
  showShippingProgress?: boolean
  children?: ReactNode
}

export function OrderSummary({
  totals,
  title = 'Order summary',
  showPromo = false,
  showShippingProgress = false,
  children,
}: OrderSummaryProps) {
  return (
    <section className={styles.card} aria-labelledby="order-summary-title">
      <h2 className={styles.title} id="order-summary-title">
        {title}
      </h2>

      {showPromo && <PromoForm />}

      {showShippingProgress && (
        <div className={styles.shipping}>
          <ShippingProgress />
        </div>
      )}

      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotalCents)}</dd>
        </div>

        {totals.discountCents > 0 && (
          <div className={styles.row}>
            <dt>
              Discount
              <span className={styles.tag}>{totals.promo?.code}</span>
            </dt>
            <dd>−{formatMoney(totals.discountCents)}</dd>
          </div>
        )}

        <div className={styles.row}>
          <dt>Shipping</dt>
          <dd>{totals.shippingCents === 0 ? 'Free' : formatMoney(totals.shippingCents)}</dd>
        </div>
      </dl>

      <div className={styles.total}>
        <span>Total</span>
        <strong>{formatMoney(totals.totalCents)}</strong>
      </div>

      {children && <div className={styles.extra}>{children}</div>}
    </section>
  )
}
