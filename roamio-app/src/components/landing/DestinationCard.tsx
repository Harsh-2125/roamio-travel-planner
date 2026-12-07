import Link from "next/link";
import type { Destination, DestinationTheme } from "@/lib/data/destinations";
import { buildPlanHref } from "@/lib/utils/plan-href";

const GRADIENTS: Record<DestinationTheme, string> = {
  mountain: "linear-gradient(160deg,#17405f,#4c86a3)",
  beach: "linear-gradient(160deg,#0f6f83,#3fb7b0)",
  heritage: "linear-gradient(160deg,#8a3b3b,#e08a3c)",
  spiritual: "linear-gradient(160deg,#a8452f,#f4a300)",
  city: "linear-gradient(160deg,#2b3a67,#7a5c9e)",
  nature: "linear-gradient(160deg,#1f5f46,#5aa77b)",
  desert: "linear-gradient(160deg,#9a5b1c,#e5b25d)",
};

function Glyph({ theme }: { theme: DestinationTheme }) {
  switch (theme) {
    case "mountain":
      return <path d="M0 80 L40 30 L62 55 L100 12 L140 58 L162 38 L200 80Z" />;
    case "beach":
      return (
        <>
          <circle cx="150" cy="34" r="16" />
          <path d="M0 62 Q25 50 50 62 T100 62 T150 62 T200 62 V80 H0Z" />
        </>
      );
    case "heritage":
      return (
        <>
          <path d="M70 80 V56 C70 40 86 34 100 18 C114 34 130 40 130 56 V80Z" />
          <rect x="40" y="40" width="6" height="40" />
          <rect x="154" y="40" width="6" height="40" />
        </>
      );
    case "spiritual":
      return <path d="M70 80 L78 58 L86 50 L92 34 L100 20 L108 34 L114 50 L122 58 L130 80Z" />;
    case "city":
      return (
        <>
          <rect x="20" y="40" width="28" height="40" />
          <rect x="54" y="22" width="30" height="58" />
          <rect x="90" y="46" width="26" height="34" />
          <rect x="122" y="30" width="32" height="50" />
          <rect x="160" y="50" width="26" height="30" />
        </>
      );
    case "nature":
      return (
        <>
          <path d="M0 80 C30 40 70 40 100 62 C130 40 170 36 200 70 V80Z" />
          <circle cx="40" cy="22" r="10" />
        </>
      );
    case "desert":
      return (
        <>
          <path d="M0 80 C40 40 80 50 110 64 C140 44 170 46 200 66 V80Z" />
          <circle cx="160" cy="24" r="12" />
        </>
      );
  }
}

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={buildPlanHref(destination.name)}
      className="block overflow-hidden rounded-xl border border-monsoon-900/10 bg-white"
    >
      <div className="relative h-28" style={{ background: GRADIENTS[destination.theme] }}>
        <svg
          viewBox="0 0 200 80"
          preserveAspectRatio="xMidYMax slice"
          className="absolute bottom-0 left-0 h-full w-full"
          fill="rgba(255,255,255,0.22)"
          aria-hidden="true"
          focusable="false"
        >
          <Glyph theme={destination.theme} />
        </svg>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold">{destination.name}</h3>
        <p className="text-sm text-monsoon-700">{destination.state}</p>
        <p className="mt-2 text-sm leading-relaxed text-monsoon-800">{destination.tagline}</p>
      </div>
    </Link>
  );
}
