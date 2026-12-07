import { WIZARD_STEP_IDS } from "@/lib/constants/trip-options";
import { coerceTripDraft, normalizeTripDraft } from "@/lib/utils/trip-draft";
import type { StoredTrip, TripDraft, WizardStepId } from "@/types/trip";

/**
 * Saving and restoring the trip draft in the browser (localStorage).
 *
 * - Everything stays on the person's device. Nothing is sent anywhere.
 * - The key carries a version. If the saved shape ever changes, bump the
 *   version and old drafts are ignored instead of breaking the page.
 * - Saved text is never trusted: it is parsed defensively and cleaned.
 * - Every storage call is wrapped, because browsers can block or fill up
 *   storage (private mode, quota, policies). Failures return false/null.
 */

export const TRIP_STORAGE_KEY = "roamio:trip-draft:v1";
export const TRIP_STORAGE_VERSION = 1;

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    // Reading the property itself can throw when storage is blocked.
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStepId(value: unknown): value is WizardStepId {
  return typeof value === "string" && (WIZARD_STEP_IDS as readonly string[]).includes(value);
}

function isTimestamp(value: unknown): value is string {
  return typeof value === "string" && value !== "" && !Number.isNaN(Date.parse(value));
}

/** Builds the record to save, stamping the version and the time. */
export function createStoredTrip(
  draft: TripDraft,
  currentStep: WizardStepId,
  confirmedAt: string | null,
  now: Date = new Date(),
): StoredTrip {
  return {
    version: TRIP_STORAGE_VERSION,
    savedAt: now.toISOString(),
    currentStep,
    confirmedAt,
    draft: normalizeTripDraft(draft),
  };
}

/**
 * Turns saved text into a StoredTrip, or null if it is missing, damaged or
 * from another version. Pure: it never touches the browser.
 */
export function parseStoredTrip(raw: string | null): StoredTrip | null {
  if (raw === null || raw === "") return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(parsed) || parsed.version !== TRIP_STORAGE_VERSION) return null;

  return {
    version: TRIP_STORAGE_VERSION,
    savedAt: isTimestamp(parsed.savedAt) ? parsed.savedAt : "",
    currentStep: isStepId(parsed.currentStep) ? parsed.currentStep : "route",
    confirmedAt: isTimestamp(parsed.confirmedAt) ? parsed.confirmedAt : null,
    draft: coerceTripDraft(parsed.draft),
  };
}

/** Reads the saved trip. Null when there is none, or storage is unavailable. */
export function loadStoredTrip(): StoredTrip | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    return parseStoredTrip(storage.getItem(TRIP_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Saves the trip. Returns false if the browser refused. */
export function saveStoredTrip(trip: StoredTrip): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(TRIP_STORAGE_KEY, JSON.stringify(trip));
    return true;
  } catch {
    return false;
  }
}

/** Deletes the saved trip ("Start over"). Returns false if the browser refused. */
export function clearStoredTrip(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.removeItem(TRIP_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
