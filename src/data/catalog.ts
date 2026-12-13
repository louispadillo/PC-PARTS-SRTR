/**
 * Client for the static catalog that scripts/build-catalog.mjs generates from
 * the PCPartPicker Parts Dataset: loading, search, sorting, filters and price
 * formatting, plus the conversion to the product shape the cart uses. Most
 * prices are pretend values from that script, and the dataset has no stock
 * levels, so every part allows up to DEFAULT_STOCK per order.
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
  image: string
  rating: number
  price: number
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

function compact(text: string): string {
  return text.replace(/[\s-]+/g, '')
}

export function searchProducts(products: Product[], query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return products
  const compactWords = words.map(compact)
  return products.filter((p) => {
    const haystack = `${p.brand} ${p.name}`.toLowerCase()
    const squeezed = compact(haystack)
    return words.every((w, i) => haystack.includes(w) || squeezed.includes(compactWords[i]))
  })
}

export type SortOrder = 'relevance' | 'price-asc' | 'price-desc' | 'name' | 'name-desc' | 'deals'

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'relevance', label: 'Featured' },
  { value: 'price-asc', label: 'Lowest Price' },
  { value: 'price-desc', label: 'Highest Price' },
  { value: 'name', label: 'A-Z' },
  { value: 'name-desc', label: 'Z-A' },
  { value: 'deals', label: 'Best Deals' },
]

export function parseSort(value: string | null): SortOrder {
  return SORT_OPTIONS.find((option) => option.value === value)?.value ?? 'relevance'
}

export function discount({ price, originalPrice }: Product): number {
  return originalPrice ? 1 - price / originalPrice : 0
}

export function sortProducts(products: Product[], order: SortOrder): Product[] {
  const sorted = [...products]
  switch (order) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name))
    case 'deals':
      return sorted.sort((a, b) => discount(b) - discount(a))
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

export const DEFAULT_STOCK = 10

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
