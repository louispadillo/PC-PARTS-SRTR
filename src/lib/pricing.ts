/**
 * Business rules in one place: shipping cost, the free shipping threshold and
 * promo codes, plus the order totals calculation. Change these without
 * touching the UI.
 */

import type { Promo, Totals } from '../types'

export const SHIPPING_FLAT_CENTS = 1299
export const FREE_SHIPPING_MIN_CENTS = 90000

export const PROMOS: Record<string, Promo> = {
  SRTR10: { code: 'SRTR10', label: '10% off', kind: 'percent', amount: 0.1 },
  FREESHIP: { code: 'FREESHIP', label: 'Free shipping', kind: 'free_shipping', amount: 0 },
}

export function findPromo(input: string): Promo | null {
  return PROMOS[input.trim().toUpperCase()] ?? null
}

export function computeTotals(subtotalCents: number, promoCode: string | null): Totals {
  const promo = promoCode ? findPromo(promoCode) : null

  const discountCents =
    promo?.kind === 'percent' ? Math.round(subtotalCents * promo.amount) : 0

  const afterDiscount = subtotalCents - discountCents

  let shippingCents = 0
  if (subtotalCents > 0 && afterDiscount < FREE_SHIPPING_MIN_CENTS) {
    shippingCents = SHIPPING_FLAT_CENTS
  }
  if (promo?.kind === 'free_shipping') {
    shippingCents = 0
  }

  const freeShippingGapCents =
    subtotalCents > 0 ? Math.max(0, FREE_SHIPPING_MIN_CENTS - afterDiscount) : 0

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: Math.max(0, afterDiscount + shippingCents),
    freeShippingGapCents,
    promo,
  }
}
