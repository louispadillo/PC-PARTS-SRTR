import styles from './Footer.module.css'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <span className={styles.logo}>SRTR</span>
          <p>PC parts for people who read the spec sheet.</p>
        </div>
        <p className={styles.year}>© {year}</p>
      </div>
    </footer>
  )
}
