/**
 * "Sort By" dropdown that sits beside the search bar. A pill showing the
 * current choice that opens a list of sort options, with keyboard navigation
 * (arrows, Home, End, Enter, Escape) and closing when focus leaves it.
 */

import { useId, useState, type KeyboardEvent } from 'react'
import caretDown from '../assets/icons/caret-down-20.svg'
import { SORT_OPTIONS, type SortOrder } from '../data/catalog'
import styles from './SortDropdown.module.css'

interface SortDropdownProps {
  value: SortOrder
  onChange: (value: SortOrder) => void
  className?: string
}

export function SortDropdown({ value, onChange, className = '' }: SortDropdownProps) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const selectedIndex = SORT_OPTIONS.findIndex((option) => option.value === value)
  const selected = SORT_OPTIONS[selectedIndex] ?? SORT_OPTIONS[0]

  function openList() {
    setActiveIndex(Math.max(selectedIndex, 0))
    setOpen(true)
  }

  function choose(index: number) {
    onChange(SORT_OPTIONS[index].value)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    const last = SORT_OPTIONS.length - 1

    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault()
        setOpen(false)
      }
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openList()
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => Math.min(last, Math.max(0, index + step)))
      return
    }

    if (open && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault()
      setActiveIndex(event.key === 'Home' ? 0 : last)
      return
    }

    if (open && event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      choose(activeIndex)
    }
  }

  return (
    <div className={`${styles.anchor} ${className}`}>
      <div
        className={`${styles.box} ${open ? styles.open : ''}`}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}
      >
        <button
          type="button"
          className={styles.button}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`Sort by: ${selected.label}`}
          aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.label}>Sort By: {selected.label}</span>
          <img className={styles.caret} src={caretDown} width={20} height={20} alt="" />
        </button>

        <div className={styles.dropdown}>
          <div className={styles.dropdownInner}>
            <ul id={listId} role="listbox" aria-label="Sort by" className={styles.list}>
              {SORT_OPTIONS.map((option, index) => (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={option.value === value}
                  className={`${styles.option} ${index === activeIndex ? styles.active : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
