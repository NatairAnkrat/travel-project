import { useState } from 'react'

/**
 * Filters an already-fetched list client-side as the user types — for
 * reference data with no server-side search (e.g. /languages, /currencies:
 * full table, no query param). For data too large to fetch up front and
 * search server-side instead, see CityAutocomplete.
 */
interface Props<T> {
  items: T[]
  value: T | null
  onChange: (item: T | null) => void
  getLabel: (item: T) => string
  getKey: (item: T) => string
  placeholder?: string
  loading?: boolean
}

export function SearchSelect<T>({ items, value, onChange, getLabel, getKey, placeholder, loading }: Props<T>) {
  const [query, setQuery] = useState(value ? getLabel(value) : '')
  const [open, setOpen] = useState(false)

  const filtered = query.trim()
    ? items.filter((item) => getLabel(item).toLowerCase().includes(query.trim().toLowerCase()))
    : items

  function handleQueryChange(next: string) {
    setQuery(next)
    setOpen(true)
    if (value) onChange(null)
  }

  function handleSelect(item: T) {
    onChange(item)
    setQuery(getLabel(item))
    setOpen(false)
  }

  return (
    <div className="autocomplete">
      <input
        value={query}
        onChange={(e) => handleQueryChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        autoComplete="off"
        required
      />
      {open && (loading || filtered.length > 0) && (
        <ul className="autocomplete-results">
          {loading && <li className="autocomplete-status">Loading…</li>}
          {!loading &&
            filtered.map((item) => (
              <li key={getKey(item)}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelect(item)}>
                  {getLabel(item)}
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
