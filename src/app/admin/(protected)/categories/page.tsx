import { createClient } from "@/lib/supabase/server";
import { CategoryManager } from "@/components/admin/CategoryManager";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, order, created_at")
    .order("order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl text-gold">Categorias</h1>
        <p className="text-sm text-muted">
          Reordene pelo campo numérico (menor aparece primeiro).
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-ketchup/40 bg-ketchup/15 px-4 py-3 text-sm">
          Erro ao carregar: {error.message}
        </p>
      ) : null}

      <CategoryManager categories={(categories ?? []) as Category[]} />
    </div>
  );
}
