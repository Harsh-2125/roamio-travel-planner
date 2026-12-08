
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Draft = {
  origin: string;
  destination: string;
  scheduleMode: "dates" | "duration";
  departureDate: string;
  returnDate: string;
  durationDays: number;
  adults: number;
  children: number;
  infants: number;
  groupType: string;
  totalBudgetInr: string;
  budgetCategory: string;
  transportMode: string;
  transportClass: string;
  accommodationType: string;
  nightlyBudgetInr: string;
  foodPreferences: string[];
  interests: string[];
  travelPace: string;
  notes: string;
};

const initialDraft: Draft = {
  origin: "",
  destination: "",
  scheduleMode: "dates",
  departureDate: "",
  returnDate: "",
  durationDays: 3,
  adults: 1,
  children: 0,
  infants: 0,
  groupType: "solo",
  totalBudgetInr: "",
  budgetCategory: "mid-range",
  transportMode: "train",
  transportClass: "",
  accommodationType: "hotel",
  nightlyBudgetInr: "",
  foodPreferences: [],
  interests: [],
  travelPace: "balanced",
  notes: "",
};

const steps = [
  "Route",
  "Schedule",
  "Travellers",
  "Budget & Transport",
  "Stay & Interests",
  "Review",
];

const foodOptions = [
  "Vegetarian",
  "Vegan",
  "Jain",
  "Non-vegetarian",
  "No preference",
];

const interestOptions = [
  "Nature",
  "Adventure",
  "History",
  "Culture",
  "Food",
  "Shopping",
  "Beaches",
  "Photography",
  "Spirituality",
  "Nightlife",
];

export default function PlanPage() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [ready, setReady] = useState(false);
  const [generating, setGenerating] = useState(false);
const [generationError, setGenerationError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("roamio-trip-draft");

      if (stored) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraft({ ...initialDraft, ...JSON.parse(stored) });
      }

      const destination = new URLSearchParams(
        window.location.search
      ).get("destination");

      if (destination) {
        setDraft((previous) => ({
          ...previous,
          destination,
        }));
      }
    } catch {
      localStorage.removeItem("roamio-trip-draft");
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        "roamio-trip-draft",
        JSON.stringify(draft)
      );
    } catch {
      // Local storage may be unavailable.
    }
  }, [draft, ready]);

  function update<K extends keyof Draft>(
    key: K,
    value: Draft[K]
  ) {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function toggleArray(
    key: "foodPreferences" | "interests",
    value: string
  ) {
    setDraft((previous) => {
      const current = previous[key];

      if (current.includes(value)) {
        return {
          ...previous,
          [key]: current.filter((item) => item !== value),
        };
      }

      if (
        key === "foodPreferences" &&
        value === "No preference"
      ) {
        return {
          ...previous,
          foodPreferences: [value],
        };
      }

      const next =
        key === "foodPreferences"
          ? current.filter((item) => item !== "No preference")
          : current;

      return {
        ...previous,
        [key]: [...next, value],
      };
    });
  }
  function validate(): boolean {
    if (step === 0) {
      if (!draft.origin.trim()) {
        alert("Please enter your starting location.");
        return false;
      }
  
      if (!draft.destination.trim()) {
        alert("Please enter your destination.");
        return false;
      }
  
      if (
        draft.origin.trim().toLowerCase() ===
        draft.destination.trim().toLowerCase()
      ) {
        alert("Starting location and destination must be different.");
        return false;
      }
    }
  
    if (step === 1) {
      if (!draft.departureDate) {
        alert("Please select your departure date.");
        return false;
      }
  
      if (
        draft.scheduleMode === "dates" &&
        (!draft.returnDate || draft.returnDate < draft.departureDate)
      ) {
        alert("Please select a valid return date.");
        return false;
      }
  
      if (
        draft.scheduleMode === "duration" &&
        (draft.durationDays < 1 || draft.durationDays > 30)
      ) {
        alert("Trip duration must be between 1 and 30 days.");
        return false;
      }
    }
  
    return true;
  }

  function next() {
    if (!validate()) return;

    setStep((current) => Math.min(current + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function previous() {
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function generateItinerary() {
    setGenerating(true);
    setGenerationError("");
  
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draft),
      });
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to generate itinerary."
        );
      }
  
      localStorage.setItem(
        "roamio-generated-itinerary",
        JSON.stringify(data.itinerary)
      );
  
      window.location.href = "/itinerary";
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }
  if (!ready) return null;

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-600";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  function optionButton(
    selected: boolean,
    label: string,
    onClick: () => void
  ) {
    return (
      <button
        key={label}
        type="button"
        onClick={onClick}
        className={`rounded-xl border px-4 py-3 text-sm transition ${
          selected
            ? "border-emerald-700 bg-emerald-50 text-emerald-800"
            : "border-slate-200 bg-white text-slate-700 hover:border-emerald-500"
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            roamio<span className="text-emerald-700">.</span>
          </Link>

          <span className="text-xs text-slate-500">
            Draft autosaves on this device
          </span>
        </div>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-emerald-700">
            YOUR JOURNEY STARTS HERE
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Plan your next adventure.
          </h1>

          <p className="mt-2 text-slate-600">
            Tell us what your ideal trip looks like.
          </p>
        </div>

        <div className="mb-8">
          <div className="mb-3 flex justify-between text-xs text-slate-500">
            <span>Step {step + 1} of 6</span>
            <span>{Math.round(((step + 1) / 6) * 100)}% completed</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-700 transition-all"
              style={{
                width: `${((step + 1) / 6) * 100}%`,
              }}
            />
          </div>

          <div className="mt-4 flex justify-between gap-1">
            {steps.map((name, index) => (
              <span
                key={name}
                className={`text-[10px] sm:text-xs ${
                  index === step
                    ? "font-bold text-emerald-800"
                    : "text-slate-400"
                }`}
              >
                {index + 1}. {name}
              </span>
            ))}
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">
                  Where are you going?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose your starting point and destination in India.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Starting location
                </label>
                <input
                  className={fieldClass}
                  placeholder="e.g. Pune"
                  value={draft.origin}
                  onChange={(e) => update("origin", e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Destination *
                </label>
                <input
                  className={fieldClass}
                  placeholder="e.g. Goa"
                  value={draft.destination}
                  onChange={(e) =>
                    update("destination", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                When are you travelling?
              </h2>

              <div className="flex flex-wrap gap-3">
                {optionButton(
                  draft.scheduleMode === "dates",
                  "Exact dates",
                  () => update("scheduleMode", "dates")
                )}

                {optionButton(
                  draft.scheduleMode === "duration",
                  "Flexible duration",
                  () => update("scheduleMode", "duration")
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Departure date *
                </label>
                <input
                  type="date"
                  className={fieldClass}
                  min={new Date().toLocaleDateString("en-CA")}
                  value={draft.departureDate}
                  onChange={(e) =>
                    update("departureDate", e.target.value)
                  }
                />
              </div>

              {draft.scheduleMode === "dates" ? (
                <div>
                  <label className={labelClass}>
                    Return date *
                  </label>
                  <input
                    type="date"
                    className={fieldClass}
                    min={
                      draft.departureDate ||
                      new Date().toLocaleDateString("en-CA")
                    }
                    value={draft.returnDate}
                    onChange={(e) =>
                      update("returnDate", e.target.value)
                    }
                  />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>
                    Total trip days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className={fieldClass}
                    value={draft.durationDays}
                    onChange={(e) =>
                      update("durationDays", Number(e.target.value))
                    }
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                Who is travelling?
              </h2>

              {(
                [
                  ["adults", "Adults (13+ years)"],
                  ["children", "Children (2–12 years)"],
                  ["infants", "Infants (below 2 years)"],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm font-medium">
                    {label}
                  </span>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        update(
                          key,
                          Math.max(
                            key === "adults" ? 1 : 0,
                            draft[key] - 1
                          )
                        )
                      }
                      className="h-9 w-9 rounded-full border"
                    >
                      −
                    </button>

                    <span className="w-5 text-center">
                      {draft[key]}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        update(key, draft[key] + 1)
                      }
                      className="h-9 w-9 rounded-full border"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <div>
                <label className={labelClass}>
                  Travel group
                </label>
                <select
                  className={fieldClass}
                  value={draft.groupType}
                  onChange={(e) =>
                    update("groupType", e.target.value)
                  }
                >
                  <option value="solo">Solo</option>
                  <option value="couple">Couple</option>
                  <option value="family">Family</option>
                  <option value="friends">Friends</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                Budget & transport
              </h2>

              <div>
                <label className={labelClass}>
                  Total trip budget (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  className={fieldClass}
                  placeholder="e.g. 15000"
                  value={draft.totalBudgetInr}
                  onChange={(e) =>
                    update("totalBudgetInr", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>
                  Budget preference
                </label>
                <select
                  className={fieldClass}
                  value={draft.budgetCategory}
                  onChange={(e) =>
                    update("budgetCategory", e.target.value)
                  }
                >
                  <option value="budget">Budget</option>
                  <option value="mid-range">Mid-range</option>
                  <option value="premium">Premium</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Preferred transport
                </label>
                <select
                  className={fieldClass}
                  value={draft.transportMode}
                  onChange={(e) => {
                    update("transportMode", e.target.value);
                    update("transportClass", "");
                  }}
                >
                  <option value="train">Train</option>
                  <option value="flight">Flight</option>
                  <option value="bus">Bus</option>
                  <option value="car">Car</option>
                  <option value="self-drive">Self drive</option>
                  <option value="any">No preference</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Preferred class (optional)
                </label>
                <input
                  className={fieldClass}
                  placeholder="e.g. AC 3 Tier / Economy"
                  value={draft.transportClass}
                  onChange={(e) =>
                    update("transportClass", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-7">
              <h2 className="text-xl font-semibold">
                Stay, food & interests
              </h2>

              <div>
                <label className={labelClass}>
                  Accommodation
                </label>
                <select
                  className={fieldClass}
                  value={draft.accommodationType}
                  onChange={(e) =>
                    update("accommodationType", e.target.value)
                  }
                >
                  <option value="hotel">Hotel</option>
                  <option value="hostel">Hostel</option>
                  <option value="homestay">Homestay</option>
                  <option value="resort">Resort</option>
                  <option value="camping">Camping</option>
                  <option value="any">No preference</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Nightly accommodation budget (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  className={fieldClass}
                  value={draft.nightlyBudgetInr}
                  onChange={(e) =>
                    update("nightlyBudgetInr", e.target.value)
                  }
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Food preferences
                </label>
                <div className="flex flex-wrap gap-2">
                  {foodOptions.map((item) =>
                    optionButton(
                      draft.foodPreferences.includes(item),
                      item,
                      () => toggleArray("foodPreferences", item)
                    )
                  )}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  What do you enjoy?
                </label>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map((item) =>
                    optionButton(
                      draft.interests.includes(item),
                      item,
                      () => toggleArray("interests", item)
                    )
                  )}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Travel pace
                </label>
                <select
                  className={fieldClass}
                  value={draft.travelPace}
                  onChange={(e) =>
                    update("travelPace", e.target.value)
                  }
                >
                  <option value="relaxed">Relaxed</option>
                  <option value="balanced">Balanced</option>
                  <option value="packed">
                    Packed / Explore more
                  </option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Additional notes
                </label>
                <textarea
                  className={fieldClass}
                  rows={3}
                  placeholder="Any special requirements?"
                  value={draft.notes}
                  onChange={(e) =>
                    update("notes", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold">
                Review your trip
              </h2>

              <p className="text-sm text-slate-500">
                Check your details before continuing.
              </p>

              {(
                [
                  [
                    "Route",
                    `${draft.origin || "Not specified"} → ${draft.destination}`,
                  ],
                  ["Departure", draft.departureDate || "Not specified"],
                  [
                    "Schedule",
                    draft.scheduleMode === "dates"
                      ? draft.returnDate || "Return date missing"
                      : `${draft.durationDays} days`,
                  ],
                  [
                    "Travellers",
                    `${draft.adults} adults, ${draft.children} children, ${draft.infants} infants`,
                  ],
                  ["Group", draft.groupType],
                  [
                    "Budget",
                    draft.totalBudgetInr
                      ? `₹${draft.totalBudgetInr}`
                      : "Not specified",
                  ],
                  ["Budget category", draft.budgetCategory],
                  ["Transport", draft.transportMode],
                  [
                    "Transport class",
                    draft.transportClass || "No preference",
                  ],
                  ["Accommodation", draft.accommodationType],
                  [
                    "Food",
                    draft.foodPreferences.join(", ") || "Not specified",
                  ],
                  [
                    "Interests",
                    draft.interests.join(", ") || "Not specified",
                  ],
                  ["Travel pace", draft.travelPace],
                  ["Notes", draft.notes || "None"],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 py-3 text-sm"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="text-right font-medium">
                    {value}
                  </span>
                </div>
              ))}

              <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
                Your trip preferences are saved locally.
                Itinerary generation will be connected in a later
                development stage.
              </p>
            </div>
          )}
{generationError && (
  <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
    {generationError}
  </p>
)}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            {step === 0 ? (
              <Link
                href="/"
                className="text-sm text-slate-500 hover:text-slate-900"
              >
                ← Back home
              </Link>
            ) : (
              <button
                type="button"
                onClick={previous}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium"
              >
                ← Back
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={next}
                className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={generateItinerary}
                disabled={generating}
                className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {generating ? "Generating your itinerary..." : "Generate my itinerary"}
              </button>
            )}
          </div>
        </section>

        <p className="mt-5 text-center text-xs text-slate-400">
          ROAMIO · Discover India, your way.
        </p>
      </div>
    </main>
  );
}
