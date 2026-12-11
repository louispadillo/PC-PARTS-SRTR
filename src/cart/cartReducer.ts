import type { CartLine } from '../types'

export interface CartState {
  lines: CartLine[]
  promoCode: string | null
}

export const initialCartState: CartState = { lines: [], promoCode: null }

export type CartAction =
  | { type: 'add'; productId: string; quantity: number; stock: number }
  | { type: 'setQuantity'; productId: string; quantity: number; stock: number }
  | { type: 'remove'; productId: string }
  | { type: 'promo'; code: string | null }
  | { type: 'clear' }

function capQuantity(quantity: number, stock: number): number {
  return Math.min(Math.max(1, Math.floor(quantity)), Math.max(1, stock))
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const existing = state.lines.find((line) => line.productId === action.productId)

      if (existing) {
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.productId === action.productId
              ? {
                  ...line,
                  quantity: capQuantity(line.quantity + action.quantity, action.stock),
                }
              : line,
          ),
        }
      }

      return {
        ...state,
        lines: [
          ...state.lines,
          { productId: action.productId, quantity: capQuantity(action.quantity, action.stock) },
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
            ? { ...line, quantity: capQuantity(action.quantity, action.stock) }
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
