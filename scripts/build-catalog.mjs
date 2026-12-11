#!/usr/bin/env node
/**
 * Builds the shop catalog from the PCPartPicker Parts Dataset
 * (https://huggingface.co/datasets/Doshiba/pcpartpicker-parts-dataset, MIT).
 *
 * The dataset is one JSON Lines file. This script keeps parts that have a
 * real product image, gives each a descriptive name built from its specs,
 * merges duplicates, prices it, and writes compact per-category JSON to
 * public/data/.
 *
 * Prices: about 1 in 6 parts has a real EUR price, which is converted to USD.
 * The rest get a stable "pretend" price estimated from their specs.
 *
 * Usage:
 *   node scripts/build-catalog.mjs                  # download from Hugging Face
 *   node scripts/build-catalog.mjs --source <file>  # use a local .jsonl copy
 *   node scripts/build-catalog.mjs --if-missing     # skip if public/data already exists
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'public', 'data')
const DATASET_URL =
  'https://huggingface.co/datasets/Doshiba/pcpartpicker-parts-dataset/resolve/main/pcpartpicker_parts.jsonl'

const EUR_TO_USD = 1.17
const SALE_RATE = 0.12
const FEATURED_COUNT = 480

/** Number at the start of a spec value, e.g. "750 W" -> 750. */
const num = (value) => {
  const n = parseFloat(String(value ?? '').replace(/,/g, ''))
  return Number.isFinite(n) ? n : undefined
}

/** "1 TB" / "500 GB" -> gigabytes. */
const gigabytes = (value) => {
  const n = num(value)
  if (n === undefined) return undefined
  return /tb/i.test(value) ? n * 1000 : n
}

/** "2 x 16GB" -> 32. */
const totalModuleGb = (value) => {
  const m = /(\d+)\s*x\s*(\d+)/i.exec(value ?? '')
  return m ? Number(m[1]) * Number(m[2]) : undefined
}

/** Joins the parts that are present, skipping ones the base name already contains. */
function describe(base, ...extras) {
  const lower = base.toLowerCase()
  const parts = [base]
  for (const extra of extras) {
    if (extra && !lower.includes(String(extra).toLowerCase())) parts.push(extra)
  }
  return parts.join(' ')
}

/**
 * Shop categories in display order. `sources` are dataset categories; `name`
 * builds a descriptive product name and `estimate` a fallback USD price.
 */
const CATEGORIES = [
  {
    id: 'cpu',
    label: 'Processing Units',
    sources: ['cpu'],
    name: (p) => p.name,
    estimate: (s) => 60 + (num(s['Core Count']) ?? 6) * 24,
  },
  {
    id: 'gpu',
    label: 'Graphics Cards',
    sources: ['video-card'],
    // Dataset GPU names omit the chip ("Gigabyte GAMING OC"), so insert it after the brand.
    name: (p, s) => {
      const model = p.name.startsWith(p.brand) ? p.name.slice(p.brand.length).trim() : p.name
      return describe([p.brand, s.Chipset, model].filter(Boolean).join(' '), s.Memory, s.Color)
    },
    estimate: (s) => 110 + (num(s.Memory) ?? 8) * 55,
  },
  {
    id: 'motherboard',
    label: 'Motherboards',
    sources: ['motherboard'],
    name: (p, s) => describe(p.name, s['Form Factor'], s.Color),
    estimate: () => 190,
  },
  {
    id: 'memory',
    label: 'Memory',
    sources: ['memory'],
    name: (p, s) =>
      describe(
        p.name,
        s.Modules && `(${s.Modules})`,
        s.Speed,
        s['CAS Latency'] && `CL${s['CAS Latency']}`,
        s.Color,
      ),
    estimate: (s) => 25 + (totalModuleGb(s.Modules) ?? 16) * 2.6,
  },
  {
    id: 'storage',
    label: 'Storage',
    sources: ['internal-hard-drive'],
    name: (p, s) => describe(p.name, s.Capacity, s['Form Factor'], s.Type === 'SSD' ? 'SSD' : s.Type && `${s.Type} HDD`),
    estimate: (s) => 30 + (gigabytes(s.Capacity) ?? 1000) * 0.06,
  },
  {
    id: 'power-supplies',
    label: 'Power Supplies',
    sources: ['power-supply'],
    name: (p, s) => describe(p.name, s.Wattage, s['Efficiency Rating'], s.Modular && `${s.Modular} Modular`),
    estimate: (s) => 30 + (num(s.Wattage) ?? 650) * 0.12,
  },
  {
    id: 'cooling',
    label: 'Cooling',
    sources: ['cpu-cooler'],
    name: (p, s) => {
      const radiator = s['Radiator Size']
      // Skip the size when the name already has it, e.g. "Liquid Freezer III Pro 360".
      const liquid = radiator && (p.name.includes(String(num(radiator))) ? 'Liquid Cooler' : `${radiator} Liquid Cooler`)
      return describe(p.name, liquid, s.Color)
    },
    estimate: (s) => (s['Radiator Size'] ? 140 : 55),
  },
  {
    id: 'cases',
    label: 'Computer Cases',
    sources: ['case'],
    name: (p, s) => describe(p.name, s.Type, s.Color),
    estimate: () => 110,
  },
]

/** Stable pseudo-random number in [0, 1) for a product id + salt. */
function hashUnit(id, salt) {
  const hex = createHash('sha1').update(`${salt}:${id}`).digest('hex').slice(0, 8)
  return parseInt(hex, 16) / 0x100000000
}

const toPrice = (value) => Math.max(4.99, Math.round(value) - 0.01)

function priceFor(category, part) {
  const price =
    part.price_eur != null
      ? Math.round(part.price_eur * EUR_TO_USD * 100) / 100
      : toPrice(category.estimate(part.specs ?? {}) * (0.8 + hashUnit(part.source_id, 'price') * 0.45))
  if (hashUnit(part.source_id, 'sale') >= SALE_RATE) return { price }
  const markup = 1.12 + hashUnit(part.source_id, 'markup') * 0.25
  return { price, originalPrice: toPrice(price * markup) }
}

/** PCPartPicker's CDN serves a sharper 1600px version next to the 256px thumbnail. */
const largeImage = (url) =>
  url.includes('cdna.pcpartpicker.com') ? url.replace(/\.256p\.jpg$/, '.1600.jpg') : url

async function readDataset() {
  const sourceArg = process.argv.indexOf('--source')
  if (sourceArg !== -1) return readFile(path.resolve(process.argv[sourceArg + 1]), 'utf8')
  console.log('Downloading PCPartPicker dataset from Hugging Face ...')
  const res = await fetch(DATASET_URL)
  if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`)
  return res.text()
}

function buildCategory(category, parts) {
  // Same display name = same product listed more than once; keep the most-rated listing.
  const byName = new Map()
  for (const part of parts) {
    const specs = part.specs ?? {}
    const name = category.name(part, specs).replace(/\s+/g, ' ').trim()
    const existing = byName.get(name)
    if (existing && existing.rating_count >= (part.rating_count ?? 0)) continue
    byName.set(name, { ...part, rating_count: part.rating_count ?? 0, displayName: name })
  }
  // Map keeps first-seen order, i.e. the dataset's PCPartPicker listing order (current parts first).
  return [...byName.values()].map((part) => ({
    id: part.source_id,
    name: part.displayName,
    brand: part.brand ?? '',
    category: category.id,
    image: largeImage(part.image_url),
    rating: part.rating_count,
    ...priceFor(category, part),
  }))
}

/** Round-robin across categories in listing order, so the home grid shows a mix. */
function pickFeatured(byCategory) {
  const featured = []
  for (let i = 0; featured.length < FEATURED_COUNT; i++) {
    let added = false
    for (const list of byCategory) {
      if (i < list.length && featured.length < FEATURED_COUNT) {
        featured.push(list[i])
        added = true
      }
    }
    if (!added) break
  }
  return featured
}

async function main() {
  if (process.argv.includes('--if-missing') && existsSync(path.join(OUT_DIR, 'categories.json'))) {
    return
  }

  const parts = (await readDataset())
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line))
    .filter((p) => p.source_id && p.name && p.image_url && !p.image_url.includes('no-image'))

  await rm(OUT_DIR, { recursive: true, force: true })
  await mkdir(path.join(OUT_DIR, 'categories'), { recursive: true })

  const byCategory = []
  for (const category of CATEGORIES) {
    const sources = new Set(category.sources)
    const products = buildCategory(category, parts.filter((p) => sources.has(p.category)))
    byCategory.push(products)
    await writeFile(path.join(OUT_DIR, 'categories', `${category.id}.json`), JSON.stringify(products))
    console.log(`${category.id.padEnd(15)} ${products.length} products`)
  }
  await writeFile(path.join(OUT_DIR, 'featured.json'), JSON.stringify(pickFeatured(byCategory)))
  await writeFile(
    path.join(OUT_DIR, 'categories.json'),
    JSON.stringify(CATEGORIES.map((c, i) => ({ id: c.id, label: c.label, count: byCategory[i].length }))),
  )
  console.log(`Catalog written to ${path.relative(ROOT, OUT_DIR)}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
