/**
 * Cart context and the useCart hook.
 */

import { createContext, useContext } from 'react'
import type { Product, Totals, CartLineWithProduct } from '../types'

export interface PromoResult {
  ok: boolean
  message?: string
}

export interface CartContextValue {
  lines: CartLineWithProduct[]
  count: number
  subtotalCents: number
  totals: Totals
  promoCode: string | null
  add: (product: Product, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  applyPromo: (code: string) => PromoResult
  removePromo: () => void
  clear: () => void
  isCartOpen: boolean
  openCart: () => void
  closeCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>')
  }
  return context
}
