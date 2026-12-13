/**
 * The SRTR logo, linking home. Used in the header and the footer.
 */

import { Link } from 'react-router-dom'
import styles from './Logo.module.css'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`${styles.logo} ${className}`} aria-label="SRTR home">
      SRTR
    </Link>
  )
}
