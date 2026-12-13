/**
 * Order confirmation page: delivery address, estimated arrival, payment and
 * the receipt. The order is read back from sessionStorage, so it only exists
 * in the tab where it was placed.
 */

import { Link, useParams } from 'react-router-dom'
import { ProductThumb } from '../components/ProductThumb'
import { CheckIcon } from '../components/icons'
import { firstName, formatItemCount, formatMoney, formatShortDate } from '../lib/format'
import { deliveryWindow, readOrder } from '../lib/order'
import styles from './OrderConfirmationPage.module.css'

export function OrderConfirmationPage() {
  const { orderId } = useParams()
  const order = orderId ? readOrder(orderId) : null

  if (!order) {
    return (
      <div className={styles.page}>
        <div className={styles.missing}>
          <p className={styles.eyebrow}>Order not found</p>
          <h1 className={styles.title}>We couldn't find that order</h1>
          <p className={styles.lead}>
            Receipts are kept in the tab where the order was placed. If you closed it, the
            cart is still saved, but the confirmation is gone.
          </p>
          <Link to="/" className={styles.primary}>
            Back to the catalog
          </Link>
        </div>
      </div>
    )
  }

  const arrival = deliveryWindow(order.placedAt)
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <span className={styles.badge}>
          <CheckIcon size={24} strokeWidth={2.2} />
        </span>
        <p className={styles.eyebrow}>Order {order.id}</p>
        <h1 className={styles.title}>Thanks, {firstName(order.address.fullName)}.</h1>
        <p className={styles.lead}>
          Your order is confirmed. Tracking goes to <strong>{order.email}</strong> once it
          leaves the warehouse.
        </p>
      </header>

      <div className={styles.cards}>
        <div className={styles.card}>
          <p className={styles.label}>Delivering to</p>
          <p className={styles.address}>
            {order.address.fullName}
            <br />
            {order.address.address1}
            {order.address.address2 && (
              <>
                <br />
                {order.address.address2}
              </>
            )}
            <br />
            {order.address.city}, {order.address.region} {order.address.postalCode}
            <br />
            {order.address.country}
          </p>
        </div>

        <div className={styles.card}>
          <p className={styles.label}>Estimated arrival</p>
          <p className={styles.strong}>
            {formatShortDate(arrival.from)} – {formatShortDate(arrival.to)}
          </p>
          <p className={styles.soft}>Ships in 1–2 business days.</p>
        </div>

        <div className={styles.card}>
          <p className={styles.label}>Payment</p>
          <p className={styles.strong}>Card ending {order.cardLast4}</p>
          <p className={styles.soft}>{formatMoney(order.totalCents)} charged</p>
        </div>
      </div>

      <section className={styles.itemsCard} aria-labelledby="receipt-items">
        <div className={styles.itemsHead}>
          <h2 className={styles.itemsTitle} id="receipt-items">
            Receipt
          </h2>
          <span className={styles.itemsCount}>{formatItemCount(itemCount)}</span>
        </div>

        <ul className={styles.items}>
          {order.items.map((item) => (
            <li key={item.productId} className={styles.item}>
              <div className={styles.itemThumb}>
                <ProductThumb product={item} />
              </div>
              <div className={styles.itemBody}>
                <p className={styles.itemName}>{item.name}</p>
                <p className={styles.itemMeta}>
                  {item.brand} · Qty {item.quantity}
                </p>
              </div>
              <span className={styles.itemPrice}>
                {formatMoney(item.priceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className={styles.totals}>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatMoney(order.subtotalCents)}</dd>
          </div>
          {order.discountCents > 0 && (
            <div>
              <dt>Discount {order.promoCode && <span className={styles.tag}>{order.promoCode}</span>}</dt>
              <dd>−{formatMoney(order.discountCents)}</dd>
            </div>
          )}
          <div>
            <dt>Shipping</dt>
            <dd>{order.shippingCents === 0 ? 'Free' : formatMoney(order.shippingCents)}</dd>
          </div>
          <div className={styles.totalRow}>
            <dt>Total</dt>
            <dd>{formatMoney(order.totalCents)}</dd>
          </div>
        </dl>
      </section>

      <div className={styles.actions}>
        <Link to="/" className={styles.primary}>
          Continue shopping
        </Link>
        <button type="button" className={styles.ghost} onClick={() => window.print()}>
          Print receipt
        </button>
      </div>
    </div>
  )
}
