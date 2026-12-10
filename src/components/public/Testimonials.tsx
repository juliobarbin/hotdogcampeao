"use client";

import { motion } from "framer-motion";
import { SectionTitle } from "@/components/public/SectionTitle";

const reviews = [
  {
    name: "Larissa M.",
    place: "Catolé",
    text: "O BI Campeão é absurdo de bom. Chegou quente, prensado no ponto e o atendimento no WhatsApp foi rápido pra fechar.",
  },
  {
    name: "Rafael S.",
    place: "Centro",
    text: "Pedi pelo cardápio e em minutos já tava confirmado. Dog generoso, pastel crocante. Virou o rolê da sexta aqui em casa.",
  },
  {
    name: "Camila T.",
    place: "Bodocongó",
    text: "Melhor custo-benefício de Campina. Mensagem organizada no Zap, entrega certinha e o Campeão não decepciona.",
  },
  {
    name: "Diego A.",
    place: "Malvinas",
    text: "Curti demais pedir pelo site: escolhi o item, abriu o WhatsApp com o pedido montado. Só completei o endereço e pronto.",
  },
];

function Stars() {
  return (
    <div className="flex gap-0.5 text-gold" aria-label="5 de 5 estrelas">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M10 1.5l2.5 5.1 5.6.8-4 3.9.9 5.6L10 14.8 4.9 17l.9-5.6-4-3.9 5.6-.8L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

export function Testimonials() {
  return (
    <section
      id="elogios"
      className="border-y border-white/10 bg-ink-soft/50 scroll-mt-24"
      aria-labelledby="elogios-title"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <SectionTitle id="elogios-title" eyebrow="Quem já pediu">
          Elogios que sobem o nível
        </SectionTitle>

        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((review, i) => (
            <motion.blockquote
              key={review.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-azul-poeira/40 bg-azul-nevoa p-6"
            >
              <Stars />
              <p className="mt-4 text-base leading-relaxed text-ink/85">
                “{review.text}”
              </p>
              <footer className="mt-4 text-sm font-bold text-ink">
                {review.name}
                <span className="font-medium text-azul-poeira">
                  {" "}
                  · {review.place}
                </span>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
