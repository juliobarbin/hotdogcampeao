"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Complement, Product } from "@/lib/types";
import type { CartComplement } from "@/lib/cart-types";
import { cartLineId, unitPriceWithComplements } from "@/lib/cart-types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/public/cart/CartProvider";
import { ComplementsModal } from "@/components/public/ComplementsModal";

type ProductCardProps = {
  product: Product;
  complements: Complement[];
  index?: number;
};

export function ProductCard({
  product,
  complements,
  index = 0,
}: ProductCardProps) {
  const { addItem, items } = useCart();
  const [pulse, setPulse] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const priceLabel = formatPrice(product.price);
  const imageSrc = product.image_url || "/placeholders/product.svg";
  const inCartQty = items
    .filter((i) => i.product_id === product.id || i.id === product.id)
    .reduce((s, i) => s + i.qty, 0);

  const canComplement =
    product.allows_complements && complements.length > 0;
  const isSignature = product.name === "BI Campeão";

  function pushToCart(selected: CartComplement[]) {
    const unit = unitPriceWithComplements(Number(product.price), selected);
    const id = cartLineId(product.id, selected);
    addItem({
      id,
      product_id: product.id,
      name: product.name,
      price: unit,
      base_price: Number(product.price),
      image_url: product.image_url,
      complements: selected,
    });
    setPulse(true);
    window.setTimeout(() => setPulse(false), 500);
  }

  function handleAdd() {
    if (canComplement) {
      setModalOpen(true);
      return;
    }
    pushToCart([]);
  }

  return (
    <>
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
          <div className="absolute left-3 top-3 rounded-full border border-white/25 bg-ink/85 px-3 py-1 text-xs font-black uppercase tracking-wide text-cream shadow">
            {priceLabel}
          </div>
          {inCartQty > 0 ? (
            <div className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-black uppercase text-ink">
              {inCartQty}x no pedido
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
          <div>
            <h3 className="font-display text-2xl font-bold leading-tight text-gold md:text-3xl">
              {product.name}
            </h3>
            {isSignature ? (
              <span className="mt-2 inline-block rounded-full border border-gold/50 bg-gold/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-gold">
                Carro-chefe
              </span>
            ) : null}
            {product.description ? (
              <p className="mt-2 text-sm font-normal leading-relaxed text-muted">
                {product.description}
              </p>
            ) : null}
            {canComplement ? (
              <p className="mt-2 text-[11px] font-medium tracking-wide text-muted">
                Toque para personalizar →
              </p>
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
              {inCartQty > 0 ? `Adicionar +1 (${inCartQty})` : "Adicionar"}
            </motion.button>
          </div>
        </div>
      </motion.article>

      <ComplementsModal
        open={modalOpen}
        product={product}
        complements={complements}
        onClose={() => setModalOpen(false)}
        onConfirm={(selected) => {
          setModalOpen(false);
          pushToCart(selected);
        }}
      />
    </>
  );
}
