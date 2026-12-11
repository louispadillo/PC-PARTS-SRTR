import type { CartLineWithProduct, Product } from '../types'
import { initialCartState, type CartState } from './cartReducer'

// v2: lines carry a product snapshot. v1 carts only had ids and are dropped.
const STORAGE_KEY = 'srtr.cart.v2'

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false
  const p = value as Record<string, unknown>
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.brand === 'string' &&
    typeof p.category === 'string' &&
    typeof p.priceCents === 'number' &&
    Number.isInteger(p.priceCents) &&
    p.priceCents >= 0 &&
    typeof p.stock === 'number' &&
    Number.isFinite(p.stock)
  )
}

/**
 * Restores the cart and re-checks it: malformed lines are dropped, quantities
 * are clamped to stock, duplicates are merged.
 */
export function readStoredCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialCartState

    const parsed = JSON.parse(raw) as Partial<CartState>
    const storedLines: unknown[] = Array.isArray(parsed.lines) ? parsed.lines : []
    const seen = new Set<string>()
    const lines: CartLineWithProduct[] = []

    for (const entry of storedLines) {
      const line = entry as Partial<CartLineWithProduct> | null
      if (
        !line ||
        typeof line.quantity !== 'number' ||
        !Number.isFinite(line.quantity) ||
        !isProduct(line.product)
      ) {
        continue
      }

      const { product } = line
      if (product.stock < 1 || seen.has(product.id)) continue

      seen.add(product.id)
      lines.push({
        productId: product.id,
        quantity: Math.min(Math.max(1, Math.floor(line.quantity)), product.stock),
        product,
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
