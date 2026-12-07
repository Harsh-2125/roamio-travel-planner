import { z } from "zod";
import {
  ACCOMMODATION_TYPES,
  BUDGET_CATEGORIES,
  FOOD_PREFERENCES,
  GROUP_TYPES,
  INTERESTS,
  SCHEDULE_MODES,
  TRANSPORT_CLASSES_BY_MODE,
  TRANSPORT_MODES,
  TRANSPORT_MODE_LABELS,
  TRAVEL_PACES,
  TRIP_LIMITS,
  WIZARD_STEP_IDS,
  modeHasClasses,
} from "@/lib/constants/trip-options";
import { placesAreSame } from "@/lib/data/place-lookup";
import {
  addDaysISO,
  diffDaysISO,
  isValidISODate,
  resolveTripDates,
} from "@/lib/utils/trip-dates";
import { getTotalTravellers, normalizeTripDraft } from "@/lib/utils/trip-draft";
import { formatInr } from "@/lib/utils/trip-format";
import type {
  StepErrors,
  StepStatuses,
  TripDraft,
  TripFieldKey,
  TripWarning,
  ValidationContext,
  WizardStepId,
} from "@/types/trip";

/**
 * Validation for the trip wizard.
 *
 * Layout of this file:
 * 1. One Zod schema per field (shape, range, length, friendly message).
 *    They are exported so Phase 4 server routes can reuse the same rules.
 * 2. One function per step that picks the fields that apply right now
 *    (for example the return date only matters in "dates" mode) and adds the
 *    rules that compare fields with each other or with today's date.
 * 3. Statuses and warnings that the wizard shell uses.
 *
 * Every step function normalises the draft first, so text typed with stray
 * spaces or angle brackets is judged the way it will be saved.
 */

/* -------------------------------------------------------------------------- */
/* 1. Field schemas                                                           */
/* -------------------------------------------------------------------------- */

/** At least one letter from Latin or an Indian or Perso-Arabic script. */
const PLACE_LETTER_PATTERN = /[A-Za-z\u00C0-\u024F\u0600-\u06FF\u0900-\u0DFF]/;

function placeSchema(requiredMessage: string) {
  return z
    .string()
    .min(1, requiredMessage)
    .max(TRIP_LIMITS.maxPlaceLength, `Use ${TRIP_LIMITS.maxPlaceLength} characters or fewer.`)
    .regex(PLACE_LETTER_PATTERN, "Enter a place name, not just numbers or symbols.");
}

/** A choice that must be made. Null means "not chosen yet". */
function requiredChoice(values: readonly string[], message: string) {
  return z
    .string()
    .nullable()
    .refine((value) => value !== null && values.includes(value), message);
}

/** Whole rupees between min and max. Null means "nothing entered". */
function rupeesBetween(min: number, max: number, wholeMessage: string) {
  return z
    .number()
    .int(wholeMessage)
    .min(min, `Enter at least ${formatInr(min)}.`)
    .max(max, `Enter ${formatInr(max)} or less.`);
}

export const tripFieldSchemas = {
  origin: placeSchema("Enter where you are starting from."),
  destination: placeSchema("Enter where you want to go."),

  scheduleMode: z.enum(SCHEDULE_MODES),
  departureDate: z
    .string()
    .refine((value) => value !== "", "Choose your departure date.")
    .refine((value) => value === "" || isValidISODate(value), "Enter a valid date."),
  returnDate: z
    .string()
    .refine((value) => value !== "", "Choose your return date.")
    .refine((value) => value === "" || isValidISODate(value), "Enter a valid date."),
  durationDays: z
    .number()
    .int("Enter a whole number of days.")
    .min(TRIP_LIMITS.minTripDays, `A trip needs at least ${TRIP_LIMITS.minTripDays} day.`)
    .max(TRIP_LIMITS.maxTripDays, `Trips can be up to ${TRIP_LIMITS.maxTripDays} days.`)
    .nullable()
    .refine((value) => value !== null, "Enter how many days you will be travelling."),

  adults: z
    .number()
    .int("Enter a whole number.")
    .min(TRIP_LIMITS.minAdults, "At least 1 adult is needed.")
    .max(TRIP_LIMITS.maxTravellers, `Up to ${TRIP_LIMITS.maxTravellers} travellers per trip.`),
  children: z
    .number()
    .int("Enter a whole number.")
    .min(0, "This can not be negative.")
    .max(TRIP_LIMITS.maxTravellers, `Up to ${TRIP_LIMITS.maxTravellers} travellers per trip.`),
  infants: z
    .number()
    .int("Enter a whole number.")
    .min(0, "This can not be negative.")
    .max(TRIP_LIMITS.maxTravellers, `Up to ${TRIP_LIMITS.maxTravellers} travellers per trip.`),
  groupType: requiredChoice(GROUP_TYPES, "Choose who you are travelling with."),

  totalBudgetInr: rupeesBetween(
    TRIP_LIMITS.minBudgetInr,
    TRIP_LIMITS.maxBudgetInr,
    "Enter a whole number of rupees.",
  )
    .nullable()
    .refine((value) => value !== null, "Enter your total trip budget in rupees."),
  budgetCategory: requiredChoice(BUDGET_CATEGORIES, "Choose a budget style."),
  transportMode: requiredChoice(TRANSPORT_MODES, "Choose how you want to travel."),

  accommodationType: requiredChoice(ACCOMMODATION_TYPES, "Choose a type of stay."),
  /** Optional: null is fine, but a number must be in range. */
  nightlyBudgetInr: rupeesBetween(
    TRIP_LIMITS.minNightlyBudgetInr,
    TRIP_LIMITS.maxNightlyBudgetInr,
    "Enter a whole number of rupees.",
  ).nullable(),
  foodPreferences: z.array(z.enum(FOOD_PREFERENCES)).min(1, "Choose at least one food preference."),
  interests: z
    .array(z.enum(INTERESTS))
    .max(TRIP_LIMITS.maxInterests, `Choose up to ${TRIP_LIMITS.maxInterests} interests.`),
  travelPace: z.enum(TRAVEL_PACES),
  notes: z
    .string()
    .max(TRIP_LIMITS.maxNotesLength, `Use ${TRIP_LIMITS.maxNotesLength} characters or fewer.`),
} as const;

type SchemaKey = keyof typeof tripFieldSchemas;

/** First message from a field's schema, or undefined when the value passes. */
function fieldError(key: SchemaKey, value: unknown): string | undefined {
  const result = tripFieldSchemas[key].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

/** Records an error for `key` unless that field already has one. */
function addError(errors: StepErrors, key: TripFieldKey, message: string | undefined): void {
  if (message !== undefined && errors[key] === undefined) errors[key] = message;
}

/* -------------------------------------------------------------------------- */
/* 2. Step validators                                                         */
/* -------------------------------------------------------------------------- */

/** Fields in the order they appear on screen, so the UI can focus the first error. */
export const STEP_FIELDS: Record<WizardStepId, readonly TripFieldKey[]> = {
  route: ["origin", "destination"],
  schedule: ["scheduleMode", "departureDate", "returnDate", "durationDays"],
  travellers: ["adults", "children", "infants", "groupType"],
  "budget-transport": ["totalBudgetInr", "budgetCategory", "transportMode", "transportClass"],
  preferences: [
    "accommodationType",
    "nightlyBudgetInr",
    "foodPreferences",
    "interests",
    "travelPace",
    "notes",
  ],
  review: [],
};

function validateRoute(draft: TripDraft): StepErrors {
  const errors: StepErrors = {};
  addError(errors, "origin", fieldError("origin", draft.origin));
  addError(errors, "destination", fieldError("destination", draft.destination));
  if (!errors.origin && !errors.destination && placesAreSame(draft.origin, draft.destination)) {
    errors.destination = "Choose a destination different from where you are starting.";
  }
  return errors;
}

function validateSchedule(draft: TripDraft, today: string): StepErrors {
  const errors: StepErrors = {};
  addError(errors, "scheduleMode", fieldError("scheduleMode", draft.scheduleMode));

  // Departure is needed in both modes.
  const departureProblem = fieldError("departureDate", draft.departureDate);
  addError(errors, "departureDate", departureProblem);
  if (!departureProblem) {
    if (draft.departureDate < today) {
      errors.departureDate = "Your departure date can not be in the past.";
    } else {
      const latest = addDaysISO(today, TRIP_LIMITS.maxAdvanceDays);
      if (latest !== null && draft.departureDate > latest) {
        errors.departureDate = "Choose a departure date within the next 2 years.";
      }
    }
  }

  if (draft.scheduleMode === "duration") {
    addError(errors, "durationDays", fieldError("durationDays", draft.durationDays));
    return errors;
  }

  const returnProblem = fieldError("returnDate", draft.returnDate);
  addError(errors, "returnDate", returnProblem);
  if (!returnProblem && !departureProblem) {
    const gap = diffDaysISO(draft.departureDate, draft.returnDate);
    if (gap !== null && gap < 0) {
      errors.returnDate = "Your return date can not be before your departure date.";
    } else if (gap !== null && gap + 1 > TRIP_LIMITS.maxTripDays) {
      errors.returnDate = `Trips can be up to ${TRIP_LIMITS.maxTripDays} days. Choose an earlier return date.`;
    }
  }
  return errors;
}

function validateTravellers(draft: TripDraft): StepErrors {
  const errors: StepErrors = {};
  addError(errors, "adults", fieldError("adults", draft.adults));
  addError(errors, "children", fieldError("children", draft.children));
  addError(errors, "infants", fieldError("infants", draft.infants));
  addError(errors, "groupType", fieldError("groupType", draft.groupType));

  const countsOk = !errors.adults && !errors.children && !errors.infants;
  if (countsOk) {
    if (getTotalTravellers(draft) > TRIP_LIMITS.maxTravellers) {
      errors.adults = `A trip can have up to ${TRIP_LIMITS.maxTravellers} travellers in total.`;
    } else if (draft.infants > draft.adults) {
      errors.infants = "Each infant needs an adult, so infants can not outnumber adults.";
    }
  }
  if (countsOk && !errors.groupType && draft.groupType === "solo" && getTotalTravellers(draft) !== 1) {
    errors.groupType = "A solo trip has exactly one traveller. Change the counts or the group type.";
  }
  return errors;
}

function validateBudgetTransport(draft: TripDraft): StepErrors {
  const errors: StepErrors = {};
  addError(errors, "totalBudgetInr", fieldError("totalBudgetInr", draft.totalBudgetInr));
  addError(errors, "budgetCategory", fieldError("budgetCategory", draft.budgetCategory));
  addError(errors, "transportMode", fieldError("transportMode", draft.transportMode));

  if (!errors.transportMode && modeHasClasses(draft.transportMode)) {
    const offered = TRANSPORT_CLASSES_BY_MODE[draft.transportMode];
    if (draft.transportClass === null || !offered.includes(draft.transportClass)) {
      const modeName = TRANSPORT_MODE_LABELS[draft.transportMode].toLowerCase();
      errors.transportClass = `Choose a class for your ${modeName} (or "No preference").`;
    }
  }
  return errors;
}

function validatePreferences(draft: TripDraft): StepErrors {
  const errors: StepErrors = {};
  addError(errors, "accommodationType", fieldError("accommodationType", draft.accommodationType));
  addError(errors, "nightlyBudgetInr", fieldError("nightlyBudgetInr", draft.nightlyBudgetInr));
  addError(errors, "foodPreferences", fieldError("foodPreferences", draft.foodPreferences));
  addError(errors, "interests", fieldError("interests", draft.interests));
  addError(errors, "travelPace", fieldError("travelPace", draft.travelPace));
  addError(errors, "notes", fieldError("notes", draft.notes));
  return errors;
}

/**
 * Errors for one step. An empty object means the step is valid.
 * The review step has no fields of its own; use getStepStatuses for it.
 */
export function validateStep(
  step: WizardStepId,
  draft: TripDraft,
  context: ValidationContext,
): StepErrors {
  const clean = normalizeTripDraft(draft);
  switch (step) {
    case "route":
      return validateRoute(clean);
    case "schedule":
      return validateSchedule(clean, context.today);
    case "travellers":
      return validateTravellers(clean);
    case "budget-transport":
      return validateBudgetTransport(clean);
    case "preferences":
      return validatePreferences(clean);
    case "review":
      return {};
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Statuses and warnings                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Validity of every step, worked out fresh from the draft. Because nothing
 * is remembered between calls, editing an earlier step can never leave a
 * later step wrongly marked as complete. The review step is valid only when
 * every other step is.
 */
export function getStepStatuses(draft: TripDraft, context: ValidationContext): StepStatuses {
  const statuses = {} as StepStatuses;
  for (const step of WIZARD_STEP_IDS) {
    const errors = validateStep(step, draft, context);
    statuses[step] = { valid: Object.keys(errors).length === 0, errors };
  }
  const allOthersValid = WIZARD_STEP_IDS.filter((step) => step !== "review").every(
    (step) => statuses[step].valid,
  );
  statuses.review = { valid: allOthersValid, errors: {} };
  return statuses;
}

/** The earliest step that is not valid, or null if every step is valid. */
export function getFirstInvalidStep(statuses: StepStatuses): WizardStepId | null {
  return WIZARD_STEP_IDS.find((step) => !statuses[step].valid) ?? null;
}

/** A step can be opened only when every step before it is valid. */
export function isStepReachable(target: WizardStepId, statuses: StepStatuses): boolean {
  const targetIndex = WIZARD_STEP_IDS.indexOf(target);
  return WIZARD_STEP_IDS.slice(0, targetIndex).every((step) => statuses[step].valid);
}

/** The first field with an error, in on-screen order, for moving focus. */
export function getFirstErrorField(step: WizardStepId, errors: StepErrors): TripFieldKey | null {
  return STEP_FIELDS[step].find((field) => errors[field] !== undefined) ?? null;
}

/**
 * Heads-ups that never block progress. Only one exists today: a single room
 * for the whole trip would already cost more than the entire budget. It is
 * deliberately conservative (one room, no other costs) so it is never a
 * false alarm for a group that books several rooms.
 */
export function getTripWarnings(draft: TripDraft): TripWarning[] {
  const clean = normalizeTripDraft(draft);
  const dates = resolveTripDates(clean);
  const { nightlyBudgetInr, totalBudgetInr } = clean;
  if (!dates || dates.nights < 1 || nightlyBudgetInr === null || totalBudgetInr === null) return [];

  const roomCost = nightlyBudgetInr * dates.nights;
  if (roomCost <= totalBudgetInr) return [];
  return [
    {
      id: "stay-exceeds-budget",
      field: "nightlyBudgetInr",
      message: `One room for ${dates.nights} ${dates.nights === 1 ? "night" : "nights"} at ${formatInr(nightlyBudgetInr)} a night comes to ${formatInr(roomCost)}, which is more than your total budget of ${formatInr(totalBudgetInr)}.`,
    },
  ];
}
