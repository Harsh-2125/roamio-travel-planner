import { DESTINATIONS, getFeaturedDestinations } from "@/lib/data/destinations";

/**
 * Suggestions for the origin and destination boxes in the trip wizard.
 *
 * This is a small hand-written list of names, NOT a database of India and NOT
 * a check that a place exists. Any text a person types is still accepted, and
 * the UI must say it has not been verified. Real location search (Nominatim)
 * arrives in Phase 3. The landing-page list in destinations.ts is reused as is.
 */

export type PlaceRole = "origin" | "destination";

export interface PlaceEntry {
  readonly slug: string;
  readonly name: string;
  /** State or union territory. */
  readonly state: string;
  readonly aliases?: readonly string[];
}

/**
 * Large cities people commonly start trips from. Cities that are already in
 * destinations.ts (Delhi, Mumbai, Kolkata, Pune, Kochi ...) are not repeated.
 */
export const HUB_CITIES: readonly PlaceEntry[] = [
  { slug: "bengaluru", name: "Bengaluru", state: "Karnataka", aliases: ["Bangalore"] },
  { slug: "chennai", name: "Chennai", state: "Tamil Nadu", aliases: ["Madras"] },
  { slug: "hyderabad", name: "Hyderabad", state: "Telangana" },
  { slug: "ahmedabad", name: "Ahmedabad", state: "Gujarat" },
  { slug: "lucknow", name: "Lucknow", state: "Uttar Pradesh" },
  { slug: "chandigarh", name: "Chandigarh", state: "Chandigarh" },
  { slug: "bhopal", name: "Bhopal", state: "Madhya Pradesh" },
  { slug: "indore", name: "Indore", state: "Madhya Pradesh" },
  { slug: "nagpur", name: "Nagpur", state: "Maharashtra" },
  { slug: "patna", name: "Patna", state: "Bihar" },
  { slug: "guwahati", name: "Guwahati", state: "Assam" },
  { slug: "bhubaneswar", name: "Bhubaneswar", state: "Odisha" },
  { slug: "thiruvananthapuram", name: "Thiruvananthapuram", state: "Kerala", aliases: ["Trivandrum"] },
  { slug: "visakhapatnam", name: "Visakhapatnam", state: "Andhra Pradesh", aliases: ["Vizag"] },
  { slug: "coimbatore", name: "Coimbatore", state: "Tamil Nadu" },
  { slug: "dehradun", name: "Dehradun", state: "Uttarakhand" },
];

const ALL_PLACES: readonly PlaceEntry[] = [...DESTINATIONS, ...HUB_CITIES];

/** Shown when the box is empty and the person opens it, for a trip start. */
const DEFAULT_ORIGIN_SLUGS = ["delhi", "mumbai", "bengaluru", "chennai", "hyderabad", "kolkata"] as const;

/** Lower-cases, removes accents, collapses spaces. Used for every comparison. */
export function normalizePlaceText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function findBySlug(slug: string): PlaceEntry | undefined {
  return ALL_PLACES.find((place) => place.slug === slug);
}

/** Exact match on a place's name or alias (ignoring case and accents). */
export function resolveKnownPlace(value: string): PlaceEntry | null {
  const key = normalizePlaceText(value);
  if (!key) return null;
  for (const place of ALL_PLACES) {
    if (normalizePlaceText(place.name) === key) return place;
    if ((place.aliases ?? []).some((alias) => normalizePlaceText(alias) === key)) return place;
  }
  return null;
}

/**
 * A comparison key. "Bombay", "Mumbai" and "Mumbai, Maharashtra" all give the
 * same key. Unknown text falls back to its normalised form.
 */
function placeKey(value: string): string {
  const clean = normalizePlaceText(value);
  const known = resolveKnownPlace(clean);
  if (known) return `known:${known.slug}`;

  const parts = clean
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length > 1) {
    const head = resolveKnownPlace(parts[0]);
    if (head) {
      const state = normalizePlaceText(head.state);
      const rest = parts.slice(1);
      if (rest.every((part) => part === "india" || part === state)) return `known:${head.slug}`;
    }
  }
  return `text:${clean}`;
}

/** True when two typed places clearly mean the same place. */
export function placesAreSame(a: string, b: string): boolean {
  if (!normalizePlaceText(a) || !normalizePlaceText(b)) return false;
  return placeKey(a) === placeKey(b);
}

function score(place: PlaceEntry, query: string): number {
  const name = normalizePlaceText(place.name);
  const state = normalizePlaceText(place.state);
  const aliases = (place.aliases ?? []).map(normalizePlaceText);

  if (name.startsWith(query)) return 100;
  if (aliases.some((alias) => alias.startsWith(query))) return 90;
  if (name.includes(query)) return 60;
  if (aliases.some((alias) => alias.includes(query))) return 50;
  if (state.startsWith(query)) return 30;
  if (state.includes(query)) return 20;
  return 0;
}

/**
 * Suggestions for a box. An empty query returns sensible starters for that
 * role; otherwise the best matches across all known places.
 */
export function suggestPlaces(query: string, role: PlaceRole, limit = 6): PlaceEntry[] {
  const q = normalizePlaceText(query);

  if (!q) {
    if (role === "destination") return getFeaturedDestinations().slice(0, limit);
    return DEFAULT_ORIGIN_SLUGS.map(findBySlug)
      .filter((place): place is PlaceEntry => place !== undefined)
      .slice(0, limit);
  }

  return ALL_PLACES.map((place) => ({ place, score: score(place, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.place.name.localeCompare(b.place.name))
    .slice(0, limit)
    .map((entry) => entry.place);
}
