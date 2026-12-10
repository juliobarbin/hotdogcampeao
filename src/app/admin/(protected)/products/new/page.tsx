import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, order, created_at")
    .order("order");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/admin/products" className="text-xs font-bold uppercase text-muted hover:text-gold">
          ← Produtos
        </Link>
        <h1 className="mt-2 font-display text-4xl text-gold">Novo produto</h1>
      </div>
      <div className="rounded-2xl border border-white/10 bg-ink-elevated p-5">
        <ProductForm categories={(categories ?? []) as Category[]} />
      </div>
    </div>
  );
}
