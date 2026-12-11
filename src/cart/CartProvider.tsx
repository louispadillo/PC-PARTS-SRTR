import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { productsById } from '../data/products'
import { computeTotals, findPromo } from '../lib/pricing'
import type { CartLineWithProduct, Product } from '../types'
import { CartContext, type CartContextValue, type PromoResult } from './CartContext'
import { cartReducer } from './cartReducer'
import { readStoredCart, writeStoredCart } from './cartStorage'

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, readStoredCart)
  const [isCartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    writeStoredCart(state)
  }, [state])

  const lines = useMemo<CartLineWithProduct[]>(
    () =>
      state.lines.flatMap((line) => {
        const product = productsById.get(line.productId)
        return product ? [{ ...line, product }] : []
      }),
    [state.lines],
  )

  const count = useMemo(
    () => lines.reduce((total, line) => total + line.quantity, 0),
    [lines],
  )

  const subtotalCents = useMemo(
    () => lines.reduce((total, line) => total + line.product.priceCents * line.quantity, 0),
    [lines],
  )

  const totals = useMemo(
    () => computeTotals(subtotalCents, state.promoCode),
    [subtotalCents, state.promoCode],
  )

  const add = useCallback((product: Product, quantity = 1) => {
    if (product.stock < 1) return
    dispatch({ type: 'add', productId: product.id, quantity, stock: product.stock })
    setCartOpen(true)
  }, [])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const stock = productsById.get(productId)?.stock ?? 0
    if (stock < 1) return
    dispatch({ type: 'setQuantity', productId, quantity, stock })
  }, [])

  const remove = useCallback((productId: string) => {
    dispatch({ type: 'remove', productId })
  }, [])

  const clear = useCallback(() => {
    dispatch({ type: 'clear' })
  }, [])

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  const applyPromo = useCallback((code: string): PromoResult => {
    const trimmed = code.trim()

    if (!trimmed) {
      return { ok: false, message: 'Enter a code first.' }
    }

    const promo = findPromo(trimmed)
    if (!promo) {
      return { ok: false, message: `“${trimmed.toUpperCase()}” is not a valid code.` }
    }

    dispatch({ type: 'promo', code: promo.code })
    return { ok: true }
  }, [])

  const removePromo = useCallback(() => {
    dispatch({ type: 'promo', code: null })
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count,
      subtotalCents,
      totals,
      promoCode: state.promoCode,
      add,
      setQuantity,
      remove,
      applyPromo,
      removePromo,
      clear,
      isCartOpen,
      openCart,
      closeCart,
    }),
    [
      lines,
      count,
      subtotalCents,
      totals,
      state.promoCode,
      add,
      setQuantity,
      remove,
      applyPromo,
      removePromo,
      clear,
      isCartOpen,
      openCart,
      closeCart,
    ],
  )

  return <CartContext value={value}>{children}</CartContext>
}
