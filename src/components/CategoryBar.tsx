/**
 * Row of category tiles above the product grid. "All" is selected when no
 * category is chosen, and clicking the selected category again clears it.
 */

import type { Category, CategoryId } from '../data/catalog'
import all from '../assets/categories/all.png'
import cases from '../assets/categories/cases.png'
import cooling from '../assets/categories/cooling.png'
import cpu from '../assets/categories/cpu.png'
import gpu from '../assets/categories/gpu.png'
import memory from '../assets/categories/memory.png'
import motherboard from '../assets/categories/motherboard.png'
import powerSupplies from '../assets/categories/power-supplies.png'
import storage from '../assets/categories/storage.png'
import styles from './CategoryBar.module.css'

const ICONS: Record<CategoryId, { src: string; size: number }> = {
  cpu: { src: cpu, size: 80 },
  gpu: { src: gpu, size: 100 },
  motherboard: { src: motherboard, size: 80 },
  memory: { src: memory, size: 100 },
  storage: { src: storage, size: 80 },
  'power-supplies': { src: powerSupplies, size: 80 },
  cooling: { src: cooling, size: 80 },
  cases: { src: cases, size: 80 },
}

interface CategoryBarProps {
  categories: Category[]
  selected: CategoryId | null
  onSelect: (id: CategoryId | null) => void
}

export function CategoryBar({ categories, selected, onSelect }: CategoryBarProps) {
  return (
    <nav aria-label="Categories">
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={`${styles.item} ${selected === null ? styles.selected : ''}`}
            aria-pressed={selected === null}
            onClick={() => onSelect(null)}
          >
            <span className={styles.icon}>
              <img src={all} width={80} height={80} alt="" />
            </span>
            <span className={styles.title}>All</span>
          </button>
        </li>
        {categories.map((category) => {
          const isSelected = category.id === selected
          const icon = ICONS[category.id]
          return (
            <li key={category.id}>
              <button
                type="button"
                className={`${styles.item} ${isSelected ? styles.selected : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(isSelected ? null : category.id)}
              >
                <span className={styles.icon}>
                  <img src={icon.src} width={icon.size} height={icon.size} alt="" />
                </span>
                <span className={styles.title}>{category.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
