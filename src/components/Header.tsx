/**
 * Site header: logo, search bar with the sort dropdown beside it, and the cart
 * pill with the PC builder link beside it, which becomes "Back to Home" on the
 * builder page. On checkout the sort dropdown is hidden and the cart pill is
 * replaced by "Back to Home". Searching or sorting always goes to the home
 * page, keeping the chosen category.
 */

import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import caretLeft from '../assets/icons/caret-left.svg'
import cartIcon from '../assets/icons/cart/shopping-cart-simple-20.svg'
import { useCart } from '../cart/CartContext'
import { parseSort, type SortOrder } from '../data/catalog'
import { BuilderLink } from './BuilderLink'
import styles from './Header.module.css'
import { Logo } from './Logo'
import { SearchBar } from './SearchBar'
import { SortDropdown } from './SortDropdown'

export function Header() {
  const { count, openCart, isCartOpen } = useCart()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const isHome = pathname === '/'
  const isCheckout = pathname === '/checkout'
  const query = isHome ? (params.get('q') ?? '') : ''
  const sort = isHome ? parseSort(params.get('sort')) : 'relevance'

  const backHome = (
    <Link to="/" className={styles.back}>
      <img src={caretLeft} width={20} height={20} alt="" />
      Back to Home
    </Link>
  )

  function goHome(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(isHome ? params : undefined)
    change(next)
    const qs = next.toString()
    navigate(qs ? `/?${qs}` : '/')
  }

  function search(value: string) {
    goHome((next) => {
      if (value) next.set('q', value)
      else next.delete('q')
    })
  }

  function changeSort(value: SortOrder) {
    goHome((next) => {
      if (value === 'relevance') next.delete('sort')
      else next.set('sort', value)
    })
  }

  return (
    <header className={styles.header}>
      <Logo className={styles.logo} />

      <div className={styles.center}>
        <SearchBar query={query} onSearch={search} className={styles.search} />
        {!isCheckout && (
          <SortDropdown value={sort} onChange={changeSort} className={styles.sort} />
        )}
      </div>

      {isCheckout ? (
        backHome
      ) : (
        <div className={styles.actions}>
          {pathname === '/build' ? backHome : <BuilderLink />}
          <button
            type="button"
            className={styles.cart}
            onClick={openCart}
            aria-haspopup="dialog"
            aria-expanded={isCartOpen}
            aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <span className={styles.cartLabelGroup}>
              <img src={cartIcon} width={20} height={20} alt="" />
              <span className={styles.cartLabel}>Cart</span>
            </span>
            <span className={styles.count}>{count}</span>
          </button>
        </div>
      )}
    </header>
  )
}
