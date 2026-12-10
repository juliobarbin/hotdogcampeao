"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/public/cart/CartProvider";

type ProductCardProps = {
  product: Product;
  index?: number;
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem, items } = useCart();
  const [pulse, setPulse] = useState(false);
  const priceLabel = formatPrice(product.price);
  const imageSrc = product.image_url || "/placeholders/product.svg";
  const inCart = items.find((i) => i.id === product.id);

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image_url: product.image_url,
    });
    setPulse(true);
    window.setTimeout(() => setPulse(false), 500);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-elevated/80"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-soft">
        <Image
          src={imageSrc}
          alt={
            product.image_url
              ? product.name
              : `${product.name} — foto placeholder, substituir pela foto real`
          }
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute left-3 top-3 rounded-full bg-ketchup px-3 py-1 text-xs font-black uppercase tracking-wide text-white shadow">
          {priceLabel}
        </div>
        {inCart ? (
          <div className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-black uppercase text-ink">
            {inCart.qty}x no pedido
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div>
          <h3 className="font-display text-xl text-gold md:text-2xl">{product.name}</h3>
          {product.description ? (
            <p className="mt-2 text-sm leading-relaxed text-cream/70">{product.description}</p>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="font-display text-2xl text-gold">{priceLabel}</span>
          <motion.button
            type="button"
            onClick={handleAdd}
            animate={pulse ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            className="btn-primary !px-4 !py-2.5 !text-xs"
          >
            {inCart ? `Adicionar +1 (${inCart.qty})` : "Adicionar"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
