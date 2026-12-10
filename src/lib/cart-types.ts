export type CartComplement = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type CartItem = {
  /** Id da linha no carrinho (produto + assinatura dos complementos). */
  id: string;
  product_id: string;
  name: string;
  /** Preço unitário já com complementos. */
  price: number;
  base_price: number;
  image_url: string | null;
  qty: number;
  complements: CartComplement[];
};

export type Fulfillment = "delivery" | "pickup";

export type PaymentMethod = "pix" | "dinheiro" | "cartao";

export type CheckoutInfo = {
  customerName: string;
  phone: string;
  fulfillment: Fulfillment;
  address: string;
  reference: string;
  payment: PaymentMethod;
  notes: string;
};

export const emptyCheckout = (): CheckoutInfo => ({
  customerName: "",
  phone: "",
  fulfillment: "delivery",
  address: "",
  reference: "",
  payment: "pix",
  notes: "",
});

export function complementsSignature(complements: CartComplement[]) {
  return complements
    .filter((c) => c.qty > 0)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => `${c.id}:${c.qty}`)
    .join(",");
}

export function cartLineId(productId: string, complements: CartComplement[]) {
  const sig = complementsSignature(complements);
  return sig ? `${productId}__${sig}` : productId;
}

export function unitPriceWithComplements(
  basePrice: number,
  complements: CartComplement[],
) {
  const extra = complements.reduce((sum, c) => sum + c.price * c.qty, 0);
  return Number(basePrice) + extra;
}

export function formatComplementsList(complements: CartComplement[]) {
  return complements
    .filter((c) => c.qty > 0)
    .map((c) => (c.qty > 1 ? `${c.name} x${c.qty}` : c.name))
    .join(", ");
}

export function formatComplementsLabel(complements: CartComplement[]) {
  const list = formatComplementsList(complements);
  return list ? ` (+ ${list})` : "";
}
