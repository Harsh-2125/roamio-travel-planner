import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { DestinationSearch } from "@/components/landing/DestinationSearch";
import { HeroArt } from "@/components/landing/HeroArt";
import { buildPlanHref } from "@/lib/utils/plan-href";

const QUICK_PICKS = ["Goa", "Rishikesh", "Jaipur", "Manali"] as const;

const FACTS = [
  "All 28 states and 8 union territories",
  "Prices in ₹",
  "No account needed",
] as const;

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-monsoon-950 text-white">
      <Container className="relative z-10 pb-4 pt-12 sm:pt-16 lg:pt-20">
        <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-sm text-mist-200">
          Early preview. The planner is being built in stages.
        </p>
        <h1
          id="hero-title"
          className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl"
        >
          India, planned around how you travel
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-mist-200">
          ROAMIO turns where you’re headed, what you enjoy and what you can spend into a day-by-day
          plan with a map and a budget you can edit.
        </p>

        <div className="mt-8 max-w-xl">
          <DestinationSearch />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-mist-200">Quick picks:</span>
          {QUICK_PICKS.map((name) => (
            <Link
              key={name}
              href={buildPlanHref(name)}
              className="inline-flex min-h-10 items-center rounded-full border border-white/30 px-4 text-sm text-white hover:bg-white/10"
            >
              {name}
            </Link>
          ))}
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist-200">
          {FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-marigold-400" />
              {fact}
            </li>
          ))}
        </ul>
      </Container>

      <div className="relative -mt-4 sm:-mt-10 lg:-mt-16">
        <HeroArt />
      </div>
    </section>
  );
}
