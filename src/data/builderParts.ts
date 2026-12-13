import type { Product } from '../types'
import { DATASET_PARTS, type DatasetPart } from './doshibaParts'
import { products, productsById } from './products'

export type SlotId =
  | 'cpu'
  | 'motherboard'
  | 'cooler'
  | 'memory'
  | 'gpu'
  | 'storage'
  | 'psu'
  | 'case'

export const SLOTS: Array<{ id: SlotId; label: string }> = [
  { id: 'cpu', label: 'Processor' },
  { id: 'motherboard', label: 'Motherboard' },
  { id: 'cooler', label: 'CPU cooler' },
  { id: 'memory', label: 'Memory' },
  { id: 'gpu', label: 'Graphics card' },
  { id: 'storage', label: 'Storage' },
  { id: 'psu', label: 'Power supply' },
  { id: 'case', label: 'Case' },
]

type Socket = 'AM4' | 'AM5' | 'LGA1700' | 'LGA1851'
type MemoryType = 'DDR4' | 'DDR5'
type FormFactor = 'ATX' | 'mATX' | 'ITX'

export interface PartSpecs {
  /** CPU and motherboard. */
  socket?: Socket
  /** Sockets a cooler can mount to. */
  sockets?: Socket[]
  memoryType?: MemoryType
  /** Motherboard size. */
  formFactor?: FormFactor
  /** Motherboard sizes a case accepts. */
  fits?: FormFactor[]
  /** Estimated peak draw of a CPU or graphics card. */
  drawWatts?: number
  /** Power supply output. */
  supplyWatts?: number
  gpuLengthMm?: number
  maxGpuLengthMm?: number
  coolerHeightMm?: number
  maxCoolerHeightMm?: number
  radiatorMm?: number
  maxRadiatorMm?: number
}

export interface BuilderPart {
  slot: SlotId
  product: Product
  specs: PartSpecs
  /** Short spec line shown under the name. */
  summary: string
}

/** Same rate as the prices of the graphics cards already in the catalog. */
const USD_PER_EUR = 1.17

/*
 * The dataset has no cooler mounting or height, no case clearances and no
 * graphics card power. The three tables below were entered by hand and are
 * approximate: check them against the manufacturers before relying on them.
 */

const MODERN_SOCKETS: Socket[] = ['AM4', 'AM5', 'LGA1700', 'LGA1851']

/** Keyed by dataset source id. */
const COOLER_FIT: Record<string, { sockets: Socket[]; heightMm?: number }> = {
  '425596': { sockets: MODERN_SOCKETS, heightMm: 155 },
  '459705': { sockets: MODERN_SOCKETS, heightMm: 154 },
  '414135': { sockets: MODERN_SOCKETS, heightMm: 155 },
  '196660': { sockets: MODERN_SOCKETS, heightMm: 159 },
  '262078': { sockets: MODERN_SOCKETS, heightMm: 158 },
  '261910': { sockets: MODERN_SOCKETS, heightMm: 165 },
  '278064': { sockets: ['AM4'], heightMm: 37 },
  '578015': { sockets: MODERN_SOCKETS },
}

/** Keyed by dataset source id. Lengths and heights in millimetres. */
const CASE_LIMITS: Record<string, { gpu: number; cooler: number; radiator: number }> = {
  '165140': { gpu: 360, cooler: 159, radiator: 240 },
  '124307': { gpu: 315, cooler: 170, radiator: 360 },
  '446881': { gpu: 355, cooler: 170, radiator: 360 },
  '319350': { gpu: 360, cooler: 170, radiator: 360 },
  '541941': { gpu: 410, cooler: 165, radiator: 360 },
  '423817': { gpu: 405, cooler: 170, radiator: 360 },
  '544279': { gpu: 415, cooler: 165, radiator: 360 },
}

/** Board power by chipset. */
const GPU_WATTS: Record<string, number> = {
  'Arc B580': 190,
  'GeForce RTX 5060': 145,
  'GeForce RTX 5060 Ti': 180,
  'GeForce RTX 5070': 250,
  'GeForce RTX 5070 Ti': 300,
  'GeForce RTX 5080': 360,
  'GeForce RTX 5090': 575,
  'Radeon RX 9060 XT': 160,
  'Radeon RX 9070': 220,
  'Radeon RX 9070 XT': 304,
}

const CATEGORY: Record<SlotId, string> = {
  cpu: 'Processors',
  motherboard: 'Motherboards',
  cooler: 'CPU Coolers',
  memory: 'Memory',
  gpu: 'Graphics Cards',
  storage: 'Storage',
  psu: 'Power Supplies',
  case: 'Cases',
}

const SOCKET_BY_ARCHITECTURE: Record<string, Socket> = {
  'Zen 3': 'AM4',
  'Zen 4': 'AM5',
  'Zen 5': 'AM5',
  'Alder Lake': 'LGA1700',
  'Raptor Lake Refresh': 'LGA1700',
  'Arrow Lake': 'LGA1851',
}

const FORM_FACTOR: Record<string, FormFactor> = {
  ATX: 'ATX',
  'Micro ATX': 'mATX',
  'Mini ITX': 'ITX',
}

/** Turns a dataset row into the fields the fit checks read. */
function describe(row: DatasetPart): { name: string; summary: string; specs: PartSpecs } {
  const { slot, sourceId, brand, name, specs } = row

  switch (slot) {
    case 'cpu': {
      const socket = SOCKET_BY_ARCHITECTURE[specs.Microarchitecture]
      // TDP understates peak draw, so scale it up for the power estimate.
      const drawWatts = Math.round(parseInt(specs.TDP, 10) * (brand === 'Intel' ? 1.9 : 1.35))
      return { name, summary: `${socket} · ${specs['Core Count']} cores`, specs: { socket, drawWatts } }
    }
    case 'motherboard': {
      const socket = specs['Socket / CPU'] as Socket
      const formFactor = FORM_FACTOR[specs['Form Factor']]
      // LGA1700 boards come in both kinds. The DDR4 ones here say so in the name.
      const memoryType: MemoryType =
        socket === 'AM4' || (socket === 'LGA1700' && name.includes('DDR4')) ? 'DDR4' : 'DDR5'
      return {
        name,
        summary: `${socket} · ${formFactor} · ${memoryType}`,
        specs: { socket, formFactor, memoryType },
      }
    }
    case 'cooler': {
      const fit = COOLER_FIT[sourceId]
      const radiator = specs['Radiator Size']
      const radiatorMm = radiator ? parseInt(radiator, 10) : undefined
      return {
        name,
        summary: radiatorMm ? `Liquid · ${radiatorMm} mm radiator` : `Air · ${fit?.heightMm} mm tall`,
        specs: { sockets: fit?.sockets, coolerHeightMm: fit?.heightMm, radiatorMm },
      }
    }
    case 'memory':
      return {
        name: `${name} ${specs.Speed}`,
        summary: `${specs.Speed} · ${specs.Modules}`,
        specs: { memoryType: specs.Speed.startsWith('DDR4') ? 'DDR4' : 'DDR5' },
      }
    case 'gpu': {
      const gpuLengthMm = parseInt(specs.Length, 10)
      return {
        name: `${brand} ${specs.Chipset} ${name.slice(brand.length + 1)}`,
        summary: `${specs.Memory} · ${gpuLengthMm} mm long`,
        specs: { gpuLengthMm, drawWatts: GPU_WATTS[specs.Chipset] },
      }
    }
    case 'storage':
      return { name: `${name} ${specs.Capacity}`, summary: specs.Interface, specs: {} }
    case 'psu': {
      const supplyWatts = parseInt(specs.Wattage, 10)
      return {
        name,
        summary: `${supplyWatts} W · ${specs['Efficiency Rating']}`,
        specs: { supplyWatts },
      }
    }
    case 'case': {
      const limits = CASE_LIMITS[sourceId]
      const fits: FormFactor[] = specs.Type.startsWith('MicroATX')
        ? ['mATX', 'ITX']
        : ['ATX', 'mATX', 'ITX']
      return {
        name,
        summary: specs.Type,
        specs: {
          fits,
          maxGpuLengthMm: limits?.gpu,
          maxCoolerHeightMm: limits?.cooler,
          maxRadiatorMm: limits?.radiator,
        },
      }
    }
  }
}

const datasetParts: BuilderPart[] = DATASET_PARTS.map((row) => {
  const { name, summary, specs } = describe(row)
  return {
    slot: row.slot,
    summary,
    specs,
    product: {
      id: `ds-${row.sourceId}`,
      name,
      brand: row.brand,
      category: CATEGORY[row.slot],
      priceCents: Math.round(row.priceEur * USD_PER_EUR * 100),
      stock: 5, // Sample value: the dataset has no stock levels.
    },
  }
})

/** Dataset lengths for the graphics cards already in the catalog. */
const CATALOG_GPU_LENGTH: Record<string, number> = {
  'gpu-gigabyte-9070xt-gaming-oc': 288,
  'gpu-asus-9070xt-prime-oc': 312,
  'gpu-sapphire-9070xt-pulse': 320,
  'gpu-xfx-9070xt-swift': 325,
  'gpu-asrock-9070xt-challenger': 290,
}

/** Catalog cards keep their own id and price, so the cart treats them as one. */
const catalogCards: BuilderPart[] = products
  .filter((product) => product.id in CATALOG_GPU_LENGTH)
  .map((product) => ({
    slot: 'gpu',
    product,
    summary: `16 GB · ${CATALOG_GPU_LENGTH[product.id]} mm long`,
    specs: {
      gpuLengthMm: CATALOG_GPU_LENGTH[product.id],
      drawWatts: GPU_WATTS['Radeon RX 9070 XT'],
    },
  }))

export const builderParts: BuilderPart[] = [...catalogCards, ...datasetParts].sort(
  (a, b) => a.product.priceCents - b.product.priceCents,
)

/**
 * The cart looks products up by id, so register the builder parts there. This
 * leaves the `products` list, and so the catalog page, unchanged. It runs on
 * import, before the stored cart is restored.
 */
for (const { product } of datasetParts) productsById.set(product.id, product)
