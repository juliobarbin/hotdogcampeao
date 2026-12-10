type AlertProps = {
  tone?: "error" | "success" | "info";
  children: React.ReactNode;
};

const tones = {
  error: "border-ketchup/50 bg-ketchup/15 text-cream",
  success: "border-emerald-500/40 bg-emerald-500/15 text-cream",
  info: "border-gold/40 bg-gold/10 text-cream",
};

export function Alert({ tone = "info", children }: AlertProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
