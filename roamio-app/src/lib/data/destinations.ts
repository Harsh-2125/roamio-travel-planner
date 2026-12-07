export type DestinationTheme =
  | "mountain"
  | "beach"
  | "heritage"
  | "spiritual"
  | "city"
  | "nature"
  | "desert";

export interface Destination {
  readonly slug: string;
  readonly name: string;
  readonly state: string;
  readonly tagline: string;
  readonly theme: DestinationTheme;
  readonly aliases?: readonly string[];
  readonly featured?: boolean;
}

/**
 * A small hand-written list used ONLY for quick suggestions on the landing
 * page. It is not a database of India. Real location search (Nominatim)
 * arrives in Phase 3. Taglines are general descriptions, not live data.
 */
export const DESTINATIONS: readonly Destination[] = [
  { slug: "goa", name: "Goa", state: "Goa", tagline: "Beaches, old churches and nightlife", theme: "beach", featured: true },
  { slug: "jaipur", name: "Jaipur", state: "Rajasthan", tagline: "Forts and palaces of the Pink City", theme: "heritage", featured: true },
  { slug: "agra", name: "Agra", state: "Uttar Pradesh", tagline: "Home of the Taj Mahal", theme: "heritage", featured: true },
  { slug: "rishikesh", name: "Rishikesh", state: "Uttarakhand", tagline: "Yoga, rafting and the Ganga ghats", theme: "spiritual", featured: true },
  { slug: "manali", name: "Manali", state: "Himachal Pradesh", tagline: "Himalayan valleys and adventure", theme: "mountain", featured: true },
  { slug: "leh", name: "Leh", state: "Ladakh", tagline: "High-altitude landscapes and monasteries", theme: "mountain", featured: true },
  { slug: "alleppey", name: "Alleppey", state: "Kerala", tagline: "Backwaters and houseboats", theme: "nature", aliases: ["Alappuzha"], featured: true },
  { slug: "varanasi", name: "Varanasi", state: "Uttar Pradesh", tagline: "Ghats, temples and ancient lanes", theme: "spiritual", featured: true },
  { slug: "delhi", name: "Delhi", state: "Delhi", tagline: "Mughal monuments, markets and street food", theme: "city", aliases: ["New Delhi"] },
  { slug: "haridwar", name: "Haridwar", state: "Uttarakhand", tagline: "Evening aarti on the Ganga", theme: "spiritual" },
  { slug: "udaipur", name: "Udaipur", state: "Rajasthan", tagline: "Lakes and palaces", theme: "heritage" },
  { slug: "jaisalmer", name: "Jaisalmer", state: "Rajasthan", tagline: "A golden fort at the edge of the Thar", theme: "desert" },
  { slug: "kutch", name: "Kutch", state: "Gujarat", tagline: "White salt desert and craft villages", theme: "desert", aliases: ["Rann of Kutch"] },
  { slug: "munnar", name: "Munnar", state: "Kerala", tagline: "Tea gardens and misty hills", theme: "nature" },
  { slug: "kochi", name: "Kochi", state: "Kerala", tagline: "Fort Kochi’s old harbour and art", theme: "heritage", aliases: ["Cochin"] },
  { slug: "hampi", name: "Hampi", state: "Karnataka", tagline: "Boulder hills and Vijayanagara ruins", theme: "heritage" },
  { slug: "mysuru", name: "Mysuru", state: "Karnataka", tagline: "The palace city", theme: "heritage", aliases: ["Mysore"] },
  { slug: "puducherry", name: "Puducherry", state: "Puducherry", tagline: "French Quarter, cafes and the seafront", theme: "beach", aliases: ["Pondicherry"] },
  { slug: "madurai", name: "Madurai", state: "Tamil Nadu", tagline: "Meenakshi Temple and temple-town streets", theme: "spiritual" },
  { slug: "ooty", name: "Ooty", state: "Tamil Nadu", tagline: "A Nilgiri hill station", theme: "nature", aliases: ["Udhagamandalam"] },
  { slug: "port-blair", name: "Port Blair", state: "Andaman and Nicobar Islands", tagline: "Gateway to island beaches", theme: "beach", aliases: ["Andaman"] },
  { slug: "darjeeling", name: "Darjeeling", state: "West Bengal", tagline: "Tea estates and Himalayan views", theme: "mountain" },
  { slug: "gangtok", name: "Gangtok", state: "Sikkim", tagline: "Mountain capital with monasteries", theme: "mountain" },
  { slug: "shillong", name: "Shillong", state: "Meghalaya", tagline: "Hills, waterfalls and Khasi culture", theme: "nature" },
  { slug: "kolkata", name: "Kolkata", state: "West Bengal", tagline: "Heritage buildings, cafes and sweets", theme: "city", aliases: ["Calcutta"] },
  { slug: "mumbai", name: "Mumbai", state: "Maharashtra", tagline: "Seafront, street food and cinema", theme: "city", aliases: ["Bombay"] },
  { slug: "pune", name: "Pune", state: "Maharashtra", tagline: "Cafes, forts and Sahyadri day trips", theme: "city" },
  { slug: "amritsar", name: "Amritsar", state: "Punjab", tagline: "The Golden Temple and Punjabi food", theme: "spiritual" },
  { slug: "shimla", name: "Shimla", state: "Himachal Pradesh", tagline: "A colonial-era hill station", theme: "mountain" },
  { slug: "srinagar", name: "Srinagar", state: "Jammu and Kashmir", tagline: "Dal Lake and Mughal gardens", theme: "nature" },
  { slug: "khajuraho", name: "Khajuraho", state: "Madhya Pradesh", tagline: "Medieval temple carvings", theme: "heritage" },
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function score(destination: Destination, query: string): number {
  const name = normalize(destination.name);
  const state = normalize(destination.state);
  const aliases = (destination.aliases ?? []).map(normalize);

  if (name.startsWith(query)) return 100;
  if (aliases.some((a) => a.startsWith(query))) return 90;
  if (name.includes(query)) return 60;
  if (aliases.some((a) => a.includes(query))) return 50;
  if (state.startsWith(query)) return 30;
  if (state.includes(query)) return 20;
  return 0;
}

/** Returns featured destinations for an empty query, best matches otherwise. */
export function searchDestinations(query: string, limit = 6): Destination[] {
  const q = normalize(query);
  if (!q) return DESTINATIONS.filter((d) => d.featured).slice(0, limit);

  return DESTINATIONS.map((destination) => ({ destination, score: score(destination, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.destination.name.localeCompare(b.destination.name))
    .slice(0, limit)
    .map((entry) => entry.destination);
}

export function getFeaturedDestinations(): Destination[] {
  return DESTINATIONS.filter((d) => d.featured);
}
