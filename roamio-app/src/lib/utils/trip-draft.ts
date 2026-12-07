import {
  ACCOMMODATION_TYPES,
  BUDGET_CATEGORIES,
  FOOD_NO_PREFERENCE,
  FOOD_PREFERENCES,
  GROUP_TYPES,
  INTERESTS,
  SCHEDULE_MODES,
  TRANSPORT_CLASSES,
  TRANSPORT_CLASSES_BY_MODE,
  TRANSPORT_MODES,
  TRAVEL_PACES,
  TRIP_LIMITS,
} from "@/lib/constants/trip-options";
import { sanitizeDestination } from "@/lib/utils/plan-href";
import { isValidISODate } from "@/lib/utils/trip-dates";
import type {
  FoodPreference,
  GroupType,
  Interest,
  TransportClass,
  TransportMode,
  TripDraft,
} from "@/types/trip";

/**
 * Pure helpers that create, clean and update a TripDraft.
 * Nothing here touches the browser, so all of it can run on the server.
 */

/* -------------------------------------------------------------------------- */
/* Small type guards                                                          */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

/* -------------------------------------------------------------------------- */
/* Creating a draft                                                           */
/* -------------------------------------------------------------------------- */

/** A blank draft. `initialDestination` is the (untrusted) text from the URL. */
export function createEmptyDraft(initialDestination = ""): TripDraft {
  return {
    origin: "",
    destination: sanitizeDestination(initialDestination),
    scheduleMode: "dates",
    departureDate: "",
    returnDate: "",
    durationDays: null,
    adults: 1,
    children: 0,
    infants: 0,
    groupType: null,
    totalBudgetInr: null,
    budgetCategory: null,
    transportMode: null,
    transportClass: null,
    accommodationType: null,
    nightlyBudgetInr: null,
    foodPreferences: [],
    interests: [],
    travelPace: "balanced",
    notes: "",
  };
}

/* -------------------------------------------------------------------------- */
/* Cleaning text                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Cleans the free-text notes: removes control characters and angle brackets,
 * keeps line breaks (at most one blank line in a row), collapses spaces and
 * limits the length. React already escapes text, so this is defence in depth
 * and keeps stored data tidy.
 */
export function sanitizeNotes(raw: string): string {
  const cleaned = Array.from(raw.replace(/\r\n?/g, "\n"))
    .filter((ch) => {
      if (ch === "\n" || ch === "\t") return true;
      const code = ch.codePointAt(0) ?? 0;
      return code >= 32 && code !== 127 && ch !== "<" && ch !== ">";
    })
    .join("")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return Array.from(cleaned).slice(0, TRIP_LIMITS.maxNotesLength).join("").trim();
}

/* -------------------------------------------------------------------------- */
/* Keeping fields consistent                                                  */
/* -------------------------------------------------------------------------- */

/** A class is only kept if the chosen mode offers it. */
function reconcileTransportClass(
  mode: TransportMode | null,
  transportClass: TransportClass | null,
): TransportClass | null {
  if (mode === null || transportClass === null) return null;
  return TRANSPORT_CLASSES_BY_MODE[mode].includes(transportClass) ? transportClass : null;
}

function cleanMoney(value: number | null): number | null {
  return value === null || !Number.isFinite(value) ? null : Math.round(value);
}

function cleanFoodPreferences(values: readonly FoodPreference[]): FoodPreference[] {
  const unique = values.filter(
    (value, index) => isOneOf(FOOD_PREFERENCES, value) && values.indexOf(value) === index,
  );
  // If both "no preference" and a specific choice are present, the specific choice wins.
  return unique.length > 1 ? unique.filter((value) => value !== FOOD_NO_PREFERENCE) : unique;
}

function cleanInterests(values: readonly Interest[]): Interest[] {
  return values
    .filter((value, index) => isOneOf(INTERESTS, value) && values.indexOf(value) === index)
    .slice(0, TRIP_LIMITS.maxInterests);
}

/**
 * Returns a tidy copy: sanitised text, impossible dates blanked, whole-rupee
 * money, no duplicate choices, and a transport class that fits the mode.
 * It does NOT enforce business rules (ranges, required fields); the schemas do.
 * Validation calls this first, and so should anything about to be saved.
 */
export function normalizeTripDraft(draft: TripDraft): TripDraft {
  return {
    ...draft,
    origin: sanitizeDestination(draft.origin),
    destination: sanitizeDestination(draft.destination),
    departureDate: isValidISODate(draft.departureDate) ? draft.departureDate : "",
    returnDate: isValidISODate(draft.returnDate) ? draft.returnDate : "",
    durationDays: Number.isInteger(draft.durationDays) ? draft.durationDays : null,
    totalBudgetInr: cleanMoney(draft.totalBudgetInr),
    nightlyBudgetInr: cleanMoney(draft.nightlyBudgetInr),
    transportClass: reconcileTransportClass(draft.transportMode, draft.transportClass),
    foodPreferences: cleanFoodPreferences(draft.foodPreferences),
    interests: cleanInterests(draft.interests),
    notes: sanitizeNotes(draft.notes),
  };
}

/* -------------------------------------------------------------------------- */
/* Reading untrusted data (saved drafts)                                      */
/* -------------------------------------------------------------------------- */

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asInteger(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) ? value : fallback;
}

function asNumberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asChoice<T extends string>(values: readonly T[], value: unknown, fallback: T): T {
  return isOneOf(values, value) ? value : fallback;
}

function asChoiceOrNull<T extends string>(values: readonly T[], value: unknown): T | null {
  return isOneOf(values, value) ? value : null;
}

function asChoiceArray<T extends string>(values: readonly T[], value: unknown): T[] {
  return Array.isArray(value) ? value.filter((item): item is T => isOneOf(values, item)) : [];
}

/**
 * Turns anything (for example parsed JSON from localStorage) into a valid
 * TripDraft. Each field falls back to its default on its own, so one damaged
 * field never throws away the rest of a saved draft.
 */
export function coerceTripDraft(value: unknown): TripDraft {
  const base = createEmptyDraft();
  if (!isRecord(value)) return base;

  return normalizeTripDraft({
    origin: asString(value.origin, base.origin),
    destination: asString(value.destination, base.destination),
    scheduleMode: asChoice(SCHEDULE_MODES, value.scheduleMode, base.scheduleMode),
    departureDate: asString(value.departureDate, base.departureDate),
    returnDate: asString(value.returnDate, base.returnDate),
    durationDays: asNumberOrNull(value.durationDays),
    adults: asInteger(value.adults, base.adults),
    children: asInteger(value.children, base.children),
    infants: asInteger(value.infants, base.infants),
    groupType: asChoiceOrNull(GROUP_TYPES, value.groupType),
    totalBudgetInr: asNumberOrNull(value.totalBudgetInr),
    budgetCategory: asChoiceOrNull(BUDGET_CATEGORIES, value.budgetCategory),
    transportMode: asChoiceOrNull(TRANSPORT_MODES, value.transportMode),
    transportClass: asChoiceOrNull(TRANSPORT_CLASSES, value.transportClass),
    accommodationType: asChoiceOrNull(ACCOMMODATION_TYPES, value.accommodationType),
    nightlyBudgetInr: asNumberOrNull(value.nightlyBudgetInr),
    foodPreferences: asChoiceArray(FOOD_PREFERENCES, value.foodPreferences),
    interests: asChoiceArray(INTERESTS, value.interests),
    travelPace: asChoice(TRAVEL_PACES, value.travelPace, base.travelPace),
    notes: asString(value.notes, base.notes),
  });
}

/* -------------------------------------------------------------------------- */
/* Transitions the reducer and UI share                                       */
/* -------------------------------------------------------------------------- */

/** Total people travelling, infants included. */
export function getTotalTravellers(draft: Pick<TripDraft, "adults" | "children" | "infants">): number {
  return draft.adults + draft.children + draft.infants;
}

/**
 * The destination from the URL wins over a saved one. Empty or unusable URL
 * text leaves the draft alone.
 */
export function withInitialDestination(draft: TripDraft, rawDestination: string): TripDraft {
  const destination = sanitizeDestination(rawDestination);
  return destination ? { ...draft, destination } : draft;
}

/** Changing the mode keeps the class only if the new mode also offers it. */
export function withTransportMode(draft: TripDraft, mode: TransportMode): TripDraft {
  return {
    ...draft,
    transportMode: mode,
    transportClass: reconcileTransportClass(mode, draft.transportClass),
  };
}

/** Choosing "Solo" sets the counts to one adult and nothing else. */
export function withGroupType(draft: TripDraft, groupType: GroupType): TripDraft {
  return groupType === "solo"
    ? { ...draft, groupType, adults: 1, children: 0, infants: 0 }
    : { ...draft, groupType };
}

/** "No preference" clears the other choices, and choosing a specific one clears it. */
export function toggleFoodPreference(
  current: readonly FoodPreference[],
  value: FoodPreference,
): FoodPreference[] {
  if (current.includes(value)) return current.filter((item) => item !== value);
  if (value === FOOD_NO_PREFERENCE) return [value];
  return [...current.filter((item) => item !== FOOD_NO_PREFERENCE), value];
}

/** Adds or removes an interest. Adding beyond the maximum leaves the list unchanged. */
export function toggleInterest(current: readonly Interest[], value: Interest): Interest[] {
  if (current.includes(value)) return current.filter((item) => item !== value);
  if (current.length >= TRIP_LIMITS.maxInterests) return [...current];
  return [...current, value];
}
