import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { sanitizeDestination } from "@/lib/utils/plan-href";

export const metadata: Metadata = {
  title: "Plan your trip",
};

interface PlanPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Phase 1 placeholder. It is honest about being unfinished: the real trip
 * setup wizard is built in Phase 2 and replaces this page.
 */
export default async function PlanPage({ searchParams }: PlanPageProps) {
  const params = await searchParams;
  const raw = params.destination;
  const destination = sanitizeDestination(Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? ""));

  return (
    <Container className="py-20">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        The trip planner is still being built
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-monsoon-800">
        The setup form, itinerary and map arrive in the next stages of development. Nothing on this
        page saves or plans anything yet.
      </p>
      {destination ? (
        <p className="mt-6 max-w-xl rounded-lg border border-monsoon-900/15 bg-white p-4 text-monsoon-900">
          Your destination, <strong>{destination}</strong>, is ready to carry into the first step
          once it exists.
        </p>
      ) : null}
      <div className="mt-8">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </Container>
  );
}
