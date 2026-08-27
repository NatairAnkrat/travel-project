import { ItineraryResult } from './TravelStatusPage'
import { SAMPLE_OPTIONS } from '../lib/sampleItinerary'

// Design sandbox for the offers UI. Renders a fixed sample itinerary through the
// exact same components as a real result, so the compare (2c) and plan-detail
// (2a) designs can be iterated with no backend and no generation cost.
export function PreviewPage() {
  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <p className="info-note" style={{ marginBottom: 12 }}>
        Design preview — sample data, no generation. Real plans render through these same components.
      </p>
      <ItineraryResult options={SAMPLE_OPTIONS} />
    </div>
  )
}
