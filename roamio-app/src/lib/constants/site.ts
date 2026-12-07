export const SITE = {
  name: "ROAMIO",
  tagline: "India, planned around how you travel",
  description:
    "ROAMIO is an AI-assisted travel planner for India. Build a day-by-day itinerary with a map, a budget in rupees and a PDF you can carry. No sign-up needed.",
} as const;

export const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#destinations", label: "Destinations" },
] as const;

/** Longest destination text we accept from the search box or the URL. */
export const MAX_DESTINATION_LENGTH = 80;
