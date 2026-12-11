/**
 * Client for the static catalog generated from the PCPartPicker Parts Dataset
 * by scripts/build-catalog.mjs. Most prices are pretend values from that script.
 */
import type { Product as CartProduct } from '../types'

export type CategoryId =
  | 'cpu'
  | 'gpu'
  | 'motherboard'
  | 'memory'
  | 'cases'
  | 'cooling'
  | 'storage'
  | 'power-supplies'

export interface Category {
  id: CategoryId
  label: string
  count: number
}

export interface Product {
  id: string
  name: string
  brand: string
  category: CategoryId
  /** Product photo URL (hosted by PCPartPicker or Amazon). */
  image: string
  /** Number of PCPartPicker ratings. */
  rating: number
  price: number
  /** Present when the product is on sale ("Low Price"). */
  originalPrice?: number
}

const requests = new Map<string, Promise<unknown>>()

function getJson<T>(file: string): Promise<T> {
  let request = requests.get(file)
  if (!request) {
    request = fetch(`${import.meta.env.BASE_URL}data/${file}`).then((res) => {
      if (!res.ok) throw new Error(`Could not load ${file} (HTTP ${res.status})`)
      return res.json()
    })
    // Let a failed request be retried later.
    request.catch(() => requests.delete(file))
    requests.set(file, request)
  }
  return request as Promise<T>
}

export const loadCategories = () => getJson<Category[]>('categories.json')
export const loadFeatured = () => getJson<Product[]>('featured.json')
export const loadCategory = (id: CategoryId) => getJson<Product[]>(`categories/${id}.json`)

export async function loadAllProducts(): Promise<Product[]> {
  const categories = await loadCategories()
  const lists = await Promise.all(categories.map((c) => loadCategory(c.id)))
  return lists.flat()
}

/** Every word of the query must appear in the product's name or brand. */
function compact(text: string): string {
  return text.replace(/[\s-]+/g, '')
}

export function searchProducts(products: Product[], query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return products
  const compactWords = words.map(compact)
  return products.filter((p) => {
    const haystack = `${p.brand} ${p.name}`.toLowerCase()
    // "9070xt" should find "9070 XT" (and "rx-9070" find "RX 9070"), so also
    // match against the text with spaces and hyphens squeezed out.
    const squeezed = compact(haystack)
    return words.every((w, i) => haystack.includes(w) || squeezed.includes(compactWords[i]))
  })
}

export type SortOrder = 'relevance' | 'price-asc' | 'price-desc' | 'name' | 'popular'

export function sortProducts(products: Product[], order: SortOrder): Product[] {
  const sorted = [...products]
  switch (order) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'popular':
      return sorted.sort((a, b) => b.rating - a.rating)
    case 'relevance':
      return products
  }
}

export interface ProductFilters {
  brands?: string[]
  minPrice?: number
  maxPrice?: number
  onSaleOnly?: boolean
}

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const brands = filters.brands?.length ? new Set(filters.brands) : null
  return products.filter(
    (p) =>
      (!brands || brands.has(p.brand)) &&
      (filters.minPrice === undefined || p.price >= filters.minPrice) &&
      (filters.maxPrice === undefined || p.price <= filters.maxPrice) &&
      (!filters.onSaleOnly || p.originalPrice !== undefined),
  )
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const formatPrice = (value: number) => usd.format(value)

/** Same labels as scripts/build-catalog.mjs writes to categories.json. */
export const CATEGORY_LABELS: Record<CategoryId, string> = {
  cpu: 'Processing Units',
  gpu: 'Graphics Cards',
  motherboard: 'Motherboards',
  memory: 'Memory',
  storage: 'Storage',
  'power-supplies': 'Power Supplies',
  cooling: 'Cooling',
  cases: 'Computer Cases',
}

/** The dataset has no stock levels, so every part allows this many per order. */
export const DEFAULT_STOCK = 10

/** Converts a catalog product to the shape the cart, checkout and orders use. */
export function toCartProduct(product: Product): CartProduct {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: CATEGORY_LABELS[product.category],
    priceCents: Math.round(product.price * 100),
    stock: DEFAULT_STOCK,
    imageUrl: product.image,
    compareAtCents:
      product.originalPrice !== undefined ? Math.round(product.originalPrice * 100) : undefined,
    badge: product.originalPrice !== undefined ? 'Low Price' : undefined,
  }
}
