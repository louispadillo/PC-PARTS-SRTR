/**
 * A hand-picked slice of the Doshiba/pcpartpicker-parts-dataset on Hugging Face
 * (file pcpartpicker_parts.jsonl; the dataset card lists the MIT license).
 * https://huggingface.co/datasets/Doshiba/pcpartpicker-parts-dataset
 * 
 * Names, prices (EUR) and specs are copied as the dataset has them, with only
 * the spec fields the builder reads. Product images are not used.
 */

import type { SlotId } from './builderParts'

export interface DatasetPart {
  slot: SlotId
  sourceId: string
  brand: string
  name: string
  priceEur: number
  specs: Record<string, string>
}

export const DATASET_PARTS: DatasetPart[] = [
  { slot: 'cpu', sourceId: '451487', brand: 'AMD', name: 'AMD Ryzen 5 7600', priceEur: 173.45, specs: { 'Core Count': '6', Microarchitecture: 'Zen 4', TDP: '65 W' } },
  { slot: 'cpu', sourceId: '537109', brand: 'AMD', name: 'AMD Ryzen 5 9600X', priceEur: 181.39, specs: { 'Core Count': '6', Microarchitecture: 'Zen 5', TDP: '65 W' } },
  { slot: 'cpu', sourceId: '537108', brand: 'AMD', name: 'AMD Ryzen 7 9700X', priceEur: 277.59, specs: { 'Core Count': '8', Microarchitecture: 'Zen 5', TDP: '65 W' } },
  { slot: 'cpu', sourceId: '461983', brand: 'AMD', name: 'AMD Ryzen 7 7800X3D', priceEur: 356.98, specs: { 'Core Count': '8', Microarchitecture: 'Zen 4', TDP: '120 W' } },
  { slot: 'cpu', sourceId: '553184', brand: 'AMD', name: 'AMD Ryzen 7 9800X3D', priceEur: 388.9, specs: { 'Core Count': '8', Microarchitecture: 'Zen 5', TDP: '120 W' } },
  { slot: 'cpu', sourceId: '329297', brand: 'AMD', name: 'AMD Ryzen 5 5600X', priceEur: 161, specs: { 'Core Count': '6', Microarchitecture: 'Zen 3', TDP: '65 W' } },
  { slot: 'cpu', sourceId: '398996', brand: 'Intel', name: 'Intel Core i5-12400F', priceEur: 164.98, specs: { 'Core Count': '6', Microarchitecture: 'Alder Lake', TDP: '65 W' } },
  { slot: 'cpu', sourceId: '493346', brand: 'Intel', name: 'Intel Core i5-14600K', priceEur: 260.94, specs: { 'Core Count': '14', Microarchitecture: 'Raptor Lake Refresh', TDP: '125 W' } },
  { slot: 'cpu', sourceId: '493348', brand: 'Intel', name: 'Intel Core i7-14700K', priceEur: 379.54, specs: { 'Core Count': '20', Microarchitecture: 'Raptor Lake Refresh', TDP: '125 W' } },
  { slot: 'cpu', sourceId: '549457', brand: 'Intel', name: 'Intel Core Ultra 5 245K', priceEur: 179.99, specs: { 'Core Count': '14', Microarchitecture: 'Arrow Lake', TDP: '125 W' } },
  { slot: 'cpu', sourceId: '549455', brand: 'Intel', name: 'Intel Core Ultra 7 265K', priceEur: 322.32, specs: { 'Core Count': '20', Microarchitecture: 'Arrow Lake', TDP: '125 W' } },

  { slot: 'motherboard', sourceId: '438648', brand: 'MSI', name: 'MSI MAG B650 TOMAHAWK WIFI', priceEur: 179.25, specs: { 'Socket / CPU': 'AM5', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '505394', brand: 'Gigabyte', name: 'Gigabyte B650 GAMING X AX V2', priceEur: 129, specs: { 'Socket / CPU': 'AM5', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '438654', brand: 'MSI', name: 'MSI PRO B650M-A WIFI', priceEur: 189.99, specs: { 'Socket / CPU': 'AM5', 'Form Factor': 'Micro ATX' } },
  { slot: 'motherboard', sourceId: '441785', brand: 'Asus', name: 'Asus ROG STRIX B650E-I GAMING WIFI', priceEur: 229.56, specs: { 'Socket / CPU': 'AM5', 'Form Factor': 'Mini ITX' } },
  { slot: 'motherboard', sourceId: '308938', brand: 'MSI', name: 'MSI B550M PRO-VDH WIFI', priceEur: 102.05, specs: { 'Socket / CPU': 'AM4', 'Form Factor': 'Micro ATX' } },
  { slot: 'motherboard', sourceId: '302139', brand: 'MSI', name: 'MSI B550-A PRO', priceEur: 106.52, specs: { 'Socket / CPU': 'AM4', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '436813', brand: 'Asus', name: 'Asus PRIME Z790-P WIFI', priceEur: 184.99, specs: { 'Socket / CPU': 'LGA1700', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '465807', brand: 'MSI', name: 'MSI B760 GAMING PLUS WIFI', priceEur: 130.94, specs: { 'Socket / CPU': 'LGA1700', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '450735', brand: 'MSI', name: 'MSI PRO B760-P WIFI DDR4', priceEur: 119.99, specs: { 'Socket / CPU': 'LGA1700', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '402358', brand: 'Gigabyte', name: 'Gigabyte B660M DS3H DDR4', priceEur: 113.99, specs: { 'Socket / CPU': 'LGA1700', 'Form Factor': 'Micro ATX' } },
  { slot: 'motherboard', sourceId: '549513', brand: 'MSI', name: 'MSI MAG Z890 TOMAHAWK WIFI', priceEur: 297.9, specs: { 'Socket / CPU': 'LGA1851', 'Form Factor': 'ATX' } },
  { slot: 'motherboard', sourceId: '564691', brand: 'MSI', name: 'MSI PRO B860M-A WIFI', priceEur: 159, specs: { 'Socket / CPU': 'LGA1851', 'Form Factor': 'Micro ATX' } },

  { slot: 'cooler', sourceId: '425596', brand: 'Thermalright', name: 'Thermalright Peerless Assassin 120 SE', priceEur: 46.9, specs: {} },
  { slot: 'cooler', sourceId: '459705', brand: 'Thermalright', name: 'Thermalright Phantom Spirit 120 SE', priceEur: 37.36, specs: {} },
  { slot: 'cooler', sourceId: '414135', brand: 'Deepcool', name: 'Deepcool AK400', priceEur: 43.65, specs: {} },
  { slot: 'cooler', sourceId: '196660', brand: 'Cooler Master', name: 'Cooler Master Hyper 212 Black Edition', priceEur: 33.2, specs: {} },
  { slot: 'cooler', sourceId: '262078', brand: 'Noctua', name: 'Noctua NH-U12S chromax.black', priceEur: 89.9, specs: {} },
  { slot: 'cooler', sourceId: '261910', brand: 'Noctua', name: 'Noctua NH-D15 chromax.black', priceEur: 118.49, specs: {} },
  { slot: 'cooler', sourceId: '278064', brand: 'Noctua', name: 'Noctua NH-L9a-AM4 chromax.black', priceEur: 59.95, specs: {} },
  { slot: 'cooler', sourceId: '578015', brand: 'ARCTIC', name: 'ARCTIC Liquid Freezer III Pro 360', priceEur: 81.48, specs: { 'Radiator Size': '360 mm' } },

  { slot: 'memory', sourceId: '435139', brand: 'G.Skill', name: 'G.Skill Flare X5 32 GB', priceEur: 358.9, specs: { Speed: 'DDR5-6000', Modules: '2 x 16GB' } },
  { slot: 'memory', sourceId: '471700', brand: 'Corsair', name: 'Corsair Vengeance 32 GB', priceEur: 559.99, specs: { Speed: 'DDR5-6000', Modules: '2 x 16GB' } },
  { slot: 'memory', sourceId: '435128', brand: 'G.Skill', name: 'G.Skill Trident Z5 Neo RGB 32 GB', priceEur: 499.99, specs: { Speed: 'DDR5-6000', Modules: '2 x 16GB' } },
  { slot: 'memory', sourceId: '244620', brand: 'Corsair', name: 'Corsair Vengeance LPX 32 GB', priceEur: 199.99, specs: { Speed: 'DDR4-3200', Modules: '2 x 16GB' } },
  { slot: 'memory', sourceId: '266012', brand: 'Corsair', name: 'Corsair Vengeance LPX 32 GB', priceEur: 247.89, specs: { Speed: 'DDR4-3600', Modules: '2 x 16GB' } },
  { slot: 'memory', sourceId: '49519', brand: 'G.Skill', name: 'G.Skill Ripjaws V 32 GB', priceEur: 252.8, specs: { Speed: 'DDR4-3200', Modules: '2 x 16GB' } },

  { slot: 'gpu', sourceId: '558720', brand: 'ASRock', name: 'ASRock Challenger OC', priceEur: 319.99, specs: { Chipset: 'Arc B580', Length: '249 mm', Memory: '12 GB' } },
  { slot: 'gpu', sourceId: '580375', brand: 'Gigabyte', name: 'Gigabyte WINDFORCE OC', priceEur: 349.99, specs: { Chipset: 'GeForce RTX 5060', Length: '199 mm', Memory: '8 GB' } },
  { slot: 'gpu', sourceId: '580313', brand: 'Asus', name: 'Asus DUAL OC', priceEur: 594.94, specs: { Chipset: 'GeForce RTX 5060 Ti', Length: '229 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '587537', brand: 'Gigabyte', name: 'Gigabyte GAMING OC', priceEur: 408.9, specs: { Chipset: 'Radeon RX 9060 XT', Length: '281 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '573245', brand: 'Sapphire', name: 'Sapphire PULSE', priceEur: 628.9, specs: { Chipset: 'Radeon RX 9070', Length: '280 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '563954', brand: 'Asus', name: 'Asus PRIME OC', priceEur: 642, specs: { Chipset: 'GeForce RTX 5070', Length: '306 mm', Memory: '12 GB' } },
  { slot: 'gpu', sourceId: '571013', brand: 'PNY', name: 'PNY OC', priceEur: 966.9, specs: { Chipset: 'GeForce RTX 5070 Ti', Length: '300 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '565953', brand: 'NVIDIA', name: 'NVIDIA Founders Edition', priceEur: 1499.99, specs: { Chipset: 'GeForce RTX 5080', Length: '304 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '563972', brand: 'Asus', name: 'Asus ROG Astral OC', priceEur: 1615.44, specs: { Chipset: 'GeForce RTX 5080', Length: '358 mm', Memory: '16 GB' } },
  { slot: 'gpu', sourceId: '564253', brand: 'NVIDIA', name: 'NVIDIA Founders Edition', priceEur: 4289.99, specs: { Chipset: 'GeForce RTX 5090', Length: '304 mm', Memory: '32 GB' } },

  { slot: 'storage', sourceId: '438388', brand: 'Samsung', name: 'Samsung 990 Pro', priceEur: 209.99, specs: { Capacity: '1 TB', Interface: 'M.2 PCIe 4.0 X4' } },
  { slot: 'storage', sourceId: '438389', brand: 'Samsung', name: 'Samsung 990 Pro', priceEur: 334.98, specs: { Capacity: '2 TB', Interface: 'M.2 PCIe 4.0 X4' } },
  { slot: 'storage', sourceId: '428218', brand: 'Western Digital', name: 'Western Digital WD_Black SN850X', priceEur: 202.23, specs: { Capacity: '1 TB', Interface: 'M.2 PCIe 4.0 X4' } },
  { slot: 'storage', sourceId: '428220', brand: 'Western Digital', name: 'Western Digital WD_Black SN850X', priceEur: 344.84, specs: { Capacity: '2 TB', Interface: 'M.2 PCIe 4.0 X4' } },
  { slot: 'storage', sourceId: '422206', brand: 'Crucial', name: 'Crucial P3 Plus', priceEur: 265.99, specs: { Capacity: '2 TB', Interface: 'M.2 PCIe 4.0 X4' } },
  { slot: 'storage', sourceId: '357366', brand: 'Samsung', name: 'Samsung 980', priceEur: 265, specs: { Capacity: '1 TB', Interface: 'M.2 PCIe 3.0 X4' } },
  { slot: 'storage', sourceId: '402500', brand: 'Western Digital', name: 'Western Digital Black SN770', priceEur: 300, specs: { Capacity: '1 TB', Interface: 'M.2 PCIe 4.0 X4' } },

  { slot: 'psu', sourceId: '415693', brand: 'MSI', name: 'MSI MAG A550BN', priceEur: 49.5, specs: { Wattage: '550 W', 'Efficiency Rating': '80+ Bronze' } },
  { slot: 'psu', sourceId: '487088', brand: 'MSI', name: 'MSI MAG A650GL', priceEur: 69.95, specs: { Wattage: '650 W', 'Efficiency Rating': '80+ Gold' } },
  { slot: 'psu', sourceId: '460827', brand: 'Corsair', name: 'Corsair RM750e (2023)', priceEur: 123.7, specs: { Wattage: '750 W', 'Efficiency Rating': '80+ Gold' } },
  { slot: 'psu', sourceId: '478401', brand: 'MSI', name: 'MSI MAG A850GL PCIE5', priceEur: 109.99, specs: { Wattage: '850 W', 'Efficiency Rating': '80+ Gold' } },
  { slot: 'psu', sourceId: '460828', brand: 'Corsair', name: 'Corsair RM850e (2023)', priceEur: 112.9, specs: { Wattage: '850 W', 'Efficiency Rating': '80+ Gold' } },
  { slot: 'psu', sourceId: '460829', brand: 'Corsair', name: 'Corsair RM1000e (2023)', priceEur: 170.99, specs: { Wattage: '1000 W', 'Efficiency Rating': '80+ Gold' } },

  { slot: 'case', sourceId: '165140', brand: 'Cooler Master', name: 'Cooler Master MasterBox Q300L', priceEur: 49.99, specs: { Type: 'MicroATX Mini Tower' } },
  { slot: 'case', sourceId: '124307', brand: 'Fractal Design', name: 'Fractal Design Meshify C', priceEur: 100.8, specs: { Type: 'ATX Mid Tower' } },
  { slot: 'case', sourceId: '446881', brand: 'Fractal Design', name: 'Fractal Design North', priceEur: 109.8, specs: { Type: 'ATX Mid Tower' } },
  { slot: 'case', sourceId: '319350', brand: 'Corsair', name: 'Corsair 4000D Airflow', priceEur: 104.6, specs: { Type: 'ATX Mid Tower' } },
  { slot: 'case', sourceId: '541941', brand: 'NZXT', name: 'NZXT H5 Flow (2024)', priceEur: 64.36, specs: { Type: 'ATX Mid Tower' } },
  { slot: 'case', sourceId: '423817', brand: 'Fractal Design', name: 'Fractal Design Pop Air', priceEur: 78.73, specs: { Type: 'ATX Mid Tower' } },
  { slot: 'case', sourceId: '544279', brand: 'Lian Li', name: 'Lian Li A3-mATX', priceEur: 95.8, specs: { Type: 'MicroATX Mini Tower' } },
]
