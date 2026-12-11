import { productsById } from '../data/products'
import type { CartLine } from '../types'
import { initialCartState, type CartState } from './cartReducer'

const STORAGE_KEY = 'srtr.cart.v1'

/**
 * Restores the cart and re-checks it against the catalog: unknown products are
 * dropped, quantities are clamped to stock, duplicates are merged.
 */
export function readStoredCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialCartState

    const parsed = JSON.parse(raw) as Partial<CartState>
    const storedLines = Array.isArray(parsed.lines) ? parsed.lines : []
    const seen = new Set<string>()
    const lines: CartLine[] = []

    for (const line of storedLines) {
      if (
        !line ||
        typeof line.productId !== 'string' ||
        typeof line.quantity !== 'number' ||
        !Number.isFinite(line.quantity)
      ) {
        continue
      }

      const product = productsById.get(line.productId)
      if (!product || product.stock < 1 || seen.has(product.id)) continue

      seen.add(product.id)
      lines.push({
        productId: product.id,
        quantity: Math.min(Math.max(1, Math.floor(line.quantity)), product.stock),
      })
    }

    const promoCode = typeof parsed.promoCode === 'string' ? parsed.promoCode : null

    return { lines, promoCode }
  } catch {
    return initialCartState
  }
}

export function writeStoredCart(state: CartState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be blocked. The cart still works for the current session.
  }
}
