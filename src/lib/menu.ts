import { createClient } from "@/lib/supabase/server";
import { demoComplements, demoMenu, isDemoMode } from "@/lib/demo-menu";
import type { CategoryWithProducts, Complement, Product } from "@/lib/types";

function normalizeProduct(p: Product): Product {
  return {
    ...p,
    price: Number(p.price),
    allows_complements: Boolean(p.allows_complements),
    max_complements: Number(p.max_complements ?? 2) || 2,
  };
}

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
      "id, category_id, name, description, price, image_url, active, order, allows_complements, max_complements, created_at, updated_at",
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
    list.push(normalizeProduct(p));
    byCategory.set(p.category_id, list);
  }

  return (categories ?? [])
    .map((c) => ({
      ...c,
      products: byCategory.get(c.id) ?? [],
    }))
    .filter((c) => c.products.length > 0);
}

/** Complementos ativos do cardápio. */
export async function getPublicComplements(): Promise<Complement[]> {
  if (isDemoMode()) return demoComplements;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("complements")
    .select(
      "id, name, description, price, active, order, created_at, updated_at",
    )
    .eq("active", true)
    .order("order", { ascending: true });

  if (error) {
    console.error("Erro ao carregar complementos:", error.message);
    return demoComplements;
  }

  return (data ?? []).map((c) => ({
    ...c,
    price: Number(c.price),
  })) as Complement[];
}
