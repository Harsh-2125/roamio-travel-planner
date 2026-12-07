import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DestinationCard } from "@/components/landing/DestinationCard";
import { getFeaturedDestinations } from "@/lib/data/destinations";

export function PopularDestinations() {
  const destinations = getFeaturedDestinations();

  return (
    <section id="destinations" aria-labelledby="destinations-title" className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          id="destinations-title"
          title="Start with a place"
          description="A few well-known places to begin with. You can plan a trip to any place in India."
        />
      </Container>
      <Container>
        <ul className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {destinations.map((destination) => (
            <li key={destination.slug} className="w-64 shrink-0 snap-start lg:w-auto">
              <DestinationCard destination={destination} />
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <ButtonLink href="/plan" variant="secondary">
            Plan a trip somewhere else
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
