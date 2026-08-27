import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import * as travelsApi from '../api/travels'
import * as searchApi from '../api/search'
import { nightsBetween } from '../lib/dates'
import { ApiError } from '../lib/apiClient'
import { useToast } from '../toast/ToastContext'
import { CityAutocomplete } from '../components/CityAutocomplete'
import type { CityView, FlightOffer, HotelOffer } from '../api/types'

type Step = 'basics' | 'subgroups'

interface Subgroup {
  groupId: number
  adults: number
  children: number
  childrenAges: number[]
  budgetMax: string
  wheelchairAccessible: boolean
  preferences: string
}

function newSubgroup(groupId: number): Subgroup {
  return { groupId, adults: 1, children: 0, childrenAges: [], budgetMax: '', wheelchairAccessible: false, preferences: '' }
}

// Cheapest offer by a price accessor (offers without a price sort last; if none
// have a price we still return the first so a subgroup isn't dropped).
function cheapestBy<T>(offers: T[], price: (o: T) => number | null | undefined): T | undefined {
  if (offers.length === 0) return undefined
  return [...offers].sort((a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity))[0]
}

export function TripPlanningPage() {
  const { groupId: travelGroupId } = useParams<{ groupId: string }>()
  const { userId } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [step, setStep] = useState<Step>('basics')

  // --- trip basics ---
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [destinationCity, setDestinationCity] = useState<CityView | null>(null)
  const [originCityName, setOriginCityName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [dateRangeDays, setDateRangeDays] = useState(2)
  const [userPreferences, setUserPreferences] = useState('')
  const [travelPace, setTravelPace] = useState('moderate')

  // --- subgroups: each is one booking unit — one shared flight, one shared
  // hotel room (or set of rooms), never split across two bookings. ---
  const [subgroups, setSubgroups] = useState<Subgroup[]>([newSubgroup(1)])
  const [nextGroupId, setNextGroupId] = useState(2)

  const [loading, setLoading] = useState(false)

  function updateSubgroup(groupId: number, patch: Partial<Subgroup>) {
    setSubgroups((groups) => groups.map((g) => (g.groupId === groupId ? { ...g, ...patch } : g)))
  }

  function setChildrenCount(groupId: number, count: number) {
    setSubgroups((groups) =>
      groups.map((g) => {
        if (g.groupId !== groupId) return g
        const ages = Array.from({ length: count }, (_, i) => g.childrenAges[i] ?? 0)
        return { ...g, children: count, childrenAges: ages }
      }),
    )
  }

  function addSubgroup() {
    setSubgroups((groups) => [...groups, newSubgroup(nextGroupId)])
    setNextGroupId((n) => n + 1)
  }

  function removeSubgroup(groupId: number) {
    setSubgroups((groups) => groups.filter((g) => g.groupId !== groupId))
  }

  function baseGroupInputs() {
    return subgroups.map((s) => ({
      group_id: s.groupId,
      adults: s.adults,
      children: s.children,
      children_ages: s.childrenAges,
      budget_max: s.budgetMax ? Number(s.budgetMax) : null,
      wheelchair_accessible: s.wheelchairAccessible,
      preferences: s.preferences,
    }))
  }

  // Search flights + hotels and let the planner build the trip — no manual
  // per-subgroup picking. We auto-select the cheapest offer per subgroup and
  // hand those to generation (recommendation-service). Real "let Claude compare
  // and combine" optimization is a later backend step.
  function labelFor(groupId: number) {
    const idx = subgroups.findIndex((s) => s.groupId === groupId)
    return `Subgroup ${idx + 1}`
  }

  async function handleGenerate() {
    if (!travelGroupId || !userId || !destinationCity) return
    setLoading(true)
    try {
      // 1) flights
      const flightRes = await searchApi.searchFlights({
        origin_city: originCityName,
        destination_city: destinationCity.name,
        base_departure_date: startDate,
        trip_length_nights: nightsBetween(startDate, endDate),
        date_range_days: dateRangeDays,
        top_n_outbound: 1,
        groups: baseGroupInputs(),
      })
      // 2) auto-pick cheapest flight per subgroup
      const pickedFlights: Record<number, FlightOffer> = {}
      for (const sg of subgroups) {
        const best = cheapestBy(flightRes.offers.filter((o) => o.group_id === sg.groupId), (o) => o.price)
        if (!best) {
          showToast(`No flights found for ${labelFor(sg.groupId)} — try different dates or origin`)
          return
        }
        pickedFlights[sg.groupId] = best
      }

      // 3) hotels — stay dates come from the chosen flights
      const pairs = new Map<string, [string, string]>()
      for (const o of Object.values(pickedFlights)) {
        pairs.set(`${o.outbound_date}|${o.return_date}`, [o.outbound_date, o.return_date])
      }
      const hotelRes = await searchApi.searchHotels({
        location: destinationCity.name,
        stay_date_ranges: Array.from(pairs.values()),
        groups: baseGroupInputs(),
      })
      // 4) auto-pick cheapest hotel per subgroup
      const pickedHotels: Record<number, HotelOffer> = {}
      for (const sg of subgroups) {
        const best = cheapestBy(hotelRes.offers.filter((o) => o.group_id === sg.groupId), (o) => o.total_price)
        if (!best) {
          showToast(`No hotels found for ${labelFor(sg.groupId)} — try different dates`)
          return
        }
        pickedHotels[sg.groupId] = best
      }

      // 5) create the travel + kick off generation
      const res = await travelsApi.createTravel({
        group_id: travelGroupId,
        created_by: userId,
        title,
        description: description || null,
        destination_city_id: destinationCity.id,
        start_date: startDate,
        end_date: endDate,
        groups: subgroups.map((s) => ({
          group_id: s.groupId,
          adults: s.adults,
          children: s.children,
          budget_max: s.budgetMax ? Number(s.budgetMax) : null,
          wheelchair_accessible: s.wheelchairAccessible,
          preferences: s.preferences,
        })),
        user_preferences: userPreferences,
        travel_pace: travelPace,
        flight_offers: subgroups.map((s) => pickedFlights[s.groupId]).filter(Boolean),
        hotel_offers: subgroups.map((s) => pickedHotels[s.groupId]).filter(Boolean),
      })
      navigate(`/travels/${res.travelId}/status/generation/${res.jobId}`)
    } catch (err) {
      showToast(err instanceof ApiError ? `Couldn't start generation (${err.status})` : 'Search or generation failed — try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>Plan a new travel</h1>
      <p className="steps">
        {(['basics', 'subgroups'] as Step[]).map((s) => (
          <span key={s} className={s === step ? 'step active' : 'step'}>
            {s}
          </span>
        ))}
      </p>

      {step === 'basics' && (
        <section className="form-card">
          <h2>Trip basics</h2>
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <label>
            Destination city
            <CityAutocomplete value={destinationCity} onChange={setDestinationCity} placeholder="Search for a city…" />
          </label>
          {destinationCity && destinationCity.name !== 'Berlin' && (
            <p className="info-note">
              Heads up: itinerary generation is still hardcoded to plan for Berlin regardless of which city is
              selected here — picking {destinationCity.name} will likely produce an itinerary that doesn't match
              this destination until that's fixed on the backend.
            </p>
          )}
          <label>
            Origin city (free text, for flight/hotel search — e.g. "Paris")
            <input value={originCityName} onChange={(e) => setOriginCityName(e.target.value)} required />
          </label>

          <label>
            Start date
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
          <label>
            End date
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
          <label>
            Flexible by ± days (how far around the start date to search for cheaper flights)
            <input type="number" min={0} value={dateRangeDays} onChange={(e) => setDateRangeDays(Number(e.target.value))} />
          </label>
          <label>
            Travel pace
            <select value={travelPace} onChange={(e) => setTravelPace(e.target.value)}>
              <option value="relaxed">relaxed</option>
              <option value="moderate">moderate</option>
              <option value="packed">packed</option>
            </select>
          </label>
          <label>
            Preferences (free text — food, interests, must-see places)
            <textarea value={userPreferences} onChange={(e) => setUserPreferences(e.target.value)} />
          </label>

          <button
            type="button"
            className="primary"
            disabled={!title || !destinationCity || !originCityName || !startDate || !endDate}
            onClick={() => setStep('subgroups')}
          >
            Next: subgroups
          </button>
        </section>
      )}

      {step === 'subgroups' && (
        <section>
          <h2>Subgroups</h2>
          <p>
            Each subgroup is one booking unit: everyone in it shares the same flight and the same hotel room(s) —
            a subgroup can book multiple rooms, but it's never split across two different flights or hotels.
          </p>
          {subgroups.map((sg, idx) => (
            <div className="card" key={sg.groupId}>
              <h3>Subgroup {idx + 1}</h3>
              <label>
                Adults
                <input type="number" min={1} value={sg.adults} onChange={(e) => updateSubgroup(sg.groupId, { adults: Number(e.target.value) })} />
              </label>
              <label>
                Children
                <input type="number" min={0} value={sg.children} onChange={(e) => setChildrenCount(sg.groupId, Number(e.target.value))} />
              </label>
              {sg.childrenAges.map((age, i) => (
                <label key={i}>
                  Child {i + 1} age
                  <input
                    type="number"
                    min={0}
                    max={17}
                    value={age}
                    onChange={(e) => {
                      const ages = [...sg.childrenAges]
                      ages[i] = Number(e.target.value)
                      updateSubgroup(sg.groupId, { childrenAges: ages })
                    }}
                  />
                </label>
              ))}
              <label>
                Budget max, EUR total (optional — covers flights + hotel + activities + food + local transport for this subgroup)
                <input type="number" value={sg.budgetMax} onChange={(e) => updateSubgroup(sg.groupId, { budgetMax: e.target.value })} />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={sg.wheelchairAccessible}
                  onChange={(e) => updateSubgroup(sg.groupId, { wheelchairAccessible: e.target.checked })}
                />
                Wheelchair accessible needed (accessibility only — not medical/dietary)
              </label>
              <label>
                Preferences (free text — this subgroup's own food/interest preferences)
                <textarea value={sg.preferences} onChange={(e) => updateSubgroup(sg.groupId, { preferences: e.target.value })} />
              </label>
              {subgroups.length > 1 && (
                <button type="button" onClick={() => removeSubgroup(sg.groupId)}>
                  Remove subgroup
                </button>
              )}
            </div>
          ))}
          <div className="actions">
            <button type="button" onClick={addSubgroup}>
              + Add subgroup (members addable later)
            </button>
          </div>

          <p className="info-note">
            We'll search flights and hotels for each subgroup and let the planner build the trip around them — no
            manual picking. (For now the cheapest option per subgroup is used; smarter comparison is coming.)
          </p>
          <div className="actions">
            <button type="button" onClick={() => setStep('basics')}>
              Back
            </button>
            <button type="button" className="primary" disabled={loading} onClick={handleGenerate}>
              {loading ? 'Searching & generating…' : 'Generate itinerary'}
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
