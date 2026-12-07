import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    title: "Tell us where and when",
    body: "Choose where you start, where you’re going, your dates and who is travelling.",
  },
  {
    title: "Set your style and budget",
    body: "Pick transport, stay, food and interests. Everything beyond the basics is optional.",
  },
  {
    title: "Review the plan on a map",
    body: "See each day’s stops in order, with timings and distances where routes are available.",
  },
  {
    title: "Edit, budget and download",
    body: "Adjust the plan, check your costs and save a PDF for the road.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="bg-white py-16 sm:py-20">
      <Container>
        <SectionHeading id="how-title" title="From idea to itinerary in four steps" />
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t-2 border-monsoon-900/15 pt-5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-marigold-400 font-display font-bold text-monsoon-950"
              >
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-monsoon-800">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
