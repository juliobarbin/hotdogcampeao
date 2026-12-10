"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/public/cart/CartProvider";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppLink, cartOrderMessage } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site";
import type { PaymentMethod } from "@/lib/cart-types";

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

  function sendOrder(e: React.MouseEvent) {
    if (!canSend) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    // Mantém o carrinho; o cliente pode voltar se precisar ajustar
  }

  return (
    <>
      {/* Barra flutuante — sempre visível quando há itens */}
      <AnimatePresence>
        {itemCount > 0 && !open ? (
          <motion.button
            type="button"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 left-1/2 z-40 flex w-[min(92vw,420px)] -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-gold/40 bg-ink px-4 py-3 shadow-[0_16px_50px_rgba(225,6,0,0.35)] md:bottom-8"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ketchup font-display text-lg text-white">
                {itemCount}
              </span>
              <span className="text-left">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-gold">
                  Seu pedido
                </span>
                <span className="font-display text-xl text-cream">
                  {formatPrice(subtotal)}
                </span>
              </span>
            </span>
            <span className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-black uppercase tracking-wide text-white">
              Revisar
            </span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Sheet espetacular */}
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Fechar pedido"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-dock-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-gold/30 bg-ink shadow-2xl sm:rounded-3xl"
            >
              <div className="border-b border-white/10 bg-gradient-to-r from-ketchup/40 via-ink to-gold/20 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                      Pedido ao vivo
                    </p>
                    <h2
                      id="order-dock-title"
                      className="font-display text-3xl text-cream"
                    >
                      Monte o seu
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold uppercase text-cream/80"
                  >
                    Fechar
                  </button>
                </div>
                <p className="mt-1 text-sm text-cream/70">
                  {itemCount === 0
                    ? "Adicione itens do cardápio — o total sobe na hora."
                    : `${itemCount} item(ns) · ${formatPrice(subtotal)}`}
                </p>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
                {items.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-gold/30 bg-ink-soft p-6 text-center text-sm text-muted">
                    Carrinho vazio. Escolha um dog, pastel ou bebida e toque em{" "}
                    <strong className="text-gold">Adicionar</strong>.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className={`flex gap-3 rounded-2xl border p-3 transition ${
                          lastAddedId === item.id
                            ? "border-gold bg-gold/10"
                            : "border-white/10 bg-ink-elevated"
                        }`}
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-soft">
                          <Image
                            src={item.image_url || "/placeholders/product.svg"}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display text-lg leading-tight text-gold">
                              {item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="text-[10px] font-bold uppercase text-muted hover:text-ketchup"
                            >
                              Remover
                            </button>
                          </div>
                          <p className="text-xs text-muted">
                            {formatPrice(item.price)} un.
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label="Diminuir"
                                onClick={() => setQty(item.id, item.qty - 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-lg text-gold"
                              >
                                −
                              </button>
                              <span className="min-w-6 text-center font-display text-xl text-cream">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Aumentar"
                                onClick={() => setQty(item.id, item.qty + 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-ketchup text-lg text-white"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-display text-lg text-cream">
                              {formatPrice(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Entrega x Retirada */}
                <div>
                  <p className="admin-label !text-gold">Como prefere receber?</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckout({ fulfillment: "delivery" })}
                      className={`rounded-2xl border px-3 py-3 text-left transition ${
                        checkout.fulfillment === "delivery"
                          ? "border-gold bg-gold text-ink"
                          : "border-white/15 bg-ink-soft text-cream"
                      }`}
                    >
                      <span className="block text-xs font-black uppercase">
                        Entrega
                      </span>
                      <span className="text-[11px] opacity-80">
                        Na sua casa
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckout({ fulfillment: "pickup" })}
                      className={`rounded-2xl border px-3 py-3 text-left transition ${
                        checkout.fulfillment === "pickup"
                          ? "border-gold bg-gold text-ink"
                          : "border-white/15 bg-ink-soft text-cream"
                      }`}
                    >
                      <span className="block text-xs font-black uppercase">
                        Retirada
                      </span>
                      <span className="text-[11px] opacity-80">
                        No balcão
                      </span>
                    </button>
                  </div>
                  {checkout.fulfillment === "pickup" ? (
                    <p className="mt-2 text-xs text-muted">
                      Local: {siteConfig.address.full}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-3">
                  <div>
                    <label className="admin-label" htmlFor="order-name">
                      Seu nome *
                    </label>
                    <input
                      id="order-name"
                      className="admin-input"
                      value={checkout.customerName}
                      onChange={(e) =>
                        setCheckout({ customerName: e.target.value })
                      }
                      placeholder="Como te chamamos"
                      autoComplete="name"
                    />
                  </div>
                  <div>
                    <label className="admin-label" htmlFor="order-phone">
                      WhatsApp / telefone *
                    </label>
                    <input
                      id="order-phone"
                      className="admin-input"
                      value={checkout.phone}
                      onChange={(e) => setCheckout({ phone: e.target.value })}
                      placeholder="(83) 9xxxx-xxxx"
                      inputMode="tel"
                      autoComplete="tel"
                    />
                  </div>

                  {checkout.fulfillment === "delivery" ? (
                    <>
                      <div>
                        <label className="admin-label" htmlFor="order-address">
                          Endereço de entrega *
                        </label>
                        <textarea
                          id="order-address"
                          className="admin-input"
                          rows={2}
                          value={checkout.address}
                          onChange={(e) =>
                            setCheckout({ address: e.target.value })
                          }
                          placeholder="Rua, número, bairro"
                        />
                      </div>
                      <div>
                        <label className="admin-label" htmlFor="order-ref">
                          Ponto de referência
                        </label>
                        <input
                          id="order-ref"
                          className="admin-input"
                          value={checkout.reference}
                          onChange={(e) =>
                            setCheckout({ reference: e.target.value })
                          }
                          placeholder="Ex: portão azul, perto do mercado"
                        />
                      </div>
                    </>
                  ) : null}

                  <div>
                    <p className="admin-label">Pagamento</p>
                    <div className="mt-2 flex flex-wrap gap-2">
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
                          className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${
                            checkout.payment === value
                              ? "bg-gold text-ink"
                              : "bg-ink-soft text-cream/80"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="admin-label" htmlFor="order-notes">
                      Observações
                    </label>
                    <input
                      id="order-notes"
                      className="admin-input"
                      value={checkout.notes}
                      onChange={(e) => setCheckout({ notes: e.target.value })}
                      placeholder="Sem cebola, troco pra 50..."
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 bg-ink-soft px-5 py-4">
                <div className="mb-3 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Total dos produtos
                    </p>
                    <motion.p
                      key={subtotal}
                      initial={{ scale: 1.08, color: "#FFD400" }}
                      animate={{ scale: 1 }}
                      className="font-display text-3xl text-gold"
                    >
                      {formatPrice(subtotal)}
                    </motion.p>
                  </div>
                  {items.length > 0 ? (
                    <button
                      type="button"
                      onClick={clear}
                      className="text-[10px] font-bold uppercase text-muted hover:text-ketchup"
                    >
                      Limpar
                    </button>
                  ) : null}
                </div>

                {!canSend && items.length > 0 ? (
                  <p className="mb-2 text-xs text-ketchup">
                    Preencha nome, telefone
                    {checkout.fulfillment === "delivery"
                      ? " e endereço"
                      : ""}{" "}
                    para enviar.
                  </p>
                ) : null}

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={sendOrder}
                  className={`flex w-full items-center justify-center gap-2 rounded-full px-4 py-4 text-sm font-black uppercase tracking-wide text-white transition ${
                    canSend
                      ? "bg-[#25D366] shadow-[0_12px_30px_rgba(37,211,102,0.4)] hover:brightness-110"
                      : "pointer-events-none bg-white/15 text-muted"
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.44-8.44Z" />
                  </svg>
                  Enviar pedido no WhatsApp
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
