export interface Product {
  id: string
  name: string
  brand: string
  /** Display label used by the catalog filters, e.g. "Graphics Cards". */
  category: string
  /** Unit price in cents. Integer math keeps the totals honest. */
  priceCents: number
  /** Units available. Quantity in the cart is capped at this number. */
  stock: number
  imageUrl?: string
  /** Original price, when the item is discounted. */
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
  /** Cents still missing to reach free shipping. 0 when it is already free. */
  freeShippingGapCents: number
  promo: Promo | null
}

export interface Promo {
  code: string
  label: string
  kind: 'percent' | 'free_shipping'
  /** 0.1 means 10% off. Ignored for free shipping codes. */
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
