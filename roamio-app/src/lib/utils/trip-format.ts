import { parseISODate } from "@/lib/utils/trip-dates";

/**
 * Display helpers. They are written by hand (no Intl) so the server and the
 * browser always produce identical text, which avoids hydration mismatches.
 */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Longest money input we accept, in digits. Keeps numbers far below unsafe-integer range. */
const MAX_MONEY_DIGITS = 9;

/** Indian digit grouping: 1234567 becomes "12,34,567". Expects a non-negative integer. */
function groupIndian(value: number): string {
  const digits = String(Math.trunc(value));
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const groups: string[] = [];
  for (let end = rest.length; end > 0; end -= 2) {
    groups.unshift(rest.slice(Math.max(0, end - 2), end));
  }
  return `${groups.join(",")},${lastThree}`;
}

/** "₹1,00,000". Rounds to whole rupees. */
export function formatInr(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}₹${groupIndian(Math.abs(rounded))}`;
}

/** The number part only ("1,00,000"), for inputs that show a separate ₹ symbol. */
export function formatMoneyInput(amount: number | null): string {
  return amount === null ? "" : groupIndian(Math.max(0, Math.round(amount)));
}

/**
 * Reads whatever the person typed into a money box ("₹ 1,50,000", "50000").
 * Keeps digits only. Returns null when there are no digits.
 */
export function parseMoneyInput(raw: string): number | null {
  const digits = raw.replace(/\D/g, "").slice(0, MAX_MONEY_DIGITS);
  return digits === "" ? null : Number(digits);
}

/** "Mon, 14 Dec 2026". Returns "" for anything that is not a real date. */
export function formatDateLabel(value: string): string {
  const date = parseISODate(value);
  if (!date) return "";
  const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
  return `${WEEKDAYS[weekday]}, ${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "3 days, 2 nights" or "1 day (day trip)". */
export function formatTripLength(days: number): string {
  if (days <= 1) return "1 day (day trip)";
  return `${pluralize(days, "day")}, ${pluralize(days - 1, "night")}`;
}

/** "2 adults, 1 child, 1 infant". Zero counts are left out. */
export function formatTravellers(adults: number, children: number, infants: number): string {
  const parts: string[] = [pluralize(adults, "adult")];
  if (children > 0) parts.push(pluralize(children, "child", "children"));
  if (infants > 0) parts.push(pluralize(infants, "infant"));
  return parts.join(", ");
}
