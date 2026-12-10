"use client";

import { Logo } from "@/components/public/Logo";
import { InstagramLink } from "@/components/public/InstagramLink";
import { useCart } from "@/components/public/cart/CartProvider";
import { siteConfig } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  const { itemCount, setOpen } = useCart();

  return (
    <footer className="border-t border-white/10 bg-ink-soft">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:items-start md:px-6">
        <div>
          <Logo size="sm" />
          <p className="mt-4 max-w-sm text-sm text-muted">
            {siteConfig.tagline}. Monte o pedido na tela e envie no WhatsApp.
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gold">Redes</p>
          <div className="mt-3">
            <InstagramLink />
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gold">Pedido</p>
          <button
            type="button"
            onClick={() => {
              if (itemCount > 0) setOpen(true);
              else document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="mt-3 inline-block text-sm font-bold text-cream underline decoration-ketchup underline-offset-4 hover:text-gold"
          >
            {itemCount > 0 ? "Revisar meu pedido" : "Montar pedido"}
          </button>
          <p className="mt-4 text-sm text-muted">
            © {year} {siteConfig.name}. {siteConfig.address.city},{" "}
            {siteConfig.address.state}.
          </p>
          <a
            href="/admin/login"
            className="mt-3 inline-block text-xs font-semibold uppercase tracking-wider text-muted/60 hover:text-gold"
          >
            Área admin
          </a>
        </div>
      </div>
    </footer>
  );
}
