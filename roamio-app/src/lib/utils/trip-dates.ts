import { TRIP_LIMITS } from "@/lib/constants/trip-options";
import type { ResolvedTripDates, TripDraft } from "@/types/trip";

/**
 * Calendar-date helpers for the trip wizard.
 *
 * A date is the string "YYYY-MM-DD" (what <input type="date"> produces). All
 * arithmetic uses UTC components of that calendar day, so daylight-saving
 * changes and the user's time zone can never shift a date by one day.
 * Only `todayISO` reads the device clock, and it reads the LOCAL calendar day.
 */

export interface CalendarDate {
  year: number;
  month: number; // 1 to 12
  day: number; // 1 to 31
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

function pad(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

export function parseISODate(value: string): CalendarDate | null {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  // Years below 1000 are not real trip dates and Date.UTC treats 0 to 99 as 1900s.
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  // Rejects dates that roll over, such as 2027-02-29 or 2026-04-31.
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function toUtcMs(date: CalendarDate): number {
  return Date.UTC(date.year, date.month - 1, date.day);
}

function formatFromUtcMs(ms: number): string {
  const date = new Date(ms);
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
}

/** True for a real calendar date written as "YYYY-MM-DD". */
export function isValidISODate(value: string): boolean {
  return parseISODate(value) !== null;
}

/** Today's date on the device clock, in the device's local time zone. */
export function todayISO(now: Date = new Date()): string {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

/** Adds (or subtracts) whole days. Returns null if the input is not a real date. */
export function addDaysISO(value: string, days: number): string | null {
  const date = parseISODate(value);
  if (!date || !Number.isInteger(days)) return null;
  return formatFromUtcMs(toUtcMs(date) + days * MS_PER_DAY);
}

/** Whole days from `from` to `to` (negative if `to` is earlier). Null if either is invalid. */
export function diffDaysISO(from: string, to: string): number | null {
  const a = parseISODate(from);
  const b = parseISODate(to);
  if (!a || !b) return null;
  return Math.round((toUtcMs(b) - toUtcMs(a)) / MS_PER_DAY);
}

type ScheduleFields = Pick<
  TripDraft,
  "scheduleMode" | "departureDate" | "returnDate" | "durationDays"
>;

/**
 * Works out the final dates from either schedule mode.
 * Returns null when the schedule is incomplete or outside the allowed range
 * (return before departure, or longer than the maximum trip length).
 */
export function resolveTripDates(schedule: ScheduleFields): ResolvedTripDates | null {
  const { departureDate } = schedule;
  if (!isValidISODate(departureDate)) return null;

  let days: number;
  let returnDate: string;

  if (schedule.scheduleMode === "dates") {
    if (!isValidISODate(schedule.returnDate)) return null;
    const gap = diffDaysISO(departureDate, schedule.returnDate);
    if (gap === null || gap < 0) return null;
    days = gap + 1;
    returnDate = schedule.returnDate;
  } else {
    const duration = schedule.durationDays;
    if (duration === null || !Number.isInteger(duration)) return null;
    days = duration;
    const computed = addDaysISO(departureDate, duration - 1);
    if (computed === null) return null;
    returnDate = computed;
  }

  if (days < TRIP_LIMITS.minTripDays || days > TRIP_LIMITS.maxTripDays) return null;
  return { departureDate, returnDate, days, nights: days - 1 };
}
