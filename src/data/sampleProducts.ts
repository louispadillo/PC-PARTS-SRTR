import type { Product } from '../types'

/**
 * Throwaway rows so the cart and checkout can be tested before the catalog is
 * wired up. Delete this file once `products.ts` points at the real source.
 */
export const sampleProducts: Product[] = [
  {
    id: 'gpu-gigabyte-9070xt-gaming-oc',
    name: 'Gigabyte Radeon RX 9070 XT GAMING OC 16 GB Black',
    brand: 'Gigabyte',
    category: 'Graphics Cards',
    priceCents: 77091,
    stock: 6,
    badge: 'Low Price',
  },
  {
    id: 'gpu-asus-9070xt-prime-oc',
    name: 'Asus Radeon RX 9070 XT PRIME OC 16 GB Black',
    brand: 'Asus',
    category: 'Graphics Cards',
    priceCents: 84460,
    stock: 4,
  },
  {
    id: 'gpu-sapphire-9070xt-pulse',
    name: 'Sapphire Radeon RX 9070 XT PULSE 16 GB Black',
    brand: 'Sapphire',
    category: 'Graphics Cards',
    priceCents: 84813,
    stock: 3,
  },
  {
    id: 'gpu-xfx-9070xt-swift',
    name: 'XFX Radeon RX 9070 XT Swift 16 GB Black',
    brand: 'XFX',
    category: 'Graphics Cards',
    priceCents: 77676,
    stock: 5,
  },
  {
    id: 'gpu-asrock-9070xt-challenger',
    name: 'ASRock Radeon RX 9070 XT Challenger 16 GB Black',
    brand: 'ASRock',
    category: 'Graphics Cards',
    priceCents: 81899,
    stock: 2,
  },
]
