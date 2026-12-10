import { createClient } from "@/lib/supabase/server";
import { demoMenu, isDemoMode } from "@/lib/demo-menu";
import type { CategoryWithProducts, Product } from "@/lib/types";

/** Cardápio público: só produtos active=true, ordenados. */
export async function getPublicMenu(): Promise<CategoryWithProducts[]> {
  // Preview local sem projeto Supabase ainda
  if (isDemoMode()) {
    return demoMenu;
  }

  const supabase = await createClient();

  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("id, name, order, created_at")
    .order("order", { ascending: true });

  if (catError) {
    console.error("Erro ao carregar categorias:", catError.message);
    return demoMenu;
  }

  const { data: products, error: prodError } = await supabase
    .from("products")
    .select(
      "id, category_id, name, description, price, image_url, active, order, created_at, updated_at",
    )
    .eq("active", true)
    .order("order", { ascending: true });

  if (prodError) {
    console.error("Erro ao carregar produtos:", prodError.message);
    return demoMenu;
  }

  const byCategory = new Map<string, Product[]>();
  for (const p of (products ?? []) as Product[]) {
    if (!p.category_id) continue;
    const list = byCategory.get(p.category_id) ?? [];
    list.push({ ...p, price: Number(p.price) });
    byCategory.set(p.category_id, list);
  }

  return (categories ?? [])
    .map((c) => ({
      ...c,
      products: byCategory.get(c.id) ?? [],
    }))
    .filter((c) => c.products.length > 0);
}
