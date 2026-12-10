"use client";

import { motion } from "framer-motion";
import { SectionTitle } from "@/components/public/SectionTitle";

const points = [
  {
    title: "Prensado na hora",
    text: "Pão quente, recheio generoso e aquele aperto que cola o sabor.",
  },
  {
    title: "Receita de campeão",
    text: "Combinações pesadas — do BI Campeão aos dogs simples sem firula.",
  },
  {
    title: "Pedido sem enrolação",
    text: "Viu no cardápio, mandou no WhatsApp. Entrega na cidade.",
  },
];

export function About() {
  return (
    <section
      id="sobre"
      className="border-y border-white/10 bg-ink-soft/60 scroll-mt-24"
      aria-labelledby="sobre-title"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <SectionTitle id="sobre-title" eyebrow="Por que a gente">
          Street food sem enrolação
        </SectionTitle>

        <p className="mb-10 max-w-2xl text-lg font-medium text-cream/80">
          Hot Dog Campeão nasceu em Campina Grande pra servir dog de verdade:
          artesanal, prensado e no ponto. Sem app confuso — só cardápio claro e
          WhatsApp pra fechar o pedido.
        </p>

        <div className="grid gap-5 md:grid-cols-3">
          {points.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-gold/20 bg-ink p-6"
            >
              <div className="mb-3 font-display text-sm text-ketchup">0{i + 1}</div>
              <h3 className="font-display text-xl text-gold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
