import styles from './QuantityStepper.module.css'
import { MinusIcon, PlusIcon } from './icons'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  label: string
  onChange: (next: number) => void
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  label,
  onChange,
}: QuantityStepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <MinusIcon size={15} />
      </button>
      <span className={styles.value} aria-live="polite" aria-atomic="true">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon size={15} />
      </button>
    </div>
  )
}
