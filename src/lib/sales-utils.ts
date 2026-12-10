import type { Order } from "@/lib/types";

export function summarizeOrders(orders: Order[]) {
  const confirmed = orders.filter((o) => o.status === "confirmed");
  const pending = orders.filter((o) => o.status === "pending");
  const cancelled = orders.filter((o) => o.status === "cancelled");

  const byPayment = { pix: 0, dinheiro: 0, cartao: 0 };
  let confirmedTotal = 0;
  for (const o of confirmed) {
    confirmedTotal += o.subtotal;
    byPayment[o.payment_method] =
      (byPayment[o.payment_method] || 0) + o.subtotal;
  }

  return {
    confirmed,
    pending,
    cancelled,
    confirmedTotal,
    byPayment,
    confirmedCount: confirmed.length,
    pendingCount: pending.length,
  };
}
