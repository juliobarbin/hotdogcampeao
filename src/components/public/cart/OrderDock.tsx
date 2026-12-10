"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/public/cart/CartProvider";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppLink, cartOrderMessage } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site";
import {
  formatComplementsLabel,
  formatComplementsList,
  type PaymentMethod,
} from "@/lib/cart-types";

/**
 * Painel lateral esquerdo do pedido:
 * abre ao adicionar, +/- por item, somatória e Pedir no Zap.
 */
export function OrderDock() {
  const {
    items,
    checkout,
    open,
    setOpen,
    setQty,
    removeItem,
    clear,
    setCheckout,
    itemCount,
    subtotal,
    lastAddedId,
  } = useCart();
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  function requestClear() {
    setConfirmClear(true);
  }

  function confirmClearCart() {
    clear();
    setConfirmClear(false);
  }

  const deliveryOk =
    checkout.fulfillment === "pickup" ||
    checkout.address.trim().length >= 8;
  const canSend =
    items.length > 0 &&
    checkout.customerName.trim().length >= 2 &&
    checkout.phone.trim().length >= 8 &&
    deliveryOk;

  const waHref = canSend
    ? buildWhatsAppLink(cartOrderMessage(items, checkout))
    : "#";

  async function onSendClick(e: React.MouseEvent) {
    if (!canSend) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    setSending(true);
    setSendError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("create_storefront_order", {
        p_customer_name: checkout.customerName.trim(),
        p_phone: checkout.phone.trim(),
        p_fulfillment: checkout.fulfillment,
        p_address: checkout.address.trim(),
        p_reference: checkout.reference.trim(),
        p_payment: checkout.payment,
        p_notes: checkout.notes.trim(),
        p_items: items.map((i) => ({
          product_id: i.product_id || i.id.split("__")[0],
          name: `${i.name}${formatComplementsLabel(i.complements ?? [])}`,
          unit_price: i.price,
          qty: i.qty,
        })),
      });

      if (error) {
        setSendError(error.message);
        setSending(false);
        return;
      }

      window.open(waHref, "_blank", "noopener,noreferrer");
      clear();
      setOpen(false);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Falha ao registrar pedido.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Aba flutuante quando o painel está fechado mas há itens */}
      <AnimatePresence>
        {itemCount > 0 && !open ? (
          <motion.button
            type="button"
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -80, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed left-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-1 rounded-r-2xl border border-l-0 border-gold/50 bg-ink px-2.5 py-4 shadow-[8px_0_30px_rgba(225,6,0,0.35)]"
            aria-label="Abrir pedido"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ketchup font-display text-sm text-white">
              {itemCount}
            </span>
            <span
              className="font-display text-sm text-gold"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {formatPrice(subtotal)}
            </span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-50 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Fechar pedido"
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={() => {
                setConfirmClear(false);
                setOpen(false);
              }}
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-panel-title"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="relative z-10 flex h-full w-[min(100vw,400px)] flex-col border-r border-gold/35 bg-ink shadow-[20px_0_60px_rgba(0,0,0,0.55)]"
            >
              {/* Cabeçalho */}
              <div className="relative overflow-hidden border-b border-white/10 px-4 py-4">
                <div className="absolute inset-0 bg-gradient-to-br from-ketchup/35 via-ink to-gold/15" />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
                      Seu pedido
                    </p>
                    <h2
                      id="order-panel-title"
                      className="font-display text-3xl leading-none text-cream"
                    >
                      Carrinho
                    </h2>
                    <p className="mt-1 text-xs text-cream/70">
                      {itemCount === 0
                        ? "Toque em Adicionar nos produtos"
                        : `${itemCount} item(ns) · total ao vivo`}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmClear(false);
                        setOpen(false);
                      }}
                      className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-bold uppercase text-cream/80 hover:border-gold hover:text-gold"
                    >
                      Fechar
                    </button>
                    {items.length > 0 ? (
                      <button
                        type="button"
                        onClick={requestClear}
                        className="text-[10px] font-bold uppercase tracking-wide text-cream/55 underline-offset-2 hover:text-ketchup hover:underline"
                      >
                        Limpar
                      </button>
                    ) : null}
                  </div>
                </div>

                {confirmClear && items.length > 0 ? (
                  <div className="relative mt-3 rounded-xl border border-ketchup/40 bg-ink/90 p-3">
                    <p className="text-xs text-cream/85">
                      Apagar todos os itens do carrinho?
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={confirmClearCart}
                        className="rounded-full bg-ketchup px-3 py-1.5 text-[10px] font-bold uppercase text-white"
                      >
                        Sim, limpar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-bold uppercase text-cream/80"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Lista de produtos */}
              <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gold/30 bg-ink-soft p-5 text-center">
                    <p className="font-display text-xl text-gold">Vazio por enquanto</p>
                    <p className="mt-2 text-sm text-muted">
                      Use <strong className="text-cream">Adicionar</strong> no cardápio.
                      Esta janela abre sozinha.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className={`rounded-2xl border p-3 transition ${
                          lastAddedId === item.id
                            ? "border-gold bg-gold/10 shadow-[0_0_24px_rgba(255,212,0,0.2)]"
                            : "border-white/10 bg-ink-elevated"
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ink-soft">
                            <Image
                              src={item.image_url || "/placeholders/product.svg"}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-display text-base leading-tight text-gold">
                                {item.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="text-[10px] font-bold uppercase text-muted hover:text-ketchup"
                              >
                                Tirar
                              </button>
                            </div>
                            {formatComplementsList(item.complements ?? []) ? (
                              <p className="mt-0.5 text-[11px] leading-snug text-cream/65">
                                + {formatComplementsList(item.complements ?? [])}
                              </p>
                            ) : null}
                            <p className="text-[11px] text-muted">
                              {formatPrice(item.price)} / un.
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full bg-ink px-1 py-1">
                            <button
                              type="button"
                              aria-label={`Diminuir ${item.name}`}
                              onClick={() => setQty(item.id, item.qty - 1)}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-soft text-lg font-bold text-gold hover:bg-ketchup hover:text-white"
                            >
                              −
                            </button>
                            <span className="min-w-7 text-center font-display text-xl text-cream">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Aumentar ${item.name}`}
                              onClick={() => setQty(item.id, item.qty + 1)}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-ketchup text-lg font-bold text-white"
                            >
                              +
                            </button>
                          </div>
                          <motion.span
                            key={`${item.id}-${item.qty}`}
                            initial={{ scale: 1.12 }}
                            animate={{ scale: 1 }}
                            className="font-display text-lg text-cream"
                          >
                            {formatPrice(item.price * item.qty)}
                          </motion.span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {items.length > 0 ? (
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <p className="admin-label !text-gold">Entrega ou retirada</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCheckout({ fulfillment: "delivery" })}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-black uppercase ${
                          checkout.fulfillment === "delivery"
                            ? "border-gold bg-gold text-ink"
                            : "border-white/15 bg-ink-soft text-cream"
                        }`}
                      >
                        Entrega
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckout({ fulfillment: "pickup" })}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-black uppercase ${
                          checkout.fulfillment === "pickup"
                            ? "border-gold bg-gold text-ink"
                            : "border-white/15 bg-ink-soft text-cream"
                        }`}
                      >
                        Retirada
                      </button>
                    </div>

                    {checkout.fulfillment === "pickup" ? (
                      <p className="text-[11px] text-muted">
                        Retirar em: {siteConfig.address.full}
                      </p>
                    ) : null}

                    <input
                      className="admin-input"
                      placeholder="Seu nome *"
                      value={checkout.customerName}
                      onChange={(e) =>
                        setCheckout({ customerName: e.target.value })
                      }
                      autoComplete="name"
                    />
                    <input
                      className="admin-input"
                      placeholder="WhatsApp / telefone *"
                      value={checkout.phone}
                      onChange={(e) => setCheckout({ phone: e.target.value })}
                      inputMode="tel"
                      autoComplete="tel"
                    />

                    {checkout.fulfillment === "delivery" ? (
                      <>
                        <textarea
                          className="admin-input"
                          rows={2}
                          placeholder="Endereço de entrega * (rua, nº, bairro)"
                          value={checkout.address}
                          onChange={(e) =>
                            setCheckout({ address: e.target.value })
                          }
                        />
                        <input
                          className="admin-input"
                          placeholder="Ponto de referência"
                          value={checkout.reference}
                          onChange={(e) =>
                            setCheckout({ reference: e.target.value })
                          }
                        />
                      </>
                    ) : null}

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["pix", "Pix"],
                          ["dinheiro", "Dinheiro"],
                          ["cartao", "Cartão"],
                        ] as [PaymentMethod, string][]
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setCheckout({ payment: value })}
                          className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase ${
                            checkout.payment === value
                              ? "bg-gold text-ink"
                              : "bg-ink-soft text-cream/80"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <input
                      className="admin-input"
                      placeholder="Observações (opcional)"
                      value={checkout.notes}
                      onChange={(e) => setCheckout({ notes: e.target.value })}
                    />
                  </div>
                ) : null}
              </div>

              {/* Rodapé: somatória + Pedir no Zap */}
              <div className="border-t border-gold/25 bg-ink-soft px-4 py-4">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Soma do pedido
                    </p>
                    <motion.p
                      key={subtotal}
                      initial={{ scale: 1.1, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="font-display text-3xl text-gold"
                    >
                      {formatPrice(subtotal)}
                    </motion.p>
                  </div>
                  {items.length > 0 ? (
                    <button
                      type="button"
                      onClick={requestClear}
                      className="text-[10px] font-bold uppercase text-muted hover:text-ketchup"
                    >
                      Limpar tudo
                    </button>
                  ) : null}
                </div>

                {!canSend && items.length > 0 ? (
                  <p className="mb-2 text-[11px] text-ketchup">
                    Preencha nome, telefone
                    {checkout.fulfillment === "delivery" ? " e endereço" : ""}{" "}
                    para enviar.
                  </p>
                ) : null}
                {sendError ? (
                  <p className="mb-2 text-[11px] text-ketchup">{sendError}</p>
                ) : null}

                <button
                  type="button"
                  onClick={onSendClick}
                  disabled={!canSend || sending}
                  className={`flex w-full items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-black uppercase tracking-wide transition ${
                    canSend && !sending
                      ? "bg-[#25D366] text-white shadow-[0_12px_28px_rgba(37,211,102,0.45)] hover:brightness-110"
                      : "bg-white/10 text-muted"
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.44-8.44Z" />
                  </svg>
                  {sending ? "Registrando…" : "Pedir no Zap"}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
