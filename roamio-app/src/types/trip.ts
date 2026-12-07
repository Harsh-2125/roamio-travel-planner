import type {
  AccommodationType,
  BudgetCategory,
  FoodPreference,
  GroupType,
  Interest,
  ScheduleMode,
  TransportClass,
  TransportMode,
  TravelPace,
  WizardStepId,
} from "@/lib/constants/trip-options";

export type {
  AccommodationType,
  BudgetCategory,
  FoodPreference,
  GroupType,
  Interest,
  ScheduleMode,
  TransportClass,
  TransportMode,
  TravelPace,
  WizardStepId,
};

/**
 * The whole wizard form as one flat object. Flat on purpose: one reducer
 * action can update any field with full type safety, and every field has a
 * unique key that validation errors can point at.
 *
 * Conventions:
 * - Text and dates are strings. A date is "" or "YYYY-MM-DD" (local calendar day).
 * - Money is whole rupees (INR) or null when nothing has been entered.
 * - A choice the person has not made yet is null.
 */
export interface TripDraft {
  /* Step 1: route */
  origin: string;
  destination: string;

  /* Step 2: schedule */
  scheduleMode: ScheduleMode;
  departureDate: string;
  /** Used when scheduleMode is "dates". */
  returnDate: string;
  /** Total days, used when scheduleMode is "duration". */
  durationDays: number | null;

  /* Step 3: travellers */
  adults: number;
  children: number;
  infants: number;
  groupType: GroupType | null;

  /* Step 4: budget and transport */
  totalBudgetInr: number | null;
  budgetCategory: BudgetCategory | null;
  transportMode: TransportMode | null;
  /** Null when the mode has no classes, or nothing is chosen yet. */
  transportClass: TransportClass | null;

  /* Step 5: stay, food and interests */
  accommodationType: AccommodationType | null;
  /** Per room, per night, in rupees. Optional. */
  nightlyBudgetInr: number | null;
  foodPreferences: FoodPreference[];
  interests: Interest[];
  travelPace: TravelPace;
  notes: string;
}

export type TripFieldKey = keyof TripDraft;

/** Field key to a message the person can act on. Missing key means no error. */
export type StepErrors = Partial<Record<TripFieldKey, string>>;

export interface StepStatus {
  valid: boolean;
  errors: StepErrors;
}

export type StepStatuses = Record<WizardStepId, StepStatus>;

/** Information the validators need but the draft cannot hold. */
export interface ValidationContext {
  /** Today's local date as "YYYY-MM-DD". Passed in so validation stays pure. */
  today: string;
}

/** A non-blocking heads-up. Warnings never stop the person from continuing. */
export interface TripWarning {
  id: "stay-exceeds-budget";
  field: TripFieldKey;
  message: string;
}

/** Trip dates worked out from the schedule fields. */
export interface ResolvedTripDates {
  departureDate: string;
  returnDate: string;
  /** Calendar days including departure and return day. */
  days: number;
  /** Nights away. A day trip has 0. */
  nights: number;
}

/** What is saved in localStorage. */
export interface StoredTrip {
  version: 1;
  /** ISO timestamp of the last save. Empty string if unknown. */
  savedAt: string;
  currentStep: WizardStepId;
  /** ISO timestamp when the person confirmed the summary, or null. */
  confirmedAt: string | null;
  draft: TripDraft;
}
