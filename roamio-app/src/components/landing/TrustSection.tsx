import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const LABELS = [
  {
    name: "Verified",
    chip: "bg-leaf-600 text-white",
    body: "Confirmed by a source we name, with the time we checked it.",
  },
  {
    name: "Estimated",
    chip: "bg-marigold-400 text-monsoon-950",
    body: "A calculation or an AI suggestion. Good for planning, not for paying.",
  },
  {
    name: "Unverified",
    chip: "bg-lotus-600 text-white",
    body: "Needs a check before you rely on it, such as opening hours.",
  },
] as const;

export function TrustSection() {
  return (
    <section aria-labelledby="trust-title" className="bg-monsoon-900 py-16 sm:py-20">
      <Container>
        <SectionHeading
          id="trust-title"
          tone="dark"
          title="Every detail says how sure we are"
          description="ROAMIO never invents live hotel prices, opening hours or ticket availability. Each piece of information carries one of these labels."
        />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {LABELS.map((label) => (
            <li key={label.name} className="rounded-xl bg-monsoon-950 p-6">
              <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${label.chip}`}>
                {label.name}
              </span>
              <p className="mt-4 leading-relaxed text-mist-200">{label.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
