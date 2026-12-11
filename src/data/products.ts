import type { Product } from '../types'
import { sampleProducts } from './sampleProducts'

/**
 * Catalog source. Swap the array for the real data (API, CMS, JSON import) and
 * keep the same shape so the cart and checkout keep working.
 *
 * `useSamples` is only here to make the flow demoable today. Set it to false
 * to see the empty state, or delete it along with sampleProducts.ts.
 */
const useSamples = true

export const products: Product[] = useSamples ? sampleProducts : []

export const productsById = new Map(products.map((product) => [product.id, product]))
