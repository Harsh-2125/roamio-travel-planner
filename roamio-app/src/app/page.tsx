import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PopularDestinations } from "@/components/landing/PopularDestinations";
import { TrustSection } from "@/components/landing/TrustSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <TrustSection />
      <PopularDestinations />
      <section aria-labelledby="cta-title" className="bg-marigold-400 text-monsoon-950">
        <Container className="flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="cta-title" className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Ready to plan your next trip?
            </h2>
            <p className="mt-2 max-w-xl text-lg">Pick a destination and your dates. We’ll build from there.</p>
          </div>
          <ButtonLink href="/plan" variant="dark">
            Plan your trip
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
