type SectionTitleProps = {
  children: React.ReactNode;
  id?: string;
  eyebrow?: string;
};

export function SectionTitle({ children, id, eyebrow }: SectionTitleProps) {
  return (
    <div className="mb-8 md:mb-10">
      {eyebrow ? (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-gold/80">
          {eyebrow}
        </p>
      ) : null}
      <h2 id={id} className="font-display text-3xl text-cream md:text-5xl">
        <span className="torn-banner">{children}</span>
      </h2>
    </div>
  );
}
