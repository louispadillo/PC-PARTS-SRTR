import { Link } from 'react-router-dom'
import styles from './BuilderLink.module.css'

/** Header entry for the PC builder. Stays visible on phones. */
export function BuilderLink() {
  return (
    <Link to="/build" className={styles.link}>
      PC builder
    </Link>
  )
}
