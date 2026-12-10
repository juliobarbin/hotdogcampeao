import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [{ count: productCount }, { count: activeCount }, { count: categoryCount }, { data: recent }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("active", true),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("id, name, price, active, updated_at")
        .order("updated_at", { ascending: false })
        .limit(8),
    ]);

  const cards = [
    { label: "Produtos", value: productCount ?? 0, href: "/admin/products" },
    { label: "Visíveis", value: activeCount ?? 0, href: "/admin/products" },
    { label: "Categorias", value: categoryCount ?? 0, href: "/admin/categories" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-gold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Altere preços e itens pelo celular — muda no site na hora.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary !text-sm">
          Novo produto
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-white/10 bg-ink-elevated p-5 transition hover:border-gold/40"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              {c.label}
            </p>
            <p className="mt-2 font-display text-4xl text-cream">{c.value}</p>
          </Link>
        ))}
      </div>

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
