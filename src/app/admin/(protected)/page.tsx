import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { todayBusinessDate } from "@/lib/sales";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const today = todayBusinessDate();

  const [
    { count: productCount },
    { count: activeCount },
    { count: categoryCount },
    { count: complementCount },
    { data: recent },
    { data: todayOrders },
    { count: pendingCount },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("active", true),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("complements").select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("id, name, price, active, updated_at")
      .order("updated_at", { ascending: false })
      .limit(8),
    supabase
      .from("orders")
      .select("subtotal, status")
      .eq("business_date", today)
      .eq("status", "confirmed"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("business_date", today)
      .eq("status", "pending"),
  ]);

  const todayTotal = (todayOrders ?? []).reduce(
    (sum, o) => sum + Number(o.subtotal || 0),
    0,
  );

  const cards = [
    {
      label: "Vendas hoje",
      value: formatPrice(todayTotal),
      href: "/admin/sales",
    },
    {
      label: "Pendentes hoje",
      value: String(pendingCount ?? 0),
      href: "/admin/sales",
    },
    { label: "Produtos abertos", value: activeCount ?? 0, href: "/admin/products" },
    {
      label: "Complementos",
      value: complementCount ?? 0,
      href: "/admin/complements",
    },
    { label: "Categorias", value: categoryCount ?? 0, href: "/admin/categories" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-gold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Cardápio + caixa do dia — atualize pelo celular.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/sales" className="btn-primary !text-sm">
            Ir para vendas
          </Link>
          <Link href="/admin/products/new" className="btn-ghost !text-sm">
            Novo produto
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-white/10 bg-ink-elevated p-5 transition hover:border-gold/40"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              {c.label}
            </p>
            <p className="mt-2 font-display text-3xl text-cream md:text-4xl">
              {c.value}
            </p>
          </Link>
        ))}
      </div>

      <p className="text-xs text-muted">
        Catálogo total: {productCount ?? 0} produto(s).
      </p>

      <section>
        <h2 className="mb-4 font-display text-2xl text-cream">Atualizados recentemente</h2>
        <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
          {(recent ?? []).map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/products/${p.id}`}
                className="flex items-center justify-between gap-3 bg-ink-soft px-4 py-3 hover:bg-ink-elevated"
              >
                <div>
                  <p className="font-semibold text-cream">{p.name}</p>
                  <p className="text-xs text-muted">
                    {p.active ? "Visível" : "Oculto"} · {formatPrice(Number(p.price))}
                  </p>
                </div>
                <span className="text-xs font-bold uppercase text-gold">Editar</span>
              </Link>
            </li>
          ))}
          {(recent ?? []).length === 0 ? (
            <li className="bg-ink-soft px-4 py-8 text-center text-sm text-muted">
              Nenhum produto ainda. Rode o seed SQL ou crie o primeiro.
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
