import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { BuilderLink } from './BuilderLink'
import styles from './Header.module.css'
import { BagIcon, ChevronLeftIcon, LockIcon } from './icons'

export function Header() {
  const { count, openCart, isCartOpen } = useCart()
  const { pathname } = useLocation()
  const isCheckout = pathname === '/checkout'

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} aria-label="SRTR home">
          SRTR
          <span className={styles.dot} aria-hidden="true" />
        </Link>

        {isCheckout ? (
          <div className={styles.checkoutBar}>
            <Link to="/cart" className={styles.back}>
              <ChevronLeftIcon size={16} />
              Back to cart
            </Link>
            <span className={styles.secure}>
              <LockIcon />
              Secure checkout
            </span>
          </div>
        ) : (
          <div className={styles.actions}>
            <nav className={styles.nav} aria-label="Main">
              <Link to="/" className={styles.navLink}>
                Graphics cards
              </Link>
            </nav>

            <BuilderLink />

            <button
              type="button"
              className={styles.cart}
              onClick={openCart}
              aria-haspopup="dialog"
              aria-expanded={isCartOpen}
              aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
            >
              <BagIcon size={19} />
              <span className={styles.cartLabel}>Cart</span>
              <span className={styles.count} data-empty={count === 0}>
                {count}
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
