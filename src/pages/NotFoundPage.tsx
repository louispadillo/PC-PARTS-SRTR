/**
 * 404 page with a link back to the catalog.
 */

import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>404</p>
        <h1 className={styles.title}>This page is out of stock</h1>
        <p className={styles.lead}>
          The link is wrong or the page moved. The catalog is still where you left it.
        </p>
        <Link to="/" className={styles.button}>
          Back to the catalog
        </Link>
      </div>
    </div>
  )
}
