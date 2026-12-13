/**
 * Site footer: logo and tagline on the left, the current year on the right.
 */

import styles from './Footer.module.css'
import { Logo } from './Logo'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <Logo className={styles.logo} />
        <p className={styles.text}>PC parts for people who read the spec sheet.</p>
      </div>
      <p className={styles.text}>{year}</p>
    </footer>
  )
}
