/**
 * PC builder page: pick one part per slot, see fit warnings, power and total,
 * then add the whole build to the cart. Parts go into the cart as their shop
 * catalog entries, so they match the same part added from the shop. The build
 * is kept in localStorage.
 */

import { useEffect, useState } from 'react'
import { useCart } from '../cart/CartContext'
import { CheckIcon } from '../components/icons'
import { SLOTS, builderParts, type BuilderPart, type SlotId } from '../data/builderParts'
import { loadCategory, toCartProduct, type CategoryId } from '../data/catalog'
import { checkBuild, estimatedWatts, type Build } from '../lib/compatibility'
import { formatMoney } from '../lib/format'
import styles from './BuilderPage.module.css'

const BUILD_KEY = 'srtr.build.v1'

const CATALOG_CATEGORY: Record<SlotId, CategoryId> = {
  cpu: 'cpu',
  motherboard: 'motherboard',
  cooler: 'cooling',
  memory: 'memory',
  gpu: 'gpu',
  storage: 'storage',
  psu: 'power-supplies',
  case: 'cases',
}

async function toShopProduct({ slot, product }: BuilderPart) {
  const list = await loadCategory(CATALOG_CATEGORY[slot]).catch(() => [])
  const match = list.find((entry) => entry.id === product.id)
  return match ? toCartProduct(match) : product
}

function readBuild(): Build {
  try {
    const stored = JSON.parse(localStorage.getItem(BUILD_KEY) ?? '{}') as Record<string, unknown>
    const build: Build = {}
    for (const { id } of SLOTS) {
      const match = builderParts.find((part) => part.slot === id && part.product.id === stored?.[id])
      if (match) build[id] = match
    }
    return build
  } catch {
    return {}
  }
}

function writeBuild(build: Build): void {
  const ids = Object.fromEntries(
    Object.entries(build).map(([slot, part]) => [slot, part.product.id]),
  )
  try {
    localStorage.setItem(BUILD_KEY, JSON.stringify(ids))
  } catch {
  }
}

export function BuilderPage() {
  const { add } = useCart()
  const [build, setBuild] = useState<Build>(readBuild)
  const [openSlot, setOpenSlot] = useState<SlotId | null>('cpu')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    writeBuild(build)
  }, [build])

  const chosen = SLOTS.flatMap(({ id }) => build[id] ?? [])
  const issues = checkBuild(build)
  const watts = estimatedWatts(build)
  const totalCents = chosen.reduce((total, part) => total + part.product.priceCents, 0)
  const missing = SLOTS.filter(({ id }) => !build[id])

  function select(part: BuilderPart) {
    const next: Build = { ...build, [part.slot]: part }
    setBuild(next)

    const start = SLOTS.findIndex(({ id }) => id === part.slot)
    const upcoming = [...SLOTS.slice(start + 1), ...SLOTS.slice(0, start)].find(
      ({ id }) => !next[id],
    )
    setOpenSlot(upcoming?.id ?? null)
    requestAnimationFrame(() => {
      document.getElementById(`slot-${upcoming?.id ?? part.slot}`)?.focus()
    })
  }

  async function addBuild() {
    setAdding(true)
    const parts = await Promise.all(chosen.map(toShopProduct))
    parts.forEach((part) => add(part))
    setAdding(false)
  }

  function removePart(slot: SlotId) {
    setBuild((current) => {
      const next = { ...current }
      delete next[slot]
      return next
    })
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Build your PC</h1>
        <p className={styles.lead}>
          Pick the parts one at a time. We flag common fit problems as you go.
        </p>
      </header>

      <div className={styles.grid}>
        <div className={styles.slots}>
          {SLOTS.map(({ id, label }, index) => {
            const selected = build[id]
            const open = openSlot === id
            const flagged = issues.some((issue) => issue.slots.includes(id))
            const options = builderParts.filter((part) => part.slot === id)

            return (
                <section
                  key={id}
                  className={styles.slot}
                  data-flagged={flagged || undefined}
                >
                  <h2>
                    <button
                      type="button"
                      id={`slot-${id}`}
                      className={styles.slotHead}
                      aria-expanded={open}
                      aria-controls={`options-${id}`}
                      onClick={() => setOpenSlot(open ? null : id)}
                    >
                      <span className={styles.step} data-done={Boolean(selected) || undefined}>
                        {selected ? <CheckIcon size={12} strokeWidth={2.6} /> : index + 1}
                      </span>
                      <span className={styles.slotText}>
                        <span className={styles.slotLabel}>{label}</span>
                        <span className={styles.slotPick}>
                          {selected ? selected.product.name : 'Not chosen'}
                        </span>
                      </span>
                      {selected && (
                        <span className={styles.price}>{formatMoney(selected.product.priceCents)}</span>
                      )}
                      <span className={styles.action}>
                        {open ? 'Close' : selected ? 'Change' : 'Choose'}
                      </span>
                    </button>
                  </h2>

                {open && (
                  <div className={styles.panel} id={`options-${id}`}>
                    <ul className={styles.options}>
                      {options.map((part) => {
                        const warnings = checkBuild({ ...build, [id]: part }).filter((issue) =>
                          issue.slots.includes(id),
                        )
                        return (
                          <li key={part.product.id}>
                            <button
                              type="button"
                              className={styles.option}
                              aria-pressed={selected?.product.id === part.product.id}
                              onClick={() => select(part)}
                            >
                              <span className={styles.optionText}>
                                <span className={styles.optionName}>{part.product.name}</span>
                                <span className={styles.optionSpecs}>{part.summary}</span>
                                {warnings.map((issue) => (
                                  <span key={issue.message} className={styles.warning}>
                                    {issue.message}
                                  </span>
                                ))}
                              </span>
                              <span className={styles.price}>
                                {formatMoney(part.product.priceCents)}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                    {selected && (
                      <button type="button" className={styles.remove} onClick={() => removePart(id)}>
                        Remove {label.toLowerCase()}
                      </button>
                    )}
                  </div>
                )}
                </section>
            )
          })}
        </div>

        <aside className={styles.aside} aria-labelledby="build-summary">
          <h2 className={styles.summaryTitle} id="build-summary">
            Your build
          </h2>

          <dl className={styles.rows}>
            <div>
              <dt>Parts chosen</dt>
              <dd>
                {chosen.length} of {SLOTS.length}
              </dd>
            </div>
            <div>
              <dt>Estimated power</dt>
              <dd>{watts ? `${watts} W` : '–'}</dd>
            </div>
          </dl>

          <div role="status">
            {issues.length > 0 ? (
              <ul className={styles.issues}>
                {issues.map((issue) => (
                  <li key={issue.message}>{issue.message}</li>
                ))}
              </ul>
            ) : chosen.length > 1 ? (
              <p className={styles.ok}>
                <CheckIcon size={13} />
                No conflicts found
              </p>
            ) : null}
          </div>

          <div className={styles.total}>
            <span>Total</span>
            <strong>{formatMoney(totalCents)}</strong>
          </div>

          <button
            type="button"
            className={styles.primary}
            disabled={adding || chosen.length === 0 || issues.length > 0}
            onClick={addBuild}
          >
            Add build to cart
          </button>
          <button
            type="button"
            className={styles.ghost}
            disabled={chosen.length === 0}
            onClick={() => {
              setBuild({})
              setOpenSlot('cpu')
            }}
          >
            Start over
          </button>

          {chosen.length > 0 && missing.length > 0 && (
            <p className={styles.note}>
              Still to choose: {missing.map(({ label }) => label.toLowerCase()).join(', ')}.
            </p>
          )}
          <p className={styles.note}>
            Fit checks are a guide. Confirm sizes with the maker before buying.
          </p>
        </aside>
      </div>
    </div>
  )
}
