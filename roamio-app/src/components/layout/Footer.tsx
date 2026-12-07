import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS } from "@/lib/constants/site";

export function Footer() {
  return (
    <footer className="bg-monsoon-950 text-mist-200">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="text-white">
            <Logo />
          </div>
          <p className="mt-4 max-w-xs leading-relaxed">
            A travel planner for India, built in the open as a portfolio project.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-lg font-semibold text-white">Explore</h2>
          <ul className="mt-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-10 items-center rounded-md hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/plan" className="inline-flex min-h-10 items-center rounded-md hover:text-white">
                Plan your trip
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-lg font-semibold text-white">Good to know</h2>
          <p className="mt-3 leading-relaxed">
            Plans are suggestions. Check prices, opening hours and availability with the provider
            before you travel.
          </p>
          <p className="mt-3 leading-relaxed">
            Map data from{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline underline-offset-2 hover:text-white"
            >
              OpenStreetMap contributors
            </a>{" "}
            once the map is added.
          </p>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-5 text-sm">© {new Date().getFullYear()} ROAMIO. All prices on this site are in Indian rupees (₹).</Container>
      </div>
    </footer>
  );
}
