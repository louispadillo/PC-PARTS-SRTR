import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { CartLineItem } from '../components/CartLineItem'
import { OrderSummary } from '../components/OrderSummary'
import { BagIcon, ChevronLeftIcon } from '../components/icons'
import { formatItemCount, formatMoney } from '../lib/format'
import styles from './CartPage.module.css'

export function CartPage() {
  const { lines, count, totals } = useCart()

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <p className="eyebrow">Cart</p>
          <h1 className={styles.title}>Your cart</h1>
        </div>
        <p className={styles.count}>{formatItemCount(count)}</p>
      </header>

      {lines.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            <BagIcon size={24} />
          </span>
          <p className={styles.emptyTitle}>Nothing in here yet</p>
          <p className={styles.emptyText}>
            Start with a graphics card. Your cart is saved in this browser, so you can close
            the tab and come back.
          </p>
          <Link to="/" className="btn btn--primary">
            Browse the catalog
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          <section className={styles.linesCard} aria-labelledby="cart-lines">
            <h2 className="sr-only" id="cart-lines">
              Items in cart
            </h2>
            <div className={styles.lines}>
              {lines.map((line) => (
                <CartLineItem key={line.productId} line={line} />
              ))}
            </div>
            <div className={styles.linesFoot}>
              <Link to="/" className={styles.continue}>
                <ChevronLeftIcon size={15} />
                Continue shopping
              </Link>
              <span className={styles.shipNote}>Ships in 1–2 business days</span>
            </div>
          </section>

          <aside className={styles.aside}>
            <OrderSummary totals={totals} showPromo showShippingProgress>
              <Link to="/checkout" className="btn btn--primary btn--lg btn--block">
                Checkout · {formatMoney(totals.totalCents)}
              </Link>
              <p>Card payment. No account needed.</p>
            </OrderSummary>
          </aside>
        </div>
      )}
    </div>
  )
}
