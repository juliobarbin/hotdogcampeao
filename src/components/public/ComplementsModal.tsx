"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Complement, Product } from "@/lib/types";
import type { CartComplement } from "@/lib/cart-types";
import { formatPrice } from "@/lib/format";

type ComplementsModalProps = {
  open: boolean;
  product: Product | null;
  complements: Complement[];
  onClose: () => void;
  onConfirm: (selected: CartComplement[]) => void;
};

export function ComplementsModal({
  open,
  product,
  complements,
  onClose,
  onConfirm,
}: ComplementsModalProps) {
  const [qtyById, setQtyById] = useState<Record<string, number>>({});
  const maxTotal = product?.max_complements ?? 2;

  const selectedTotal = useMemo(
    () => Object.values(qtyById).reduce((s, n) => s + n, 0),
    [qtyById],
  );

  const extrasTotal = useMemo(
    () =>
      complements.reduce(
        (sum, c) => sum + Number(c.price) * (qtyById[c.id] || 0),
        0,
      ),
    [complements, qtyById],
  );

  function setQty(id: string, next: number) {
    const current = qtyById[id] || 0;
    const clamped = Math.max(0, next);
    const delta = clamped - current;
    if (delta > 0 && selectedTotal + delta > maxTotal) return;
    setQtyById((prev) => {
      const copy = { ...prev };
      if (clamped <= 0) delete copy[id];
      else copy[id] = clamped;
      return copy;
    });
  }

  function confirm() {
    const selected: CartComplement[] = complements
      .filter((c) => (qtyById[c.id] || 0) > 0)
      .map((c) => ({
        id: c.id,
        name: c.name,
        price: Number(c.price),
        qty: qtyById[c.id],
      }));
    onConfirm(selected);
    setQtyById({});
  }

  function close() {
    setQtyById({});
    onClose();
  }

  return (
    <AnimatePresence>
      {open && product ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Fechar complementos"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="complements-title"
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-gold/35 bg-ink shadow-[0_-20px_60px_rgba(0,0,0,0.5)] sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                  {product.name}
                </p>
                <h2
                  id="complements-title"
                  className="font-display text-3xl leading-none text-cream"
                >
                  Complementos
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Opcional · até {maxTotal} no total ·{" "}
                  {formatPrice(Number(product.price))} o dog
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-full bg-ketchup px-3 py-1 text-sm font-black text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
              {complements.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  Nenhum complemento disponível no momento.
                </p>
              ) : (
                complements.map((c) => {
                  const qty = qtyById[c.id] || 0;
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-elevated px-3 py-3"
                    >
                      <div>
                        <p className="font-semibold uppercase tracking-wide text-cream">
                          {c.name}
                        </p>
                        <p className="text-sm text-gold">
                          {formatPrice(Number(c.price))}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-ink px-1 py-1">
                        <button
                          type="button"
                          aria-label={`Diminuir ${c.name}`}
                          onClick={() => setQty(c.id, qty - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-soft text-lg font-bold text-gold"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center font-display text-xl text-cream">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${c.name}`}
                          disabled={selectedTotal >= maxTotal}
                          onClick={() => setQty(c.id, qty + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-ketchup text-lg font-bold text-white disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
              {selectedTotal >= maxTotal ? (
                <p className="text-center text-[11px] text-ketchup">
                  Limite de {maxTotal} complemento(s) neste item.
                </p>
              ) : null}
            </div>

            <div className="border-t border-white/10 bg-ink-soft px-4 py-4">
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase text-muted">
                    Extras
                  </p>
                  <p className="font-display text-2xl text-gold">
                    {formatPrice(extrasTotal)}
                  </p>
                </div>
                <p className="text-right text-xs text-muted">
                  {selectedTotal}/{maxTotal} escolhido(s)
                </p>
              </div>
              <button
                type="button"
                onClick={confirm}
                className="flex w-full items-center justify-center rounded-full bg-[#25D366] px-4 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-[0_12px_28px_rgba(37,211,102,0.35)]"
              >
                {selectedTotal > 0 ? "Adicionar com complementos" : "Continuar sem complemento"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
