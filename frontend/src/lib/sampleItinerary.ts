import type { ItineraryOption } from '../api/types'

// A stand-in itinerary for iterating on the offers design without running (or
// paying for) a real generation. `/preview` renders it through the same
// components the real result uses. PHOTO is a local stand-in image so the photo
// slots are visible; some venues deliberately have no photo to show the fallback.
const PHOTO = '/hero.jpg'

export const SAMPLE_OPTIONS: ItineraryOption[] = [
  {
    option_id: 1,
    summary: '[Budget] Hostel base, free walking tours and market food — both groups well under their caps.',
    flight_selections: [
      { group_id: 1, airline_summary: 'Ryanair · ARN → BER · 06:15', price_eur: 196, booking_url: '', baggage_info: '1 cabin bag' },
      { group_id: 2, airline_summary: 'Ryanair · ARN → BER · 06:15', price_eur: 294, booking_url: '', baggage_info: '1 cabin bag' },
    ],
    hotel_selections: [
      { group_id: 1, hotel_name: 'Circus Hostel', address: 'Weinbergsweg 1a', latitude: 52.53, longitude: 13.4, price_eur: 320, booking_url: '', photo_url: PHOTO },
      { group_id: 2, hotel_name: 'Circus Hostel — family room', address: 'Weinbergsweg 1a', latitude: 52.53, longitude: 13.4, price_eur: 470, booking_url: '', photo_url: null },
    ],
    days: [
      { day_number: 1, date: '2026-10-12', items: [
        { time: '06:15', type: 'flight', title: 'ARN → BER', description: 'Ryanair, lands 08:20.', location: 'Arlanda', latitude: null, longitude: null, duration_minutes: 125, transport_mode: null, cost_eur: 196, notes: '', url: null, applies_to_group_ids: [] },
        { time: '11:00', type: 'check_in', title: 'Check in — Circus Hostel', description: 'Both groups, central Mitte, step-free.', location: 'Weinbergsweg 1a', latitude: 52.53, longitude: 13.4, duration_minutes: 30, transport_mode: null, cost_eur: 0, notes: '', url: null, photo_url: PHOTO, applies_to_group_ids: [] },
        { time: '13:00', type: 'meal', title: 'Lunch at Yarok', description: 'Levantine mezze, 4.6★, vegetarian-friendly, 6 min walk.', location: 'Torstraße', latitude: 52.529, longitude: 13.401, duration_minutes: 75, transport_mode: null, cost_eur: 14, notes: '', url: 'https://maps.google.com', photo_url: PHOTO, applies_to_group_ids: [] },
        { time: '15:00', type: 'activity', title: 'Free walking tour — Mitte', description: 'Tip-based, 2.5h, step-free route.', location: 'Alexanderplatz', latitude: 52.521, longitude: 13.413, duration_minutes: 150, transport_mode: null, cost_eur: 0, notes: '', url: null, photo_url: null, applies_to_group_ids: [] },
      ] },
      { day_number: 2, date: '2026-10-13', items: [
        { time: '10:00', type: 'activity', title: 'Pergamonmuseum', description: 'Timed entry, lifts to every floor.', location: 'Museumsinsel', latitude: 52.521, longitude: 13.396, duration_minutes: 120, transport_mode: null, cost_eur: 19, notes: '', url: null, photo_url: PHOTO, applies_to_group_ids: [] },
        { time: '13:00', type: 'meal', title: 'Markthalle Neun', description: 'Street-food hall, plenty of veg options.', location: 'Eisenbahnstraße', latitude: 52.501, longitude: 13.431, duration_minutes: 60, transport_mode: null, cost_eur: 12, notes: '', url: 'https://maps.google.com', photo_url: null, applies_to_group_ids: [] },
      ] },
    ],
    price_breakdown: [
      { group_id: 1, flights_cost: 196, hotel_cost: 320, activities_cost: 40, meals_cost: 120, local_transport_cost: 44, total_cost: 720, budget_max: 1200, within_budget: true },
      { group_id: 2, flights_cost: 294, hotel_cost: 470, activities_cost: 96, meals_cost: 210, local_transport_cost: 66, total_cost: 1136, budget_max: 1600, within_budget: true },
    ],
    final_recommendation: 'Book the hostel first — the family room sells out. Everything else is flexible.',
  },
  {
    option_id: 2,
    summary: '[Premium (budget ceiling)] Four-star hotel, guided museum tours and sit-down dinners — richer, one group a touch over.',
    flight_selections: [
      { group_id: 1, airline_summary: 'SAS direct · ARN → BER · 08:40', price_eur: 260, booking_url: '', baggage_info: '23 kg checked' },
      { group_id: 2, airline_summary: 'SAS direct · ARN → BER · 08:40', price_eur: 390, booking_url: '', baggage_info: '23 kg checked' },
    ],
    hotel_selections: [
      { group_id: 1, hotel_name: 'Hotel Oderberger', address: 'Oderberger Str. 57', latitude: 52.541, longitude: 13.41, price_eur: 612, booking_url: '', photo_url: PHOTO },
      { group_id: 2, hotel_name: 'Hotel Oderberger — suite', address: 'Oderberger Str. 57', latitude: 52.541, longitude: 13.41, price_eur: 890, booking_url: '', photo_url: PHOTO },
    ],
    days: [
      { day_number: 1, date: '2026-10-12', items: [
        { time: '08:40', type: 'flight', title: 'ARN → BER', description: 'SAS direct, lands 10:35.', location: 'Arlanda', latitude: null, longitude: null, duration_minutes: 115, transport_mode: null, cost_eur: 260, notes: '', url: null, applies_to_group_ids: [] },
        { time: '12:00', type: 'check_in', title: 'Check in — Hotel Oderberger', description: '4★, historic pool, Prenzlauer Berg.', location: 'Oderberger Str. 57', latitude: 52.541, longitude: 13.41, duration_minutes: 30, transport_mode: null, cost_eur: 0, notes: '', url: null, photo_url: PHOTO, applies_to_group_ids: [] },
        { time: '13:30', type: 'meal', title: 'Lunch at Lucky Leek', description: 'Vegan fine dining, 4.5★.', location: 'Kollwitzstraße', latitude: 52.537, longitude: 13.418, duration_minutes: 90, transport_mode: null, cost_eur: 34, notes: '', url: 'https://maps.google.com', photo_url: PHOTO, applies_to_group_ids: [] },
        { time: '16:00', type: 'activity', title: 'Guided tour — Museum Island', description: 'Private guide, skip-the-line.', location: 'Museumsinsel', latitude: 52.521, longitude: 13.396, duration_minutes: 150, transport_mode: null, cost_eur: 45, notes: '', url: null, photo_url: PHOTO, applies_to_group_ids: [] },
      ] },
      { day_number: 2, date: '2026-10-13', items: [
        { time: '11:00', type: 'activity', title: 'Boat tour on the Spree', description: 'One hour, covered deck.', location: 'Nikolaiviertel', latitude: 52.515, longitude: 13.407, duration_minutes: 60, transport_mode: null, cost_eur: 22, notes: '', url: null, photo_url: null, applies_to_group_ids: [] },
        { time: '19:30', type: 'meal', title: 'Dinner at Kanaan', description: 'Israeli-Palestinian, 4.4★.', location: 'Kopenhagener Str.', latitude: 52.547, longitude: 13.414, duration_minutes: 90, transport_mode: null, cost_eur: 40, notes: '', url: 'https://maps.google.com', photo_url: PHOTO, applies_to_group_ids: [] },
      ] },
    ],
    price_breakdown: [
      { group_id: 1, flights_cost: 260, hotel_cost: 612, activities_cost: 180, meals_cost: 240, local_transport_cost: 60, total_cost: 1152, budget_max: 1200, within_budget: true },
      { group_id: 2, flights_cost: 390, hotel_cost: 890, activities_cost: 220, meals_cost: 330, local_transport_cost: 80, total_cost: 1910, budget_max: 1600, within_budget: false },
    ],
    final_recommendation: "Group 2 is €310 over cap — drop the suite to a double to fix it. Book the guided tour early; it's the first thing to sell out.",
  },
]
