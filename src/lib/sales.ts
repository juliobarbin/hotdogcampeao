import { createClient } from "@/lib/supabase/server";
import type { DayClosing, Order, Product } from "@/lib/types";

export function todayBusinessDate() {
  // America/Recife ≈ UTC-3
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Recife",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function getOrdersForDate(businessDate: string): Promise<Order[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("business_date", businessDate)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error.message);
    return [];
  }

  return (data ?? []).map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    order_items: (o.order_items ?? []).map(
      (i: {
        id: string;
        order_id: string;
        product_id: string | null;
        product_name: string;
        unit_price: number;
        qty: number;
        line_total: number;
      }) => ({
        ...i,
        unit_price: Number(i.unit_price),
        qty: Number(i.qty),
        line_total: Number(i.line_total),
      }),
    ),
  })) as Order[];
}

/** Pedidos pendentes do cardápio no dia de hoje (Recife). */
export async function getTodayPendingSiteCount(): Promise<number> {
  const supabase = await createClient();
  const today = todayBusinessDate();
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("business_date", today)
    .eq("status", "pending")
    .eq("source", "site");

  if (error) {
    console.error(error.message);
    return 0;
  }
  return count ?? 0;
}

export async function getDayClosing(
  businessDate: string,
): Promise<DayClosing | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("day_closings")
    .select("*")
    .eq("business_date", businessDate)
    .maybeSingle();

  if (!data) return null;
  return {
    ...data,
    total_amount: Number(data.total_amount),
    payment_breakdown: (data.payment_breakdown || {}) as Record<string, number>,
    top_products: (data.top_products || []) as DayClosing["top_products"],
  };
}

export async function getRecentClosings(limit = 7): Promise<DayClosing[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("day_closings")
    .select("*")
    .order("business_date", { ascending: false })
    .limit(limit);

  return (data ?? []).map((d) => ({
    ...d,
    total_amount: Number(d.total_amount),
    payment_breakdown: (d.payment_breakdown || {}) as Record<string, number>,
    top_products: (d.top_products || []) as DayClosing["top_products"],
  }));
}

export async function getProductsForToggle(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .order("order", { ascending: true });

  return (data ?? []).map((p) => ({ ...p, price: Number(p.price) }));
}

export { summarizeOrders } from "@/lib/sales-utils";
