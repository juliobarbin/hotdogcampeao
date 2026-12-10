"use client";

import { motion } from "framer-motion";
import { SectionTitle } from "@/components/public/SectionTitle";
import { buildWhatsAppLink, genericOrderMessage } from "@/lib/whatsapp";

const steps = [
  {
    title: "Escolha no cardápio",
    text: "Toque em Pedir no item que quiser. O WhatsApp abre com o pedido já montado.",
  },
  {
    title: "Complete seus dados",
    text: "Nome, endereço, referência e forma de pagamento — campos prontos pra você preencher.",
  },
  {
    title: "Confirme com a gente",
    text: "Nossa equipe confirma valor da entrega e o tempo. Simples, organizado e sem app.",
  },
];

export function OrderHow() {
  return (
    <section
      id="como-pedir"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6 md:py-20"
      aria-labelledby="como-pedir-title"
    >
      <SectionTitle id="como-pedir-title" eyebrow="Pedido profissional">
        Como pedir no WhatsApp
      </SectionTitle>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl border border-white/10 bg-ink-elevated/70 p-5"
          >
            <div className="font-display text-sm text-ketchup">0{i + 1}</div>
            <h3 className="mt-2 font-display text-xl text-gold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">{step.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href={buildWhatsAppLink(genericOrderMessage())}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Abrir pedido no WhatsApp
        </a>
        <p className="text-sm text-muted">
          Mensagem padronizada — facilita conferência e entrega.
        </p>
      </div>
    </section>
  );
}
