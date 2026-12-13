/**
 * Promo code input with an Apply button, the demo codes hint, and the applied
 * code with a Remove button.
 */

import { useId, useState } from 'react'
import { useCart } from '../cart/CartContext'
import styles from './PromoForm.module.css'
import { CheckIcon, CloseIcon } from './icons'

export function PromoForm() {
  const { promoCode, applyPromo, removePromo } = useCart()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()
  const errorId = `${inputId}-error`

  if (promoCode) {
    return (
      <div className={styles.applied}>
        <span className={styles.chip}>
          <CheckIcon size={12} strokeWidth={2.4} />
          {promoCode}
        </span>
        <button type="button" className={styles.clear} onClick={removePromo}>
          Remove
          <CloseIcon size={12} />
        </button>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          const result = applyPromo(value)
          setError(result.ok ? null : (result.message ?? 'That code did not work.'))
          if (result.ok) setValue('')
        }}
        noValidate
      >
        <label htmlFor={inputId} className="sr-only">
          Promo code
        </label>
        <input
          id={inputId}
          className={styles.input}
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setError(null)
          }}
          placeholder="Promo code"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button type="submit" className={`btn btn--ghost btn--sm ${styles.apply}`}>
          Apply
        </button>
      </form>

      {error ? (
        <p className={styles.error} id={errorId} role="alert">
          {error}
        </p>
      ) : (
        <p className={styles.hint}>Demo codes: SRTR10 · FREESHIP</p>
      )}
    </div>
  )
}
