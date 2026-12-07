import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface Feature {
  title: string;
  body: string;
  span: string;
  dark?: boolean;
}

/**
 * Every feature is marked "In development" because none is built yet.
 * Remove the badge for each feature only after it is implemented and tested.
 */
const FEATURES: readonly Feature[] = [
  {
    title: "Day-by-day itineraries",
    body: "Plans built from your dates, pace and interests, using real places. ROAMIO never makes up prices, opening hours or ticket availability.",
    span: "md:col-span-4",
    dark: true,
  },
  {
    title: "A map you can trust",
    body: "Numbered stops and road routes where routing data exists. Straight-line distance is never shown as road distance.",
    span: "md:col-span-2",
  },
  {
    title: "Edit anything",
    body: "Reorder stops, move them between days, lock the days you like, undo changes, or ask for a change in plain English.",
    span: "md:col-span-3",
  },
  {
    title: "Stay finder",
    body: "Real hotels, hostels and homestays from open map data, with links to check live prices. You enter the price you confirm.",
    span: "md:col-span-3",
  },
  {
    title: "A budget that follows the plan",
    body: "Transport, stay, food and tickets update as the plan changes. Estimated and confirmed costs are kept apart.",
    span: "md:col-span-3",
  },
  {
    title: "A PDF to carry",
    body: "A designed, multi-page itinerary with timings, expenses and a packing checklist, built to download on Android and desktop.",
    span: "md:col-span-3",
  },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          id="features-title"
          title="Everything a trip needs, in one place"
          description="Here is what ROAMIO is being built to do. Each feature is marked until it is ready."
        />
        <ul className="mt-10 grid gap-4 md:grid-cols-6">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className={`rounded-xl p-6 ${feature.span} ${
                feature.dark
                  ? "bg-monsoon-900 text-white"
                  : "border border-monsoon-900/10 bg-white text-monsoon-950"
              }`}
            >
              <span className="inline-block rounded-full bg-marigold-300 px-2.5 py-1 text-xs font-semibold text-monsoon-950">
                In development
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold">{feature.title}</h3>
              <p className={`mt-2 leading-relaxed ${feature.dark ? "text-mist-200" : "text-monsoon-800"}`}>
                {feature.body}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
