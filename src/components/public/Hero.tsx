"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Logo } from "@/components/public/Logo";
import { InstagramLink } from "@/components/public/InstagramLink";
import { useCart } from "@/components/public/cart/CartProvider";

export function Hero() {
  const { itemCount, setOpen } = useCart();

  function goOrder() {
    if (itemCount > 0) setOpen(true);
    else document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section
      id="topo"
      className="relative isolate overflow-hidden border-b border-white/10"
    >
      {/* Full-bleed visual plane */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="https://ozfofdebgzvktcnombdc.supabase.co/storage/v1/object/public/product-images/menu/bi-campeao.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-60"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/40" />
      </div>

      <div className="mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 md:justify-center md:px-6 md:pb-24 md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-xl"
        >
          <Logo size="lg" className="mb-8" />
          <h1 className="font-display text-5xl leading-[0.95] text-cream md:text-7xl">
            O dog que
            <span className="block text-gold">manda na cidade</span>
          </h1>
          <p className="mt-5 max-w-md text-base font-medium text-cream/90 md:text-lg">
            Hot dog prensado artesanal em Campina Grande. Escolhe no cardápio —
            o WhatsApp já abre com o pedido organizado.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={goOrder} className="btn-primary">
              {itemCount > 0 ? "Abrir meu pedido" : "Montar pedido"}
            </button>
            <a href="#cardapio" className="btn-ghost">
              Ver cardápio
            </a>
            <InstagramLink className="ml-1 text-sm" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
