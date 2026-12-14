import { useRef, useState } from 'react'
import * as citiesApi from '../api/cities'
import type { CityView } from '../api/types'

const DEBOUNCE_MS = 300
const MIN_QUERY_LENGTH = 2

interface Props {
  value: CityView | null
  onChange: (city: CityView | null) => void
  placeholder?: string
}

function cityLabel(city: CityView): string {
  return `${city.name}, ${city.countryName}`
}

export function CityAutocomplete({ value, onChange, placeholder }: Props) {
  const [query, setQuery] = useState(value ? cityLabel(value) : '')
  const [results, setResults] = useState<CityView[]>([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<number | undefined>(undefined)

  function handleQueryChange(next: string) {
    setQuery(next)
    setOpen(true)
    // Typing again after a selection invalidates it — don't silently keep
    // submitting the old city once the visible text no longer matches it.
    if (value) onChange(null)

    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    if (next.trim().length < MIN_QUERY_LENGTH) {
      setResults([])
      return
    }
    debounceRef.current = window.setTimeout(async () => {
      setSearching(true)
      try {
        setResults(await citiesApi.searchCities(next.trim()))
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, DEBOUNCE_MS)
  }

  function handleSelect(city: CityView) {
    onChange(city)
    setQuery(cityLabel(city))
    setResults([])
    setOpen(false)
  }

  return (
    <div className="autocomplete">
      <input
        value={query}
        onChange={(e) => handleQueryChange(e.target.value)}
        onFocus={() => setOpen(true)}
        // Delay so a result's onClick fires before blur closes the dropdown.
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        autoComplete="off"
        required
      />
      {open && (searching || results.length > 0) && (
        <ul className="autocomplete-results">
          {searching && <li className="autocomplete-status">Searching…</li>}
          {!searching &&
            results.map((city) => (
              <li key={city.id}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelect(city)}>
                  {city.name}, {city.countryName}
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
