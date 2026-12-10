"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/app/admin/actions";
import { formatBusinessDate, formatPrice } from "@/lib/format";

function revalidateSales() {
  revalidatePath("/admin");
  revalidatePath("/admin/sales");
  revalidatePath("/");
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { supabase, user: null, error: "Sessão expirada. Faça login novamente." as const };
  }
  return { supabase, user, error: null };
}

export async function confirmOrder(orderId: string): Promise<ActionResult> {
  const { supabase, error } = await requireUser();
  if (error) return { ok: false, message: error };

  const { data: order } = await supabase
    .from("orders")
    .select("business_date, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return { ok: false, message: "Pedido não encontrado." };
  if (order.status === "cancelled") {
    return { ok: false, message: "Pedido cancelado não pode ser confirmado." };
  }

  const { data: closed } = await supabase
    .from("day_closings")
    .select("id")
    .eq("business_date", order.business_date)
    .maybeSingle();

  if (closed) {
    return { ok: false, message: "Dia já fechado — reabra o dia para alterar vendas." };
  }

  const { error: upd } = await supabase
    .from("orders")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString() })
    .eq("id", orderId);

  if (upd) return { ok: false, message: upd.message };
  revalidateSales();
  return { ok: true, message: "Venda confirmada." };
}

export async function cancelOrder(orderId: string): Promise<ActionResult> {
  const { supabase, error } = await requireUser();
  if (error) return { ok: false, message: error };

  const { data: order } = await supabase
    .from("orders")
    .select("business_date")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return { ok: false, message: "Pedido não encontrado." };

  const { data: closed } = await supabase
    .from("day_closings")
    .select("id")
    .eq("business_date", order.business_date)
    .maybeSingle();

  if (closed) {
    return { ok: false, message: "Dia já fechado — reabra o dia para alterar vendas." };
  }

  const { error: upd } = await supabase
    .from("orders")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", orderId);

  if (upd) return { ok: false, message: upd.message };
  revalidateSales();
  return { ok: true, message: "Pedido cancelado." };
}

export async function toggleProductOpen(
  productId: string,
  open: boolean,
): Promise<ActionResult> {
  const { supabase, error } = await requireUser();
  if (error) return { ok: false, message: error };

  const { error: upd } = await supabase
    .from("products")
    .update({ active: open })
    .eq("id", productId);

  if (upd) return { ok: false, message: upd.message };
  revalidateSales();
  revalidatePath("/admin/products");
  return {
    ok: true,
    message: open ? "Produto aberto no cardápio." : "Produto fechado no cardápio.",
  };
}

export async function closeBusinessDay(
  businessDate: string,
  notes?: string,
): Promise<ActionResult> {
  const { supabase, user, error } = await requireUser();
  if (error || !user) return { ok: false, message: error || "Sem usuário." };

  const { data: existing } = await supabase
    .from("day_closings")
    .select("id")
    .eq("business_date", businessDate)
    .maybeSingle();

  if (existing) return { ok: false, message: "Este dia já está fechado." };

  const { data: orders, error: ordErr } = await supabase
    .from("orders")
    .select("id, subtotal, payment_method, status, order_items(product_name, qty, line_total)")
    .eq("business_date", businessDate)
    .eq("status", "confirmed");

  if (ordErr) return { ok: false, message: ordErr.message };

  const list = orders ?? [];
  const payment_breakdown: Record<string, number> = {
    pix: 0,
    dinheiro: 0,
    cartao: 0,
  };
  let total_amount = 0;
  const productMap = new Map<string, { name: string; qty: number; total: number }>();

  for (const o of list) {
    const sub = Number(o.subtotal) || 0;
    total_amount += sub;
    const pm = o.payment_method as string;
    payment_breakdown[pm] = (payment_breakdown[pm] || 0) + sub;
    for (const item of o.order_items ?? []) {
      const key = item.product_name;
      const cur = productMap.get(key) || { name: key, qty: 0, total: 0 };
      cur.qty += Number(item.qty) || 0;
      cur.total += Number(item.line_total) || 0;
      productMap.set(key, cur);
    }
  }

  const top_products = [...productMap.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  const { error: ins } = await supabase.from("day_closings").insert({
    business_date: businessDate,
    closed_by: user.id,
    order_count: list.length,
    total_amount,
    payment_breakdown,
    top_products,
    notes: notes?.trim() || null,
  });

  if (ins) return { ok: false, message: ins.message };
  revalidateSales();
  return {
    ok: true,
    message: `Dia ${formatBusinessDate(businessDate)} fechado · ${list.length} venda(s) · ${formatPrice(total_amount)}`,
  };
}

export async function reopenBusinessDay(businessDate: string): Promise<ActionResult> {
  const { supabase, error } = await requireUser();
  if (error) return { ok: false, message: error };

  const { error: del } = await supabase
    .from("day_closings")
    .delete()
    .eq("business_date", businessDate);

  if (del) return { ok: false, message: del.message };
  revalidateSales();
  return {
    ok: true,
    message: `Dia ${formatBusinessDate(businessDate)} reaberto — pode ajustar vendas e fechar de novo.`,
  };
}

export async function registerManualSale(formData: FormData): Promise<ActionResult> {
  const { supabase, error } = await requireUser();
  if (error) return { ok: false, message: error };

  const customer_name = String(formData.get("customer_name") || "").trim();
  const phone = String(formData.get("phone") || "Balcão").trim();
  const payment_method = String(formData.get("payment_method") || "pix");
  const product_id = String(formData.get("product_id") || "");
  const qty = Math.max(1, Number(formData.get("qty") || 1));
  const business_date = String(formData.get("business_date") || "");

  if (!customer_name) return { ok: false, message: "Informe o nome." };
  if (!product_id) return { ok: false, message: "Escolha um produto." };
  if (!["pix", "dinheiro", "cartao"].includes(payment_method)) {
    return { ok: false, message: "Pagamento inválido." };
  }

  if (business_date) {
    const { data: closed } = await supabase
      .from("day_closings")
      .select("id")
      .eq("business_date", business_date)
      .maybeSingle();
    if (closed) return { ok: false, message: "Dia fechado — reabra para registrar." };
  }

  const { data: product } = await supabase
    .from("products")
    .select("id, name, price")
    .eq("id", product_id)
    .maybeSingle();

  if (!product) return { ok: false, message: "Produto não encontrado." };

  const unit = Number(product.price);
  const line = unit * qty;

  const { data: order, error: ordErr } = await supabase
    .from("orders")
    .insert({
      customer_name,
      phone,
      fulfillment: "pickup",
      payment_method,
      subtotal: line,
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
      source: "admin",
      ...(business_date ? { business_date } : {}),
    })
    .select("id")
    .single();

  if (ordErr || !order) return { ok: false, message: ordErr?.message || "Falha ao criar." };

  const { error: itemErr } = await supabase.from("order_items").insert({
    order_id: order.id,
    product_id: product.id,
    product_name: product.name,
    unit_price: unit,
    qty,
    line_total: line,
  });

  if (itemErr) return { ok: false, message: itemErr.message };
  revalidateSales();
  return { ok: true, message: "Venda registrada e confirmada.", id: order.id };
}
