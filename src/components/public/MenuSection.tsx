"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryWithProducts, Complement } from "@/lib/types";
import { SectionTitle } from "@/components/public/SectionTitle";
import { ProductCard } from "@/components/public/ProductCard";

type MenuSectionProps = {
  menu: CategoryWithProducts[];
  complements: Complement[];
};

export function MenuSection({ menu, complements }: MenuSectionProps) {
  const [activeId, setActiveId] = useState(menu[0]?.id ?? "");
  const clickingRef = useRef(false);
  const clickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!menu.some((c) => c.id === activeId)) {
      setActiveId(menu[0]?.id ?? "");
    }
  }, [menu, activeId]);

  useEffect(() => {
    if (menu.length === 0) return;

    const nodes = menu
      .map((c) => document.getElementById(`cat-${c.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (clickingRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0),
          );
        const top = visible[0];
        if (!top?.target.id.startsWith("cat-")) return;
        const id = top.target.id.slice(4);
        setActiveId(id);
      },
      {
        root: null,
        // Header (~3.5rem) + category nav (~3rem) — faixa de “leitura” no meio alto
        rootMargin: "-28% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [menu]);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current);
    };
  }, []);

  const scrollToCat = useCallback((id: string) => {
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    clickingRef.current = true;
    setActiveId(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current);
    clickTimerRef.current = window.setTimeout(() => {
      clickingRef.current = false;
    }, 700);
  }, []);

  return (
    <section
      id="cardapio"
      className="mx-auto max-w-6xl scroll-mt-32 px-4 py-16 md:px-6 md:py-24"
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
        <>
          <nav
            aria-label="Categorias"
            className="sticky top-14 z-20 -mx-4 mb-8 border-b border-white/10 bg-ink/90 px-4 py-2 backdrop-blur-md md:-mx-6 md:px-6"
          >
            <ul className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {menu.map((c) => {
                const active = activeId === c.id;
                return (
                  <li key={c.id} className="snap-start shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollToCat(c.id)}
                      aria-current={active ? "true" : undefined}
                      className={`rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide transition whitespace-nowrap ${
                        active
                          ? "bg-gold text-ink shadow-[0_0_0_1px_rgba(255,212,0,0.4)]"
                          : "bg-ink-elevated text-cream/80 hover:text-gold"
                      }`}
                    >
                      {c.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-14 md:space-y-16">
            {menu.map((category) => (
              <div
                key={category.id}
                id={`cat-${category.id}`}
                className="scroll-mt-32"
              >
                <h3 className="mb-6 font-display text-2xl text-cream md:text-3xl">
                  <span className="border-b-4 border-ketchup pb-1">
                    {category.name}
                  </span>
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
        </>
      )}
    </section>
  );
}
