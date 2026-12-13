/**
 * Checkout page: contact, delivery and card forms with validation, the order
 * summary and the order list. Blank fields are filled with demo details on
 * submit. "Place order" is a stand-in that waits 900 ms and saves the order to
 * sessionStorage; replace it with the real payment request when a backend
 * exists. An empty cart goes back to the home page.
 */

import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { Field, SelectField } from '../components/Field'
import { OrderSummary } from '../components/OrderSummary'
import { ProductThumb } from '../components/ProductThumb'
import { LockIcon } from '../components/icons'
import { formatMoney } from '../lib/format'
import { fillMissingWithDemo } from '../lib/demoDetails'
import { createOrderId, saveOrder } from '../lib/order'
import {
  cvcLengthFor,
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  isCardNumberValid,
  isCvcValid,
  isEmail,
  isExpiryValid,
  isFilled,
  lastFour,
} from '../lib/validation'
import type { Order } from '../types'
import styles from './CheckoutPage.module.css'

interface FormState {
  email: string
  fullName: string
  address1: string
  address2: string
  city: string
  region: string
  postalCode: string
  country: string
  cardName: string
  cardNumber: string
  expiry: string
  cvc: string
}

type FieldName = keyof FormState
type Errors = Partial<Record<FieldName, string>>

const emptyForm: FormState = {
  email: '',
  fullName: '',
  address1: '',
  address2: '',
  city: '',
  region: '',
  postalCode: '',
  country: 'United States',
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
}

const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'Portugal',
  'Brazil',
  'Other',
].map((country) => ({ value: country, label: country }))

export function CheckoutPage() {
  const { lines, totals, clear } = useCart()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)

  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const brand = detectCardBrand(form.cardNumber)

  if (lines.length === 0 && !orderPlaced) {
    return <Navigate to="/" replace />
  }

  function setField(field: FieldName, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function validate(values: FormState): Errors {
    const next: Errors = {}
    const cardBrand = detectCardBrand(values.cardNumber)

    if (!isEmail(values.email)) next.email = 'Enter a valid email address.'
    if (!isFilled(values.fullName, 3)) next.fullName = 'Enter the full delivery name.'
    if (!isFilled(values.address1, 4)) next.address1 = 'Enter the street and number.'
    if (!isFilled(values.city, 2)) next.city = 'Enter a city.'
    if (!isFilled(values.region, 2)) next.region = 'Enter a state or region.'
    if (!isFilled(values.postalCode, 3)) next.postalCode = 'Enter a postal code.'
    if (!isFilled(values.cardName, 3)) next.cardName = 'Enter the name on the card.'
    if (!isCardNumberValid(values.cardNumber)) next.cardNumber = 'That card number is not valid.'
    if (!isExpiryValid(values.expiry)) next.expiry = 'Use MM/YY and a date in the future.'
    if (!isCvcValid(values.cvc, cardBrand)) {
      next.cvc = `Enter the ${cvcLengthFor(cardBrand)}-digit security code.`
    }

    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const values = fillMissingWithDemo(form)
    setForm(values)

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    setSubmitting(true)

    await new Promise((resolve) => setTimeout(resolve, 900))

    const order: Order = {
      id: createOrderId(),
      placedAt: new Date().toISOString(),
      email: values.email.trim(),
      address: {
        fullName: values.fullName.trim(),
        address1: values.address1.trim(),
        address2: values.address2.trim() || undefined,
        city: values.city.trim(),
        region: values.region.trim(),
        postalCode: values.postalCode.trim(),
        country: values.country,
      },
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        priceCents: product.priceCents,
        quantity,
        imageUrl: product.imageUrl,
      })),
      subtotalCents: totals.subtotalCents,
      discountCents: totals.discountCents,
      shippingCents: totals.shippingCents,
      totalCents: totals.totalCents,
      promoCode: totals.promo?.code,
      cardLast4: lastFour(values.cardNumber),
    }

    setOrderPlaced(true)
    saveOrder(order)
    navigate(`/order/${order.id}`, { replace: true })
    clear()
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Checkout</h1>
        <p className={styles.lead}>No account needed. Your cart stays as it is until you place the order.</p>
      </header>

      <div className={styles.grid}>
        <form className={styles.form} onSubmit={handleSubmit} ref={formRef} noValidate>
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.step}>01</span>
              <h2 className={styles.sectionTitle}>Contact</h2>
            </div>
            <div className={styles.fields}>
              <Field
                label="Email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(value) => setField('email', value)}
                error={errors.email}
                className={styles.full}
              />
            </div>
            <p className={styles.sectionNote}>Order updates and the receipt go here.</p>
          </section>

          <div className={styles.card}>
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <span className={styles.step}>02</span>
                <h2 className={styles.sectionTitle}>Delivery</h2>
              </div>
              <div className={styles.fields}>
                <Field
                  label="Full name"
                  name="fullName"
                  autoComplete="name"
                  placeholder="First and last name"
                  value={form.fullName}
                  onChange={(value) => setField('fullName', value)}
                  error={errors.fullName}
                  className={styles.full}
                />
                <Field
                  label="Address"
                  name="address1"
                  autoComplete="address-line1"
                  placeholder="Street and number"
                  value={form.address1}
                  onChange={(value) => setField('address1', value)}
                  error={errors.address1}
                  className={styles.full}
                />
                <Field
                  label="Apartment, suite, etc. (optional)"
                  name="address2"
                  autoComplete="address-line2"
                  placeholder="Apt 4B"
                  value={form.address2}
                  onChange={(value) => setField('address2', value)}
                  className={styles.full}
                />
                <Field
                  label="City"
                  name="city"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(value) => setField('city', value)}
                  error={errors.city}
                />
                <Field
                  label="State / Region"
                  name="region"
                  autoComplete="address-level1"
                  value={form.region}
                  onChange={(value) => setField('region', value)}
                  error={errors.region}
                />
                <Field
                  label="ZIP / Postal code"
                  name="postalCode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={(value) => setField('postalCode', value)}
                  error={errors.postalCode}
                />
                <SelectField
                  label="Country"
                  name="country"
                  autoComplete="country-name"
                  value={form.country}
                  onChange={(value) => setField('country', value)}
                  options={COUNTRIES}
                />
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <span className={styles.step}>03</span>
                <h2 className={styles.sectionTitle}>Payment</h2>
              </div>

              <p className={styles.demoNote}>
                <LockIcon size={13} />
                <span>
                  Demo checkout. No card is charged, and card data never leaves this tab.
                </span>
              </p>

              <div className={styles.fields}>
                <Field
                  label="Name on card"
                  name="cardName"
                  autoComplete="cc-name"
                  placeholder="NAME ON CARD"
                  value={form.cardName}
                  onChange={(value) => setField('cardName', value)}
                  error={errors.cardName}
                  className={styles.full}
                />
                <Field
                  label="Card number"
                  name="cardNumber"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="4242 4242 4242 4242"
                  value={form.cardNumber}
                  onChange={(value) => setField('cardNumber', formatCardNumber(value))}
                  error={errors.cardNumber}
                  hint="Any Luhn-valid number works. 4242 4242 4242 4242 is the usual test card."
                  trailing={brand}
                  className={styles.full}
                  maxLength={23}
                />
                <Field
                  label="Expiry"
                  name="expiry"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={form.expiry}
                  onChange={(value) => setField('expiry', formatExpiry(value))}
                  error={errors.expiry}
                  maxLength={5}
                />
                <Field
                  label="Security code"
                  name="cvc"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder={brand === 'Amex' ? '1234' : '123'}
                  value={form.cvc}
                  onChange={(value) => setField('cvc', value.replace(/\D+/g, ''))}
                  error={errors.cvc}
                  maxLength={cvcLengthFor(brand)}
                />
              </div>
            </section>

            <div className={styles.actions}>
              <button
                type="submit"
                className={`btn btn--primary btn--lg btn--block ${styles.submit}`}
                disabled={submitting}
              >
                {submitting ? 'Processing…' : `Place order · ${formatMoney(totals.totalCents)}`}
              </button>
              <p className={styles.actionNote}>
                Leave any field blank and it fills with demo details. Nothing is charged.
              </p>
            </div>
          </div>
        </form>

        <aside className={styles.aside}>
          <OrderSummary totals={totals} showPromo showShippingProgress />

          <section className={`${styles.card} ${styles.itemsCard}`} aria-labelledby="checkout-items">
            <h2 className={styles.itemsTitle} id="checkout-items">
              In this order
            </h2>
            <ul className={styles.items}>
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className={styles.item}>
                  <div className={styles.itemThumb}>
                    <ProductThumb product={product} />
                  </div>
                  <div className={styles.itemBody}>
                    <p className={styles.itemName}>{product.name}</p>
                    <p className={styles.itemMeta}>
                      {product.brand} · Qty {quantity}
                    </p>
                  </div>
                  <span className={styles.itemPrice}>
                    {formatMoney(product.priceCents * quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

        </aside>
      </div>
    </div>
  )
}
