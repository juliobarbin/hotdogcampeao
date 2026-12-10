import { Logo } from "@/components/public/Logo";
import { siteConfig } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-ink-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-6">
        <Logo size="sm" />
        <p className="text-sm text-muted">
          © {year} {siteConfig.name}. {siteConfig.address.city},{" "}
          {siteConfig.address.state}.
        </p>
        <a
          href="/admin/login"
          className="text-xs font-semibold uppercase tracking-wider text-muted/60 hover:text-gold"
        >
          Área admin
        </a>
      </div>
    </footer>
  );
}
