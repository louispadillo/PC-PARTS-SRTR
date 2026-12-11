import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import magnifyingGlass from '../assets/icons/magnifying-glass.svg'
import xIcon from '../assets/icons/x.svg'
import { useSearchSuggestions } from '../hooks/useSearchSuggestions'
import styles from './SearchBar.module.css'

const MAX_SUGGESTIONS = 5

interface SearchBarProps {
  /** The search currently applied; the field resets to it when it changes. */
  query: string
  onSearch: (query: string) => void
  className?: string
}

/**
 * Figma "Search bar": Default (empty), Filled (has text + submit arrow) and
 * Dropdown (live product suggestions while typing).
 */
export function SearchBar({ query, onSearch, className = '' }: SearchBarProps) {
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(query)
  const [appliedQuery, setAppliedQuery] = useState(query)
  const [focused, setFocused] = useState(false)
  // Closed after picking or submitting; reopens on the next keystroke.
  const [dismissed, setDismissed] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  if (query !== appliedQuery) {
    setAppliedQuery(query)
    setDraft(query)
  }

  const suggestions = useSearchSuggestions(draft, MAX_SUGGESTIONS)
  const filled = draft.trim() !== ''
  const open = focused && filled && !dismissed && suggestions.length > 0
  const active = open && activeIndex < suggestions.length ? activeIndex : -1

  function submit(value: string) {
    setDraft(value)
    setDismissed(true)
    setActiveIndex(-1)
    onSearch(value.trim())
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    submit(active >= 0 ? suggestions[active].product.name : draft)
  }

  function handleChange(value: string) {
    setDraft(value)
    setDismissed(false)
    setActiveIndex(-1)
    // Clearing the field clears an applied search.
    if (value.trim() === '' && query !== '') onSearch('')
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      // Search inputs clear themselves on Escape by default; only close the dropdown.
      event.preventDefault()
      setDismissed(true)
      setActiveIndex(-1)
      return
    }
    if (!open || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    // Wraps through "no row selected" (-1), which submits the typed text.
    setActiveIndex(((active + step + 1 + suggestions.length + 1) % (suggestions.length + 1)) - 1)
  }

  return (
    <div className={`${styles.anchor} ${className}`}>
      <div
        className={`${styles.bar} ${filled ? styles.filled : ''} ${open ? styles.open : ''}`}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
        }}
      >
        <form role="search" className={styles.row} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <img src={magnifyingGlass} width={20} height={20} alt="" className={styles.icon} />
            <span className="visually-hidden">Search products</span>
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              className={styles.input}
              placeholder="Search SRTR"
              value={draft}
              onChange={(e) => handleChange(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            />
          </label>
          {filled && (
            <button
              type="button"
              className={styles.clear}
              aria-label="Clear search"
              onClick={() => {
                handleChange('')
                inputRef.current?.focus()
              }}
            >
              <img src={xIcon} width={20} height={20} alt="" />
            </button>
          )}
        </form>

        <div className={styles.dropdown}>
          <div className={styles.dropdownInner}>
            <ul id={listId} role="listbox" aria-label="Suggestions" className={styles.list}>
              {suggestions.map(({ product, categoryLabel }, i) => (
                <li
                  key={product.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`${styles.option} ${i === active ? styles.active : ''}`}
                  // Keep focus in the input so the dropdown doesn't close before the click lands.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(-1)}
                  onClick={() => submit(product.name)}
                >
                  <span className={styles.optionName}>{product.name}</span>
                  <span className={styles.optionCategory}>{categoryLabel}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
