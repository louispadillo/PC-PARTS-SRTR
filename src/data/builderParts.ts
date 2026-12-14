/**
 * Parts offered by the PC builder: five graphics cards from the shop catalog
 * (same ids and prices, so the cart treats them as one) plus the dataset rows,
 * converted from EUR. Every part id is its shop catalog id. The dataset has no cooler mounting or height, no case
 * clearances and no graphics card power, so those tables were entered by hand
 * and are approximate. Dataset stock is a sample value.
 */

import type { Product } from '../types'
import { DATASET_PARTS, type DatasetPart } from './doshibaParts'
import { DEFAULT_STOCK } from './catalog'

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
  socket?: Socket
  sockets?: Socket[]
  memoryType?: MemoryType
  formFactor?: FormFactor
  fits?: FormFactor[]
  drawWatts?: number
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
  summary: string
}

const CAD_PER_EUR = 1.55


const MODERN_SOCKETS: Socket[] = ['AM4', 'AM5', 'LGA1700', 'LGA1851']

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

const CASE_LIMITS: Record<string, { gpu: number; cooler: number; radiator: number }> = {
  '165140': { gpu: 360, cooler: 159, radiator: 240 },
  '124307': { gpu: 315, cooler: 170, radiator: 360 },
  '446881': { gpu: 355, cooler: 170, radiator: 360 },
  '319350': { gpu: 360, cooler: 170, radiator: 360 },
  '541941': { gpu: 410, cooler: 165, radiator: 360 },
  '423817': { gpu: 405, cooler: 170, radiator: 360 },
  '544279': { gpu: 415, cooler: 165, radiator: 360 },
}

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

function describe(row: DatasetPart): { name: string; summary: string; specs: PartSpecs } {
  const { slot, sourceId, brand, name, specs } = row

  switch (slot) {
    case 'cpu': {
      const socket = SOCKET_BY_ARCHITECTURE[specs.Microarchitecture]
      const drawWatts = Math.round(parseInt(specs.TDP, 10) * (brand === 'Intel' ? 1.9 : 1.35))
      return { name, summary: `${socket} · ${specs['Core Count']} cores`, specs: { socket, drawWatts } }
    }
    case 'motherboard': {
      const socket = specs['Socket / CPU'] as Socket
      const formFactor = FORM_FACTOR[specs['Form Factor']]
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
      id: row.sourceId,
      name,
      brand: row.brand,
      category: CATEGORY[row.slot],
      priceCents: Math.round(row.priceEur * CAD_PER_EUR * 100),
      stock: 5,
    },
  }
})

const CATALOG_CARDS = [
  {
    id: '573223',
    brand: 'Gigabyte',
    name: 'Gigabyte Radeon RX 9070 XT GAMING OC 16 GB Black',
    priceCents: 102130,
    imageUrl: 'https://cdna.pcpartpicker.com/static/forever/images/product/c667996432f428a46dd9e6286ff95b5f.1600.jpg',
    lengthMm: 288,
  },
  {
    id: '573197',
    brand: 'Asus',
    name: 'Asus Radeon RX 9070 XT PRIME OC 16 GB Black',
    priceCents: 111891,
    imageUrl: 'https://cdna.pcpartpicker.com/static/forever/images/product/a276b7c0da9743accbc0a6e0d88732df.1600.jpg',
    lengthMm: 312,
  },
  {
    id: '573248',
    brand: 'Sapphire',
    name: 'Sapphire Radeon RX 9070 XT PULSE 16 GB Black',
    priceCents: 112360,
    imageUrl: 'https://cdna.pcpartpicker.com/static/forever/images/product/476e6143a031380658f2fdb9d5a2126d.1600.jpg',
    lengthMm: 320,
  },
  {
    id: '574001',
    brand: 'XFX',
    name: 'XFX Radeon RX 9070 XT Swift 16 GB Black',
    priceCents: 102905,
    imageUrl: 'https://cdna.pcpartpicker.com/static/forever/images/product/c1c0551489e7f81cd521f6bfc7dac233.1600.jpg',
    lengthMm: 325,
  },
  {
    id: '608010',
    brand: 'ASRock',
    name: 'ASRock Radeon RX 9070 XT Challenger 16 GB Black',
    priceCents: 108498,
    imageUrl: 'https://cdna.pcpartpicker.com/static/forever/images/product/f016a332e2c52da6b3bc42013e651566.1600.jpg',
    lengthMm: 290,
  },
]

const catalogCards: BuilderPart[] = CATALOG_CARDS.map(({ lengthMm, ...card }) => ({
  slot: 'gpu',
  product: { ...card, category: CATEGORY.gpu, stock: DEFAULT_STOCK },
  summary: `16 GB · ${lengthMm} mm long`,
  specs: { gpuLengthMm: lengthMm, drawWatts: GPU_WATTS['Radeon RX 9070 XT'] },
}))

export const builderParts: BuilderPart[] = [...catalogCards, ...datasetParts].sort(
  (a, b) => a.product.priceCents - b.product.priceCents,
)
