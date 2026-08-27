import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FAQ_ITEMS } from '../content/faq'

const PlaneIcon = ({ s = 18, c = 'var(--color-accent-200)' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.5.5 0 0 0-.5.8l3.2 4-2.5 2.5H3l2 2 2 2v-2.2l2.5-2.5 4 3.2a.5.5 0 0 0 .8-.5Z" />
  </svg>
)
const BedIcon = ({ s = 13, c = 'var(--color-accent-2-200)' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18" />
  </svg>
)
const ForkIcon = ({ s = 18, c = 'var(--color-accent-200)' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3v8a2 2 0 0 0 4 0V3M8 11v10M18 3c-1.5 1.5-2 3-2 5s.5 2 2 2v11" />
  </svg>
)
const PeopleIcon = ({ s = 18, c = 'var(--color-accent-2-200)' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="8" r="3.4" />
    <path d="M2.5 20c1.2-3.2 3.6-4.4 6.5-4.4s5.3 1.2 6.5 4.4M16 5.2A3.4 3.4 0 0 1 16 12" />
  </svg>
)
const SwapIcon = ({ s = 18, c = 'var(--color-accent-2-200)' }: { s?: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8h14l-3-3M21 16H7l3 3" />
  </svg>
)

export function LandingPage() {
  const navigate = useNavigate()
  const [prompt, setPrompt] = useState('')

  function handlePlan(e: FormEvent) {
    e.preventDefault()
    // The promise is the demo: typing the trip sends you into sign-up to run it.
    navigate('/register', { state: { prompt } })
  }

  return (
    <div className="landing">
      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="landing-section">
        <div className="hero-wrap">
          <div className="hero-copy">
            <span className="tag tag-accent-2">One page. Flights, stays, food, plan.</span>
            <h1>Say where you're going. Get the whole trip, costed.</h1>
            <p className="lede">
              Not fifteen tabs. Write the trip in your own words and Travello searches flights, hotels and
              restaurants together, then lays them out as a day-by-day plan you can edit and split across
              everyone coming.
            </p>
            <form className="hero-search" onSubmit={handlePlan}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-300)" strokeWidth="2.75" strokeLinecap="round" style={{ flex: 'none' }}>
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
              </svg>
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="four days in Berlin in October, vegetarian, museums…"
                aria-label="Describe your trip"
                style={{ background: 'transparent', border: 'none', minHeight: 'auto', padding: 0 }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 22px' }}>Plan it</button>
            </form>
            <div className="hero-chips">
              <span className="tag tag-neutral">Lisbon on a budget</span>
              <span className="tag tag-neutral">Trains only, no flying</span>
              <span className="tag tag-neutral">Somewhere warm with a toddler</span>
            </div>
            <p className="hero-fineprint">Free to plan. You book through the airline or hotel — we don't take a cut.</p>
          </div>

          <div className="hero-visual">
            <div className="hero-photo" />
            <div className="hero-card">
              <span className="lbl">Day 1 · Berlin</span>
              <div className="rowline">
                <span className="ico" style={{ width: 26, height: 26, background: 'var(--color-accent-800)' }}><PlaneIcon s={13} /></span>
                <span style={{ fontSize: 12.5 }}>ARN → BER, 08:40</span>
                <span className="money" style={{ marginLeft: 'auto' }}>€196</span>
              </div>
              <div className="rowline">
                <span className="ico" style={{ width: 26, height: 26, background: 'var(--color-accent-2-800)' }}><BedIcon s={13} /></span>
                <span style={{ fontSize: 12.5 }}>Hotel Oderberger</span>
                <span className="money" style={{ marginLeft: 'auto' }}>€612</span>
              </div>
              <div className="rowline">
                <span className="ico" style={{ width: 26, height: 26, background: 'var(--color-accent-800)' }}><ForkIcon s={13} /></span>
                <span style={{ fontSize: 12.5 }}>Lunch at Yarok</span>
                <span className="money" style={{ marginLeft: 'auto' }}>€70</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2 · What a trip needs ───────────────────────────── */}
      <section className="landing-section">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.05, maxWidth: '22ch', textWrap: 'pretty' }}>
            What a trip needs, all on one page.
          </h2>
          <div className="tt-grid">
            <div className="tt-card is-primary">
              <div className="tt-head">
                <span className="ico" style={{ width: 38, height: 38, background: 'var(--color-neutral-800)' }}><PlaneIcon c="var(--color-accent-300)" /></span>
                <span className="tt-num">01</span>
              </div>
              <h3>One search, four things</h3>
              <p>Flights, stays, restaurants and the plan itself — asked for together, priced together.</p>
            </div>
            <div className="tt-card">
              <div className="tt-head">
                <span className="ico" style={{ width: 38, height: 38, background: 'var(--color-neutral-800)' }}><PeopleIcon c="var(--color-accent-300)" /></span>
                <span className="tt-num">02</span>
              </div>
              <h3>A budget per group</h3>
              <p>Five people rarely share one wallet. Each group gets its own cap and its own total.</p>
            </div>
            <div className="tt-card">
              <div className="tt-head">
                <span className="ico" style={{ width: 38, height: 38, background: 'var(--color-neutral-800)' }}><ForkIcon c="var(--color-accent-300)" /></span>
                <span className="tt-num">03</span>
              </div>
              <h3>Your needs held all trip</h3>
              <p>Vegetarian, step-free, no dawn flights — carried into every day, not just the search.</p>
            </div>
            <div className="tt-card">
              <div className="tt-head">
                <span className="ico" style={{ width: 38, height: 38, background: 'var(--color-neutral-800)' }}><SwapIcon c="var(--color-accent-300)" /></span>
                <span className="tt-num">04</span>
              </div>
              <h3>Change your mind freely</h3>
              <p>Swap a lunch and the afternoon re-times itself. The total is never stale.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3 · How it goes ─────────────────────────────────── */}
      <section className="landing-section">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
          <h2 style={{ margin: 0, fontSize: 48, lineHeight: 1.05, maxWidth: '22ch', textWrap: 'pretty' }}>How it works</h2>

          <div className="hg-cols">
            <div className="hg-col">
              <span className="hg-num">01</span>
              <h3>Write it in a sentence</h3>
              <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: 'var(--color-neutral-300)' }}>
                  four days in Berlin in October, vegetarian, museums<span className="caret" />
                </p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 6 }}>
                  <span className="tag tag-accent-2">vegetarian</span>
                  <span className="tag tag-accent-2">museums</span>
                  <span className="tag tag-neutral">12–16 Oct</span>
                </div>
              </div>
            </div>

            <div className="hg-col">
              <span className="hg-num">02</span>
              <h3>Get three whole trips</h3>
              <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="hg-price" style={{ borderBottom: '1px solid var(--color-divider)', paddingBottom: 12 }}>
                  <span style={{ fontFamily: 'var(--heading)', fontSize: 20 }}>€2 794</span>
                  <span style={{ fontSize: 12.5, color: 'var(--color-accent-300)' }}>best fit</span>
                </div>
                <div className="hg-price" style={{ borderBottom: '1px solid var(--color-divider)', paddingBottom: 12 }}>
                  <span style={{ fontFamily: 'var(--heading)', fontSize: 20, color: 'var(--color-neutral-300)' }}>€2 088</span>
                  <span style={{ fontSize: 12.5, color: 'var(--color-neutral-500)' }}>cheapest</span>
                </div>
                <div className="hg-price">
                  <span style={{ fontFamily: 'var(--heading)', fontSize: 20, color: 'var(--color-neutral-500)' }}>€2 4xx</span>
                  <span style={{ fontSize: 12.5, color: 'var(--color-neutral-500)' }}>slow days</span>
                </div>
              </div>
            </div>

            <div className="hg-col">
              <span className="hg-num">03</span>
              <h3>Edit until it's yours</h3>
              <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="hg-edit" style={{ borderBottom: '1px solid var(--color-divider)', paddingBottom: 12 }}>
                  <span className="hg-time">13:00</span>
                  <span style={{ fontSize: 14 }}>Lunch at Yarok</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12.5, color: 'var(--color-accent-300)' }}>swapped</span>
                </div>
                <div className="hg-edit">
                  <span className="hg-time">15:00</span>
                  <span style={{ fontSize: 14, color: 'var(--color-neutral-400)' }}>Pergamonmuseum</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12.5, color: 'var(--color-accent-300)' }}>→ 15:20</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hg-cta">
            <h3>Plan your first trip free.</h3>
            <Link to="/register" style={{ marginLeft: 'auto' }}>
              <button className="btn btn-primary" style={{ padding: '14px 28px', fontSize: 16 }}>Create an account</button>
            </Link>
            <Link to="/login"><button className="btn btn-ghost" style={{ padding: '14px 8px' }}>Log in</button></Link>
          </div>
        </div>
      </section>

      {/* ── 4 · FAQ ─────────────────────────────────────────── */}
      <section className="landing-section" id="faq">
        <div className="faq-wrap">
          <h2 className="faq-title">Frequently asked questions</h2>
          <p className="faq-sub">Everything about planning together — groups, budgets, and editing the plan.</p>
          <div className="faq-list">
            {FAQ_ITEMS.map((item, i) => (
              <details className="faq-item" key={item.question}>
                <summary>
                  <span className="faq-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="faq-q">{item.question}</span>
                  <span className="faq-chev" aria-hidden>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                  </span>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
