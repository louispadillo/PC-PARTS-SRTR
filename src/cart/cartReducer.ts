/**
 * Cart reducer: add, change quantity, remove, promo code and clear. Each line
 * keeps a snapshot of its product, because the catalog is loaded on demand and
 * too big to look products up in.
 */

import type { CartLineWithProduct, Product } from '../types'

export interface CartState {
  lines: CartLineWithProduct[]
  promoCode: string | null
}

export const initialCartState: CartState = { lines: [], promoCode: null }

export type CartAction =
  | { type: 'add'; product: Product; quantity: number }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'promo'; code: string | null }
  | { type: 'clear' }

function capQuantity(quantity: number, stock: number): number {
  return Math.min(Math.max(1, Math.floor(quantity)), Math.max(1, stock))
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const { product } = action
      const existing = state.lines.find((line) => line.productId === product.id)

      if (existing) {
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.productId === product.id
              ? {
                  ...line,
                  product,
                  quantity: capQuantity(line.quantity + action.quantity, product.stock),
                }
              : line,
          ),
        }
      }

      return {
        ...state,
        lines: [
          ...state.lines,
          {
            productId: product.id,
            quantity: capQuantity(action.quantity, product.stock),
            product,
          },
        ],
      }
    }

    case 'setQuantity': {
      if (action.quantity < 1) {
        return { ...state, lines: state.lines.filter((line) => line.productId !== action.productId) }
      }

      return {
        ...state,
        lines: state.lines.map((line) =>
          line.productId === action.productId
            ? { ...line, quantity: capQuantity(action.quantity, line.product.stock) }
            : line,
        ),
      }
    }

    case 'remove':
      return { ...state, lines: state.lines.filter((line) => line.productId !== action.productId) }

    case 'promo':
      return { ...state, promoCode: action.code }

    case 'clear':
      return initialCartState
  }
}
