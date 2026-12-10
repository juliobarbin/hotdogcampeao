"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { DayClosing, Order, Product } from "@/lib/types";
import { formatBusinessDate, formatPrice } from "@/lib/format";
import { summarizeOrders } from "@/lib/sales-utils";
import { createClient } from "@/lib/supabase/client";
import {
  cancelOrder,
  closeBusinessDay,
  confirmOrder,
  registerManualSale,
  reopenBusinessDay,
  toggleProductOpen,
} from "@/app/admin/sales-actions";
import { Alert } from "@/components/admin/Alert";
import { HoverTip } from "@/components/admin/HoverTip";

type SalesBoardProps = {
  businessDate: string;
  todayBusinessDate: string;
  todayPendingSite: number;
  orders: Order[];
  closing: DayClosing | null;
  products: Product[];
  recentClosings: DayClosing[];
};

const paymentLabel: Record<string, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  cartao: "Cartão",
};

function shiftDate(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function SalesBoard({
  businessDate,
  todayBusinessDate,
  todayPendingSite,
  orders,
  closing,
  products,
  recentClosings,
}: SalesBoardProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"success" | "error" | "info">("info");
  const [localProducts, setLocalProducts] = useState(products);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const closed = Boolean(closing);
  const stats = useMemo(() => summarizeOrders(orders), [orders]);
  const dateLabel = formatBusinessDate(businessDate);
  const todayLabel = formatBusinessDate(todayBusinessDate);
  const viewingToday = businessDate === todayBusinessDate;

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  // Pedidos do site (Pedir no Zap) aparecem sozinhos sem F5
  useEffect(() => {
    const supabase = createClient();
    const onOrderChange = (payload: {
      new?: Record<string, unknown> | null;
    }) => {
      const rowDate =
        typeof payload.new?.business_date === "string"
          ? payload.new.business_date
          : null;
      // Se o pedido caiu noutro dia (ex.: você está em 11/12 e o Zap gravou em 09/12), vai pra lá
      if (rowDate && rowDate !== businessDate) {
        router.push(`/admin/sales?date=${rowDate}`);
        return;
      }
      router.refresh();
    };

    const channel = supabase
      .channel(`admin-orders-${businessDate}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        onOrderChange,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "order_items" },
        () => {
          router.refresh();
        },
      )
      .subscribe();

    const poll = window.setInterval(() => {
      router.refresh();
    }, 10_000);

    return () => {
      window.clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [businessDate, router]);

  function goDate(next: string) {
    router.push(`/admin/sales?date=${next}`);
  }

  function run(action: () => Promise<{ ok: boolean; message: string }>) {
    setMessage(null);
    startTransition(async () => {
      const result = await action();
      setTone(result.ok ? "success" : "error");
      setMessage(result.message);
      router.refresh();
    });
  }

  function toggleOpen(product: Product) {
    const nextOpen = !product.active;
    setLocalProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, active: nextOpen } : p)),
    );
    setMessage(null);
    startTransition(async () => {
      const result = await toggleProductOpen(product.id, nextOpen);
      setTone(result.ok ? "success" : "error");
      setMessage(result.message);
      if (!result.ok) {
        setLocalProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, active: !nextOpen } : p,
          ),
        );
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      {/* Calendário + status do dia */}
      <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-ketchup/25 via-ink-elevated to-ink p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Central de vendas
            </p>
            <h1 className="mt-1 font-display text-4xl text-cream md:text-5xl">
              Caixa · {dateLabel}
            </h1>
            <p className="mt-2 text-sm text-cream/70">
              Pedido pelo cardápio (Pedir no Zap) entra no dia de hoje (
              {todayLabel}) em Pendentes · Site — não no dia do calendário se
              você estiver noutro dia.
            </p>
          </div>
          {closed ? (
            <span className="rounded-full bg-gold px-4 py-2 text-xs font-black uppercase text-ink">
              Dia fechado
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/20 px-4 py-2 text-xs font-black uppercase text-emerald-300">
              Dia aberto
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded-full bg-ink px-3 py-2 text-sm font-bold text-gold"
            onClick={() => goDate(shiftDate(businessDate, -1))}
          >
            ← Dia anterior
          </button>
          <input
            type="date"
            value={businessDate}
            onChange={(e) => e.target.value && goDate(e.target.value)}
            className="admin-input !w-auto"
          />
          <button
            type="button"
            className="rounded-full bg-ink px-3 py-2 text-sm font-bold text-gold"
            onClick={() => goDate(shiftDate(businessDate, 1))}
          >
            Próximo →
          </button>
          {!viewingToday ? (
            <button
              type="button"
              className="rounded-full bg-gold px-3 py-2 text-sm font-black uppercase text-ink"
              onClick={() => goDate(todayBusinessDate)}
            >
              Ir para hoje · {todayLabel}
            </button>
          ) : (
            <span className="rounded-full border border-emerald-400/40 px-3 py-2 text-xs font-bold uppercase text-emerald-300">
              Hoje · {todayLabel}
            </span>
          )}
        </div>

        {!viewingToday && todayPendingSite > 0 ? (
          <button
            type="button"
            onClick={() => goDate(todayBusinessDate)}
            className="mt-4 w-full rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-3 text-left transition hover:bg-amber-400/25"
          >
            <p className="text-sm font-semibold text-amber-100">
              {todayPendingSite} pedido(s) pendente(s) do site em {todayLabel}
            </p>
            <p className="mt-1 text-xs text-amber-100/70">
              Você está vendo {dateLabel}. Toque aqui para abrir o dia de hoje.
            </p>
          </button>
        ) : null}

        {recentClosings.length > 0 ? (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {recentClosings.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goDate(c.business_date)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left ${
                  c.business_date === businessDate
                    ? "border-gold bg-gold text-ink"
                    : "border-white/10 bg-ink/60 text-cream"
                }`}
              >
                <span className="block text-[10px] font-bold uppercase opacity-70">
                  Fechado
                </span>
                <span className="font-display text-sm">
                  {formatBusinessDate(c.business_date)}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {message ? <Alert tone={tone}>{message}</Alert> : null}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Confirmado"
          value={formatPrice(stats.confirmedTotal)}
          hint={`${stats.confirmedCount} venda(s)`}
          glow
        />
        <Kpi
          label="Pendentes"
          value={String(stats.pendingCount)}
          hint="Aguardando confirmação"
        />
        <Kpi
          label="Pix"
          value={formatPrice(stats.byPayment.pix)}
          hint="Forma de pagamento"
        />
        <Kpi
          label="Dinheiro + Cartão"
          value={formatPrice(stats.byPayment.dinheiro + stats.byPayment.cartao)}
          hint={`${formatPrice(stats.byPayment.dinheiro)} · ${formatPrice(stats.byPayment.cartao)}`}
        />
      </div>

      {/* Fechamento consolidado */}
      {closed && closing ? (
        <section className="rounded-3xl border border-gold bg-gold/10 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-gold">Fechamento consolidado</h2>
              <p className="mt-1 text-sm text-cream/70">
                Dia {dateLabel} · fechado em{" "}
                {new Date(closing.closed_at).toLocaleString("pt-BR")} ·{" "}
                {closing.order_count} venda(s)
              </p>
            </div>
            <p className="font-display text-4xl text-cream">
              {formatPrice(closing.total_amount)}
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {Object.entries(closing.payment_breakdown).map(([k, v]) => (
              <div
                key={k}
                className="rounded-2xl border border-white/10 bg-ink p-4"
              >
                <p className="text-xs font-bold uppercase text-muted">
                  {paymentLabel[k] || k}
                </p>
                <p className="mt-1 font-display text-2xl text-gold">
                  {formatPrice(Number(v))}
                </p>
              </div>
            ))}
          </div>

          {closing.top_products?.length ? (
            <div className="mt-6">
              <h3 className="font-display text-xl text-cream">Top produtos do dia</h3>
              <ul className="mt-3 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
                {closing.top_products.map((p) => (
                  <li
                    key={p.name}
                    className="flex items-center justify-between gap-3 bg-ink-soft px-4 py-3"
                  >
                    <span className="font-semibold text-cream">
                      {p.name}{" "}
                      <span className="text-muted">×{p.qty}</span>
                    </span>
                    <span className="font-display text-gold">
                      {formatPrice(p.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-cream/70">
              Fechou no momento errado? Reabra o dia, ajuste as vendas e feche de novo.
              O consolidado antigo é descartado.
            </p>
            <button
              type="button"
              disabled={pending}
              className="rounded-full border border-gold/50 bg-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-gold hover:bg-gold hover:text-ink"
              onClick={() => setReopenModalOpen(true)}
            >
              Reabrir dia (ajuste)
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-white/10 bg-ink-elevated p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-cream">Fechar o dia</h2>
              <p className="text-sm text-muted">
                Consolida só vendas <strong className="text-cream">confirmadas</strong> —
                totais por Pix / Dinheiro / Cartão e ranking de produtos.
              </p>
            </div>
            <button
              type="button"
              disabled={pending || stats.confirmedCount === 0}
              className="btn-primary !text-sm"
              onClick={() => setCloseModalOpen(true)}
            >
              Fechar caixa do dia
            </button>
          </div>
        </section>
      )}

      <AnimatePresence>
        {closeModalOpen ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Cancelar fechamento"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setCloseModalOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="close-day-title"
              initial={{ y: 40, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-gold/40 bg-ink shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            >
              <div className="relative overflow-hidden border-b border-white/10 px-6 pb-5 pt-6">
                <div className="absolute inset-0 bg-gradient-to-br from-gold/25 via-ketchup/20 to-ink" />
                <div className="relative">
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold">
                    Fechamento de caixa
                  </p>
                  <h2
                    id="close-day-title"
                    className="mt-2 font-display text-4xl leading-none text-cream"
                  >
                    Fechar o dia?
                  </h2>
                  <p className="mt-3 text-sm text-cream/75">
                    Data{" "}
                    <strong className="font-display text-xl text-gold">
                      {dateLabel}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="space-y-4 px-6 py-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-ink-soft px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Confirmadas
                    </p>
                    <p className="mt-1 font-display text-3xl text-cream">
                      {stats.confirmedCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gold/80">
                      Total
                    </p>
                    <p className="mt-1 font-display text-2xl text-gold">
                      {formatPrice(stats.confirmedTotal)}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  Consolida Pix, Dinheiro e Cartão das vendas confirmadas.
                  Pendentes ficam de fora. Dá pra reabrir depois se precisar
                  ajustar.
                </p>
              </div>

              <div className="flex flex-col gap-2 border-t border-white/10 bg-ink-soft px-6 py-4 sm:flex-row-reverse">
                <button
                  type="button"
                  disabled={pending}
                  className="btn-primary flex-1 !text-sm"
                  onClick={() => {
                    setCloseModalOpen(false);
                    run(() => closeBusinessDay(businessDate));
                  }}
                >
                  {pending ? "Fechando…" : "Sim, fechar caixa"}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  className="rounded-full border border-white/20 px-4 py-3 text-xs font-bold uppercase tracking-wide text-cream/80 hover:border-gold hover:text-gold sm:flex-1"
                  onClick={() => setCloseModalOpen(false)}
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {reopenModalOpen && closing ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Cancelar reabertura"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setReopenModalOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reopen-day-title"
              initial={{ y: 40, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-gold/40 bg-ink shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            >
              <div className="relative overflow-hidden border-b border-white/10 px-6 pb-5 pt-6">
                <div className="absolute inset-0 bg-gradient-to-br from-ketchup/30 via-gold/20 to-ink" />
                <div className="relative">
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold">
                    Ajuste de caixa
                  </p>
                  <h2
                    id="reopen-day-title"
                    className="mt-2 font-display text-4xl leading-none text-cream"
                  >
                    Reabrir o dia?
                  </h2>
                  <p className="mt-3 text-sm text-cream/75">
                    Data{" "}
                    <strong className="font-display text-xl text-gold">
                      {dateLabel}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="space-y-4 px-6 py-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-ink-soft px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Vendas no fechamento
                    </p>
                    <p className="mt-1 font-display text-3xl text-cream">
                      {closing.order_count}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gold/80">
                      Total consolidado
                    </p>
                    <p className="mt-1 font-display text-2xl text-gold">
                      {formatPrice(closing.total_amount)}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  O consolidado atual será descartado. Você poderá
                  confirmar/cancelar vendas e fechar o caixa de novo.
                </p>
              </div>

              <div className="flex flex-col gap-2 border-t border-white/10 bg-ink-soft px-6 py-4 sm:flex-row-reverse">
                <button
                  type="button"
                  disabled={pending}
                  className="btn-primary flex-1 !text-sm"
                  onClick={() => {
                    setReopenModalOpen(false);
                    run(() => reopenBusinessDay(businessDate));
                  }}
                >
                  {pending ? "Reabrindo…" : "Sim, reabrir dia"}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  className="rounded-full border border-white/20 px-4 py-3 text-xs font-bold uppercase tracking-wide text-cream/80 hover:border-gold hover:text-gold sm:flex-1"
                  onClick={() => setReopenModalOpen(false)}
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Grid de vendas */}
      <section>
        <h2 className="mb-1 font-display text-2xl text-gold">Vendas do dia</h2>
        <p className="mb-3 text-sm text-muted">
          Inclui pedidos do site (marcados · Site). Confirme quando aceitar no Zap.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-ink-soft text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-3 py-3">Hora</th>
                <th className="px-3 py-3">Cliente</th>
                <th className="px-3 py-3">Itens</th>
                <th className="px-3 py-3">Pagamento</th>
                <th className="px-3 py-3">Total</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-muted">
                    Nenhuma venda neste dia ainda.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="border-t border-white/10 bg-ink-elevated/50">
                    <td className="whitespace-nowrap px-3 py-3 text-cream/80">
                      {o.created_at
                        ? new Date(o.created_at).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <HoverTip
                        tip={
                          <div className="space-y-1.5 text-xs">
                            <p className="font-display text-base text-gold">
                              {o.customer_name}
                            </p>
                            <p className="text-cream/85">
                              <span className="text-muted">Tel:</span> {o.phone}
                            </p>
                            <p className="text-cream/85">
                              <span className="text-muted">Modo:</span>{" "}
                              {o.fulfillment === "delivery"
                                ? "Entrega"
                                : "Retirada"}
                              {o.source === "admin" ? " · Balcão" : " · Site"}
                            </p>
                            {o.fulfillment === "delivery" && o.address ? (
                              <p className="text-cream/85">
                                <span className="text-muted">Endereço:</span>{" "}
                                {o.address}
                              </p>
                            ) : null}
                            {o.reference_point ? (
                              <p className="text-cream/85">
                                <span className="text-muted">Ref.:</span>{" "}
                                {o.reference_point}
                              </p>
                            ) : null}
                            {o.notes ? (
                              <p className="text-cream/85">
                                <span className="text-muted">Obs.:</span>{" "}
                                {o.notes}
                              </p>
                            ) : null}
                          </div>
                        }
                      >
                        <span className="block">
                          <span className="block font-semibold text-cream">
                            {o.customer_name}
                          </span>
                          <span className="block text-xs text-muted">
                            {o.phone} ·{" "}
                            {o.fulfillment === "delivery"
                              ? "Entrega"
                              : "Retirada"}
                            {o.source === "admin" ? " · Balcão" : " · Site"}
                          </span>
                        </span>
                      </HoverTip>
                    </td>
                    <td className="max-w-[14rem] px-3 py-3 text-cream/80">
                      <HoverTip
                        truncate
                        tip={
                          (o.order_items ?? []).length === 0 ? (
                            <p className="text-xs text-muted">Sem itens</p>
                          ) : (
                            <ul className="space-y-2 text-xs">
                              {(o.order_items ?? []).map((i) => (
                                <li
                                  key={i.id}
                                  className="flex items-start justify-between gap-4 border-b border-white/10 pb-2 last:border-0 last:pb-0"
                                >
                                  <span>
                                    <span className="font-semibold text-cream">
                                      {i.qty}× {i.product_name}
                                    </span>
                                    <span className="mt-0.5 block text-muted">
                                      {formatPrice(i.unit_price)} / un.
                                    </span>
                                  </span>
                                  <span className="shrink-0 font-display text-sm text-gold">
                                    {formatPrice(i.line_total)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )
                        }
                      >
                        {(o.order_items ?? [])
                          .map((i) => `${i.qty}× ${i.product_name}`)
                          .join(", ") || "—"}
                      </HoverTip>
                    </td>
                    <td className="px-3 py-3 text-gold">
                      {paymentLabel[o.payment_method]}
                    </td>
                    <td className="px-3 py-3 font-display text-lg text-cream">
                      {formatPrice(o.subtotal)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="px-3 py-3">
                      {!closed && o.status === "pending" ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={pending}
                            className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase text-ink"
                            onClick={() => run(() => confirmOrder(o.id))}
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            className="rounded-full bg-ketchup/80 px-2.5 py-1 text-[10px] font-bold uppercase text-white"
                            onClick={() => run(() => cancelOrder(o.id))}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : !closed && o.status === "confirmed" ? (
                        <button
                          type="button"
                          disabled={pending}
                          className="text-[10px] font-bold uppercase text-muted hover:text-ketchup"
                          onClick={() => run(() => cancelOrder(o.id))}
                        >
                          Estornar
                        </button>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Registrar venda balcão */}
      {!closed ? (
        <section className="rounded-2xl border border-white/10 bg-ink-soft p-5">
          <h2 className="font-display text-2xl text-cream">Registrar venda (balcão)</h2>
          <p className="mt-1 text-sm text-muted">
            Só pra pedido que <strong className="text-cream">não</strong> passou pelo
            cardápio digital — Zap direto ou presencial. Quem usou Pedir no Zap já
            aparece em Vendas do dia.
          </p>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              fd.set("business_date", businessDate);
              run(() => registerManualSale(fd));
              e.currentTarget.reset();
            }}
          >
            <input
              name="customer_name"
              required
              placeholder="Cliente"
              className="admin-input"
            />
            <input
              name="phone"
              placeholder="Telefone"
              defaultValue="Balcão"
              className="admin-input"
            />
            <select name="product_id" required className="admin-input" defaultValue="">
              <option value="" disabled>
                Produto…
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {formatPrice(p.price)}
                </option>
              ))}
            </select>
            <input
              name="qty"
              type="number"
              min={1}
              defaultValue={1}
              className="admin-input"
              aria-label="Quantidade"
            />
            <select name="payment_method" className="admin-input" defaultValue="pix">
              <option value="pix">Pix</option>
              <option value="dinheiro">Dinheiro</option>
              <option value="cartao">Cartão</option>
            </select>
            <button type="submit" disabled={pending} className="btn-primary sm:col-span-2 lg:col-span-5">
              Lançar venda confirmada
            </button>
          </form>
        </section>
      ) : null}

      {/* Produtos abertos / fechados */}
      <section>
        <h2 className="mb-2 font-display text-2xl text-gold">Cardápio aberto / fechado</h2>
        <p className="mb-4 text-sm text-muted">
          Clique em Aberto/Fechado: o site atualiza na hora, sem recarregar a página.
          Use no dia a dia pra pausar item sem apagar.
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {localProducts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => toggleOpen(p)}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                p.active
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-white/10 bg-ink-elevated opacity-70"
              }`}
            >
              <span>
                <span className="block font-semibold text-cream">{p.name}</span>
                <span className="text-xs text-muted">{formatPrice(p.price)}</span>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                  p.active ? "bg-emerald-400 text-ink" : "bg-white/15 text-muted"
                }`}
              >
                {p.active ? "Aberto" : "Fechado"}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  hint,
  glow,
}: {
  label: string;
  value: string;
  hint: string;
  glow?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        glow
          ? "border-gold/40 bg-gold/10 shadow-[0_0_40px_rgba(255,212,0,0.12)]"
          : "border-white/10 bg-ink-elevated"
      }`}
    >
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl text-cream">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

function StatusPill({ status }: { status: Order["status"] }) {
  const map = {
    pending: "bg-amber-400/20 text-amber-200",
    confirmed: "bg-emerald-500/20 text-emerald-300",
    cancelled: "bg-white/10 text-muted",
  };
  const label = {
    pending: "Pendente",
    confirmed: "Confirmada",
    cancelled: "Cancelada",
  };
  return (
    <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${map[status]}`}>
      {label[status]}
    </span>
  );
}
