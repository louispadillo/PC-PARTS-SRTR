import { SearchBar } from './SearchBar'
import styles from './Header.module.css'

interface HeaderProps {
  query: string
  onSearch: (query: string) => void
  onHome: () => void
}

/** Figma "Logo + Search Bar + Cart". */
export function Header({ query, onSearch, onHome }: HeaderProps) {
  return (
    <header className={styles.header}>
      <a
        href="/"
        className={styles.logo}
        onClick={(e) => {
          e.preventDefault()
          onHome()
        }}
      >
        SRTR
      </a>
      <SearchBar query={query} onSearch={onSearch} className={styles.search} />
      {/* Cart: placeholder circle until the cart flow is designed. */}
      <div className={styles.cart} role="img" aria-label="Cart" />
    </header>
  )
}
