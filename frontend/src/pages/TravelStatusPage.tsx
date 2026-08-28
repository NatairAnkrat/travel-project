import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as travelsApi from '../api/travels'
import * as votesApi from '../api/votes'
import { useAuth } from '../auth/AuthContext'
import { Skeleton, SkeletonGroup } from '../components/Skeleton'
import { useToast } from '../toast/ToastContext'
import type { ItineraryOption, ScheduleItem, ScheduleItemType } from '../api/types'

/* ── icons ──────────────────────────────────────────────────────────── */
const I = ({ s = 16, c = 'currentColor', d }: { s?: number; c?: string; d: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
)
const PATHS: Record<string, string> = {
  flight: '<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.5.5 0 0 0-.5.8l3.2 4-2.5 2.5H3l2 2 2 2v-2.2l2.5-2.5 4 3.2a.5.5 0 0 0 .8-.5Z"/>',
  meal: '<path d="M6 3v8a2 2 0 0 0 4 0V3M8 11v10M18 3c-1.5 1.5-2 3-2 5s.5 2 2 2v11"/>',
  activity: '<path d="M3 21V9l9-6 9 6v12M3 21h18M9 21v-6h6v6"/>',
  transport: '<path d="M4 17V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11M4 17h16M8 21h8M7 12h10"/>',
  check_in: '<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18"/>',
  check_out: '<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  warn: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 17v.01"/>',
}
const ICON_BG: Record<string, string> = {
  flight: 'var(--color-accent-800)',
  meal: 'var(--color-accent-800)',
  activity: 'var(--color-accent-2-800)',
  transport: 'var(--color-neutral-800)',
  check_in: 'var(--color-accent-2-800)',
  check_out: 'var(--color-accent-2-800)',
}
const ICON_STROKE: Record<string, string> = {
  flight: 'var(--color-accent-200)',
  meal: 'var(--color-accent-200)',
  activity: 'var(--color-accent-2-200)',
  transport: 'var(--color-neutral-200)',
  check_in: 'var(--color-accent-2-200)',
  check_out: 'var(--color-accent-2-200)',
}

/* ── helpers ────────────────────────────────────────────────────────── */
const eur = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function dstr(d?: string) {
  if (!d) return ''
  const [, m, day] = d.split('-')
  return `${Number(day)} ${MONTHS[Number(m) - 1] ?? ''}`
}
function dateRange(option: ItineraryOption) {
  const ds = option.days.map((d) => d.date).filter(Boolean).sort()
  return ds.length ? `${dstr(ds[0])} – ${dstr(ds[ds.length - 1])}` : ''
}
function optionTotal(option: ItineraryOption) {
  return option.price_breakdown.reduce((s, p) => s + p.total_cost, 0)
}
// summary is "[Tier] rest…" — split the tier label off for a tag.
function splitSummary(summary: string): { tier: string | null; text: string } {
  const m = summary.match(/^\[(.+?)\]\s*(.*)$/s)
  return m ? { tier: m[1], text: m[2] } : { tier: null, text: summary }
}
function dayCost(items: ScheduleItem[]) {
  return items.reduce((s, it) => s + (it.cost_eur || 0), 0)
}

/* ── page ───────────────────────────────────────────────────────────── */
export function TravelStatusPage() {
  const { travelId, kind, jobId } = useParams<{ travelId: string; kind: 'generation' | 'edit'; jobId: string }>()
  const { userId } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const statusQuery = useQuery({
    queryKey: ['travel-status', kind, jobId],
    queryFn: () => (kind === 'edit' ? travelsApi.getEditStatus(jobId!) : travelsApi.getGenerationStatus(jobId!)),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'done' || status === 'failed' ? false : 4000
    },
  })

  const [instruction, setInstruction] = useState('')
  const [editing, setEditing] = useState(false)

  async function handleEdit(e: FormEvent) {
    e.preventDefault()
    if (!travelId || !userId || !instruction.trim()) return
    setEditing(true)
    try {
      const res = await travelsApi.editTravel(travelId, { requested_by: userId, changes: { instruction } })
      navigate(`/travels/${travelId}/status/edit/${res.job_id}`)
    } catch {
      showToast('Failed to start the edit')
    } finally {
      setEditing(false)
    }
  }

  if (!travelId || !jobId) return null

  const data = statusQuery.data
  const options = (data?.results ?? []).map((r) => r.option).filter((o): o is ItineraryOption => !!o?.days)
  const itineraryIds = Object.fromEntries((data?.results ?? []).map((r) => [r.option.option_id, r.itinerary_id]))
  const stillWriting = data?.status === 'processing'

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      {statusQuery.isLoading && (
        <div className="card">
          <Skeleton width="40%" height={22} />
          <SkeletonGroup lines={4} />
        </div>
      )}
      {statusQuery.isError && (
        <p className="error">Couldn't reach travel-service to check status. It may be down, or the job id may be wrong.</p>
      )}
      {data?.status === 'failed' && (
        <div className="card">
          <h2>Generation failed</h2>
          <p className="error">{data.results[0]?.summary ?? 'All itinerary options failed to generate.'}</p>
          <p className="info-note">Try a shorter trip (fewer nights / one subgroup) or regenerate.</p>
        </div>
      )}

      {options.length > 0 && (
        <ItineraryResult
          options={options}
          itineraryIds={itineraryIds}
          stillWriting={stillWriting}
          storageKey={jobId}
          editForm={
            data?.status === 'done' ? (
              <form onSubmit={handleEdit} className="edit-form">
                <span className="lbl">Request a change</span>
                <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                  <input
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    placeholder="e.g. swap the Italian place on day 2 for Thai, make day 3 cheaper"
                    style={{ flex: 1, minWidth: 260 }}
                  />
                  <button type="submit" className="btn btn-primary" disabled={editing}>
                    {editing ? 'Starting…' : 'Regenerate with change'}
                  </button>
                </div>
              </form>
            ) : null
          }
        />
      )}

      {data?.status === 'processing' && options.length === 0 && (
        <div className="card">
          <h2>Planning your trip…</h2>
          <p className="empty-state">Generation is running — this usually takes a few minutes.</p>
          <SkeletonGroup lines={5} />
        </div>
      )}
    </div>
  )
}

/* ── compare + detail switch ────────────────────────────────────────── */
interface Selection {
  // "Final choice" stays a local/per-device flag — a real shared version would
  // use the itineraries.selected column, not built yet. Voting itself (below)
  // is the part that's now real, per docs/openapi/travel-service.yaml
  // /itineraries/{itineraryId}/votes.
  final: number | null
}

export function ItineraryResult({
  options,
  itineraryIds = {},
  stillWriting = false,
  editForm = null,
  storageKey = 'preview',
}: {
  options: ItineraryOption[]
  itineraryIds?: Record<number, string | null>
  stillWriting?: boolean
  editForm?: ReactNode
  storageKey?: string
}) {
  const [openId, setOpenId] = useState<number | null>(null)
  const [sel, setSel] = useState<Selection>(() => {
    try {
      const raw = localStorage.getItem(`travel.sel.${storageKey}`)
      if (raw) return JSON.parse(raw) as Selection
    } catch { /* ignore */ }
    return { final: null }
  })
  function persist(next: Selection) {
    setSel(next)
    try { localStorage.setItem(`travel.sel.${storageKey}`, JSON.stringify(next)) } catch { /* ignore */ }
  }
  const makeFinal = (optionId: number) => persist({ ...sel, final: sel.final === optionId ? null : optionId })

  const subgroups = options[0]?.price_breakdown.map((p) => p.group_id) ?? []

  const open = options.find((o) => o.option_id === openId) ?? null
  if (open)
    return (
      <PlanDetail
        option={open}
        onBack={() => setOpenId(null)}
        isFinal={sel.final === open.option_id}
        onMakeFinal={() => makeFinal(open.option_id)}
      />
    )

  const cheapest = Math.min(...options.map(optionTotal))
  const dr = options[0] ? dateRange(options[0]) : ''

  return (
    <>
      <div className="result-head">
        <div>
          <h1 style={{ margin: 0 }}>{options.length === 1 ? 'Your trip plan' : `${options.length} ways to do it`}</h1>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--color-neutral-400)' }}>
            {dr}{subgroups.length ? ` · ${subgroups.length} group${subgroups.length > 1 ? 's' : ''}` : ''}
          </p>
        </div>
        {stillWriting && <span className="tag tag-neutral">still generating…</span>}
      </div>

      <div className="oc-grid">
        {options.map((o) => (
          <CompareCard
            key={o.option_id}
            option={o}
            itineraryId={itineraryIds[o.option_id] ?? null}
            isCheapest={optionTotal(o) === cheapest}
            isFinal={sel.final === o.option_id}
            onOpen={() => setOpenId(o.option_id)}
            onMakeFinal={() => makeFinal(o.option_id)}
          />
        ))}
      </div>

      {editForm}
    </>
  )
}

function CompareCard({
  option,
  itineraryId,
  isCheapest,
  isFinal,
  onOpen,
  onMakeFinal,
}: {
  option: ItineraryOption
  itineraryId: string | null
  isCheapest: boolean
  isFinal: boolean
  onOpen: () => void
  onMakeFinal: () => void
}) {
  const { tier, text } = splitSummary(option.summary)
  const total = optionTotal(option)
  const flight = option.flight_selections[0]
  const hotel = option.hotel_selections[0]
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const votesQuery = useQuery({
    queryKey: ['itinerary-votes', itineraryId],
    queryFn: () => votesApi.listVotes(itineraryId!),
    enabled: !!itineraryId,
  })
  const votes = votesQuery.data ?? []
  const upCount = votes.filter((v) => v.vote > 0).length
  const downCount = votes.filter((v) => v.vote < 0).length
  const myVote = votes.find((v) => v.user_id === userId)?.vote ?? 0

  const voteMutation = useMutation({
    mutationFn: (vote: number) => votesApi.castVote(itineraryId!, { user_id: userId!, vote }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['itinerary-votes', itineraryId] }),
    onError: () => showToast('Failed to cast vote'),
  })

  return (
    <div className="oc" style={isFinal ? { boxShadow: '0 0 0 2px var(--color-accent-500)' } : isCheapest ? { boxShadow: '0 0 0 1px var(--color-accent-700)' } : undefined}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span className="lbl">Option {option.option_id}</span>
        {isFinal && <span className="tag tag-accent">★ Final</span>}
        <span className={`tag ${isCheapest ? 'tag-accent' : 'tag-accent-2'}`} style={{ marginLeft: 'auto' }}>
          {isCheapest ? 'Cheapest' : tier ?? 'Option'}
        </span>
      </div>
      {itineraryId && (
        <div className="rowline" style={{ fontSize: 12.5, color: 'var(--color-neutral-400)', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-secondary${myVote > 0 ? ' is-on' : ''}`}
            style={{ padding: '4px 10px', fontSize: 12.5 }}
            disabled={voteMutation.isPending || !userId}
            onClick={() => voteMutation.mutate(1)}
          >
            👍 {upCount}
          </button>
          <button
            type="button"
            className={`btn btn-secondary${myVote < 0 ? ' is-on' : ''}`}
            style={{ padding: '4px 10px', fontSize: 12.5 }}
            disabled={voteMutation.isPending || !userId}
            onClick={() => voteMutation.mutate(-1)}
          >
            👎 {downCount}
          </button>
        </div>
      )}
      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.35, color: 'var(--color-text)' }}>{text}</p>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontFamily: 'var(--heading)', fontSize: 26 }}>{eur(total)}</span>
        <span style={{ fontSize: 12, color: 'var(--color-neutral-400)' }}>for the whole trip</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {option.price_breakdown.map((p) => (
          <div className="rowline" key={p.group_id}>
            <span className="ico" style={{ width: 22, height: 22, background: p.within_budget ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)' }}>
              <I s={12} c={p.within_budget ? 'var(--color-accent-2-200)' : 'var(--color-accent-200)'} d={p.within_budget ? PATHS.check : PATHS.warn} />
            </span>
            <span style={{ fontSize: 12.5 }}>
              Group {p.group_id} {eur(p.total_cost)}{' '}
              <span style={{ color: 'var(--color-neutral-400)' }}>{p.budget_max != null ? `of ${eur(p.budget_max)}` : ''}</span>
            </span>
          </div>
        ))}
      </div>

      <div style={{ height: 1, background: 'var(--color-divider)' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
        {flight && (
          <div className="rowline">
            <span className="ico" style={{ width: 28, height: 28, background: ICON_BG.flight }}><I s={14} c={ICON_STROKE.flight} d={PATHS.flight} /></span>
            <span style={{ fontSize: 12.5 }}>{flight.airline_summary}</span>
          </div>
        )}
        {hotel && (
          <div className="rowline">
            <span className="ico" style={{ width: 28, height: 28, background: ICON_BG.check_in }}><I s={14} c={ICON_STROKE.check_in} d={PATHS.check_in} /></span>
            <span style={{ fontSize: 12.5 }}>{hotel.hotel_name}</span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onOpen}>Open this plan</button>
        <button className={`btn ${isFinal ? 'btn-secondary' : 'btn-primary'}`} onClick={onMakeFinal}>{isFinal ? '★ Final' : 'Make final'}</button>
      </div>
    </div>
  )
}

/* ── 2a detail — brief + day plan, photos inline (no right rail) ────── */
function PlanDetail({ option, onBack, isFinal, onMakeFinal }: { option: ItineraryOption; onBack: () => void; isFinal: boolean; onMakeFinal: () => void }) {
  const [dayIdx, setDayIdx] = useState(0)
  const day = option.days[dayIdx] ?? option.days[0]
  const total = optionTotal(option)

  return (
    <>
      <div className="result-head">
        <button className="btn btn-secondary" onClick={onBack}>← All options</button>
        {isFinal && <span className="tag tag-accent">★ Final</span>}
        <span className="tag tag-accent-2">{splitSummary(option.summary).tier ?? `Option ${option.option_id}`}</span>
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--heading)', fontSize: 15 }}>{eur(total)} total</span>
        <button className={`btn ${isFinal ? 'btn-secondary' : 'btn-primary'}`} onClick={onMakeFinal}>{isFinal ? '★ Final choice' : 'Make this final'}</button>
      </div>

      <div className="plan-board">
        {/* left — the brief (no pace) */}
        <aside className="col plan-brief">
          <div>
            <span className="lbl">The brief</span>
            <h3 style={{ margin: '7px 0 3px', fontSize: 26 }}>Berlin</h3>
            <p style={{ fontSize: 12.5, margin: 0, color: 'var(--color-neutral-400)' }}>{dateRange(option)} · {option.days.length} days</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <span className="lbl">Groups</span>
            {option.price_breakdown.map((p) => {
              const cap = p.budget_max ?? p.total_cost
              const pct = Math.min(100, Math.round((p.total_cost / (cap || 1)) * 100))
              return (
                <div className="sub" key={p.group_id}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--heading)', fontSize: 14 }}>Group {p.group_id}</span>
                    <span className={`tag ${p.within_budget ? 'tag-accent-2' : 'tag-accent'}`} style={{ marginLeft: 'auto' }}>
                      {p.within_budget ? 'in budget' : `${eur(p.total_cost - (p.budget_max ?? 0))} over`}
                    </span>
                  </div>
                  <div className="bar"><span style={{ width: `${pct}%`, background: p.within_budget ? 'var(--color-accent-500)' : 'var(--color-accent-300)' }} /></div>
                  <div style={{ display: 'flex', fontSize: 11.5 }}>
                    <span style={{ color: 'var(--color-neutral-400)' }}>{eur(p.total_cost)} planned</span>
                    <span style={{ marginLeft: 'auto', fontFamily: 'var(--heading)' }}>{p.budget_max != null ? `${eur(p.budget_max)} cap` : 'no cap'}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="sub" style={{ background: 'var(--color-accent-900)' }}>
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: 'var(--color-accent-200)' }}>{option.final_recommendation}</p>
          </div>
        </aside>

        {/* right — day plan, photos inline */}
        <section className="col plan-days" style={{ padding: 0 }}>
          <div className="day-grid">
            {option.days.map((d, i) => (
              <button key={d.day_number} type="button" className={`day-cell${i === dayIdx ? ' is-on' : ''}`} onClick={() => setDayIdx(i)}>
                {dstr(d.date) || `Day ${d.day_number}`}
              </button>
            ))}
          </div>
          <div className="day-summary">
            Day {day?.day_number} · {eur(dayCost(day?.items ?? []))} · {(day?.items ?? []).length} stops
          </div>
          <div className="plan-timeline">
            {(day?.items ?? []).map((it, i) => (
              <PlanItem key={i} item={it} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

function PlanItem({ item }: { item: ScheduleItem }) {
  const type = item.type as ScheduleItemType
  const venueLike = type === 'meal' || type === 'activity' || type === 'check_in'
  return (
    <div className="p-row">
      <span className="tim">{item.time}</span>
      <div className="p-item">
        <div className="p-item-top">
          <span className="ico" style={{ background: ICON_BG[type] ?? 'var(--color-neutral-800)' }}>
            <I s={16} c={ICON_STROKE[type] ?? 'var(--color-neutral-200)'} d={PATHS[type] ?? PATHS.activity} />
          </span>
          <span className="p-item-title">{item.title}</span>
          {item.duration_minutes > 0 && <span className="tag tag-neutral">{item.duration_minutes} min</span>}
          {item.cost_eur > 0 && <span className="money">{eur(item.cost_eur)}</span>}
        </div>
        {venueLike &&
          (item.photo_url ? (
            <img src={item.photo_url} alt={item.title} className="p-photo" />
          ) : (
            <div className="p-photo ph-fallback" aria-hidden />
          ))}
        {item.description && <p className="p-desc">{item.description}</p>}
        {item.url && (
          <a href={item.url} target="_blank" rel="noreferrer" className="swap">Open in Maps</a>
        )}
      </div>
    </div>
  )
}
