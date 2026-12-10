"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/complements");
  revalidatePath("/admin/categories");
}

export type ActionResult = {
  ok: boolean;
  message: string;
  id?: string;
};

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { supabase, error: "Sessão expirada. Faça login novamente." as const };
  }
  return { supabase, error: null };
}

export async function upsertProduct(formData: FormData): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priceRaw = String(formData.get("price") || "").replace(",", ".");
  const category_id = String(formData.get("category_id") || "");
  const image_url = String(formData.get("image_url") || "").trim() || null;
  const active = formData.get("active") === "on" || formData.get("active") === "true";
  const allows_complements =
    formData.get("allows_complements") === "on" ||
    formData.get("allows_complements") === "true";
  const order = Number(formData.get("order") || 0);
  const maxRaw = Number(formData.get("max_complements") || 2);
  const max_complements =
    Number.isFinite(maxRaw) && maxRaw > 0 ? Math.floor(maxRaw) : 2;

  if (!name) return { ok: false, message: "Nome é obrigatório." };
  if (!category_id) return { ok: false, message: "Categoria é obrigatória." };

  const price = Number(priceRaw);
  if (Number.isNaN(price) || price < 0) {
    return { ok: false, message: "Preço inválido." };
  }

  const payload = {
    name,
    description: description || null,
    price,
    category_id,
    image_url,
    active,
    order: Number.isFinite(order) ? order : 0,
    allows_complements,
    max_complements,
  };

  if (id) {
    const { error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", id);
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Produto atualizado.", id };
  }

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("id")
    .single();

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Produto criado.", id: data.id };
}

/** Soft delete padrão: active = false (dá para reativar). */
export async function deactivateProduct(id: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const { error } = await supabase
    .from("products")
    .update({ active: false })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Produto ocultado do cardápio (soft delete)." };
}

export async function reactivateProduct(id: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const { error } = await supabase
    .from("products")
    .update({ active: true })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Produto reativado no cardápio." };
}

export async function hardDeleteProduct(id: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Produto excluído permanentemente." };
}

export async function createCategory(formData: FormData): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const name = String(formData.get("name") || "").trim();
  const order = Number(formData.get("order") || 0);
  if (!name) return { ok: false, message: "Nome da categoria é obrigatório." };

  const { error } = await supabase.from("categories").insert({
    name,
    order: Number.isFinite(order) ? order : 0,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Categoria criada." };
}

export async function updateCategory(formData: FormData): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const order = Number(formData.get("order") || 0);

  if (!id) return { ok: false, message: "Categoria inválida." };
  if (!name) return { ok: false, message: "Nome da categoria é obrigatório." };

  const { error } = await supabase
    .from("categories")
    .update({ name, order: Number.isFinite(order) ? order : 0 })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Categoria atualizada." };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  // Cascade remove produtos da categoria — confirmar no UI antes de chamar
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Categoria excluída." };
}

export async function createComplement(formData: FormData): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const name = String(formData.get("name") || "").trim();
  const priceRaw = String(formData.get("price") || "").replace(",", ".");
  const order = Number(formData.get("order") || 0);
  const active =
    formData.get("active") === "on" || formData.get("active") === "true";

  if (!name) return { ok: false, message: "Nome do complemento é obrigatório." };

  const price = Number(priceRaw);
  if (Number.isNaN(price) || price < 0) {
    return { ok: false, message: "Preço inválido." };
  }

  const { error } = await supabase.from("complements").insert({
    name,
    price,
    order: Number.isFinite(order) ? order : 0,
    active,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Complemento criado." };
}

export async function updateComplement(formData: FormData): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const priceRaw = String(formData.get("price") || "").replace(",", ".");
  const order = Number(formData.get("order") || 0);
  const active =
    formData.get("active") === "on" || formData.get("active") === "true";

  if (!id) return { ok: false, message: "Complemento inválido." };
  if (!name) return { ok: false, message: "Nome do complemento é obrigatório." };

  const price = Number(priceRaw);
  if (Number.isNaN(price) || price < 0) {
    return { ok: false, message: "Preço inválido." };
  }

  const { error } = await supabase
    .from("complements")
    .update({
      name,
      price,
      order: Number.isFinite(order) ? order : 0,
      active,
    })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Complemento atualizado." };
}

export async function deleteComplement(id: string): Promise<ActionResult> {
  const { supabase, error: authError } = await requireUser();
  if (authError) return { ok: false, message: authError };

  const { error } = await supabase.from("complements").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Complemento excluído." };
}
