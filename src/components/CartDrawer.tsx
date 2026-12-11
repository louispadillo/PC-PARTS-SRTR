import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { formatItemCount, formatMoney } from '../lib/format'
import styles from './CartDrawer.module.css'
import { CartLineItem } from './CartLineItem'
import { ShippingProgress } from './ShippingProgress'
import { BagIcon, CloseIcon } from './icons'

export function CartDrawer() {
  const { lines, count, totals, isCartOpen, closeCart } = useCart()
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isCartOpen) return

    const panel = panelRef.current
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const getFocusable = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : []

    panel?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCart()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      restoreFocusRef.current?.focus()
    }
  }, [isCartOpen, closeCart])

  if (!isCartOpen) return null

  return (
    <div className={styles.root}>
      <div className={styles.scrim} onClick={closeCart} />

      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        ref={panelRef}
      >
        <header className={styles.head}>
          <div>
            <h2 className={styles.title} id="cart-drawer-title">
              Cart
            </h2>
            <p className={styles.count}>{formatItemCount(count)}</p>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={closeCart}
            aria-label="Close cart"
          >
            <CloseIcon />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <BagIcon size={22} />
            </span>
            <p className={styles.emptyTitle}>Your cart is empty</p>
            <p className={styles.emptyText}>Add a part and it lands right here.</p>
            <Link to="/" className="btn btn--ghost btn--sm" onClick={closeCart}>
              Browse the catalog
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.lines}>
              {lines.map((line) => (
                <CartLineItem key={line.productId} line={line} dense />
              ))}
            </div>

            <footer className={styles.foot}>
              <ShippingProgress />

              <div className={styles.subtotal}>
                <span>Subtotal</span>
                <strong>{formatMoney(totals.subtotalCents)}</strong>
              </div>
              <p className={styles.note}>Shipping and promo codes are applied at checkout.</p>

              <Link
                to="/checkout"
                className="btn btn--primary btn--block"
                onClick={closeCart}
              >
                Checkout
              </Link>
              <Link to="/cart" className={styles.viewCart} onClick={closeCart}>
                View cart
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}
