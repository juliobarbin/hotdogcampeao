"use client";

import { useState } from "react";
import { Logo } from "@/components/public/Logo";
import { InstagramLink } from "@/components/public/InstagramLink";
import { useCart } from "@/components/public/cart/CartProvider";
import { formatPrice } from "@/lib/format";

const links = [
  { href: "#cardapio", label: "Cardápio" },
  { href: "#elogios", label: "Elogios" },
  { href: "#como-pedir", label: "Como pedir" },
  { href: "#contato", label: "Contato" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { itemCount, subtotal, setOpen: setCartOpen } = useCart();

  function goOrder() {
    if (itemCount > 0) setCartOpen(true);
    else {
      document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
    }
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <a href="#topo" className="shrink-0" aria-label="Hot Dog Campeão — início">
          <Logo size="sm" />
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Principal">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-bold uppercase tracking-wider text-cream/80 transition hover:text-gold"
            >
              {l.label}
            </a>
          ))}
          <InstagramLink compact showLabel={false} />
          <button
            type="button"
            onClick={goOrder}
            className="btn-primary !py-2.5 !text-sm"
          >
            {itemCount > 0
              ? `Pedido · ${formatPrice(subtotal)}`
              : "Montar pedido"}
          </button>
        </nav>

        <div className="flex items-center gap-2 md:gap-3 lg:hidden">
          {itemCount > 0 ? (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ketchup px-3 text-xs font-black uppercase text-white"
            >
              {itemCount}
              <span className="hidden xs:inline">{formatPrice(subtotal)}</span>
            </button>
          ) : null}
          <InstagramLink compact showLabel={false} />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          className="border-t border-white/10 px-4 py-4 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col gap-3">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="block py-2 font-bold uppercase tracking-wider text-cream"
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <InstagramLink className="py-2" />
            </li>
            <li>
              <button type="button" onClick={goOrder} className="btn-primary w-full">
                {itemCount > 0 ? "Revisar pedido" : "Montar pedido"}
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
