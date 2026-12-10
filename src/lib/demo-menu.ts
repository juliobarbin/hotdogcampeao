import type { CategoryWithProducts } from "@/lib/types";

/** Cardápio estático só para preview local sem Supabase. */
export const demoMenu: CategoryWithProducts[] = [
  {
    id: "cat-campeoes",
    name: "Hot Dogs Campeões",
    order: 1,
    created_at: null,
    products: [
      {
        id: "p1",
        category_id: "cat-campeoes",
        name: "BI Campeão",
        description:
          "2 pães, 2 salsichas, frango, calabresa, cheddar, catupiry, 4 queijos, bacon, batata palha, vinagrete e maionese",
        price: 40,
        image_url: null,
        active: true,
        order: 1,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p2",
        category_id: "cat-campeoes",
        name: "Campeão",
        description:
          "Frango, calabresa, cheddar, bacon, catupiry, 4 queijos, salsicha, batata palha, vinagrete e maionese",
        price: 25,
        image_url: null,
        active: true,
        order: 2,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p3",
        category_id: "cat-campeoes",
        name: "Calabresa e Catupiry",
        description:
          "Calabresa, catupiry, salsicha, batata palha, vinagrete e maionese",
        price: 22,
        image_url: null,
        active: true,
        order: 3,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p4",
        category_id: "cat-campeoes",
        name: "Carne de Sol e Cheddar",
        description:
          "Carne de sol, cheddar, salsicha, batata palha, vinagrete e maionese",
        price: 22.5,
        image_url: null,
        active: true,
        order: 4,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p5",
        category_id: "cat-campeoes",
        name: "Frango/Bacon",
        description:
          "Frango, bacon, salsicha, batata palha, vinagrete e maionese",
        price: 22,
        image_url: null,
        active: true,
        order: 5,
        created_at: null,
        updated_at: null,
      },
    ],
  },
  {
    id: "cat-simples",
    name: "Dogs Simples",
    order: 2,
    created_at: null,
    products: [
      {
        id: "p6",
        category_id: "cat-simples",
        name: "Dog Bacon",
        description:
          "Bacon, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        image_url: null,
        active: true,
        order: 1,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p7",
        category_id: "cat-simples",
        name: "Dog Frango",
        description:
          "Frango, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        image_url: null,
        active: true,
        order: 2,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p8",
        category_id: "cat-simples",
        name: "Dog Charque",
        description:
          "Charque, salsicha, batata palha, vinagrete, ketchup e maionese",
        price: 20,
        image_url: null,
        active: true,
        order: 3,
        created_at: null,
        updated_at: null,
      },
    ],
  },
  {
    id: "cat-pasteis",
    name: "Pastéis",
    order: 3,
    created_at: null,
    products: [
      {
        id: "p9",
        category_id: "cat-pasteis",
        name: "Carne com Queijo",
        description: null,
        price: 10,
        image_url: null,
        active: true,
        order: 1,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p10",
        category_id: "cat-pasteis",
        name: "Frango com Catupiry",
        description: null,
        price: 10,
        image_url: null,
        active: true,
        order: 2,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p11",
        category_id: "cat-pasteis",
        name: "Queijo com Presunto",
        description: null,
        price: 10,
        image_url: null,
        active: true,
        order: 3,
        created_at: null,
        updated_at: null,
      },
    ],
  },
  {
    id: "cat-bebidas",
    name: "Bebidas",
    order: 4,
    created_at: null,
    products: [
      {
        id: "p12",
        category_id: "cat-bebidas",
        name: "Refrigerante Lata",
        description: null,
        price: 7,
        image_url: null,
        active: true,
        order: 1,
        created_at: null,
        updated_at: null,
      },
      {
        id: "p13",
        category_id: "cat-bebidas",
        name: "Água Mineral",
        description: null,
        price: 3,
        image_url: null,
        active: true,
        order: 2,
        created_at: null,
        updated_at: null,
      },
    ],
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
