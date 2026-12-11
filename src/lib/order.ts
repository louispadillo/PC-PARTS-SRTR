import type { Order } from '../types'

const ORDER_KEY = 'srtr.lastOrder.v1'
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export function createOrderId(): string {
  let suffix = ''
  for (let i = 0; i < 6; i++) {
    suffix += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)]
  }
  return `SR-${suffix}`
}

function addBusinessDays(date: Date, days: number): Date {
  const result = new Date(date)
  let added = 0

  while (added < days) {
    result.setDate(result.getDate() + 1)
    const weekday = result.getDay()
    if (weekday !== 0 && weekday !== 6) added++
  }

  return result
}

export function deliveryWindow(placedAt: string): { from: Date; to: Date } {
  const placed = new Date(placedAt)
  return { from: addBusinessDays(placed, 2), to: addBusinessDays(placed, 5) }
}

/**
 * The confirmation page reads the order back from sessionStorage, so a refresh
 * doesn't lose the receipt. Nothing is sent anywhere.
 */
export function saveOrder(order: Order): void {
  try {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(order))
  } catch {
    // Private mode or storage disabled. The route still works on the first render.
  }
}

export function readOrder(id: string): Order | null {
  try {
    const raw = sessionStorage.getItem(ORDER_KEY)
    if (!raw) return null
    const order = JSON.parse(raw) as Order
    return order.id === id ? order : null
  } catch {
    return null
  }
}
