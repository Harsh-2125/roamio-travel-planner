interface SectionHeadingProps {
  id: string;
  title: string;
  description?: string;
  tone?: "light" | "dark";
}

export function SectionHeading({ id, title, description, tone = "light" }: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className={`font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl ${
          dark ? "text-white" : "text-monsoon-950"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p className={`mt-3 text-lg leading-relaxed ${dark ? "text-mist-200" : "text-monsoon-800"}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
