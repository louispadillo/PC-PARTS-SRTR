/**
 * Cart sidebar: items with quantity controls and remove buttons, a "Clear Cart"
 * button, free shipping progress, subtotal and the checkout button. Traps focus, closes on Escape,
 * locks page scroll and returns focus to the button that opened it.
 */

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import cartIcon from '../assets/icons/cart/shopping-cart-simple.svg'
import minusIcon from '../assets/icons/cart/minus.svg'
import plusIcon from '../assets/icons/cart/plus.svg'
import xGray from '../assets/icons/cart/x-gray.svg'
import xGreen from '../assets/icons/cart/x-green.svg'
import xBlack from '../assets/icons/x.svg'
import { useCart } from '../cart/CartContext'
import { formatItemCount, formatMoney } from '../lib/format'
import { FREE_SHIPPING_MIN_CENTS } from '../lib/pricing'
import type { CartLineWithProduct } from '../types'
import styles from './CartDrawer.module.css'
import { ProductThumb } from './ProductThumb'
import { MinusIcon } from './icons'

export function CartDrawer() {
  const { lines, count, totals, isCartOpen, closeCart, clear } = useCart()
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isCartOpen) return

    const panel = panelRef.current
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const getFocusable = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : []

    panel?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCart()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      restoreFocusRef.current?.focus()
    }
  }, [isCartOpen, closeCart])

  if (!isCartOpen) return null

  const freeShipping = totals.freeShippingGapCents === 0
  const progress = freeShipping
    ? 100
    : Math.min(
        100,
        Math.max(
          4,
          ((totals.subtotalCents - totals.discountCents) / FREE_SHIPPING_MIN_CENTS) * 100,
        ),
      )

  function clearCart() {
    clear()
    panelRef.current?.focus()
  }

  return (
    <div className={styles.root}>
      <div className={styles.scrim} onClick={closeCart} />

      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        ref={panelRef}
      >
        <header className={styles.head}>
          <div>
            <h2 className={styles.title} id="cart-drawer-title">
              <img src={cartIcon} width={24} height={24} alt="" />
              Cart
            </h2>
            <p className={styles.count}>{formatItemCount(count)}</p>
          </div>
          <div className={styles.headActions}>
            {lines.length > 0 && (
              <button type="button" className={styles.clear} onClick={clearCart}>
                Clear Cart
              </button>
            )}
            <button
              type="button"
              className={styles.close}
              onClick={closeCart}
              aria-label="Close cart"
            >
              <img className={styles.iconDefault} src={xBlack} width={20} height={20} alt="" />
              <img className={styles.iconHover} src={xGreen} width={20} height={20} alt="" />
            </button>
          </div>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Your cart is empty</p>
            <p className={styles.emptyText}>Add a part and it lands right here.</p>
            <Link to="/" className={styles.browse} onClick={closeCart}>
              Browse the catalog
            </Link>
          </div>
        ) : (
          <>
            <ul className={styles.lines}>
              {lines.map((line) => (
                <DrawerLine key={line.productId} line={line} />
              ))}
            </ul>

            <footer className={styles.foot}>
              <p className={styles.shipping}>
                {freeShipping ? (
                  'Free shipping unlocked'
                ) : (
                  <>
                    Add <strong>{formatMoney(totals.freeShippingGapCents)}</strong> for free
                    shipping
                  </>
                )}
              </p>
              <div
                className={styles.track}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                aria-label="Progress to free shipping"
              >
                <span className={styles.bar} style={{ width: `${progress}%` }} />
              </div>

              <div className={styles.summary}>
                <div className={styles.subtotal}>
                  <span>Subtotal</span>
                  <strong>{formatMoney(totals.subtotalCents)}</strong>
                </div>
                <p className={styles.note}>Shipping and promo codes are applied at checkout.</p>
              </div>

              <Link to="/checkout" className={styles.checkout} onClick={closeCart}>
                Checkout
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

function DrawerLine({ line }: { line: CartLineWithProduct }) {
  const { setQuantity, remove } = useCart()
  const { product, quantity } = line
  const atMin = quantity <= 1
  const atMax = quantity >= product.stock

  return (
    <li className={styles.line}>
      <div className={styles.thumb}>
        <ProductThumb product={product} />
      </div>

      <div className={styles.body}>
        <div className={styles.top}>
          <div className={styles.info}>
            <h3 className={styles.name}>{product.name}</h3>
            <p className={styles.brand}>
              {product.brand} ({formatMoney(product.priceCents)} each)
            </p>
          </div>
          <button
            type="button"
            className={styles.remove}
            onClick={() => remove(product.id)}
            aria-label={`Remove ${product.name} from cart`}
          >
            <img src={xGray} width={20} height={20} alt="" />
          </button>
        </div>

        <div className={styles.bottom}>
          <div className={styles.stepper} role="group" aria-label={`Quantity for ${product.name}`}>
            <button
              type="button"
              onClick={() => setQuantity(product.id, quantity - 1)}
              disabled={atMin}
              aria-label="Decrease quantity"
            >
              {atMin ? (
                <img src={minusIcon} width={20} height={20} alt="" />
              ) : (
                <MinusIcon size={20} strokeWidth={2} />
              )}
            </button>
            <span className={styles.value} aria-live="polite" aria-atomic="true">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(product.id, quantity + 1)}
              disabled={atMax}
              aria-label="Increase quantity"
            >
              <img src={plusIcon} width={20} height={20} alt="" />
            </button>
          </div>
          <div className={styles.prices}>
            <span className={styles.price}>{formatMoney(product.priceCents * quantity)}</span>
            {product.compareAtCents ? (
              <s className={styles.originalPrice}>
                <span className="visually-hidden">Was </span>
                {formatMoney(product.compareAtCents * quantity)}
              </s>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  )
}
