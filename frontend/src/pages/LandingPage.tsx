import { Link } from 'react-router-dom'
import { FAQ_ITEMS } from '../content/faq'
import { LogoMark } from '../components/LogoMark'

const FEATURES = [
  {
    title: 'AI-generated itineraries',
    body: 'Describe your dates, pace, and preferences — a real AI travel planner searches actual flights and hotels and builds a day-by-day plan around them.',
  },
  {
    title: 'Subgroups stay together',
    body: 'Traveling as a few families or friend groups? Split into subgroups that each keep one flight and one hotel room — no one gets split across two bookings.',
  },
  {
    title: 'Group voting',
    body: 'Generate a few itinerary options and let everyone weigh in before you commit.',
  },
]

const AUDIENCES = [
  { title: 'Friend groups', body: 'Coordinate flights, hotels, and a shared schedule without twenty separate group chats.' },
  { title: 'Families traveling together', body: 'Keep every family unit in its own room and flight, while planning the trip as one group.' },
]

export function LandingPage() {
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-brand">
          <LogoMark size={56} />
          <h1 className="logo-hero">
            Trav<span>ello</span>
          </h1>
        </div>
        <p className="tagline">Plan group trips together — AI-generated itineraries, booked as one group, kept as subgroups.</p>
        <div className="actions">
          <Link to="/register">
            <button type="button" className="primary">
              Get started
            </button>
          </Link>
          <Link to="/login">
            <button type="button">Log in</button>
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Why Travello</h2>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div className="feature-card" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Who it's for</h2>
        <div className="feature-grid">
          {AUDIENCES.map((a) => (
            <div className="feature-card" key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">FAQ</h2>
        {FAQ_ITEMS.map((item) => (
          <div className="card" key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
