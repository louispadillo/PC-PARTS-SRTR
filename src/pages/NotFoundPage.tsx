import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <p className="eyebrow">404</p>
      <h1 className={styles.title}>This page is out of stock</h1>
      <p className={styles.lead}>
        The link is wrong or the page moved. The catalog is still where you left it.
      </p>
      <Link to="/" className="btn btn--primary">
        Back to the catalog
      </Link>
    </div>
  )
}
