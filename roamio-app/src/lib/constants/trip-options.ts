import { MAX_DESTINATION_LENGTH } from "@/lib/constants/site";

/**
 * Every choice, label and limit used by the trip wizard lives here, so the UI,
 * the validation and the saved draft can never disagree about what is allowed.
 *
 * Rules for editing this file:
 * - Add a value to a `*_VALUES`-style tuple AND to its `Record<..., string>`
 *   labels object. TypeScript will refuse to compile if you forget one.
 * - Limits are sanity limits for form input. They are not price claims.
 */

/* -------------------------------------------------------------------------- */
/* Wizard steps                                                               */
/* -------------------------------------------------------------------------- */

export const WIZARD_STEP_IDS = [
  "route",
  "schedule",
  "travellers",
  "budget-transport",
  "preferences",
  "review",
] as const;
export type WizardStepId = (typeof WIZARD_STEP_IDS)[number];

export const WIZARD_STEP_LABELS: Record<WizardStepId, string> = {
  route: "Route",
  schedule: "Schedule",
  travellers: "Travellers",
  "budget-transport": "Budget & Transport",
  preferences: "Stay, Food & Interests",
  review: "Review & Confirm",
};

/** Short names for the cramped mobile progress bar. */
export const WIZARD_STEP_SHORT_LABELS: Record<WizardStepId, string> = {
  route: "Route",
  schedule: "Dates",
  travellers: "People",
  "budget-transport": "Budget",
  preferences: "Style",
  review: "Review",
};

/* -------------------------------------------------------------------------- */
/* Limits                                                                     */
/* -------------------------------------------------------------------------- */

export const TRIP_LIMITS = {
  /** Same limit the landing page search box uses. */
  maxPlaceLength: MAX_DESTINATION_LENGTH,
  minTripDays: 1,
  maxTripDays: 30,
  /** Departure may be at most this many days after today (about 2 years). */
  maxAdvanceDays: 730,
  minAdults: 1,
  /** Adults + children + infants. */
  maxTravellers: 20,
  minBudgetInr: 1_000,
  maxBudgetInr: 10_000_000,
  minNightlyBudgetInr: 200,
  maxNightlyBudgetInr: 200_000,
  maxInterests: 8,
  maxNotesLength: 500,
} as const;

/** Age bands shown next to the traveller counters. */
export const TRAVELLER_AGE_HINTS = {
  adults: "Age 12 and above",
  children: "Age 2 to 11",
  infants: "Under 2",
} as const;

/* -------------------------------------------------------------------------- */
/* Generic helper for UI option lists                                         */
/* -------------------------------------------------------------------------- */

export interface Choice<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
}

function toChoices<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
  descriptions?: Partial<Record<T, string>>,
): readonly Choice<T>[] {
  return values.map((value) => ({
    value,
    label: labels[value],
    description: descriptions?.[value],
  }));
}

/* -------------------------------------------------------------------------- */
/* Step 2: schedule                                                           */
/* -------------------------------------------------------------------------- */

export const SCHEDULE_MODES = ["dates", "duration"] as const;
export type ScheduleMode = (typeof SCHEDULE_MODES)[number];

export const SCHEDULE_MODE_LABELS: Record<ScheduleMode, string> = {
  dates: "I have exact dates",
  duration: "I know how long, not the return date",
};

export const SCHEDULE_MODE_DESCRIPTIONS: Record<ScheduleMode, string> = {
  dates: "Pick a departure date and a return date.",
  duration: "Pick a departure date and the number of days.",
};

export const SCHEDULE_MODE_CHOICES = toChoices(
  SCHEDULE_MODES,
  SCHEDULE_MODE_LABELS,
  SCHEDULE_MODE_DESCRIPTIONS,
);

/* -------------------------------------------------------------------------- */
/* Step 3: travellers                                                         */
/* -------------------------------------------------------------------------- */

export const GROUP_TYPES = [
  "solo",
  "couple",
  "family",
  "friends",
  "seniors",
  "colleagues",
] as const;
export type GroupType = (typeof GROUP_TYPES)[number];

export const GROUP_TYPE_LABELS: Record<GroupType, string> = {
  solo: "Solo",
  couple: "Couple",
  family: "Family",
  friends: "Friends",
  seniors: "Parents or seniors",
  colleagues: "Colleagues",
};

export const GROUP_TYPE_CHOICES = toChoices(GROUP_TYPES, GROUP_TYPE_LABELS);

/* -------------------------------------------------------------------------- */
/* Step 4: budget and transport                                               */
/* -------------------------------------------------------------------------- */

export const BUDGET_CATEGORIES = ["budget", "mid-range", "premium", "luxury"] as const;
export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, string> = {
  budget: "Budget",
  "mid-range": "Mid-range",
  premium: "Premium",
  luxury: "Luxury",
};

/** Style descriptions only. They make no claim about actual prices. */
export const BUDGET_CATEGORY_DESCRIPTIONS: Record<BudgetCategory, string> = {
  budget: "Keep costs low with simple stays and local transport.",
  "mid-range": "Comfortable stays without overspending.",
  premium: "More comfort and convenience.",
  luxury: "Top-end stays and private transport.",
};

export const BUDGET_CATEGORY_CHOICES = toChoices(
  BUDGET_CATEGORIES,
  BUDGET_CATEGORY_LABELS,
  BUDGET_CATEGORY_DESCRIPTIONS,
);

export const TRANSPORT_MODES = ["flight", "train", "bus", "car", "bike", "flexible"] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  flight: "Flight",
  train: "Train",
  bus: "Bus",
  car: "Car (own or hired)",
  bike: "Motorbike or scooter",
  flexible: "Mix or no preference",
};

export const TRANSPORT_MODE_CHOICES = toChoices(TRANSPORT_MODES, TRANSPORT_MODE_LABELS);

/**
 * Class values are unique across modes (for example "train-sleeper" and
 * "bus-ac-sleeper"), so one union type covers all of them. "any" means
 * "no preference" and is valid for every mode that has classes.
 */
export const TRANSPORT_CLASSES = [
  "any",
  "flight-economy",
  "flight-premium-economy",
  "flight-business",
  "train-sleeper",
  "train-3a",
  "train-2a",
  "train-1a",
  "train-chair-car",
  "bus-non-ac-seater",
  "bus-non-ac-sleeper",
  "bus-ac-seater",
  "bus-ac-sleeper",
  "car-hatchback",
  "car-sedan",
  "car-suv",
  "car-large-group",
] as const;
export type TransportClass = (typeof TRANSPORT_CLASSES)[number];

export const TRANSPORT_CLASS_LABELS: Record<TransportClass, string> = {
  any: "No preference",
  "flight-economy": "Economy",
  "flight-premium-economy": "Premium economy",
  "flight-business": "Business",
  "train-sleeper": "Sleeper (SL)",
  "train-3a": "AC 3-tier (3A)",
  "train-2a": "AC 2-tier (2A)",
  "train-1a": "AC first class (1A)",
  "train-chair-car": "AC chair car (CC)",
  "bus-non-ac-seater": "Non-AC seater",
  "bus-non-ac-sleeper": "Non-AC sleeper",
  "bus-ac-seater": "AC seater",
  "bus-ac-sleeper": "AC sleeper",
  "car-hatchback": "Hatchback",
  "car-sedan": "Sedan",
  "car-suv": "SUV",
  "car-large-group": "Tempo Traveller or van",
};

/** Which classes each mode offers. An empty list means the mode has no class. */
export const TRANSPORT_CLASSES_BY_MODE: Record<TransportMode, readonly TransportClass[]> = {
  flight: ["any", "flight-economy", "flight-premium-economy", "flight-business"],
  train: ["any", "train-sleeper", "train-3a", "train-2a", "train-1a", "train-chair-car"],
  bus: ["any", "bus-non-ac-seater", "bus-non-ac-sleeper", "bus-ac-seater", "bus-ac-sleeper"],
  car: ["any", "car-hatchback", "car-sedan", "car-suv", "car-large-group"],
  bike: [],
  flexible: [],
};

export function modeHasClasses(mode: TransportMode | null): mode is TransportMode {
  return mode !== null && TRANSPORT_CLASSES_BY_MODE[mode].length > 0;
}

export function getTransportClassChoices(mode: TransportMode | null): readonly Choice<TransportClass>[] {
  if (!modeHasClasses(mode)) return [];
  return toChoices(TRANSPORT_CLASSES_BY_MODE[mode], TRANSPORT_CLASS_LABELS);
}

/* -------------------------------------------------------------------------- */
/* Step 5: stay, food and interests                                           */
/* -------------------------------------------------------------------------- */

export const ACCOMMODATION_TYPES = [
  "hostel",
  "homestay",
  "budget-hotel",
  "mid-range-hotel",
  "luxury-hotel",
  "resort",
  "no-preference",
] as const;
export type AccommodationType = (typeof ACCOMMODATION_TYPES)[number];

export const ACCOMMODATION_TYPE_LABELS: Record<AccommodationType, string> = {
  hostel: "Hostel",
  homestay: "Homestay",
  "budget-hotel": "Budget hotel",
  "mid-range-hotel": "Mid-range hotel",
  "luxury-hotel": "Luxury hotel",
  resort: "Resort",
  "no-preference": "No preference",
};

export const ACCOMMODATION_TYPE_CHOICES = toChoices(ACCOMMODATION_TYPES, ACCOMMODATION_TYPE_LABELS);

export const FOOD_PREFERENCES = [
  "vegetarian",
  "non-vegetarian",
  "eggetarian",
  "vegan",
  "jain",
  "halal",
  "no-preference",
] as const;
export type FoodPreference = (typeof FOOD_PREFERENCES)[number];

/** Choosing this clears every other food preference, and the reverse. */
export const FOOD_NO_PREFERENCE: FoodPreference = "no-preference";

export const FOOD_PREFERENCE_LABELS: Record<FoodPreference, string> = {
  vegetarian: "Vegetarian",
  "non-vegetarian": "Non-vegetarian",
  eggetarian: "Eggetarian",
  vegan: "Vegan",
  jain: "Jain",
  halal: "Halal",
  "no-preference": "No preference",
};

export const FOOD_PREFERENCE_CHOICES = toChoices(FOOD_PREFERENCES, FOOD_PREFERENCE_LABELS);

export const INTERESTS = [
  "heritage",
  "nature",
  "wildlife",
  "adventure",
  "beaches",
  "mountains",
  "spiritual",
  "food",
  "culture",
  "shopping",
  "nightlife",
  "photography",
  "wellness",
  "offbeat",
] as const;
export type Interest = (typeof INTERESTS)[number];

export const INTEREST_LABELS: Record<Interest, string> = {
  heritage: "Heritage and history",
  nature: "Nature and scenery",
  wildlife: "Wildlife",
  adventure: "Adventure",
  beaches: "Beaches",
  mountains: "Mountains",
  spiritual: "Spiritual places",
  food: "Food and markets",
  culture: "Local culture",
  shopping: "Shopping",
  nightlife: "Nightlife",
  photography: "Photography",
  wellness: "Wellness",
  offbeat: "Offbeat places",
};

export const INTEREST_CHOICES = toChoices(INTERESTS, INTEREST_LABELS);

export const TRAVEL_PACES = ["relaxed", "balanced", "packed"] as const;
export type TravelPace = (typeof TRAVEL_PACES)[number];

export const TRAVEL_PACE_LABELS: Record<TravelPace, string> = {
  relaxed: "Relaxed",
  balanced: "Balanced",
  packed: "Packed",
};

export const TRAVEL_PACE_DESCRIPTIONS: Record<TravelPace, string> = {
  relaxed: "Fewer stops and more time to unwind.",
  balanced: "A mix of sightseeing and rest.",
  packed: "As much as fits into each day.",
};

export const TRAVEL_PACE_CHOICES = toChoices(
  TRAVEL_PACES,
  TRAVEL_PACE_LABELS,
  TRAVEL_PACE_DESCRIPTIONS,
);
