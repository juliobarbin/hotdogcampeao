import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { ProductActions } from "@/components/admin/ProductActions";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, category_id, name, description, price, image_url, active, order, allows_complements, max_complements, created_at, updated_at",
    )
    .order("order", { ascending: true });

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("order");

  const categoryName = new Map(
    (categories ?? []).map((c) => [c.id, c.name] as const),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-gold">Produtos</h1>
          <p className="text-sm text-muted">
            Soft delete = ocultar. Excluir remove de vez.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary !text-sm">
          Novo produto
        </Link>
      </div>

      {error ? (
        <p className="rounded-xl border border-ketchup/40 bg-ketchup/15 px-4 py-3 text-sm">
          Erro ao carregar: {error.message}
        </p>
      ) : null}

      <ul className="space-y-3">
        {((products ?? []) as Product[]).map((p) => (
          <li
            key={p.id}
            className="rounded-2xl border border-white/10 bg-ink-elevated p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="font-display text-xl text-cream hover:text-gold"
                  >
                    {p.name}
                  </Link>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.active
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/10 text-muted"
                    }`}
                  >
                    {p.active ? "Ativo" : "Oculto"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {categoryName.get(p.category_id || "") || "Sem categoria"} ·{" "}
                  {formatPrice(Number(p.price))} · ordem {p.order}
                  {p.allows_complements
                    ? ` · complementos (máx. ${p.max_complements ?? 2})`
                    : ""}
                </p>
              </div>
              <div className="flex flex-col items-stretch gap-2 sm:items-end">
                <Link
                  href={`/admin/products/${p.id}`}
                  className="btn-ghost !py-2 !text-xs"
                >
                  Editar
                </Link>
                <ProductActions id={p.id} active={p.active} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
