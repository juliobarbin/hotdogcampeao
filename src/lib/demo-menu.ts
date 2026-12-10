import type { CategoryWithProducts, Complement } from "@/lib/types";

function dog(
  partial: Omit<
    CategoryWithProducts["products"][number],
    "allows_complements" | "max_complements" | "active" | "created_at" | "updated_at" | "image_url"
  > & { image_url?: string | null },
) {
  return {
    image_url: null,
    active: true,
    allows_complements: true,
    max_complements: 2,
    created_at: null,
    updated_at: null,
    ...partial,
  };
}

function plain(
  partial: Omit<
    CategoryWithProducts["products"][number],
    "allows_complements" | "max_complements" | "active" | "created_at" | "updated_at" | "image_url"
  > & { image_url?: string | null },
) {
  return {
    image_url: null,
    active: true,
    allows_complements: false,
    max_complements: 2,
    created_at: null,
    updated_at: null,
    ...partial,
  };
}

/** Cardápio estático só para preview local sem Supabase. */
export const demoMenu: CategoryWithProducts[] = [
  {
    id: "cat-campeoes",
    name: "Hot Dogs Campeões",
    order: 1,
    created_at: null,
    products: [
      dog({
        id: "p1",
        category_id: "cat-campeoes",
        name: "BI Campeão",
        description:
          "2 pães, 2 salsichas, frango, calabresa, cheddar, catupiry, 4 queijos, bacon, batata palha, vinagrete e maionese",
        price: 40,
        order: 1,
      }),
      dog({
        id: "p2",
        category_id: "cat-campeoes",
        name: "Campeão",
        description:
          "Frango, calabresa, cheddar, bacon, catupiry, 4 queijos, salsicha, batata palha, vinagrete e maionese",
        price: 25,
        order: 2,
      }),
      dog({
        id: "p3",
        category_id: "cat-campeoes",
        name: "Calabresa e Catupiry",
        description:
          "Calabresa, catupiry, salsicha, batata palha, vinagrete e maionese",
        price: 22,
        order: 3,
      }),
      dog({
        id: "p4",
        category_id: "cat-campeoes",
        name: "Carne de Sol e Cheddar",
        description:
          "Carne de sol, cheddar, salsicha, batata palha, vinagrete e maionese",
        price: 22.5,
        order: 4,
      }),
      dog({
        id: "p5",
        category_id: "cat-campeoes",
        name: "Frango/Bacon",
        description:
          "Frango, bacon, salsicha, batata palha, vinagrete e maionese",
        price: 22,
        order: 5,
      }),
    ],
  },
  {
    id: "cat-simples",
    name: "Dogs Simples",
    order: 2,
    created_at: null,
    products: [
      dog({
        id: "p6",
        category_id: "cat-simples",
        name: "Dog Bacon",
        description:
          "Bacon, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        order: 1,
      }),
      dog({
        id: "p7",
        category_id: "cat-simples",
        name: "Dog Frango",
        description:
          "Frango, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        order: 2,
      }),
      dog({
        id: "p8",
        category_id: "cat-simples",
        name: "Dog Charque",
        description:
          "Charque, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        order: 3,
      }),
    ],
  },
  {
    id: "cat-pasteis",
    name: "Pastéis",
    order: 3,
    created_at: null,
    products: [
      plain({
        id: "p9",
        category_id: "cat-pasteis",
        name: "Carne com Queijo",
        description: null,
        price: 10,
        order: 1,
      }),
      plain({
        id: "p10",
        category_id: "cat-pasteis",
        name: "Frango com Catupiry",
        description: null,
        price: 10,
        order: 2,
      }),
      plain({
        id: "p11",
        category_id: "cat-pasteis",
        name: "Queijo com Presunto",
        description: null,
        price: 10,
        order: 3,
      }),
    ],
  },
  {
    id: "cat-bebidas",
    name: "Bebidas",
    order: 4,
    created_at: null,
    products: [
      plain({
        id: "p12",
        category_id: "cat-bebidas",
        name: "Refrigerante Lata",
        description: null,
        price: 7,
        order: 1,
      }),
      plain({
        id: "p13",
        category_id: "cat-bebidas",
        name: "Água Mineral",
        description: null,
        price: 3,
        order: 2,
      }),
    ],
  },
];

export const demoComplements: Complement[] = [
  {
    id: "c1",
    name: "Frango",
    description: null,
    price: 2,
    active: true,
    order: 1,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c2",
    name: "Lombo",
    description: null,
    price: 2,
    active: true,
    order: 2,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c3",
    name: "Charque",
    description: null,
    price: 2,
    active: true,
    order: 3,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c4",
    name: "Carne de Sol",
    description: null,
    price: 3,
    active: true,
    order: 4,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c5",
    name: "Bacon",
    description: null,
    price: 2,
    active: true,
    order: 5,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c6",
    name: "4 Queijos",
    description: null,
    price: 2,
    active: true,
    order: 6,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c7",
    name: "Calabresa",
    description: null,
    price: 2,
    active: true,
    order: 7,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c8",
    name: "Cheddar",
    description: null,
    price: 2,
    active: true,
    order: 8,
    created_at: null,
    updated_at: null,
  },
  {
    id: "c9",
    name: "Catupiry",
    description: null,
    price: 2,
    active: true,
    order: 9,
    created_at: null,
    updated_at: null,
  },
];

export function isDemoMode() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return (
    process.env.NEXT_PUBLIC_DEMO_MENU === "1" ||
    !url ||
    url.includes("example.supabase.co") ||
    url.includes("SEU_PROJECT_REF")
  );
}
