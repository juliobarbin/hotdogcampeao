export type Category = {
  id: string;
  name: string;
  order: number;
  created_at: string | null;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  active: boolean;
  order: number;
  allows_complements: boolean;
  max_complements: number;
  created_at: string | null;
  updated_at: string | null;
};

export type Complement = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  active: boolean;
  order: number;
  created_at: string | null;
  updated_at: string | null;
};

export type CategoryWithProducts = Category & {
  products: Product[];
};

export type OrderStatus = "pending" | "confirmed" | "cancelled";
export type PaymentMethod = "pix" | "dinheiro" | "cartao";
export type Fulfillment = "delivery" | "pickup";

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  qty: number;
  line_total: number;
};

export type Order = {
  id: string;
  business_date: string;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  fulfillment: Fulfillment;
  address: string | null;
  reference_point: string | null;
  payment_method: PaymentMethod;
  notes: string | null;
  subtotal: number;
  source: string;
  created_at: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  order_items?: OrderItem[];
};

export type DayClosing = {
  id: string;
  business_date: string;
  closed_at: string;
  closed_by: string | null;
  order_count: number;
  total_amount: number;
  payment_breakdown: Record<string, number>;
  top_products: Array<{ name: string; qty: number; total: number }>;
  notes: string | null;
};
