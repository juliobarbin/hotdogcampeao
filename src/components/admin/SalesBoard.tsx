"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { DayClosing, Order, Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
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

type SalesBoardProps = {
  businessDate: string;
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
  const closed = Boolean(closing);
  const stats = useMemo(() => summarizeOrders(orders), [orders]);

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  // Pedidos do site (Pedir no Zap) aparecem sozinhos sem F5
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`admin-orders-${businessDate}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => {
          router.refresh();
        },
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
              Caixa do dia
            </h1>
            <p className="mt-2 text-sm text-cream/70">
              Pedido pelo cardápio (Pedir no Zap) já entra aqui em Pendentes · Site.
              Balcão é só pra quem pediu só no Zap ou presencial.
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
        </div>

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
                <span className="font-display text-sm">{c.business_date}</span>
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
                Fechado em{" "}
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

          <button
            type="button"
            disabled={pending}
            className="btn-ghost mt-6 !text-xs"
            onClick={() => run(() => reopenBusinessDay(businessDate))}
          >
            Reabrir dia (ajuste)
          </button>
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
              onClick={() => {
                if (
                  confirm(
                    `Fechar ${businessDate} com ${stats.confirmedCount} venda(s) confirmada(s)?`,
                  )
                ) {
                  run(() => closeBusinessDay(businessDate));
                }
              }}
            >
              Fechar caixa do dia
            </button>
          </div>
        </section>
      )}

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
                      <p className="font-semibold text-cream">{o.customer_name}</p>
                      <p className="text-xs text-muted">
                        {o.phone} ·{" "}
                        {o.fulfillment === "delivery" ? "Entrega" : "Retirada"}
                        {o.source === "admin" ? " · Balcão" : " · Site"}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-cream/80">
                      {(o.order_items ?? [])
                        .map((i) => `${i.qty}× ${i.product_name}`)
                        .join(", ") || "—"}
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
