import { createClient } from "@/lib/supabase/server";
import { ComplementManager } from "@/components/admin/ComplementManager";
import type { Complement } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminComplementsPage() {
  const supabase = await createClient();
  const { data: complements, error } = await supabase
    .from("complements")
    .select(
      "id, name, description, price, active, order, created_at, updated_at",
    )
    .order("order", { ascending: true });

  const normalized = ((complements ?? []) as Complement[]).map((c) => ({
    ...c,
    price: Number(c.price),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl text-gold">Complementos</h1>
        <p className="text-sm text-muted">
          Extras opcionais no Adicionar (hot dogs). Ative por produto em
          Produtos → permite complementos.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-ketchup/40 bg-ketchup/15 px-4 py-3 text-sm">
          Erro ao carregar: {error.message}
        </p>
      ) : null}

      <ComplementManager complements={normalized} />
    </div>
  );
}
