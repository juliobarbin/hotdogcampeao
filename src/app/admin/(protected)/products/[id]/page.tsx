import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductActions } from "@/components/admin/ProductActions";
import type { Category, Product } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("categories")
      .select("id, name, order, created_at")
      .order("order"),
  ]);

  if (!product) notFound();

  const normalized: Product = {
    ...(product as Product),
    price: Number(product.price),
    allows_complements: Boolean(product.allows_complements),
    max_complements: Number(product.max_complements ?? 2) || 2,
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-xs font-bold uppercase text-muted hover:text-gold"
          >
            ← Produtos
          </Link>
          <h1 className="mt-2 font-display text-4xl text-gold">Editar produto</h1>
        </div>
        <ProductActions id={normalized.id} active={normalized.active} />
      </div>
      <div className="rounded-2xl border border-white/10 bg-ink-elevated p-5">
        <ProductForm
          categories={(categories ?? []) as Category[]}
          product={normalized}
        />
      </div>
    </div>
  );
}
