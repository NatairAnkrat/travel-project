// Shared between the landing page and /faq. Placeholder copy — swap for
// real answers later, but grounded in how the app actually works today.
export interface FaqItem {
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does group booking work?',
    answer:
      "Split your trip into subgroups — each one shares a single flight and a single hotel room (or set of rooms) and is never split across two different bookings. You can add more subgroups any time before you generate an itinerary.",
  },
  {
    question: 'Is it free to use?',
    answer: "Pricing hasn't been finalized yet — for now, planning and generating itineraries is free to try.",
  },
  {
    question: 'How does editing an itinerary work?',
    answer:
      'Once your itinerary is generated, describe the change you want in plain text — e.g. "swap the museum for a park on day 2" — and a new version is regenerated around your existing plan.',
  },
  {
    question: 'Can each subgroup have different preferences or budgets?',
    answer:
      "Yes — every subgroup sets its own adult/children count, accessibility needs, budget, and free-text preferences, and the itinerary is planned around all of them together.",
  },
  {
    question: 'How are itineraries generated?',
    answer:
      "An AI travel planner searches real flight and hotel offers for your dates, then builds a day-by-day schedule around your group's preferences, pace, and budget.",
  },
]
