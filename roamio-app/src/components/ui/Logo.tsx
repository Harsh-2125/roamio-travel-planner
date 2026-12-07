export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path
          d="M16 3C10.8 3 6.6 7 6.6 12.2 6.6 18.8 16 28 16 28s9.4-9.2 9.4-15.8C25.4 7 21.2 3 16 3z"
          fill="#fbb92f"
        />
        <circle cx="16" cy="12.4" r="3.8" fill="#0a1d30" />
      </svg>
      <span className="font-display text-xl font-bold tracking-wide">ROAMIO</span>
    </span>
  );
}
