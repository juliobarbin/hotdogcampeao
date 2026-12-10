"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/sales", label: "Vendas" },
  { href: "/admin/products", label: "Produtos" },
  { href: "/admin/complements", label: "Complementos" },
  { href: "/admin/categories", label: "Categorias" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="font-display text-lg text-gold">Admin</p>
          <p className="text-xs text-muted">Hot Dog Campeão</p>
        </div>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Admin">
          {links.map((l) => {
            const active = l.exact
              ? pathname === l.href
              : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
                  active
                    ? "bg-gold text-ink"
                    : "bg-ink-elevated text-cream/80 hover:text-gold"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <Link
            href="/"
            target="_blank"
            className="rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-muted hover:text-cream"
          >
            Ver site
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="rounded-full bg-ketchup px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
          >
            Sair
          </button>
        </nav>
      </div>
    </header>
  );
}
