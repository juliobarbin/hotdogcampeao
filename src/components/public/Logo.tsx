type LogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: { box: 44, title: "text-sm", champ: "text-[10px]" },
  md: { box: 64, title: "text-base", champ: "text-xs" },
  lg: { box: 96, title: "text-xl", champ: "text-sm" },
};

/** Logo vetorial própria — sem assets de terceiros. */
export function Logo({ className = "", size = "md" }: LogoProps) {
  const s = sizes[size];

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={s.box}
        height={s.box}
        viewBox="0 0 96 96"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_0_#7a0000]"
      >
        <circle cx="48" cy="48" r="46" fill="#E10600" />
        <circle cx="48" cy="48" r="40" fill="none" stroke="#FFD400" strokeWidth="3" />
        {/* cachorro estilizado / hot dog */}
        <ellipse cx="48" cy="52" rx="28" ry="12" fill="#FFD400" />
        <ellipse cx="48" cy="48" rx="26" ry="9" fill="#0A0A0A" />
        <ellipse cx="48" cy="44" rx="28" ry="12" fill="#FFD400" />
        <circle cx="34" cy="36" r="5" fill="#0A0A0A" />
        <circle cx="62" cy="36" r="5" fill="#0A0A0A" />
        <path
          d="M38 58c4 6 16 6 20 0"
          stroke="#0A0A0A"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-none">
        <div className={`font-display text-gold ${s.title}`}>HotDog</div>
        <div
          className={`mt-1 inline-block bg-gold px-2 py-0.5 font-display font-black text-ketchup ${s.champ}`}
        >
          CAMPEÃO
        </div>
      </div>
    </div>
  );
}
