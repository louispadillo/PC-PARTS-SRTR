/**
 * Shared types for products, cart lines, totals, promo codes, addresses and
 * orders. All prices are integer cents.
 */

export interface Product {
  id: string
  name: string
  brand: string
  category: string
  priceCents: number
  stock: number
  imageUrl?: string
  compareAtCents?: number
  badge?: string
}

export interface CartLine {
  productId: string
  quantity: number
}

export interface CartLineWithProduct extends CartLine {
  product: Product
}

export interface Totals {
  subtotalCents: number
  discountCents: number
  shippingCents: number
  totalCents: number
  freeShippingGapCents: number
  promo: Promo | null
}

export interface Promo {
  code: string
  label: string
  kind: 'percent' | 'free_shipping'
  amount: number
}

export interface Address {
  fullName: string
  address1: string
  address2?: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface OrderItem {
  productId: string
  name: string
  brand: string
  category: string
  priceCents: number
  quantity: number
  imageUrl?: string
}

export interface Order {
  id: string
  placedAt: string
  email: string
  address: Address
  items: OrderItem[]
  subtotalCents: number
  discountCents: number
  shippingCents: number
  totalCents: number
  promoCode?: string
  cardLast4: string
}
