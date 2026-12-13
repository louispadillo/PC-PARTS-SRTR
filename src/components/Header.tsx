import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { BuilderLink } from './BuilderLink'
import styles from './Header.module.css'
import { BagIcon, ChevronLeftIcon, LockIcon } from './icons'
import { SearchBar } from './SearchBar'

/** Figma "Logo + Search Bar + Cart", with a slimmer variant during checkout. */
export function Header() {
  const { count, openCart, isCartOpen } = useCart()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const isHome = pathname === '/'
  const isCheckout = pathname === '/checkout'
  const query = isHome ? (params.get('q') ?? '') : ''

  function search(value: string) {
    // On the home page the chosen category stays; from anywhere else, search everything.
    const next = new URLSearchParams(isHome ? params : undefined)
    if (value) next.set('q', value)
    else next.delete('q')
    const qs = next.toString()
    navigate(qs ? `/?${qs}` : '/')
  }

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo} aria-label="SRTR home">
        SRTR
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
        <>
          <SearchBar query={query} onSearch={search} className={styles.search} />
          <div className={styles.actions}>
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
        </>
      )}
    </header>
  )
}
