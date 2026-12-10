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
  created_at: string | null;
  updated_at: string | null;
};

export type CategoryWithProducts = Category & {
  products: Product[];
};
