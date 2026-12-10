export type CartItem = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  qty: number;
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
