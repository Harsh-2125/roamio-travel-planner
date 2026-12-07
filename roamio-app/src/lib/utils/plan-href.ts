import { MAX_DESTINATION_LENGTH } from "@/lib/constants/site";

/**
 * Cleans free text typed by a visitor: removes control characters and angle
 * brackets, collapses whitespace and limits the length.
 * Used by the search box (client) and the /plan page (server) so the rules
 * live in one place.
 */
export function sanitizeDestination(raw: string): string {
  const printable = Array.from(raw)
    .filter((ch) => {
      const code = ch.codePointAt(0) ?? 0;
      return code >= 32 && code !== 127 && ch !== "<" && ch !== ">";
    })
    .join("");
  return printable.replace(/\s+/g, " ").trim().slice(0, MAX_DESTINATION_LENGTH);
}

/** Builds the link to the trip planner, carrying the destination if present. */
export function buildPlanHref(destination?: string): string {
  const clean = destination ? sanitizeDestination(destination) : "";
  return clean ? `/plan?destination=${encodeURIComponent(clean)}` : "/plan";
}
