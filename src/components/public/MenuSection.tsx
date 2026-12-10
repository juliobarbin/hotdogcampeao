"use client";

import type { CategoryWithProducts, Complement } from "@/lib/types";
import { SectionTitle } from "@/components/public/SectionTitle";
import { ProductCard } from "@/components/public/ProductCard";

type MenuSectionProps = {
  menu: CategoryWithProducts[];
  complements: Complement[];
};

export function MenuSection({ menu, complements }: MenuSectionProps) {
  return (
    <section
      id="cardapio"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24"
      aria-labelledby="cardapio-title"
    >
      <SectionTitle id="cardapio-title" eyebrow="Cardápio digital">
        Escolhe o seu
      </SectionTitle>

      {menu.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gold/30 bg-ink-soft p-8 text-center text-cream/70">
          Cardápio em atualização. Chama no WhatsApp que a gente te passa as opções do dia.
        </p>
      ) : (
        <div className="space-y-14 md:space-y-16">
          {menu.map((category) => (
            <div key={category.id}>
              <h3 className="mb-6 font-display text-2xl text-cream md:text-3xl">
                <span className="border-b-4 border-ketchup pb-1">{category.name}</span>
              </h3>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {category.products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    complements={complements}
                    index={index}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
