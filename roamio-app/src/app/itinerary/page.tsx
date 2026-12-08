"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Activity = {
  time: string;
  place: string;
  description: string;
  category: string;
  duration: string;
  estimatedCostInr: number;
  travelNote: string;
};

type Day = {
  day: number;
  title: string;
  activities: Activity[];
};

type Itinerary = {
  tripTitle: string;
  overview: string;
  estimatedTotalBudgetInr: number;
  budgetNote: string;
  days: Day[];
  budgetBreakdown: {
    transport: number;
    accommodation: number;
    food: number;
    activities: number;
    miscellaneous: number;
  };
  transportTips: string[];
  foodSuggestions: string[];
  practicalTips: string[];
};

export default function ItineraryPage() {
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        "roamio-generated-itinerary"
      );

      if (!stored) {
        setError("No generated itinerary found. Please plan your trip first.");
        return;
      }

      setItinerary(JSON.parse(stored));
    } catch {
      setError("Unable to load your itinerary. Please generate it again.");
    }
  }, []);

  if (error) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] px-4 py-16 text-slate-900">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold">Itinerary unavailable</h1>
          <p className="mt-3 text-slate-600">{error}</p>
          <Link
            href="/plan"
            className="mt-6 inline-block rounded-xl bg-emerald-800 px-6 py-3 text-white"
          >
            Plan a trip
          </Link>
        </div>
      </main>
    );
  }

  if (!itinerary) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] p-10 text-center">
        Loading your itinerary...
      </main>
    );
  }

  const formatMoney = (amount: number) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            roamio<span className="text-emerald-700">.</span>
          </Link>

          <Link
            href="/plan"
            className="text-sm font-medium text-emerald-800"
          >
            Edit trip preferences
          </Link>
        </header>

        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold text-emerald-700">
            YOUR INDIA JOURNEY
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {itinerary.tripTitle}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {itinerary.overview}
          </p>

          <div className="mt-6 rounded-2xl bg-emerald-900 p-6 text-white">
            <p className="text-sm text-emerald-100">
              Estimated total trip budget
            </p>
            <p className="mt-2 text-3xl font-bold">
              {formatMoney(itinerary.estimatedTotalBudgetInr)}
            </p>
            <p className="mt-2 text-sm text-emerald-100">
              {itinerary.budgetNote}
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-5 text-2xl font-bold">Your itinerary</h2>

          <div className="space-y-6">
            {itinerary.days.map((day) => (
              <article
                key={day.day}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <p className="text-sm font-semibold text-emerald-700">
                  DAY {day.day}
                </p>

                <h3 className="mt-1 text-xl font-semibold">
                  {day.title}
                </h3>

                <div className="mt-6 space-y-5">
                  {day.activities.map((activity, index) => (
                    <div
                      key={`${activity.time}-${activity.place}-${index}`}
                      className="border-l-2 border-emerald-200 pl-4"
                    >
                      <p className="text-sm font-semibold text-emerald-800">
                        {activity.time}
                      </p>

                      <h4 className="mt-1 font-semibold">
                        {activity.place}
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {activity.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-slate-100 px-3 py-1">
                          {activity.category}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1">
                          {activity.duration}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
                          {formatMoney(activity.estimatedCostInr)}
                        </span>
                      </div>

                      {activity.travelNote && (
                        <p className="mt-2 text-xs text-slate-500">
                          Travel: {activity.travelNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-2xl font-bold">
            Budget breakdown
          </h2>

          {Object.entries(itinerary.budgetBreakdown).map(
            ([category, amount]) => (
              <div
                key={category}
                className="flex justify-between border-b border-slate-100 py-3 text-sm"
              >
                <span className="capitalize text-slate-600">
                  {category}
                </span>
                <span className="font-semibold">
                  {formatMoney(amount)}
                </span>
              </div>
            )
          )}
        </section>

        {[
          ["Transport tips", itinerary.transportTips],
          ["Food suggestions", itinerary.foodSuggestions],
          ["Practical travel tips", itinerary.practicalTips],
        ].map(([heading, items]) => (
          <section
            key={heading as string}
            className="mb-6 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="mb-4 text-xl font-bold">{heading}</h2>
            <ul className="space-y-3 text-sm leading-6 text-slate-600">
              {(items as string[]).map((item, index) => (
                <li key={index}>• {item}</li>
              ))}
            </ul>
          </section>
        ))}

        <p className="mt-10 text-center text-xs text-slate-400">
          ROAMIO · AI-generated travel estimates. Verify details before travelling.
        </p>
      </div>
    </main>
  );
}