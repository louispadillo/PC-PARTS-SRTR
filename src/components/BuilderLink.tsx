/**
 * Header link to the PC builder page. Stays visible on phones.
 */

import { Link } from 'react-router-dom'
import styles from './BuilderLink.module.css'

export function BuilderLink() {
  return (
    <Link to="/build" className={styles.link}>
      PC builder
    </Link>
  )
}
