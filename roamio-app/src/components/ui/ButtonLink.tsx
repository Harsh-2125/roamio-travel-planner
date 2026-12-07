import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "dark" | "secondary" | "onDark";
type Size = "sm" | "md";

const BASE =
  "inline-flex items-center justify-center rounded-lg font-semibold transition-colors";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-marigold-400 text-monsoon-950 hover:bg-marigold-300",
  dark: "bg-monsoon-950 text-white hover:bg-monsoon-800",
  secondary: "border border-monsoon-900/30 text-monsoon-900 hover:bg-monsoon-900/5",
  onDark: "border border-white/40 text-white hover:bg-white/10",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
};

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: () => void;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
